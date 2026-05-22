import connectDB from '../../../lib/mongodb';
import User from '../../../models/User';
import { authMiddleware } from '../../../lib/auth';

async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    await connectDB();
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ error: 'User nahi mila' });
    }
    return res.status(200).json({
      user: { id: user._id, name: user.name, email: user.email, createdAt: user.createdAt }
    });
  } catch (error) {
    return res.status(500).json({ error: 'Server error' });
  }
}

export default authMiddleware(handler);
