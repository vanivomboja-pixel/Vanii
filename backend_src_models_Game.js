const mongoose = require('mongoose');

const gameSchema = new mongoose.Schema({
  lessonId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lesson',
    required: true,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  title: String,
  gameType: {
    type: String,
    enum: ['Quiz', 'MemoryMatch', 'Hangman', 'Flashcard', 'TriviaBattle'],
    required: true,
  },
  questions: [{
    id: String,
    question: String,
    options: [String],
    correctAnswer: String,
    difficulty: String,
    timeLimit: Number, // in seconds
  }],
  difficulty: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard'],
    default: 'Medium',
  },
  totalQuestions: Number,
  timeLimit: Number, // total game time in seconds
  isPublished: {
    type: Boolean,
    default: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Game', gameSchema);