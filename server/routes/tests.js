const express = require('express');
const AptitudeQuestion = require('../models/AptitudeQuestion');
const UserScore = require('../models/UserScore');
const CareerPath = require('../models/CareerPath');
const Skill = require('../models/Skill');
const { callGroq, extractJSON } = require('../utils/groq');
const auth = require('../middleware/auth');
const router = express.Router();

// GET /api/tests/questions/:pathId — adaptive ordering + AI generation fallback
router.get('/questions/:pathId', auth, async (req, res) => {
  try {
    let questions = await AptitudeQuestion.find({ careerPath: req.params.pathId });

    // If no seeded questions, generate them via AI
    if (questions.length === 0) {
      const path = await CareerPath.findById(req.params.pathId);
      const skills = await Skill.find({ careerPath: req.params.pathId }).sort({ weight: -1 }).limit(8);
      const pathName = path?.name || 'General';
      const skillNames = skills.map(s => s.skillName).join(', ') || pathName;

      const prompt = `Generate exactly 15 multiple choice aptitude questions for "${pathName}".
Skills: ${skillNames}. Return STRICT JSON:
{"questions":[{"question":"...","optionA":"...","optionB":"...","optionC":"...","optionD":"...","correctOption":"A"}]}
Mix technical + logical. correctOption is A/B/C/D. Cover different skills.`;

      const content = await callGroq([
        { role: 'system', content: 'Output ONLY valid JSON. No markdown.' },
        { role: 'user', content: prompt }
      ], { model: 'llama-3.1-8b-instant', maxTokens: 3000, temperature: 0.3 });

      const parsed = extractJSON(content);
      if (parsed?.questions?.length > 0) {
        const docs = parsed.questions.map(q => ({
          careerPath: req.params.pathId,
          question: q.question,
          optionA: q.optionA,
          optionB: q.optionB,
          optionC: q.optionC,
          optionD: q.optionD,
          correctOption: q.correctOption || 'A'
        }));
        questions = await AptitudeQuestion.insertMany(docs);
        console.log(`✅ Generated ${questions.length} aptitude questions for ${pathName}`);
      }
    }

    // Adaptive ordering from weak topics
    let weakTopics = [];
    try {
      const lastScore = await UserScore.findOne({
        user: req.user._id, careerPath: req.params.pathId
      }).sort({ createdAt: -1 });
      if (lastScore?.weakTopics) {
        weakTopics = lastScore.weakTopics.split(',').map(t => t.trim().toLowerCase()).filter(Boolean);
      }
    } catch { }

    let sanitized = questions.map(q => ({
      _id: q._id, question: q.question,
      optionA: q.optionA, optionB: q.optionB, optionC: q.optionC, optionD: q.optionD
    }));

    if (weakTopics.length > 0) {
      const isWeak = (q) => weakTopics.some(t => q.question.toLowerCase().includes(t));
      sanitized = [...sanitized.filter(isWeak), ...sanitized.filter(q => !isWeak(q))];
    }

    res.json({ questions: sanitized, total: sanitized.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/tests/submit
router.post('/submit', auth, async (req, res) => {
  try {
    const { careerPathId, answers } = req.body;
    if (!careerPathId || !Array.isArray(answers)) {
      return res.status(400).json({ error: 'Invalid payload' });
    }

    const questionIds = answers.map(a => a.questionId);
    const questions = await AptitudeQuestion.find({ _id: { $in: questionIds } });
    const correctMap = {};
    questions.forEach(q => { correctMap[q._id.toString()] = q.correctOption; });

    let score = 0;
    const weakTopics = [];
    answers.forEach((a, i) => {
      if (a.selected === correctMap[a.questionId]) score++;
      else weakTopics.push(`Q${i + 1}`);
    });

    const total = answers.length;
    const userScore = await UserScore.create({
      user: req.user._id, careerPath: careerPathId,
      score, total, weakTopics: weakTopics.join(', ')
    });

    res.json({
      scoreId: userScore._id, score, total,
      weakTopics: weakTopics.join(', '),
      percentage: total > 0 ? Math.round((score / total) * 100 * 10) / 10 : 0
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/tests/results
router.get('/results', auth, async (req, res) => {
  try {
    const results = await UserScore.find({ user: req.user._id })
      .populate('careerPath').sort({ createdAt: -1 }).limit(20);
    res.json({ results });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/tests/results/:id
router.get('/results/:id', auth, async (req, res) => {
  try {
    const result = await UserScore.findOne({ _id: req.params.id, user: req.user._id })
      .populate('careerPath');
    if (!result) return res.status(404).json({ error: 'Result not found' });

    const skills = await Skill.find({ careerPath: result.careerPath._id })
      .sort({ weight: -1 }).limit(8);
    res.json({ result, skills });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
