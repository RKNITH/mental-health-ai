import connectDB from '../../../lib/mongodb';
import Chat from '../../../models/Chat';
import { authMiddleware } from '../../../lib/auth';
import { chatWithGemini } from '../../../lib/gemini';

async function handler(req, res) {
  await connectDB();

  if (req.method === 'POST') {
    try {
      const { message, chatId } = req.body;

      if (!message || !message.trim()) {
        return res.status(400).json({ error: 'Message empty nahi ho sakta' });
      }

      let chat;
      if (chatId) {
        chat = await Chat.findOne({ _id: chatId, userId: req.user.userId });
      }

      if (!chat) {
        chat = await Chat.create({
          userId: req.user.userId,
          messages: [],
          title: message.substring(0, 40) + (message.length > 40 ? '...' : '')
        });
      }

      const recentMessages = chat.messages.slice(-10);

      // Get AI response
      const aiResponse = await chatWithGemini(
        recentMessages.map(m => ({ role: m.role, content: m.content })),
        message
      );

      // Add messages to chat
      chat.messages.push({ role: 'user', content: message, timestamp: new Date() });
      chat.messages.push({ role: 'assistant', content: aiResponse, timestamp: new Date() });
      chat.updatedAt = new Date();
      await chat.save();

      return res.status(200).json({
        success: true,
        chatId: chat._id,
        response: aiResponse,
        messages: chat.messages
      });

    } catch (error) {
      console.error('Chat error:', error);
      const msg = error.message.includes('not configured')
        ? 'Gemini API key configure karein .env.local mein'
        : 'Chat mein error hua. Thodi der baad try karein';
      return res.status(500).json({ error: msg });
    }
  }

  if (req.method === 'GET') {
    try {
      const chats = await Chat.find({ userId: req.user.userId })
        .sort({ updatedAt: -1 })
        .limit(20)
        .select('title createdAt updatedAt messages');

      return res.status(200).json({ success: true, chats });
    } catch (error) {
      return res.status(500).json({ error: 'Chat history fetch nahi hui' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}

export default authMiddleware(handler);
