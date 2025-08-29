const express = require('express');
const { authRequired } = require('../middleware/auth');
const OpenAI = require('openai');

const router = express.Router();

router.post('/chat', authRequired, async (req, res) => {
  try {
    const { prompt } = req.body;
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY || '' });
    if (!client.apiKey) {
      return res.json({ reply: 'AI is not configured. Ask a nurse, doctor, or counsellor.' });
    }
    const completion = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: 'You are a supportive healthcare assistant named Laushs AI. Provide general wellness info, not medical diagnosis. Encourage consulting professionals.' },
        { role: 'user', content: prompt || '' },
      ],
      temperature: 0.4,
      max_tokens: 300,
    });
    const reply = completion.choices?.[0]?.message?.content || 'Sorry, I could not respond.';
    res.json({ reply });
  } catch (err) {
    res.status(500).json({ reply: 'AI error. Please try again later.' });
  }
});

module.exports = router;


