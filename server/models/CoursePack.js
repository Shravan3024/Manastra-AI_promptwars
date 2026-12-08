const mongoose = require('mongoose');

const lessonSchema = new mongoose.Schema({
  id: { type: String, required: true },
  title: { type: String, required: true },
  videoUrl: { type: String, required: true },
  duration: { type: String, default: '' },
  description: { type: String, default: '' }
}, { _id: false });

const moduleSchema = new mongoose.Schema({
  title: { type: String, required: true },
  skill: { type: String, default: '' },
  lessons: [lessonSchema]
}, { _id: false });

const coursePackSchema = new mongoose.Schema({
  careerPath: { type: mongoose.Schema.Types.ObjectId, ref: 'CareerPath', required: true, unique: true },
  modules: [moduleSchema]
}, { timestamps: true });

module.exports = mongoose.model('CoursePack', coursePackSchema);
