import { useEffect, useState } from 'react';
import { supabase } from '../utils/supabaseClient';
import { useAuth } from '../context/AuthContext.jsx';
import AddHabitForm from '../components/AddHabitForm';
import HabitCard from '../components/HabitCard';
import { motion, AnimatePresence } from 'framer-motion';
import { PlusIcon } from '@heroicons/react/24/outline';

export default function Habits() {
  const { user } = useAuth();
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all');

  const load = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('habits')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      
      if (activeFilter !== 'all') {
        query = query.eq('goal_type', activeFilter);
      }

      const { data, error } = await query;
      
      if (error) throw error;
      setHabits(data || []);
    } catch (error) {
      console.error('Error loading habits:', error);
      alert('Failed to load habits. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      load();
    }
  }, [user, activeFilter]);

  const handleDeleteHabit = async (habitId) => {
    try {
      // First delete from the database
      const { error } = await supabase
        .from('habits')
        .delete()
        .eq('id', habitId);
      
      if (error) {
        console.error('Error deleting habit:', error);
        throw error;
      }
      
      // If successful, update the UI by removing the habit
      setHabits(prevHabits => prevHabits.filter(h => h.id !== habitId));
      return true;
      
    } catch (error) {
      console.error('Failed to delete habit:', error);
      // Reload habits from the database to ensure consistency
      await load();
      throw error;
    }
  };

  const goalTypes = [
    { id: 'all', name: 'All Habits' },
    { id: 'fitness', name: 'Fitness' },
    { id: 'study', name: 'Study' },
    { id: 'health', name: 'Health' },
    { id: 'finance', name: 'Finance' },
    { id: 'gaming', name: 'Gaming' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">My Habits</h1>
            <p className="mt-2 text-sm text-gray-600">Track your daily habits and build better routines</p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="mt-4 sm:mt-0 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-brand-600 hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-500"
          >
            <PlusIcon className="-ml-1 mr-2 h-5 w-5" />
            New Habit
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="mb-6 overflow-x-auto">
          <nav className="flex space-x-1 sm:space-x-4" aria-label="Tabs">
            {goalTypes.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveFilter(tab.id)}
                className={`px-3 py-2 text-sm font-medium rounded-md whitespace-nowrap ${
                  activeFilter === tab.id
                    ? 'bg-brand-100 text-brand-700'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                }`}
              >
                {tab.name}
              </button>
            ))}
          </nav>
        </div>

        {/* Add Habit Form */}
        <AnimatePresence>
          {showForm && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="mb-8 overflow-hidden"
            >
              <AddHabitForm onAdded={() => { load(); setShowForm(false); }} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Habits Grid */}
        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 animate-pulse">
                <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
                <div className="h-4 bg-gray-100 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        ) : habits.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence>
              {habits.map((habit) => (
                <motion.div
                  key={habit.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.2 }}
                >
                  <HabitCard 
                    habit={habit} 
                    onUpdate={load}
                    onDelete={() => handleDeleteHabit(habit.id)}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <div className="text-center py-12">
            <svg
              className="mx-auto h-12 w-12 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1}
                d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No habits yet</h3>
            <p className="mt-1 text-sm text-gray-500">Get started by creating a new habit.</p>
            <div className="mt-6">
              <button
                type="button"
                onClick={() => setShowForm(true)}
                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-brand-600 hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-500"
              >
                <PlusIcon className="-ml-1 mr-2 h-5 w-5" />
                New Habit
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
