const mongoose = require('mongoose');

const PromptSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    enum: ['image', 'video'],
    required: true
  },
  userInput: {
    type: String,
    required: true,
    trim: true
  },
  style: {
    type: String,
    default: 'Default'
  },
  mood: {
    type: String,
    default: 'Default'
  },
  platform: {
    type: String,
    default: 'Default'
  },
  aspect: {
    type: String,
    default: 'Default'
  },
  generatedPrompt: {
    type: String,
    required: true
  },
  systemInstruction: {
    type: String,
    default: ''
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isFavorite: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Prompt', PromptSchema);
