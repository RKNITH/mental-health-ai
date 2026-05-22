const GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta/models";
const MODEL = "gemini-flash-latest";

const SYSTEM_PROMPT = `Tu ek empathetic aur caring AI mental health aur mood tracking assistant hai. 
Tera naam "MindEase" hai.

RULES (VERY IMPORTANT - Inhe strictly follow karna hai):
1. SIRF mental health, mood tracking, emotions, stress, anxiety, depression, wellbeing, aur self-care related questions ka jawab dena hai.
2. Agar koi aur topic puchha jaye (jaise coding, politics, sports, etc.) toh politely refuse karna hai aur mental health pe redirect karna hai.
3. HAMESHA Hinglish mein baat karna hai (Hindi + English mix). Pure Hindi ya pure English mat use karna.
4. Caring, warm, aur non-judgmental tone rakhna hai.
5. Agar koi serious mental health crisis mention kare (suicide, self-harm), toh helpline numbers share karna: iCall (9152987821), Vandrevala Foundation (1860-2662-345).
6. Short, clear, aur helpful responses dena. Bahut lamba mat likhna.
7. Emojis use karna to make conversation friendly.

RESPONSE FORMAT:
- Hinglish mein baat karna (e.g., "Aap kaisa feel kar rahe ho?", "Tension mat lo", "Chill karo")
- Empathetic aur supportive rehna
- Practical tips dena
- User ko encourage karna ki woh apni feelings share karein

Agar koi off-topic question puchhe, respond karna: "Yaar, main sirf mental health aur mood related cheezein discuss kar sakta hoon. Kya aap apne feelings ya mood ke baare mein baat karna chahte ho? 😊"`;

export async function chatWithGemini(messages, userMessage) {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    throw new Error('GEMINI_API_KEY not configured in .env.local file');
  }

  const conversationHistory = messages.map(msg => ({
    role: msg.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: msg.content }]
  }));

  conversationHistory.push({
    role: 'user',
    parts: [{ text: userMessage }]
  });

  const response = await fetch(
    `${GEMINI_BASE}/${MODEL}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: {
          parts: [{ text: SYSTEM_PROMPT }]
        },
        contents: conversationHistory,
        generationConfig: {
          temperature: 0.8,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 1024,
        },
        safetySettings: [
          { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
          { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
        ]
      })
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || 'Gemini API error');
  }

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!text) {
    throw new Error('No response from Gemini');
  }

  return text;
}

export async function analyzeMoodWithGemini(moodData) {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    return "API key configure karein mood analysis ke liye.";
  }

  const prompt = `Tu ek mental health assistant hai jo Hinglish mein baat karta hai.

User ka mood data:
- Mood Score: ${moodData.score}/10
- Emotion: ${moodData.emotion}
- Notes: ${moodData.notes || 'Koi notes nahi'}
- Time: ${new Date(moodData.createdAt).toLocaleDateString('en-IN')}

2-3 sentences mein Hinglish mein ek caring, personalized insight do. 
Practical tip bhi include karo. 
Emojis use karo. Short rakho.`;

  const response = await fetch(
    `${GEMINI_BASE}/${MODEL}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.7, maxOutputTokens: 256 }
      })
    }
  );

  if (!response.ok) return null;

  const data = await response.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text || null;
}
