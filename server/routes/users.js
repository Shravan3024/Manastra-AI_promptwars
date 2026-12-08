const express = require('express');
const User = require('../models/User');
const CareerPath = require('../models/CareerPath');
const CoursePack = require('../models/CoursePack');
const TutorialProgress = require('../models/TutorialProgress');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');
const router = express.Router();

// GET /api/users/profile
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('-password')
      .populate('selectedPath')
      .populate('enrolledPaths');
    res.json({ user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/users/profile
router.put('/profile', auth, async (req, res) => {
  try {
    const { fullname, phone, education, experience, skills } = req.body;
    const updates = { fullname, phone, education, experience, skills };
    
    // Check if profile is completed
    if (fullname && phone) {
      updates.profileCompleted = true;
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true }).select('-password');
    res.json({ user, message: 'Profile updated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/users/upload-photo
router.post('/upload-photo', auth, upload.single('profile_photo'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const photoPath = `uploads/profile_photos/${req.file.filename}`;
    await User.findByIdAndUpdate(req.user._id, { profilePhoto: photoPath });

    res.json({ profilePhoto: photoPath, message: 'Photo uploaded' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/users/select-path (backward compat — also enrolls)
router.put('/select-path', auth, async (req, res) => {
  try {
    const { pathId } = req.body;
    const user = await User.findById(req.user._id);

    // Also enroll if not already enrolled
    if (!user.enrolledPaths.map(String).includes(String(pathId))) {
      if (user.enrolledPaths.length >= 3) {
        return res.status(400).json({ error: 'Maximum 3 active pathways allowed. Complete or unenroll from one to add another.' });
      }
      user.enrolledPaths.push(pathId);
    }
    user.selectedPath = pathId;
    await user.save();

    const updated = await User.findById(req.user._id).select('-password').populate('selectedPath').populate('enrolledPaths');
    res.json({ user: updated, message: 'Career path selected' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/users/enroll-path — enroll in a pathway (max 3)
router.post('/enroll-path', auth, async (req, res) => {
  try {
    const { pathId } = req.body;
    const user = await User.findById(req.user._id).populate('enrolledPaths');

    // Clean up stale references (paths deleted by re-seeding)
    const validPaths = (user.enrolledPaths || []).filter(p => p != null && p._id);
    if (validPaths.length !== (user.enrolledPaths || []).length) {
      user.enrolledPaths = validPaths.map(p => p._id);
      await User.findByIdAndUpdate(req.user._id, { enrolledPaths: user.enrolledPaths });
    }

    if (validPaths.map(p => String(p._id)).includes(String(pathId))) {
      return res.status(400).json({ error: 'Already enrolled in this pathway.' });
    }
    if (validPaths.length >= 3) {
      return res.status(400).json({ error: 'Maximum 3 active pathways allowed. Complete or unenroll from one to add another.' });
    }

    user.enrolledPaths = [...validPaths.map(p => p._id), pathId];
    // Set selectedPath to first enrolled if not set
    if (!user.selectedPath) {
      user.selectedPath = pathId;
    }
    await User.findByIdAndUpdate(req.user._id, { enrolledPaths: user.enrolledPaths, selectedPath: user.selectedPath });

    const updated = await User.findById(req.user._id).select('-password').populate('enrolledPaths').populate('selectedPath');
    res.json({ user: updated, message: 'Enrolled successfully!' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/users/unenroll-path/:pathId — unenroll from a pathway
router.delete('/unenroll-path/:pathId', auth, async (req, res) => {
  try {
    const { pathId } = req.params;
    const user = await User.findById(req.user._id);

    user.enrolledPaths = (user.enrolledPaths || []).filter(p => String(p) !== String(pathId));
    // Update selectedPath if we removed the active one
    if (String(user.selectedPath) === String(pathId)) {
      user.selectedPath = user.enrolledPaths.length > 0 ? user.enrolledPaths[0] : null;
    }
    await user.save();

    const updated = await User.findById(req.user._id).select('-password').populate('enrolledPaths').populate('selectedPath');
    res.json({ user: updated, message: 'Unenrolled successfully.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/users/learning-summary — aggregated dashboard data
router.get('/learning-summary', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('-password')
      .populate('enrolledPaths')
      .populate('selectedPath')
      .populate('lastLesson.pathId');
    // Filter out stale references (paths that were deleted by re-seeding)
    const validPaths = (user.enrolledPaths || []).filter(p => p != null && p._id);
    if (validPaths.length !== (user.enrolledPaths || []).length) {
      // Auto-repair: remove stale IDs from the user document
      user.enrolledPaths = validPaths.map(p => p._id);
      await User.findByIdAndUpdate(req.user._id, { enrolledPaths: user.enrolledPaths });
    }

    const enrolledIds = validPaths.map(p => p._id);

    // Get progress and course packs for all enrolled paths
    const [progressDocs, coursePacks] = await Promise.all([
      TutorialProgress.find({ user: req.user._id, careerPath: { $in: enrolledIds } }),
      CoursePack.find({ careerPath: { $in: enrolledIds } })
    ]);

    // Build pathway summaries
    const pathways = validPaths.map(path => {
      const pid = String(path._id);
      const progress = progressDocs.find(p => String(p.careerPath) === pid);
      const pack = coursePacks.find(p => String(p.careerPath) === pid);

      const totalLessons = pack ? pack.modules.reduce((s, m) => s + m.lessons.length, 0) : 0;
      const completedLessons = progress ? progress.completedLessons.length : 0;
      const completionPct = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;
      const moduleCount = pack ? pack.modules.length : 0;

      // Find current module (first incomplete)
      let currentModule = null;
      if (pack && pack.modules.length > 0) {
        if (!progress || progress.completedLessons.length === 0) {
          // No progress at all — current module is the first one
          currentModule = pack.modules[0].title;
        } else {
          for (const mod of pack.modules) {
            const modDone = mod.lessons.every(l => progress.completedLessons.includes(l.id));
            if (!modDone) {
              currentModule = mod.title;
              break;
            }
          }
        }
      }

      return {
        _id: path._id,
        name: path.name,
        description: path.description,
        totalLessons,
        completedLessons,
        completionPct,
        moduleCount,
        currentModule,
        hasCoursePack: !!pack
      };
    });

    // Continue learning data
    let continueLesson = null;
    if (user.lastLesson && user.lastLesson.pathId && user.lastLesson.lessonId) {
      const pathName = typeof user.lastLesson.pathId === 'object'
        ? user.lastLesson.pathId.name
        : user.enrolledPaths.find(p => String(p._id) === String(user.lastLesson.pathId))?.name || '';
      continueLesson = {
        pathId: user.lastLesson.pathId._id || user.lastLesson.pathId,
        pathName,
        lessonId: user.lastLesson.lessonId,
        lessonTitle: user.lastLesson.lessonTitle,
        moduleTitle: user.lastLesson.moduleTitle,
        accessedAt: user.lastLesson.accessedAt
      };
    }

    res.json({
      pathways,
      continueLesson,
      xp: user.xp || 0,
      streak: user.streak || { count: 0, lastActive: null },
      badges: user.badges || [],
      enrolledCount: user.enrolledPaths.length
    });
  } catch (err) {
    console.error('Learning summary error:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
