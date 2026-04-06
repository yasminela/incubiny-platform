const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  projectName: { type: String, required: true },
  holderName: { type: String, required: true },
  holderEmail: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, default: '' },
  documents: [{
    fileName: String,
    fileUrl: String,
    uploadedAt: Date,
    fileType: String,
    fileSize: Number
  }],
  status: { 
    type: String, 
    enum: ['pending', 'submitted', 'validated', 'rejected'], 
    default: 'pending' 
  },
  feedback: { type: String, default: '' },
  rejectionReason: { type: String, default: '' },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  newEndDate: { type: Date },
  submittedAt: Date,
  validatedAt: Date,
  validatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Task', taskSchema);