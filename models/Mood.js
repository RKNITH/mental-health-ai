import mongoose from 'mongoose';

const MoodSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  score: {
    type: Number,
    required: true,
    min: 1,
    max: 10
  },
  emotion: {
    type: String,
    required: true,
    enum: ['very_happy', 'happy', 'neutral', 'sad', 'very_sad', 'anxious', 'angry', 'stressed', 'calm', 'excited']
  },
  notes: {
    type: String,
    maxlength: 500,
    default: ''
  },
  activities: [{
    type: String
  }],
  aiInsight: {
    type: String,
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

MoodSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.models.Mood || mongoose.model('Mood', MoodSchema);
