const express = require('express');
const Tutorial = require('../models/Tutorial');
const CoursePack = require('../models/CoursePack');
const TutorialProgress = require('../models/TutorialProgress');
const Skill = require('../models/Skill');
const CareerPath = require('../models/CareerPath');
const { callGroq, extractJSON } = require('../utils/groq');
const auth = require('../middleware/auth');
const admin = require('../middleware/adminAuth');
const router = express.Router();

// GET /api/tutorials/course-pack/:pathId — get or generate course pack
router.get('/course-pack/:pathId', auth, async (req, res) => {
  try {
    const pathId = req.params.pathId;

    // Check cache first
    let pack = await CoursePack.findOne({ careerPath: pathId });
    if (pack) {
      return res.json({ coursePack: pack, source: 'cache' });
    }

    // No cached pack — generate via AI
    const career = await CareerPath.findById(pathId);
    if (!career) return res.status(404).json({ error: 'Career path not found' });

    const skills = await Skill.find({ careerPath: pathId }).sort({ weight: -1 });
    const skillNames = skills.map(s => s.skillName);

    const prompt = `
You are an expert course curriculum designer.
Create a structured learning course pack for the career: "${career.name}".
The course should cover these skills: ${skillNames.join(', ')}.

For EACH skill, create a module with 3-4 video lessons.
Each lesson must have a real, working YouTube video URL related to the topic.
Use popular educational YouTube channels (freeCodeCamp, Traversy Media, The Net Ninja, Programming with Mosh, Fireship, Corey Schafer, Academind, Web Dev Simplified).

Return STRICT JSON in this exact format:
{
  "modules": [
    {
      "title": "Module 1: Skill Name",
      "skill": "Skill Name",
      "lessons": [
        {
          "id": "m1l1",
          "title": "Lesson title",
          "videoUrl": "https://www.youtube.com/watch?v=REAL_VIDEO_ID",
          "duration": "45 min",
          "description": "Brief description of what this lesson covers"
        }
      ]
    }
  ]
}
`;

    const content = await callGroq([
      { role: 'system', content: 'You output ONLY strict JSON, nothing else.' },
      { role: 'user', content: prompt }
    ], { temperature: 0.3, maxTokens: 2000 });

    const parsed = extractJSON(content);

    if (parsed && parsed.modules && parsed.modules.length > 0) {
      // Cache it
      pack = await CoursePack.create({
        careerPath: pathId,
        modules: parsed.modules
      });
      return res.json({ coursePack: pack, source: 'ai' });
    }

    res.status(500).json({ error: 'Failed to generate course pack', raw: content });
  } catch (err) {
    console.error('Course Pack Error:', err);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/tutorials/progress/:pathId — get user's progress
router.get('/progress/:pathId', auth, async (req, res) => {
  try {
    const progress = await TutorialProgress.findOne({
      user: req.user._id,
      careerPath: req.params.pathId
    });
    res.json({ completedLessons: progress?.completedLessons || [] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/tutorials/progress — toggle lesson completion
router.post('/progress', auth, async (req, res) => {
  try {
    const { pathId, lessonId } = req.body;
    if (!pathId || !lessonId) {
      return res.status(400).json({ error: 'pathId and lessonId are required' });
    }

    let progress = await TutorialProgress.findOne({
      user: req.user._id,
      careerPath: pathId
    });

    if (!progress) {
      progress = await TutorialProgress.create({
        user: req.user._id,
        careerPath: pathId,
        completedLessons: [lessonId]
      });
    } else {
      const idx = progress.completedLessons.indexOf(lessonId);
      if (idx === -1) {
        progress.completedLessons.push(lessonId);
      } else {
        progress.completedLessons.splice(idx, 1);
      }
      await progress.save();
    }

    res.json({ completedLessons: progress.completedLessons });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== ASSESSMENT ENDPOINTS ====================

// GET /api/tutorials/assessment/status/:pathId — get attempt status
router.get('/assessment/status/:pathId', auth, async (req, res) => {
  try {
    const CourseAssessmentAttempt = require('../models/CourseAssessmentAttempt');
    const attempt = await CourseAssessmentAttempt.findOne({
      user: req.user._id,
      careerPath: req.params.pathId
    });
    res.json({
      passed: attempt?.passed || false,
      locked: attempt?.locked || false,
      attemptsUsed: attempt?.attempts?.length || 0,
      maxAttempts: 3,
      attempts: (attempt?.attempts || []).map(a => ({
        score: a.score,
        total: a.total,
        passed: a.passed,
        attemptedAt: a.attemptedAt
      }))
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/tutorials/assessment/questions/:pathId — generate 40 MCQ questions
router.get('/assessment/questions/:pathId', auth, async (req, res) => {
  try {
    const CourseAssessmentAttempt = require('../models/CourseAssessmentAttempt');
    const pathId = req.params.pathId;

    // Check if locked
    const attempt = await CourseAssessmentAttempt.findOne({ user: req.user._id, careerPath: pathId });
    if (attempt?.locked) {
      return res.status(403).json({ error: 'All 3 attempts exhausted. Please retake the course.' });
    }
    if (attempt?.passed) {
      return res.status(400).json({ error: 'Assessment already passed.' });
    }

    const career = await CareerPath.findById(pathId);
    if (!career) return res.status(404).json({ error: 'Career path not found' });

    const skills = await Skill.find({ careerPath: pathId }).sort({ weight: -1 });
    const skillNames = skills.map(s => s.skillName);

    const prompt = `Generate exactly 40 multiple-choice questions for assessing a student who completed a "${career.name}" course covering: ${skillNames.join(', ')}.

Requirements:
- 40 questions total, distribute evenly across the skills
- Each question has exactly 4 options (A, B, C, D)
- Only one correct answer per question
- Mix difficulty: 40% easy, 40% medium, 20% hard
- Questions should test practical knowledge, not just definitions

Return STRICT JSON array:
[
  {
    "q": "Question text?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correct": 0
  }
]
Where "correct" is the 0-based index of the right answer.
Return ONLY the JSON array, nothing else.`;

    let questions;
    try {
      const content = await callGroq([
        { role: 'system', content: 'You output ONLY strict JSON arrays. No markdown, no explanation.' },
        { role: 'user', content: prompt }
      ], { model: 'llama-3.1-8b-instant', temperature: 0.4, maxTokens: 4000 });
      questions = extractJSON(content);
    } catch (apiErr) {
      console.warn("Groq API failed for assessment, using fallback questions:", apiErr.message);
      const { questionsBySkill, genericTechQuestions } = require('../utils/fallbackQuestions');
      let gatheredQuestions = [];
      for (const skillName of skillNames) {
        const matchingCategory = Object.keys(questionsBySkill).find(k => skillName.toLowerCase().includes(k.toLowerCase()) || k.toLowerCase().includes(skillName.toLowerCase()));
        if (matchingCategory) {
          gatheredQuestions = [...gatheredQuestions, ...questionsBySkill[matchingCategory]];
        }
      }
      gatheredQuestions = gatheredQuestions.sort(() => 0.5 - Math.random());
      if (gatheredQuestions.length >= 40) {
        questions = gatheredQuestions.slice(0, 40);
      } else {
        let paddingNeeded = 40 - gatheredQuestions.length;
        let paddingQuestions = [];
        let availableGeneric = [...genericTechQuestions].sort(() => 0.5 - Math.random());
        while (paddingNeeded > 0) {
          if (availableGeneric.length > 0) {
            paddingQuestions.push(availableGeneric.pop());
            paddingNeeded--;
          } else {
            paddingQuestions.push(gatheredQuestions[Math.floor(Math.random() * gatheredQuestions.length)]);
            paddingNeeded--;
          }
        }
        questions = [...gatheredQuestions, ...paddingQuestions];
      }
      questions = questions.sort(() => 0.5 - Math.random());
    }

    if (Array.isArray(questions) && questions.length >= 20) {
      const final = questions.slice(0, 40);
      
      // Save the generated questions securely in the database for evaluation later
      if (!attempt) {
        await CourseAssessmentAttempt.create({
          user: req.user._id,
          careerPath: pathId,
          activeQuestions: final
        });
      } else {
        attempt.activeQuestions = final;
        await attempt.save();
      }

      // Send questions to client WITHOUT the 'correct' index
      res.json({ questions: final.map(q => ({ q: q.q, options: q.options })), total: final.length });
    } else {
      res.status(500).json({ error: 'Failed to generate assessment questions' });
    }
  } catch (err) {
    console.error('Assessment Generation Error:', err);
    res.status(500).json({ error: err.message });
  }
});

// POST /api/tutorials/assessment/submit — submit answers
router.post('/assessment/submit', auth, async (req, res) => {
  try {
    const CourseAssessmentAttempt = require('../models/CourseAssessmentAttempt');
    const { pathId, answers } = req.body;
    // answers: array of selected indices

    if (!pathId || !answers) {
      return res.status(400).json({ error: 'pathId and answers are required' });
    }

    // Check attempt status
    let attempt = await CourseAssessmentAttempt.findOne({ user: req.user._id, careerPath: pathId });
    if (!attempt || !attempt.activeQuestions || attempt.activeQuestions.length === 0) {
      return res.status(400).json({ error: 'No active assessment found. Please start the assessment first.' });
    }
    
    if (attempt.passed) {
      return res.status(400).json({ error: 'Already passed' });
    }
    if (attempt.locked) {
      return res.status(403).json({ error: 'All attempts exhausted. Retake course.' });
    }
    if (attempt.attempts.length >= 3) {
      return res.status(403).json({ error: 'All attempts exhausted.' });
    }

    // Score securely against activeQuestions stored in DB
    let score = 0;
    const total = attempt.activeQuestions.length;
    const serverQuestions = attempt.activeQuestions;
    
    for (let i = 0; i < total; i++) {
      // Handle answers array format from frontend
      if (answers[i] === serverQuestions[i].correct) {
        score++;
      }
    }
    const passed = score >= Math.ceil(total * 0.7);

    const attemptRecord = { score, total, passed, answers, attemptedAt: new Date() };

    attempt.attempts.push(attemptRecord);
    if (passed) attempt.passed = true;
    await attempt.save();

    // If 3 attempts used and still not passed → lock + reset progress
    if (!attempt.passed && attempt.attempts.length >= 3) {
      attempt.locked = true;
      attempt.activeQuestions = []; // clear questions on lock
      await attempt.save();

      // Reset tutorial progress
      await TutorialProgress.deleteOne({ user: req.user._id, careerPath: pathId });
    }

    res.json({
      score,
      total,
      passed,
      attemptsUsed: attempt.attempts.length,
      maxAttempts: 3,
      locked: attempt.locked || false,
      message: passed
        ? 'Congratulations! You passed the assessment! 🎉'
        : attempt.locked
          ? 'All 3 attempts exhausted. Your course progress has been reset. Please retake the course.'
          : `You scored ${score}/${total}. You need ${Math.ceil(total * 0.7)} to pass. ${3 - attempt.attempts.length} attempt(s) remaining.`
    });
  } catch (err) {
    console.error('Assessment Submit Error:', err);
    res.status(500).json({ error: err.message });
  }
});

// POST /api/tutorials/assessment/reset/:pathId — unlock after retaking course
router.post('/assessment/reset/:pathId', auth, async (req, res) => {
  try {
    const CourseAssessmentAttempt = require('../models/CourseAssessmentAttempt');
    await CourseAssessmentAttempt.deleteOne({ user: req.user._id, careerPath: req.params.pathId });
    res.json({ message: 'Assessment reset. You can retake after completing the course.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/tutorials/:pathId — legacy: get seeded tutorials
router.get('/:pathId', async (req, res) => {
  try {
    const tutorials = await Tutorial.find({ careerPath: req.params.pathId });
    res.json({ tutorials });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/tutorials (admin)
router.post('/', auth, admin, async (req, res) => {
  try {
    const { careerPathId, title, url, summary } = req.body;
    const tutorial = await Tutorial.create({
      careerPath: careerPathId,
      title,
      url,
      summary
    });
    res.status(201).json({ tutorial });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/tutorials/:id (admin)
router.delete('/:id', auth, admin, async (req, res) => {
  try {
    await Tutorial.findByIdAndDelete(req.params.id);
    res.json({ message: 'Tutorial deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/tutorials/track-activity — log lesson access, update XP/streak/badges
router.post('/track-activity', auth, async (req, res) => {
  try {
    const { pathId, lessonId, lessonTitle, moduleTitle, action } = req.body;
    const User = require('../models/User');
    const user = await User.findById(req.user._id);

    // Update last lesson
    user.lastLesson = {
      pathId,
      lessonId,
      lessonTitle: lessonTitle || '',
      moduleTitle: moduleTitle || '',
      accessedAt: new Date()
    };

    // XP and streak for lesson completion
    if (action === 'complete') {
      user.xp = (user.xp || 0) + 10;

      // Check if a full module is now complete
      const pack = await CoursePack.findOne({ careerPath: pathId });
      const progress = await TutorialProgress.findOne({ user: req.user._id, careerPath: pathId });
      if (pack && progress) {
        for (const mod of pack.modules) {
          const allDone = mod.lessons.every(l => progress.completedLessons.includes(l.id));
          if (allDone && !user.badges.includes(`module_${mod.title}`)) {
            user.xp += 50;
            user.badges.push(`module_${mod.title}`);
          }
        }
        // Check full path completion
        const totalLessons = pack.modules.reduce((s, m) => s + m.lessons.length, 0);
        if (progress.completedLessons.length >= totalLessons && !user.badges.includes(`path_complete_${pathId}`)) {
          user.xp += 100;
          user.badges.push(`path_complete_${pathId}`);
        }
      }

      // Streak
      const now = new Date();
      const lastActive = user.streak?.lastActive ? new Date(user.streak.lastActive) : null;
      if (lastActive) {
        const diffHours = (now - lastActive) / (1000 * 60 * 60);
        if (diffHours >= 20 && diffHours <= 48) {
          user.streak.count = (user.streak.count || 0) + 1;
        } else if (diffHours > 48) {
          user.streak.count = 1;
        }
      } else {
        user.streak = { count: 1, lastActive: now };
      }
      user.streak.lastActive = now;

      // Auto-award badges
      if (!user.badges.includes('first_steps') && user.xp >= 10) {
        user.badges.push('first_steps');
      }
      if (!user.badges.includes('streak_3') && user.streak.count >= 3) {
        user.badges.push('streak_3');
      }
      if (!user.badges.includes('streak_7') && user.streak.count >= 7) {
        user.badges.push('streak_7');
      }
      if (!user.badges.includes('xp_500') && user.xp >= 500) {
        user.badges.push('xp_500');
      }
      if (!user.badges.includes('path_pioneer') && user.enrolledPaths.length >= 3) {
        user.badges.push('path_pioneer');
      }
    }

    await user.save();
    res.json({ xp: user.xp, streak: user.streak, badges: user.badges });
  } catch (err) {
    console.error('Track activity error:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
