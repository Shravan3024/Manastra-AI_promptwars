const mongoose = require('mongoose');

const interviewResultSchema = new mongoose.Schema({
  sessionId: { type: String, required: true, index: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  jobRole: { type: String, required: true },
  difficulty: { type: String, required: true },
  question: { type: String, required: true },
  userAnswer: { type: String, default: '' },
  aiFeedback: { type: String, default: '' },
  aiScore: { type: Number, default: 0 },

  // 6-dimension scoring
  technicalScore: { type: Number, default: 0 },
  communicationScore: { type: Number, default: 0 },
  clarityScore: { type: Number, default: 0 },
  confidenceScore: { type: Number, default: 0 },
  problemSolvingScore: { type: Number, default: 0 },
  completenessScore: { type: Number, default: 0 },

  // Ideal answer & concept matching
  idealAnswer: { type: String, default: '' },
  expectedConcepts: [{ type: String }],
  matchedConcepts: [{ type: String }],
  conceptMatchScore: { type: Number, default: 0 },

  // Communication analysis
  fillerWords: { type: Number, default: 0 },
  improvements: [{ type: String }]
}, { timestamps: true });

module.exports = mongoose.model('InterviewResult', interviewResultSchema);
