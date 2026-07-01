const { GoogleGenerativeAI } = require('@google/generative-ai');
const Prompt = require('../models/Prompt');

// Generate Prompt using Gemini (with offline fallback)
const generatePrompt = async (req, res) => {
  try {
    const { type, userInput, style, mood, platform, customPlatform, aspect } = req.body;

    if (!type || !userInput) {
      return res.status(400).json({ message: 'Type (image/video) and userInput are required' });
    }

    if (type !== 'image' && type !== 'video') {
      return res.status(400).json({ message: "Type must be either 'image' or 'video'" });
    }

    // Limit check for free tier
    if (!req.user.plan || req.user.plan === 'free') {
      const promptCount = await Prompt.countDocuments({ user: req.user.id });
      if (promptCount >= 10) {
        return res.status(403).json({
          message: 'You have reached the limit of 10 prompts for the Free Plan. Please upgrade to Pro or Enterprise for unlimited generations!'
        });
      }
    }

    // Build system instruction based on type, style, mood, platform, and aspect
    let systemInstruction = '';
    const chosenPlatform = (platform === 'Other' && customPlatform) ? customPlatform : platform;

    if (type === 'image') {
      systemInstruction = 'You are an expert prompt engineer for text-to-image AI models. Your task is to generate a detailed, highly descriptive, and optimized image generation prompt based on the user request.';
    } else {
      systemInstruction = 'You are an expert prompt engineer for AI video generation models. Your task is to generate a cinematic, descriptive, and highly optimized video generation prompt detailing camera movement, lighting, action, and scene flow.';
    }

    if (style && style !== 'Default') {
      systemInstruction += ` The generated prompt must strictly adhere to the "${style}" style.`;
    }
    if (mood && mood !== 'Default') {
      systemInstruction += ` The prompt should convey a "${mood}" mood/atmosphere.`;
    }

    if (chosenPlatform && chosenPlatform !== 'Default') {
      systemInstruction += ` The prompt must be optimized specifically for the "${chosenPlatform}" platform.`;
      if (chosenPlatform.toLowerCase().includes('midjourney')) {
        systemInstruction += ' Format the prompt optimized for Midjourney. Try to use descriptive keywords rather than full sentences, separated by commas.';
        if (aspect && aspect !== 'Default') {
          systemInstruction += ` Do NOT include aspect ratio phrasing inside the prompt itself, instead append the parameter "--ar ${aspect}" at the very end of the output.`;
        }
      } else if (chosenPlatform.toLowerCase().includes('dall-e')) {
        systemInstruction += ' Format the prompt as a rich, imaginative, descriptive paragraph suitable for DALL-E 3. Do not include any Midjourney parameters or command flags.';
      } else if (chosenPlatform.toLowerCase().includes('stable diffusion')) {
        systemInstruction += ' Format the prompt as detailed comma-separated descriptive keywords and aesthetic styling tokens suitable for Stable Diffusion.';
      }
    }

    if (aspect && aspect !== 'Default' && (!chosenPlatform || !chosenPlatform.toLowerCase().includes('midjourney'))) {
      systemInstruction += ` Ensure the prompt description implies or fits a ${aspect} aspect ratio.`;
    }

    systemInstruction += ' Output ONLY the final generated prompt text. Do not include any explanations, introduction, or conversational filler.';

    let generatedPrompt = '';
    const apiKey = process.env.GEMINI_API_KEY;
    const openrouterApiKey = process.env.OPENROUTER_API_KEY;

    if (apiKey) {
      try {
        // Initialize Gemini AI
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({
          model: 'gemini-2.5-flash',
          systemInstruction: systemInstruction
        });

        const result = await model.generateContent(userInput);
        const response = await result.response;
        generatedPrompt = response.text().trim();
      } catch (err) {
        console.error('Gemini API call failed, falling back to local prompt builder:', err);
      }
    } else if (openrouterApiKey) {
      try {
        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${openrouterApiKey}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            "model": process.env.OPENROUTER_MODEL || "google/gemini-2.5-flash",
            "messages": [
              { "role": "system", "content": systemInstruction },
              { "role": "user", "content": userInput }
            ]
          })
        });
        const data = await response.json();
        if (data.choices && data.choices[0] && data.choices[0].message) {
          generatedPrompt = data.choices[0].message.content.trim();
        } else {
          console.error('OpenRouter API returned unexpected response:', data);
        }
      } catch (err) {
        console.error('OpenRouter API call failed:', err);
      }
    }

    // Offline / Local fallback builder if API key is missing or call failed
    if (!generatedPrompt) {
      const stylePart = style && style !== 'Default' ? `, styled in ${style} art style` : '';
      const moodPart = mood && mood !== 'Default' ? `, conveying a ${mood} atmosphere` : '';
      const aspectPart = aspect && aspect !== 'Default' ? `, with a ${aspect} aspect ratio` : '';
      
      if (type === 'image') {
        if (chosenPlatform && chosenPlatform.toLowerCase().includes('midjourney')) {
          const ratioParam = aspect && aspect !== 'Default' ? ` --ar ${aspect}` : '';
          generatedPrompt = `A high-fidelity detailed digital art piece of ${userInput}${stylePart}${moodPart}, intricate details, 8k resolution, ray-traced, sharp focus, volumetric lighting${ratioParam}`;
        } else {
          generatedPrompt = `A high-fidelity detailed digital art piece of ${userInput}${stylePart}${moodPart}${aspectPart}, intricate details, 8k resolution, ray-traced, sharp focus, volumetric lighting.`;
        }
      } else {
        generatedPrompt = `Cinematic 4K video showing ${userInput}${stylePart}${moodPart}${aspectPart}, slow-motion tracking shot, dynamic camera movement, photorealistic textures, highly detailed environment.`;
      }
    }

    // Create and save to MongoDB
    const title = `${type.charAt(0).toUpperCase() + type.slice(1)} Prompt: ${userInput.substring(0, 30)}${userInput.length > 30 ? '...' : ''}`;
    const newPrompt = new Prompt({
      title,
      type,
      userInput,
      style: style || 'Default',
      mood: mood || 'Default',
      platform: chosenPlatform || 'Default',
      aspect: aspect || 'Default',
      generatedPrompt,
      systemInstruction,
      user: req.user.id
    });

    const savedPrompt = await newPrompt.save();

    // Return generated prompt as JSON response
    res.status(201).json(savedPrompt);
  } catch (error) {
    console.error('Error generating prompt:', error);
    res.status(500).json({ message: error.message });
  }
};

// Refine Prompt using Gemini
const refinePrompt = async (req, res) => {
  try {
    const { promptId, refinementInput } = req.body;

    if (!promptId || !refinementInput) {
      return res.status(400).json({ message: 'Prompt ID and refinementInput are required' });
    }

    const promptObj = await Prompt.findById(promptId);
    if (!promptObj) {
      return res.status(404).json({ message: 'Prompt not found' });
    }

    // Check authorization
    if (promptObj.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized to refine this prompt' });
    }

    const systemInstruction = 'You are an expert prompt engineer. You are given an original prompt and instructions on how to refine, edit, or modify it. Your task is to output the new refined prompt based on the user instructions. Output ONLY the refined prompt text. Do not include any explanation, conversational filler, or introductions.';

    const userMessage = `Original Prompt:\n"${promptObj.generatedPrompt}"\n\nRefinement Instruction:\n"${refinementInput}"`;

    let refinedPromptText = '';
    const apiKey = process.env.GEMINI_API_KEY;
    const openrouterApiKey = process.env.OPENROUTER_API_KEY;

    if (apiKey) {
      try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({
          model: 'gemini-2.5-flash',
          systemInstruction: systemInstruction
        });

        const result = await model.generateContent(userMessage);
        const response = await result.response;
        refinedPromptText = response.text().trim();
      } catch (err) {
        console.error('Gemini API call failed during refinement, falling back to local modifier:', err);
      }
    } else if (openrouterApiKey) {
      try {
        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${openrouterApiKey}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            "model": process.env.OPENROUTER_MODEL || "google/gemini-2.5-flash",
            "messages": [
              { "role": "system", "content": systemInstruction },
              { "role": "user", "content": userMessage }
            ]
          })
        });
        const data = await response.json();
        if (data.choices && data.choices[0] && data.choices[0].message) {
          refinedPromptText = data.choices[0].message.content.trim();
        }
      } catch (err) {
        console.error('OpenRouter API call failed during refinement:', err);
      }
    }

    if (!refinedPromptText) {
      refinedPromptText = `${promptObj.generatedPrompt}, modified with: ${refinementInput}`;
    }

    // Strip wrapping quotes if LLM added them
    if (refinedPromptText.startsWith('"') && refinedPromptText.endsWith('"')) {
      refinedPromptText = refinedPromptText.slice(1, -1);
    }

    // Update prompt document
    promptObj.generatedPrompt = refinedPromptText;
    const updatedPrompt = await promptObj.save();

    res.json(updatedPrompt);
  } catch (error) {
    console.error('Error refining prompt:', error);
    res.status(500).json({ message: error.message });
  }
};

// Toggle Favorite
const toggleFavorite = async (req, res) => {
  try {
    const promptObj = await Prompt.findById(req.params.id);
    if (!promptObj) {
      return res.status(404).json({ message: 'Prompt not found' });
    }

    // Check authorization
    if (promptObj.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized to toggle favorite on this prompt' });
    }

    promptObj.isFavorite = !promptObj.isFavorite;
    const updatedPrompt = await promptObj.save();
    res.json(updatedPrompt);
  } catch (error) {
    console.error('Error toggling favorite status:', error);
    res.status(500).json({ message: error.message });
  }
};

// Get History sorted by createdAt desc
const getHistory = async (req, res) => {
  try {
    const history = await Prompt.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(history);
  } catch (error) {
    console.error('Error fetching history:', error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  generatePrompt,
  refinePrompt,
  toggleFavorite,
  getHistory
};
