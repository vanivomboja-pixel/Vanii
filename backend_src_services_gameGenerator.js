const { OpenAI } = require('openai');
const Game = require('../models/Game');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const generateGameFromLesson = async (lesson, gameType, difficulty, userId) => {
  try {
    const prompt = `
    Generate a ${gameType} game with ${difficulty} difficulty from the following lesson:
    
    Title: ${lesson.title}
    Content: ${lesson.content}
    
    For a ${gameType} game, generate exactly 10 questions with:
    - Clear, concise questions related to the lesson
    - 4 multiple choice options
    - One correct answer
    - Appropriate difficulty level
    
    Return as JSON array with structure:
    [
      {
        "question": "Question text",
        "options": ["Option 1", "Option 2", "Option 3", "Option 4"],
        "correctAnswer": "Option 1"
      }
    ]
    `;

    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
    });

    const questions = JSON.parse(response.choices[0].message.content);

    const game = new Game({
      lessonId: lesson._id,
      userId,
      title: `${lesson.title} - ${gameType}`,
      gameType,
      questions: questions.map((q, index) => ({
        id: `q${index + 1}`,
        question: q.question,
        options: q.options,
        correctAnswer: q.correctAnswer,
        difficulty,
        timeLimit: 30,
      })),
      difficulty,
      totalQuestions: questions.length,
      timeLimit: questions.length * 30,
    });

    await game.save();
    return game;
  } catch (error) {
    throw new Error(`Failed to generate game: ${error.message}`);
  }
};

module.exports = { generateGameFromLesson };