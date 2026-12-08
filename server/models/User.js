const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['student', 'admin'], default: 'student' },
  selectedPath: { type: mongoose.Schema.Types.ObjectId, ref: 'CareerPath', default: null },
  enrolledPaths: {
    type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'CareerPath' }],
    default: [],
    validate: [arr => arr.length <= 3, 'Maximum 3 active pathways allowed']
  },
  fullname: { type: String, default: '' },
  phone: { type: String, default: '' },
  education: { type: String, default: '' },
  experience: { type: String, default: '' },
  skills: { type: String, default: '' },
  profilePhoto: { type: String, default: '' },
  profileCompleted: { type: Boolean, default: false },
  xp: { type: Number, default: 0 },
  streak: {
    count: { type: Number, default: 0 },
    lastActive: { type: Date, default: null }
  },
  badges: { type: [String], default: [] },
  lastLesson: {
    pathId: { type: mongoose.Schema.Types.ObjectId, ref: 'CareerPath', default: null },
    lessonId: { type: String, default: '' },
    lessonTitle: { type: String, default: '' },
    moduleTitle: { type: String, default: '' },
    accessedAt: { type: Date, default: null }
  }
}, { timestamps: true });

userSchema.pre('save', async function() {
  if (!this.isModified('password')) return;
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  } catch (err) {
    throw err;
  }
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
