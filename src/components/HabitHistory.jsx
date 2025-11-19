import { useState, useEffect } from 'react';
import { supabase } from '../utils/supabaseClient';
import { format } from 'date-fns';
import { CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/outline';

export default function HabitHistory({ habitId }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadHistory = async () => {
      try {
        setLoading(true);
        
        const { data, error } = await supabase
          .from('habit_logs')
          .select('*')
          .eq('habit_id', habitId)
          .order('date', { ascending: false })
          .limit(30); // Show last 30 days

        if (error) throw error;
        
        setHistory(data || []);
      } catch (err) {
        console.error('Error loading habit history:', err);
        setError('Failed to load history');
      } finally {
        setLoading(false);
      }
    };

    if (habitId) {
      loadHistory();
    }
  }, [habitId]);

  if (loading) {
    return (
      <div className="mt-4 space-y-2">
        <div className="h-4 bg-gray-100 rounded w-1/2 mb-2"></div>
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-4 bg-gray-50 rounded w-full"></div>
        ))}
      </div>
    );
  }

  if (error) {
    return <p className="text-sm text-red-500 mt-2">{error}</p>;
  }

  if (history.length === 0) {
    return <p className="text-sm text-gray-500 mt-2">No history available yet.</p>;
  }

  return (
    <div className="mt-4">
      <h4 className="text-sm font-medium text-gray-700 mb-2">Recent Activity</h4>
      <div className="space-y-1 max-h-40 overflow-y-auto pr-2">
        {history.map((log) => (
          <div 
            key={log.id} 
            className="flex items-center justify-between text-sm py-1 border-b border-gray-100 last:border-0"
          >
            <span className="text-gray-600">
              {format(new Date(log.date), 'MMM d, yyyy')}
            </span>
            <span className="flex items-center">
              {log.completed ? (
                <>
                  <CheckCircleIcon className="h-4 w-4 text-green-500 mr-1" />
                  <span className="text-green-600">Completed</span>
                </>
              ) : (
                <>
                  <XCircleIcon className="h-4 w-4 text-red-400 mr-1" />
                  <span className="text-red-500">Skipped</span>
                </>
              )}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
