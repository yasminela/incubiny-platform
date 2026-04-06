const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  projectHolderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  description: { type: String, default: '' },
  status: {
    type: String,
    enum: ['idea', 'development', 'presentation', 'validated', 'paused'],
    default: 'idea'
  },
  timeline: [{
    step: String,
    date: Date,
    completed: { type: Boolean, default: false },
    notes: String,
    order: Number
  }],
  technologies: [String],
  teamSize: { type: Number, default: 1 },
  startDate: { type: Date, default: Date.now },
  expectedEndDate: Date
}, { timestamps: true });

module.exports = mongoose.model('Project', projectSchema);