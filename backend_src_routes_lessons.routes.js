const express = require('express');
const Lesson = require('../models/Lesson');
const authMiddleware = require('../middleware/auth');
const { generateGameFromLesson } = require('../services/gameGenerator');

const router = express.Router();

// Create lesson
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { title, description, content, subject, difficulty, tags } = req.body;

    const lesson = new Lesson({
      userId: req.userId,
      title,
      description,
      content,
      subject,
      difficulty,
      tags,
    });

    await lesson.save();

    res.status(201).json({
      message: 'Lesson created successfully',
      lesson,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user's lessons
router.get('/my-lessons', authMiddleware, async (req, res) => {
  try {
    const lessons = await Lesson.find({ userId: req.userId }).sort({ createdAt: -1 });
    res.json(lessons);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single lesson
router.get('/:id', async (req, res) => {
  try {
    const lesson = await Lesson.findByIdAndUpdate(
      req.params.id,
      { $inc: { views: 1 } },
      { new: true }
    );

    if (!lesson) {
      return res.status(404).json({ error: 'Lesson not found' });
    }

    res.json(lesson);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update lesson
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const lesson = await Lesson.findById(req.params.id);

    if (!lesson) {
      return res.status(404).json({ error: 'Lesson not found' });
    }

    if (lesson.userId.toString() !== req.userId) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    Object.assign(lesson, req.body);
    await lesson.save();

    res.json({
      message: 'Lesson updated successfully',
      lesson,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete lesson
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const lesson = await Lesson.findById(req.params.id);

    if (!lesson) {
      return res.status(404).json({ error: 'Lesson not found' });
    }

    if (lesson.userId.toString() !== req.userId) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    await Lesson.deleteOne({ _id: req.params.id });

    res.json({ message: 'Lesson deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Generate game from lesson
router.post('/:id/generate-game', authMiddleware, async (req, res) => {
  try {
    const { gameType, difficulty } = req.body;
    const lesson = await Lesson.findById(req.params.id);

    if (!lesson) {
      return res.status(404).json({ error: 'Lesson not found' });
    }

    const game = await generateGameFromLesson(lesson, gameType, difficulty, req.userId);

    res.status(201).json({
      message: 'Game generated successfully',
      game,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;