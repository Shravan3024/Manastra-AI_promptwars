const mongoose = require('mongoose');

const tutorialProgressSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  careerPath: { type: mongoose.Schema.Types.ObjectId, ref: 'CareerPath', required: true },
  completedLessons: [{ type: String }]
}, { timestamps: true });

// Compound index — one progress doc per user per path
tutorialProgressSchema.index({ user: 1, careerPath: 1 }, { unique: true });

module.exports = mongoose.model('TutorialProgress', tutorialProgressSchema);
