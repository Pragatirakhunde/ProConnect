import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  description: {
    type: String,
    required: true,
    maxlength: 2000
  },
  category: {
    type: String,
    required: true,
    enum: ['freelance', 'startup', 'open-source', 'collaboration', 'other']
  },
  skillsNeeded: [{
    type: String,
    trim: true
  }],
  teamSize: {
    current: { type: Number, default: 1 },
    target: { type: Number, required: true }
  },
  duration: {
    type: String,
    enum: ['short-term', 'medium-term', 'long-term', 'ongoing']
  },
  commitment: {
    type: String,
    enum: ['part-time', 'full-time', 'flexible']
  },
  creator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  collaborators: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    role: String,
    joinedAt: { type: Date, default: Date.now }
  }],
  status: {
    type: String,
    enum: ['recruiting', 'in-progress', 'completed', 'on-hold'],
    default: 'recruiting'
  },
  tags: [String],
  isActive: {
    type: Boolean,
    default: true
  },
  viewCount: {
    type: Number,
    default: 0
  },
  interestedUsers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }]
}, {
  timestamps: true
});

// Indexes
projectSchema.index({ title: 'text', description: 'text', tags: 'text' });
projectSchema.index({ creator: 1, createdAt: -1 });
projectSchema.index({ category: 1, status: 1 });

const Project = mongoose.model('Project', projectSchema);

export default Project;