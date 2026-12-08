const express = require('express');
const User = require('../models/User');
const UserScore = require('../models/UserScore');
const CareerPath = require('../models/CareerPath');
const InterviewResult = require('../models/InterviewResult');
const Tutorial = require('../models/Tutorial');
const TutorialProgress = require('../models/TutorialProgress');
const AuditLog = require('../models/AuditLog');
const auth = require('../middleware/auth');
const admin = require('../middleware/adminAuth');
const router = express.Router();

// ─── Helper: log admin action ─────────────────────────────────────────────
async function logAction(userId, action, target = '', details = '', ip = '') {
  try { await AuditLog.create({ user: userId, action, target, details, ip }); } catch {}
}

// ═══════════════════════════════════════════════════════════════════════════
// GET /api/admin/stats — Real-time dashboard metric cards
// ═══════════════════════════════════════════════════════════════════════════
router.get('/stats', auth, admin, async (req, res) => {
  try {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekAgo = new Date(now - 7 * 24 * 60 * 60 * 1000);

    const [
      totalStudents, totalAdmins,
      studentsToday, studentsWeek,
      testsTotal, testsToday,
      interviewsTotal, interviewsToday,
      totalCareers, totalTutorials
    ] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'admin' }),
      User.countDocuments({ role: 'student', createdAt: { $gte: todayStart } }),
      User.countDocuments({ role: 'student', createdAt: { $gte: weekAgo } }),
      UserScore.countDocuments(),
      UserScore.countDocuments({ createdAt: { $gte: todayStart } }),
      InterviewResult.distinct('sessionId').then(s => s.length),
      InterviewResult.distinct('sessionId', { createdAt: { $gte: todayStart } }).then(s => s.length),
      CareerPath.countDocuments(),
      Tutorial.countDocuments(),
    ]);

    // Average readiness score
    const avgResult = await UserScore.aggregate([
      { $project: { pct: { $cond: [{ $eq: ['$total', 0] }, 0, { $multiply: [{ $divide: ['$score', '$total'] }, 100] }] } } },
      { $group: { _id: null, avg: { $avg: '$pct' } } }
    ]);
    const avgReadiness = avgResult.length ? Math.round(avgResult[0].avg) : 0;

    // Resume analyses (approximated from users who have profileCompleted)
    const resumeAnalyses = await User.countDocuments({ profileCompleted: true });

    res.json({
      totalStudents, totalAdmins, studentsToday, studentsWeek,
      testsTotal, testsToday,
      interviewsTotal, interviewsToday,
      totalCareers, totalTutorials,
      avgReadiness, resumeAnalyses
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// GET /api/admin/analytics — Enhanced analytics data
// ═══════════════════════════════════════════════════════════════════════════
router.get('/analytics', auth, admin, async (req, res) => {
  try {
    // Per career path stats
    const careers = await CareerPath.find().sort({ createdAt: 1 });
    const pathStats = [];
    for (const c of careers) {
      const avgRes = await UserScore.aggregate([
        { $match: { careerPath: c._id } },
        { $project: { pct: { $cond: [{ $eq: ['$total', 0] }, 0, { $multiply: [{ $divide: ['$score', '$total'] }, 100] }] } } },
        { $group: { _id: null, avg: { $avg: '$pct' } } }
      ]);
      const userCount = await User.countDocuments({ selectedPath: c._id });
      pathStats.push({
        _id: c._id, name: c.name,
        avgScore: avgRes.length ? Math.round(avgRes[0].avg * 10) / 10 : 0,
        userCount
      });
    }

    // Top weak topics
    const allScores = await UserScore.find({ weakTopics: { $ne: '' } }).select('weakTopics');
    const counter = {};
    allScores.forEach(s => {
      s.weakTopics.split(',').map(t => t.trim().toLowerCase()).filter(Boolean)
        .forEach(p => { counter[p] = (counter[p] || 0) + 1; });
    });
    const topWeak = Object.entries(counter).sort((a, b) => b[1] - a[1]).slice(0, 15);

    // Score distribution (for histogram)
    const scoreDistribution = await UserScore.aggregate([
      { $project: { pct: { $cond: [{ $eq: ['$total', 0] }, 0, { $multiply: [{ $divide: ['$score', '$total'] }, 100] }] } } },
      { $bucket: { groupBy: '$pct', boundaries: [0, 20, 40, 60, 80, 100, 101], default: 'other', output: { count: { $sum: 1 } } } }
    ]);

    // Test trend (last 14 days)
    const twoWeeksAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);
    const testTrend = await UserScore.aggregate([
      { $match: { createdAt: { $gte: twoWeeksAgo } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 }, avgScore: { $avg: { $cond: [{ $eq: ['$total', 0] }, 0, { $multiply: [{ $divide: ['$score', '$total'] }, 100] }] } } } },
      { $sort: { _id: 1 } }
    ]);

    // Latest tests
    const latestTests = await UserScore.find()
      .populate('user', 'name email')
      .populate('careerPath', 'name')
      .sort({ createdAt: -1 }).limit(20);

    // Interview performance trend
    const interviewTrend = await InterviewResult.aggregate([
      { $match: { createdAt: { $gte: twoWeeksAgo } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, avgScore: { $avg: '$aiScore' }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    res.json({ pathStats, topWeak, scoreDistribution, testTrend, latestTests, interviewTrend });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// GET /api/admin/students — Paginated student list
// ═══════════════════════════════════════════════════════════════════════════
router.get('/students', auth, admin, async (req, res) => {
  try {
    const { page = 1, limit = 20, search = '', path: pathId } = req.query;
    const query = { role: 'student' };
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    if (pathId) query.selectedPath = pathId;

    const total = await User.countDocuments(query);
    const students = await User.find(query)
      .select('-password')
      .populate('selectedPath', 'name')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    // Enrich with latest score
    const enriched = await Promise.all(students.map(async (s) => {
      const latestScore = await UserScore.findOne({ user: s._id }).sort({ createdAt: -1 });
      const interviewCount = await InterviewResult.distinct('sessionId', { user: s._id }).then(arr => arr.length);
      return {
        ...s.toObject(),
        latestScore: latestScore ? { score: latestScore.score, total: latestScore.total, pct: latestScore.total > 0 ? Math.round((latestScore.score / latestScore.total) * 100) : 0 } : null,
        interviewCount
      };
    }));

    res.json({ students: enriched, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// GET /api/admin/students/:id — Full student detail
// ═══════════════════════════════════════════════════════════════════════════
router.get('/students/:id', auth, admin, async (req, res) => {
  try {
    const student = await User.findById(req.params.id).select('-password').populate('selectedPath', 'name');
    if (!student) return res.status(404).json({ error: 'Student not found' });

    const scores = await UserScore.find({ user: student._id }).populate('careerPath', 'name').sort({ createdAt: -1 });
    const interviews = await InterviewResult.find({ user: student._id }).sort({ createdAt: -1 }).limit(50);

    // Group interviews by session
    const sessMap = {};
    interviews.forEach(i => {
      if (!sessMap[i.sessionId]) sessMap[i.sessionId] = { sessionId: i.sessionId, jobRole: i.jobRole, difficulty: i.difficulty, questions: [], avgScore: 0, date: i.createdAt };
      sessMap[i.sessionId].questions.push(i);
    });
    const sessions = Object.values(sessMap).map(s => {
      s.avgScore = s.questions.length > 0 ? Math.round(s.questions.reduce((a, q) => a + q.aiScore, 0) / s.questions.length * 10) / 10 : 0;
      return s;
    });

    res.json({ student, scores, sessions });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// GET /api/admin/interviews — All interview sessions
// ═══════════════════════════════════════════════════════════════════════════
router.get('/interviews', auth, admin, async (req, res) => {
  try {
    const { page = 1, limit = 20, role: jobRole } = req.query;
    const match = {};
    if (jobRole) match.jobRole = { $regex: jobRole, $options: 'i' };

    const pipeline = [
      { $match: match },
      { $group: {
        _id: '$sessionId',
        user: { $first: '$user' }, jobRole: { $first: '$jobRole' }, difficulty: { $first: '$difficulty' },
        avgScore: { $avg: '$aiScore' }, questionCount: { $sum: 1 },
        avgTechnical: { $avg: '$technicalScore' }, avgConfidence: { $avg: '$confidenceScore' },
        date: { $max: '$createdAt' }
      }},
      { $sort: { date: -1 } },
      { $skip: (page - 1) * limit },
      { $limit: Number(limit) }
    ];

    const sessions = await InterviewResult.aggregate(pipeline);

    // Populate user names
    const userIds = [...new Set(sessions.map(s => s.user))];
    const users = await User.find({ _id: { $in: userIds } }).select('name email');
    const userMap = {};
    users.forEach(u => { userMap[u._id.toString()] = u; });
    sessions.forEach(s => { s.userName = userMap[s.user?.toString()]?.name || '—'; s.userEmail = userMap[s.user?.toString()]?.email || ''; });

    const totalPipeline = [{ $match: match }, { $group: { _id: '$sessionId' } }, { $count: 'total' }];
    const totalResult = await InterviewResult.aggregate(totalPipeline);
    const total = totalResult.length > 0 ? totalResult[0].total : 0;

    res.json({ sessions, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// GET /api/admin/content — Tutorials with engagement stats
// ═══════════════════════════════════════════════════════════════════════════
router.get('/content', auth, admin, async (req, res) => {
  try {
    const tutorials = await Tutorial.find().sort({ createdAt: -1 });
    const enriched = await Promise.all(tutorials.map(async (t) => {
      const enrollCount = await TutorialProgress.countDocuments({ tutorial: t._id });
      const completedCount = await TutorialProgress.countDocuments({ tutorial: t._id, completed: true });
      return { ...t.toObject(), enrollCount, completedCount };
    }));
    res.json({ tutorials: enriched });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// GET /api/admin/audit-log — Admin activity log
// ═══════════════════════════════════════════════════════════════════════════
router.get('/audit-log', auth, admin, async (req, res) => {
  try {
    const { page = 1, limit = 30 } = req.query;
    const total = await AuditLog.countDocuments();
    const logs = await AuditLog.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));
    res.json({ logs, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// GET /api/admin/system — System health
// ═══════════════════════════════════════════════════════════════════════════
router.get('/system', auth, admin, async (req, res) => {
  try {
    const mongoose = require('mongoose');
    const dbStats = await mongoose.connection.db.stats();
    const collections = await mongoose.connection.db.listCollections().toArray();

    res.json({
      uptime: process.uptime(),
      memoryUsage: process.memoryUsage(),
      nodeVersion: process.version,
      dbName: mongoose.connection.name,
      dbCollections: collections.length,
      dbSize: dbStats.dataSize,
      dbStorageSize: dbStats.storageSize,
      dbObjects: dbStats.objects,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
