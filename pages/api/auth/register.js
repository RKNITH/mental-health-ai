import connectDB from '../../../lib/mongodb';
import User from '../../../models/User';
import { signToken } from '../../../lib/auth';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    await connectDB();

    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Saare fields fill karein - naam, email, aur password' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password kam se kam 6 characters ka hona chahiye' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ error: 'Yeh email already registered hai. Login karein!' });
    }

    const user = await User.create({ name, email, password });

    const token = signToken({ userId: user._id, email: user.email, name: user.name });

    return res.status(201).json({
      success: true,
      message: `Welcome ${name}! Account ban gaya 🎉`,
      token,
      user: { id: user._id, name: user.name, email: user.email }
    });

  } catch (error) {
    console.error('Register error:', error);
    if (error.code === 11000) {
      return res.status(400).json({ error: 'Yeh email already registered hai' });
    }
    return res.status(500).json({ error: 'Server error. Thodi der baad try karein' });
  }
}
