const { GoogleGenerativeAI } = require('@google/generative-ai');

// System instruction for the chatbot
const SYSTEM_INSTRUCTION = `You are "PromptAI Assistant", a friendly and helpful AI assistant built directly into the PromptAI platform. 
Your goal is to assist users with prompt engineering. You are an expert in writing prompts for image models (like Midjourney, DALL-E, Stable Diffusion) and video models (like Sora, Runway, Pika).
Keep your answers helpful, concise, and structured. Always stay in character as the PromptAI Assistant.`;

const handleChat = async (req, res) => {
  try {
    const { messages } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ message: 'Messages array is required' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    const openrouterApiKey = process.env.OPENROUTER_API_KEY;
    let reply = '';

    if (apiKey) {
      try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({
          model: 'gemini-2.5-flash',
          systemInstruction: SYSTEM_INSTRUCTION,
        });

        // Translate frontend messages format to Google Generative AI format
        const contents = messages.map((msg) => ({
          role: msg.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: msg.content }],
        }));

        const result = await model.generateContent({ contents });
        const response = await result.response;
        reply = response.text().trim();
      } catch (err) {
        console.error('Gemini Chat API call failed:', err);
      }
    }

    // Fallback to OpenRouter if Gemini failed or key wasn't set
    if (!reply && openrouterApiKey) {
      try {
        const formattedMessages = [
          { role: 'system', content: SYSTEM_INSTRUCTION },
          ...messages.map(msg => ({
            role: msg.role === 'model' ? 'assistant' : msg.role,
            content: msg.content
          }))
        ];

        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${openrouterApiKey}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            "model": process.env.OPENROUTER_MODEL || "google/gemini-2.5-flash",
            "messages": formattedMessages
          })
        });

        const data = await response.json();
        if (data.choices && data.choices[0] && data.choices[0].message) {
          reply = data.choices[0].message.content.trim();
        } else {
          console.error('OpenRouter Chat API returned unexpected response:', data);
        }
      } catch (err) {
        console.error('OpenRouter Chat API call failed:', err);
      }
    }

    if (!reply) {
      reply = "I'm sorry, I'm having trouble connecting to my brain right now. Please verify your API key configurations or try again later!";
    }

    res.json({ reply });
  } catch (error) {
    console.error('Chat controller error:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

module.exports = {
  handleChat,
};
