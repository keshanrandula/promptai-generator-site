const express = require('express');
const router = express.Router();
const {
  generatePrompt,
  refinePrompt,
  toggleFavorite,
  getHistory
} = require('../controllers/promptController');

const { protect } = require('../middleware/authMiddleware');

// Routes
router.post('/generate', protect, generatePrompt);
router.post('/refine', protect, refinePrompt);
router.patch('/:id/favorite', protect, toggleFavorite);
router.get('/history', protect, getHistory);

// Optional DELETE helper route for frontend cleanup
const Prompt = require('../models/Prompt');
router.delete('/:id', protect, async (req, res) => {
  try {
    const prompt = await Prompt.findById(req.params.id);
    if (!prompt) return res.status(404).json({ message: 'Prompt not found' });
    
    // Check if user owns the prompt
    if (prompt.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'User not authorized to delete this prompt' });
    }

    await prompt.deleteOne();
    res.json({ message: 'Prompt deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
