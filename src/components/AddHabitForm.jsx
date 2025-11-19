import { useState } from 'react';
import { supabase } from '../utils/supabaseClient';
import { useAuth } from '../context/AuthContext.jsx';
import { XMarkIcon } from '@heroicons/react/24/outline';

const goalTypeOptions = [
  { value: 'fitness', label: '🏋️ Fitness', color: 'bg-blue-100 text-blue-800' },
  { value: 'study', label: '📚 Study', color: 'bg-purple-100 text-purple-800' },
  { value: 'health', label: '💊 Health', color: 'bg-green-100 text-green-800' },
  { value: 'finance', label: '💰 Finance', color: 'bg-yellow-100 text-yellow-800' },
  { value: 'gaming', label: '🎮 Gaming', color: 'bg-red-100 text-red-800' },
];

export default function AddHabitForm({ onAdded, onCancel }) {
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [goalType, setGoalType] = useState('fitness');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!title.trim()) {
      setError('Please enter a habit title');
      return;
    }
    
    setLoading(true);
    
    try {
      const { error } = await supabase
        .from('habits')
        .insert({ 
          title: title.trim(), 
          goal_type: goalType, 
          user_id: user.id, 
          streak: 0 
        });
      
      if (error) throw error;
      
      setTitle('');
      setGoalType('fitness');
      onAdded?.();
    } catch (err) {
      console.error('Error adding habit:', err);
      setError(err.message || 'Failed to add habit. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg sm:rounded-xl shadow-md border border-gray-200 overflow-hidden max-w-md mx-auto w-full">
      <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h3 className="text-base sm:text-lg font-medium text-gray-900">Add New Habit</h3>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="text-gray-400 hover:text-gray-500 focus:outline-none p-1 -mr-1"
              aria-label="Close"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>
      
      <form onSubmit={submit} className="p-4 sm:p-6 space-y-4 sm:space-y-6">
        {error && (
          <div className="rounded-md bg-red-50 p-3 sm:p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <XMarkIcon className="h-5 w-5 text-red-400" aria-hidden="true" />
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">{error}</h3>
              </div>
            </div>
          </div>
        )}
        
        <div>
          <label htmlFor="habit-title" className="block text-sm font-medium text-gray-700 mb-1.5">
            Habit Name
          </label>
          <input
            id="habit-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Drink 8 glasses of water"
            className="mt-1 block w-full rounded-lg sm:rounded-md border-gray-300 shadow-sm focus:border-brand-500 focus:ring-1 focus:ring-brand-500 text-sm sm:text-base p-2.5 sm:p-3 border"
            autoFocus
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2 sm:mb-3">
            Category
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3">
            {goalTypeOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                className={`py-2.5 sm:py-2 px-2 sm:px-3 rounded-lg sm:rounded-md text-sm font-medium transition-colors ${
                  goalType === option.value 
                    ? `${option.color} ring-2 ring-offset-1 ring-brand-500` 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                onClick={() => setGoalType(option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
        
        <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-2">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              disabled={loading}
              className="mt-2 sm:mt-0 px-4 py-2.5 sm:py-2 border border-gray-300 rounded-lg sm:rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-500 disabled:opacity-50 w-full sm:w-auto"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={loading || !title.trim()}
            className={`px-4 py-2.5 sm:py-2 border border-transparent rounded-lg sm:rounded-md shadow-sm text-sm font-medium text-white bg-brand-600 hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-500 w-full sm:w-auto ${
              loading || !title.trim() ? 'opacity-60 cursor-not-allowed' : ''
            }`}
          >
            {loading ? (
              <span className="flex items-center justify-center sm:justify-start">
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Adding...
              </span>
            ) : (
              'Add Habit'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
