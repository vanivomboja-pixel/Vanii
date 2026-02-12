const mongoose = require('mongoose');

const gameResultSchema = new mongoose.Schema({
  gameId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Game',
    required: true,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  lessonId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lesson',
  },
  score: {
    type: Number,
    required: true,
  },
  totalQuestions: Number,
  correctAnswers: Number,
  wrongAnswers: Number,
  timeTaken: Number, // in seconds
  answers: [{
    questionId: String,
    selectedAnswer: String,
    isCorrect: Boolean,
    timeSpent: Number,
  }],
  percentage: Number,
  grade: {
    type: String,
    enum: ['A', 'B', 'C', 'D', 'F'],
  },
  completedAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('GameResult', gameResultSchema);