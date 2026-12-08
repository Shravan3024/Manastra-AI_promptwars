const express = require('express');
const { callGroq, extractJSON } = require('../utils/groq');
const careerSkills = require('../data/careerSkills');
const InterviewResult = require('../models/InterviewResult');
const auth = require('../middleware/auth');
const router = express.Router();

// Count filler words in text
function countFillers(text) {
  if (!text) return 0;
  const fillers = ['um', 'uh', 'like', 'you know', 'basically', 'actually', 'so yeah', 'i mean', 'kind of', 'sort of'];
  const lower = text.toLowerCase();
  let count = 0;
  fillers.forEach(f => {
    const regex = new RegExp(`\\b${f}\\b`, 'gi');
    const matches = lower.match(regex);
    if (matches) count += matches.length;
  });
  return count;
}

// POST /api/interviews/submit — advanced multi-dimension evaluation
router.post('/submit', auth, async (req, res) => {
  try {
    const { role, difficulty, questions, answers } = req.body;

    if (!role || !difficulty || !Array.isArray(questions) || !Array.isArray(answers) || questions.length !== answers.length) {
      return res.status(400).json({ error: 'Invalid payload' });
    }

    const skills = careerSkills[role] || '';

    let prompt = `You are a senior technical interviewer. Career: ${role}, Difficulty: ${difficulty}, Skills: ${skills}.

Evaluate each question-answer pair. Return STRICT JSON only.

For each result provide: question, answer, evaluation (2 sentences), score (0-10), technical (0-10), communication (0-10), clarity (0-10), confidence (0-10), problemSolving (0-10), completeness (0-10), idealAnswer (3 sentences), expectedConcepts (array of 3-4 strings), matchedConcepts (array of matched strings from answer), improvements (array of 2 tips).

Format:
{"results":[{"question":"...","answer":"...","evaluation":"...","score":5,"technical":5,"communication":5,"clarity":5,"confidence":5,"problemSolving":5,"completeness":5,"idealAnswer":"...","expectedConcepts":["a","b"],"matchedConcepts":["a"],"improvements":["tip1"]}],"overall_score":5,"suggestions":["tip1","tip2"],"progress_level":"Beginner"}

Questions:
`;

    questions.forEach((q, i) => {
      prompt += `Q${i+1}: ${q}\nA${i+1}: ${answers[i] || '(no answer)'}\n`;
    });

    const content = await callGroq([
      { role: 'system', content: 'Output ONLY valid JSON. No markdown.' },
      { role: 'user', content: prompt }
    ], { model: 'llama-3.1-8b-instant', maxTokens: 3000, temperature: 0.15 });

    const result = extractJSON(content);
    if (!result) {
      return res.status(500).json({ error: 'JSON parse error', raw: content });
    }

    const sessionId = `sess_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;

    // Helper: safely parse a score, with fallback derived from overall score
    const safeScore = (val, fallbackBase) => {
      const parsed = parseInt(val);
      if (!isNaN(parsed) && parsed > 0) return Math.min(10, parsed);
      // Derive from overall score with slight variation
      const base = parseInt(fallbackBase) || 3;
      return Math.max(1, Math.min(10, base + Math.floor(Math.random() * 3) - 1));
    };

    if (result.results) {
      for (let i = 0; i < result.results.length; i++) {
        const r = result.results[i];
        const userAns = answers[i] || '';
        const fillers = countFillers(userAns);
        const baseScore = parseInt(r.score) || 0;

        await InterviewResult.create({
          sessionId,
          user: req.user._id,
          jobRole: role,
          difficulty,
          question: r.question || questions[i] || '',
          userAnswer: userAns,
          aiFeedback: r.evaluation || '',
          aiScore: baseScore,
          technicalScore: safeScore(r.technical || r.technicalScore, baseScore),
          communicationScore: safeScore(r.communication || r.communicationScore, baseScore),
          clarityScore: safeScore(r.clarity || r.clarityScore, baseScore),
          confidenceScore: safeScore(r.confidence || r.confidenceScore, baseScore),
          problemSolvingScore: safeScore(r.problemSolving || r.problemSolvingScore, baseScore),
          completenessScore: safeScore(r.completeness || r.completenessScore, baseScore),
          idealAnswer: r.idealAnswer || r.ideal_answer || '',
          expectedConcepts: r.expectedConcepts || r.expected_concepts || [],
          matchedConcepts: r.matchedConcepts || r.matched_concepts || [],
          conceptMatchScore: (r.expectedConcepts || r.expected_concepts || []).length
            ? Math.round(((r.matchedConcepts || r.matched_concepts || []).length / (r.expectedConcepts || r.expected_concepts || []).length) * 100)
            : 0,
          fillerWords: fillers,
          improvements: r.improvements || []
        });
      }
    }

    res.json({
      session_id: sessionId,
      overall_score: result.overall_score || 0,
      suggestions: result.suggestions || [],
      progress_level: result.progress_level || '',
      communicationAnalysis: result.communicationAnalysis || '',
      results: result.results || []
    });
  } catch (err) {
    console.error('Interview Submit Error:', err);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/interviews/results/:sessionId
router.get('/results/:sessionId', auth, async (req, res) => {
  try {
    const rows = await InterviewResult.find({
      user: req.user._id,
      sessionId: req.params.sessionId
    }).sort({ createdAt: 1 });

    if (!rows.length) {
      return res.status(404).json({ error: 'Session not found' });
    }

    const n = rows.length;
    const sum = (field) => rows.reduce((a, r) => a + (r[field] || 0), 0);
    const avg = (field) => n ? Math.round((sum(field) / n) * 10) / 10 : 0;

    const overallAvg = avg('aiScore');
    const level = overallAvg >= 8 ? 'Advanced' : overallAvg >= 5 ? 'Intermediate' : 'Beginner';

    res.json({
      rows,
      avg: overallAvg,
      level,
      count: n,
      dimensions: {
        technical: avg('technicalScore'),
        communication: avg('communicationScore'),
        clarity: avg('clarityScore'),
        confidence: avg('confidenceScore'),
        problemSolving: avg('problemSolvingScore'),
        completeness: avg('completenessScore')
      },
      totalFillers: sum('fillerWords')
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/interviews/history
router.get('/history', auth, async (req, res) => {
  try {
    const results = await InterviewResult.aggregate([
      { $match: { user: req.user._id } },
      { $group: {
        _id: '$sessionId',
        jobRole: { $first: '$jobRole' },
        difficulty: { $first: '$difficulty' },
        avgScore: { $avg: '$aiScore' },
        count: { $sum: 1 },
        createdAt: { $first: '$createdAt' }
      }},
      { $sort: { createdAt: -1 } },
      { $limit: 20 }
    ]);

    res.json({ sessions: results });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
