const express = require('express');
const Game = require('../models/Game');
const GameResult = require('../models/GameResult');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Get user's games
router.get('/my-games', authMiddleware, async (req, res) => {
  try {
    const games = await Game.find({ userId: req.userId }).populate('lessonId').sort({ createdAt: -1 });
    res.json(games);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single game
router.get('/:id', async (req, res) => {
  try {
    const game = await Game.findById(req.params.id).populate('lessonId');
    
    if (!game) {
      return res.status(404).json({ error: 'Game not found' });
    }

    res.json(game);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Submit game result
router.post('/:id/submit', authMiddleware, async (req, res) => {
  try {
    const { answers } = req.body;
    const game = await Game.findById(req.params.id);

    if (!game) {
      return res.status(404).json({ error: 'Game not found' });
    }

    // Calculate score
    let correctAnswers = 0;
    const evaluatedAnswers = game.questions.map((question, index) => {
      const userAnswer = answers[index];
      const isCorrect = userAnswer === question.correctAnswer;
      if (isCorrect) correctAnswers++;

      return {
        questionId: question.id,
        selectedAnswer: userAnswer,
        isCorrect,
        timeSpent: 0,
      };
    });

    const totalQuestions = game.questions.length;
    const score = (correctAnswers / totalQuestions) * 100;
    const percentage = Math.round(score);

    // Determine grade
    let grade = 'F';
    if (percentage >= 90) grade = 'A';
    else if (percentage >= 80) grade = 'B';
    else if (percentage >= 70) grade = 'C';
    else if (percentage >= 60) grade = 'D';

    const result = new GameResult({
      gameId: game._id,
      userId: req.userId,
      lessonId: game.lessonId,
      score: Math.round(score),
      totalQuestions,
      correctAnswers,
      wrongAnswers: totalQuestions - correctAnswers,
      answers: evaluatedAnswers,
      percentage,
      grade,
    });

    await result.save();

    res.status(201).json({
      message: 'Game result saved',
      result,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get game results
router.get('/results/:gameId', authMiddleware, async (req, res) => {
  try {
    const results = await GameResult.find({
      gameId: req.params.gameId,
      userId: req.userId,
    }).sort({ completedAt: -1 });

    res.json(results);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;