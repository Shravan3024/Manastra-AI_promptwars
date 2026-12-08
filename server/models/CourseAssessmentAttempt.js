const mongoose = require('mongoose');

const courseAssessmentAttemptSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  careerPath: { type: mongoose.Schema.Types.ObjectId, ref: 'CareerPath', required: true },
  attempts: [{
    score: { type: Number, required: true },
    total: { type: Number, default: 40 },
    passed: { type: Boolean, required: true },
    answers: [{ type: Number }],
    attemptedAt: { type: Date, default: Date.now }
  }],
  activeQuestions: [{
    q: String,
    options: [String],
    correct: Number
  }],
  passed: { type: Boolean, default: false },
  locked: { type: Boolean, default: false } // true when 3 attempts exhausted
}, { timestamps: true });

courseAssessmentAttemptSchema.index({ user: 1, careerPath: 1 }, { unique: true });

module.exports = mongoose.model('CourseAssessmentAttempt', courseAssessmentAttemptSchema);
