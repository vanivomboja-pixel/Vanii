import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../hooks/useAuth';

interface Lesson {
  _id: string;
  title: string;
  description: string;
  subject: string;
  views: number;
  createdAt: string;
}

export const Dashboard: React.FC = () => {
  const { user, token } = useAuth();
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLessons = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/lessons/my-lessons', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setLessons(response.data);
      } catch (error) {
        console.error('Failed to fetch lessons:', error);
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchLessons();
    }
  }, [token]);

  if (loading) return <div className="flex justify-center items-center h-screen">Loading...</div>;

  return (
    <div className="max-w-7xl mx-auto py-12 px-4">
      <h1 className="text-4xl font-bold mb-8">Welcome, {user?.firstName || user?.username}!</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="bg-blue-50 p-6 rounded-lg">
          <h3 className="text-lg font-semibold text-gray-700">Total Lessons</h3>
          <p className="text-3xl font-bold text-blue-600">{lessons.length}</p>
        </div>
        <div className="bg-green-50 p-6 rounded-lg">
          <h3 className="text-lg font-semibold text-gray-700">Games Created</h3>
          <p className="text-3xl font-bold text-green-600">0</p>
        </div>
        <div className="bg-purple-50 p-6 rounded-lg">
          <h3 className="text-lg font-semibold text-gray-700">Total Points</h3>
          <p className="text-3xl font-bold text-purple-600">0</p>
        </div>
      </div>

      <h2 className="text-2xl font-bold mb-6">Your Lessons</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {lessons.map((lesson) => (
          <div key={lesson._id} className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
            <h3 className="text-xl font-semibold mb-2">{lesson.title}</h3>
            <p className="text-gray-600 mb-4">{lesson.description}</p>
            <div className="flex justify-between items-center text-sm text-gray-500">
              <span>{lesson.subject}</span>
              <span>👁️ {lesson.views}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;