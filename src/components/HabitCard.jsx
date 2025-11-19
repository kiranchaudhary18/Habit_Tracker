import { useState } from 'react';
import { supabase } from '../utils/supabaseClient';
import { PencilIcon, TrashIcon, CheckCircleIcon, XMarkIcon } from '@heroicons/react/24/outline';

function ymd(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export default function HabitCard({ habit, onUpdate, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);
  const [editedTitle, setEditedTitle] = useState(habit.title);
  const [editedGoalType, setEditedGoalType] = useState(habit.goal_type);
  const [error, setError] = useState('');

  const handleUpdate = async () => {
    if (!editedTitle.trim()) {
      setError('Habit title cannot be empty');
      return;
    }

    try {
      const { error: updateError } = await supabase
        .from('habits')
        .update({ 
          title: editedTitle.trim(),
          goal_type: editedGoalType,
          updated_at: new Date().toISOString()
        })
        .eq('id', habit.id);

      if (updateError) throw updateError;
      
      setIsEditing(false);
      onUpdate?.();
    } catch (err) {
      console.error('Error updating habit:', err);
      setError(err.message || 'Failed to update habit');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this habit? This action cannot be undone.')) {
      return;
    }

    setIsDeleting(true);
    setError('');
    
    try {
      if (onDelete) {
        // If onDelete is provided, let the parent component handle the deletion
        const success = await onDelete(habit.id);
        if (!success) {
          throw new Error('Failed to delete habit');
        }
      } else {
        // If onDelete is not provided, handle deletion directly
        const { error } = await supabase
          .from('habits')
          .delete()
          .eq('id', habit.id);
        
        if (error) throw error;
        
        // Call onChange to refresh the parent component
        onChange?.();
      }
    } catch (err) {
      console.error('Error deleting habit:', err);
      setError(err.message || 'Failed to delete habit');
    } finally {
      setIsDeleting(false);
    }
  };

  const completeToday = async () => {
    setIsCompleting(true);
    setError('');
    const today = ymd(new Date());
    const yesterday = ymd(new Date(Date.now() - 86400000));

    try {
      // First, verify the habit belongs to the current user
      const { data: habitData, error: habitError } = await supabase
        .from('habits')
        .select('id, user_id')
        .eq('id', habit.id)
        .single();
      
      if (habitError || !habitData) {
        throw new Error('Habit not found or access denied');
      }

      // Check if already completed today
      const { data: existing, error: existErr } = await supabase
        .from('habit_logs')
        .select('id, completed')
        .eq('habit_id', habit.id)
        .eq('date', today)
        .maybeSingle();
      
      if (existErr) throw existErr;

      let completed = true;
      
      if (!existing) {
        // If no entry exists for today, create a new one
        const { error: insertErr } = await supabase
          .from('habit_logs')
          .insert({ 
            habit_id: habit.id, 
            date: today, 
            completed: true,
            created_at: new Date().toISOString()
          });
          
        if (insertErr) {
          // If there's a conflict (entry already exists), update it instead
          if (insertErr.code === '23505') {
            const { error: updateErr } = await supabase
              .from('habit_logs')
              .update({ 
                completed: true,
                created_at: new Date().toISOString()
              })
              .eq('habit_id', habit.id)
              .eq('date', today);
              
            if (updateErr) throw updateErr;
          } else {
            throw insertErr;
          }
        }
      } else if (existing.completed) {
        // If already completed today, mark as not completed
        const { error: updErr } = await supabase
          .from('habit_logs')
          .update({ 
            completed: false,
            created_at: new Date().toISOString()
          })
          .eq('id', existing.id);
        if (updErr) throw updErr;
        completed = false;
      } else {
        // If not completed today, mark as completed
        const { error: updErr } = await supabase
          .from('habit_logs')
          .update({ 
            completed: true,
            created_at: new Date().toISOString()
          })
          .eq('id', existing.id);
        if (updErr) throw updErr;
      }

      // Only update streak if we're marking as completed
      if (completed) {
        // Check if completed yesterday for streak calculation
        const { data: yrow, error: yerr } = await supabase
          .from('habit_logs')
          .select('id')
          .eq('habit_id', habit.id)
          .eq('date', yesterday)
          .eq('completed', true)
          .maybeSingle();
        
        if (yerr) throw yerr;

        // Calculate new streak
        const newStreak = yrow ? (habit.streak + 1) : 1;
        
        // Update streak in the database
        const { error: herr } = await supabase
          .from('habits')
          .update({ 
            streak: newStreak, 
            updated_at: new Date().toISOString() 
          })
          .eq('id', habit.id);
        
        if (herr) throw herr;
      }

      // Notify parent component to refresh data
      onUpdate?.();
    } catch (err) {
      console.error('Error updating habit completion:', err);
      setError(err.message || 'Failed to update habit completion');
    } finally {
      setIsCompleting(false);
    }
  };

  if (isEditing) {
    return (
      <div className="p-4 sm:p-5 bg-white rounded-xl shadow-md border border-slate-200 space-y-4 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-start gap-3">
          <div className="flex-1 space-y-3">
            <input
              type="text"
              value={editedTitle}
              onChange={(e) => setEditedTitle(e.target.value)}
              className="w-full px-3 py-2 text-sm sm:text-base border border-slate-300 rounded-md focus:ring-2 focus:ring-brand-400 focus:border-transparent transition-colors"
              placeholder="Enter habit name"
              autoFocus
            />
            <select
              value={editedGoalType}
              onChange={(e) => setEditedGoalType(e.target.value)}
              className="w-full px-3 py-2 text-sm sm:text-base border border-slate-300 rounded-md focus:ring-2 focus:ring-brand-400 focus:border-transparent transition-colors"
            >
              <option value="fitness">Fitness</option>
              <option value="study">Study</option>
              <option value="health">Health</option>
              <option value="finance">Finance</option>
              <option value="gaming">Gaming</option>
            </select>
          </div>
          <div className="flex justify-end sm:justify-start space-x-2 sm:mt-0">
            <button
              onClick={handleUpdate}
              className="p-1.5 sm:p-2 text-green-600 hover:bg-green-50 rounded-full transition-colors"
              title="Save changes"
              aria-label="Save changes"
            >
              <CheckCircleIcon className="h-5 w-5 sm:h-6 sm:w-6" />
            </button>
            <button
              onClick={() => setIsEditing(false)}
              className="p-1.5 sm:p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors"
              title="Cancel"
              aria-label="Cancel editing"
            >
              <XMarkIcon className="h-5 w-5 sm:h-6 sm:w-6" />
            </button>
          </div>
        </div>
        {error && (
          <div className="text-sm text-red-600 mt-2">
            {error}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow duration-200">
      <div className="p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3">
        <div className="flex-1 min-w-0">
          <h3 className="text-base sm:text-lg font-semibold text-slate-800 truncate">
            {habit.title}
          </h3>
          <div className="inline-block mt-1.5 px-2.5 py-0.5 text-xs sm:text-sm font-medium rounded-full bg-blue-100 text-blue-800 capitalize">
            {habit.goal_type}
          </div>
        </div>
        <div className="flex items-center justify-end sm:justify-start space-x-1 opacity-100 transition-opacity">
          <button
            onClick={() => setIsEditing(true)}
            className="p-1.5 sm:p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors"
            title="Edit habit"
            aria-label="Edit habit"
          >
            <PencilIcon className="h-4 w-4 sm:h-5 sm:w-5" />
          </button>
          <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="p-1.5 sm:p-2 text-red-500 hover:bg-red-50 rounded-full transition-colors disabled:opacity-50"
            title="Delete habit"
            aria-label="Delete habit"
          >
            <TrashIcon className="h-4 w-4 sm:h-5 sm:w-5" />
          </button>
        </div>
      </div>
      
      <div className="mt-4 flex flex-col xs:flex-row xs:items-center justify-between gap-3">
        <div className="flex items-center flex-wrap gap-2">
          <div className="px-3 py-1 rounded-full bg-gradient-to-r from-green-50 to-blue-50 text-xs sm:text-sm font-medium text-green-700 whitespace-nowrap">
            🔥 {habit.streak} day{habit.streak !== 1 ? 's' : ''}
          </div>
          <div className="text-xs text-gray-500 whitespace-nowrap">
            {new Date(habit.created_at).toLocaleDateString('en-US', { 
              year: 'numeric',
              month: 'short', 
              day: 'numeric' 
            })}
          </div>
        </div>
        <button
          onClick={completeToday}
          disabled={isCompleting}
          className="w-full xs:w-auto px-4 py-2 text-sm sm:text-base rounded-lg bg-gradient-to-r from-brand-500 to-brand-600 text-white font-medium hover:from-brand-600 hover:to-brand-700 active:scale-95 transition-all shadow-sm hover:shadow-md disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {isCompleting ? 'Completing...' : 'Complete Today'}
        </button>
      </div>
      
      {error && (
        <div className="mt-3 text-sm text-red-600">
          {error}
        </div>
      )}
      
      </div>
    </div>
  );
}
