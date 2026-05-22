import connectDB from '../../../lib/mongodb';
import Mood from '../../../models/Mood';
import { authMiddleware } from '../../../lib/auth';
import { analyzeMoodWithGemini } from '../../../lib/gemini';

async function handler(req, res) {
  await connectDB();

  if (req.method === 'POST') {
    try {
      const { score, emotion, notes, activities } = req.body;

      if (!score || !emotion) {
        return res.status(400).json({ error: 'Score aur emotion required hai' });
      }

      const moodData = {
        userId: req.user.userId,
        score: parseInt(score),
        emotion,
        notes: notes || '',
        activities: activities || [],
        createdAt: new Date()
      };

      // Get AI insight
      try {
        const insight = await analyzeMoodWithGemini(moodData);
        moodData.aiInsight = insight || '';
      } catch (e) {
        moodData.aiInsight = '';
      }

      const mood = await Mood.create(moodData);

      return res.status(201).json({
        success: true,
        message: 'Mood save ho gaya! 🎯',
        mood
      });

    } catch (error) {
      console.error('Mood POST error:', error);
      return res.status(500).json({ error: 'Mood save karne mein error hua' });
    }
  }

  if (req.method === 'GET') {
    try {
      const { limit = 30, page = 1 } = req.query;
      const skip = (parseInt(page) - 1) * parseInt(limit);

      const moods = await Mood.find({ userId: req.user.userId })
        .sort({ createdAt: -1 })
        .limit(parseInt(limit))
        .skip(skip);

      const total = await Mood.countDocuments({ userId: req.user.userId });

      // Calculate stats
      const last7Days = await Mood.find({
        userId: req.user.userId,
        createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
      });

      const avgScore = last7Days.length > 0
        ? (last7Days.reduce((sum, m) => sum + m.score, 0) / last7Days.length).toFixed(1)
        : 0;

      return res.status(200).json({
        success: true,
        moods,
        total,
        stats: {
          avgScore7Days: avgScore,
          totalEntries: total,
          last7DaysCount: last7Days.length
        }
      });

    } catch (error) {
      console.error('Mood GET error:', error);
      return res.status(500).json({ error: 'Mood history fetch karne mein error' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}

export default authMiddleware(handler);
