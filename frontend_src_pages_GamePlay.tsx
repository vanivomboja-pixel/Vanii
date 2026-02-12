import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../hooks/useAuth';
import toast from 'react-hot-toast';

interface Question {
  id: string;
  question: string;
  options: string[];
  correctAnswer: string;
}

interface Game {
  _id: string;
  title: string;
  questions: Question[];
  totalQuestions: number;
  timeLimit: number;
}

export const GamePlay: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { token } = useAuth();
  const [game, setGame] = useState<Game | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<(string | null)[]>([]);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const fetchGame = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/api/games/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setGame(response.data);
        setTimeLeft(response.data.timeLimit);
        setAnswers(new Array(response.data.questions.length).fill(null));
      } catch (error) {
        toast.error('Failed to load game');
      } finally {
        setLoading(false);
      }
    };

    fetchGame();
  }, [id, token]);

  useEffect(() => {
    if (timeLeft <= 0 || !game) return;

    const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeLeft, game]);

  const handleAnswer = (option: string) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestion] = option;
    setAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentQuestion < (game?.questions.length || 0) - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePrev = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleSubmit = async () => {
    try {
      const response = await axios.post(
        `http://localhost:5000/api/games/${id}/submit`,
        { answers },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSubmitted(true);
      toast.success('Game submitted successfully!');
    } catch (error) {
      toast.error('Failed to submit game');
    }
  };

  if (loading) return <div className="flex justify-center items-center h-screen">Loading...</div>;
  if (!game) return <div className="flex justify-center items-center h-screen">Game not found</div>;

  const question = game.questions[currentQuestion];
  const progress = ((currentQuestion + 1) / game.questions.length) * 100;

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="bg-white rounded-lg shadow-lg p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-4">{game.title}</h1>
          <div className="flex justify-between items-center mb-4">
            <span className="text-gray-600">
              Question {currentQuestion + 1} of {game.totalQuestions}
            </span>
            <span className="text-red-600 font-semibold">
              ⏱️ {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>

        {/* Question */}
        <div className="mb-8">
          <h2 className="text-2xl font-semibold mb-6">{question.question}</h2>

          {/* Options */}
          <div className="space-y-3">
            {question.options.map((option, index) => (
              <button
                key={index}
                onClick={() => handleAnswer(option)}
                className={`w-full p-4 text-left rounded-lg border-2 transition ${
                  answers[currentQuestion] === option
                    ? 'border-blue-600 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center">
                  <div
                    className={`w-6 h-6 rounded-full border-2 mr-4 flex items-center justify-center ${
                      answers[currentQuestion] === option
                        ? 'border-blue-600 bg-blue-600'
                        : 'border-gray-300'
                    }`}
                  >
                    {answers[currentQuestion] === option && <div className="w-2 h-2 bg-white rounded-full"></div>}
                  </div>
                  <span>{option}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Navigation */}
        <div className="flex justify-between gap-4">
          <button
            onClick={handlePrev}
            disabled={currentQuestion === 0}
            className="px-6 py-2 bg-gray-200 rounded-lg disabled:opacity-50"
          >
            ← Previous
          </button>

          {currentQuestion === game.questions.length - 1 ? (
            <button
              onClick={handleSubmit}
              className="px-8 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              Submit Game
            </button>
          ) : (
            <button
              onClick={handleNext}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Next →
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default GamePlay;