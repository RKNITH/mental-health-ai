import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name required hai'],
    trim: true,
    maxlength: [50, 'Name 50 characters se zyada nahi ho sakta']
  },
  email: {
    type: String,
    required: [true, 'Email required hai'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Valid email daalein']
  },
  password: {
    type: String,
    required: [true, 'Password required hai'],
    minlength: [6, 'Password kam se kam 6 characters ka hona chahiye'],
    select: false
  },
  avatar: {
    type: String,
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Fixed: return promise instead of using next callback
UserSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
});

UserSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

export default mongoose.models.User || mongoose.model('User', UserSchema);