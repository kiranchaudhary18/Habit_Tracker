import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../utils/supabaseClient'
import { useAuth } from '../context/AuthContext.jsx'
import HabitCard from '../components/HabitCard'
import { Bar } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'
import { Link } from 'react-router-dom'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

function ymd(d) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export default function Dashboard() {
  const { user } = useAuth()
  const [habits, setHabits] = useState([])
  const [loading, setLoading] = useState(true)
  const [logs, setLogs] = useState([])

  const loadData = async () => {
    try {
      setLoading(true);
      const { data: h, error: he } = await supabase
        .from('habits')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      
      if (he) throw he;
      
      setHabits(h || []);

      const start = new Date(Date.now() - 6 * 86400000);
      const startDate = ymd(start);
      const endDate = ymd(new Date());
      const ids = (h || []).map(x => x.id);
      
      if (ids.length) {
        const { data: l, error: le } = await supabase
          .from('habit_logs')
          .select('habit_id,date,completed')
          .in('habit_id', ids)
          .gte('date', startDate)
          .lte('date', endDate)
          .eq('completed', true);
        
        if (le) throw le;
        setLogs(l || []);
      } else {
        setLogs([]);
      }
    } catch (error) {
      console.error('Error loading data:', error);
      alert('Failed to load data. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadData() }, [])

  const chart = useMemo(() => {
    const labels = [...Array(7)].map((_, i) => {
      const d = new Date(Date.now() - (6 - i) * 86400000)
      return `${d.getMonth() + 1}/${d.getDate()}`
    })
    const dates = [...Array(7)].map((_, i) => ymd(new Date(Date.now() - (6 - i) * 86400000)))
    const counts = dates.map(date => logs.filter(l => l.date === date && l.completed).length)
    return {
      labels,
      datasets: [
        {
          label: 'Completions',
          data: counts,
          backgroundColor: 'rgba(59,130,246,0.6)'
        }
      ]
    }
  }, [logs])

  // Get today's completed habits
  const today = ymd(new Date());
  const todayCompletedHabits = useMemo(() => {
    return logs
      .filter(log => log.date === today && log.completed)
      .map(log => ({
        ...habits.find(h => h.id === log.habit_id),
        completedAt: log.date
      }));
  }, [logs, habits, today]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-800">Dashboard</h1>
          <p className="text-slate-500">Track your daily habits and streaks</p>
        </div>
        <Link to="/suggestions" className="px-3 py-2 rounded-md bg-emerald-600 text-white hover:bg-emerald-700 transition">AI Suggestions</Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-3">
          <div className="text-slate-700 font-semibold">Today's Habits</div>
          {loading ? (
            <div className="p-4 bg-white rounded-xl border">Loading...</div>
          ) : habits.length ? (
            habits.map(h => (
              <HabitCard 
                key={h.id} 
                habit={h} 
                onChange={loadData}
                onDelete={async (habitId) => {
                  try {
                    // First, optimistically update the UI
                    setHabits(prevHabits => prevHabits.filter(habit => habit.id !== habitId));
                    
                    // Then delete from the database
                    const { error } = await supabase
                      .from('habits')
                      .delete()
                      .eq('id', habitId);
                    
                    if (error) {
                      // If there's an error, reload the data to sync with the server
                      await loadData();
                      throw error;
                    }
                    
                    // Also update logs to remove entries for the deleted habit
                    setLogs(prevLogs => prevLogs.filter(log => log.habit_id !== habitId));
                    
                    return true;
                  } catch (error) {
                    console.error('Error deleting habit:', error);
                    // Reload data to ensure UI is in sync with the server
                    await loadData();
                    alert('Failed to delete habit. Please try again.');
                    return false;
                  }
                }}
              />
            ))
          ) : (
            <div className="p-4 bg-white rounded-xl border">No habits yet. Add some in Habits.</div>
          )}
        </div>

        <div className="p-4 bg-white rounded-xl shadow-sm border border-slate-200">
          <div className="text-slate-700 font-semibold mb-3">Weekly Analytics</div>
          <Bar height={200} data={chart} options={{
            responsive: true,
            plugins: { legend: { display: false }, title: { display: false } },
            scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
          }} />
          
          {/* Today's Completed Habits */}
          <div className="mt-6">
            <h3 className="text-lg font-medium text-slate-800 mb-3">Today's Completions</h3>
            {todayCompletedHabits.length > 0 ? (
              <div className="space-y-2">
                {todayCompletedHabits.map((habit, index) => (
                  <div key={index} className="flex items-center p-3 bg-green-50 rounded-lg">
                    <CheckCircleIcon className="h-5 w-5 text-green-500 mr-2" />
                    <span className="text-sm font-medium text-slate-800">{habit.title}</span>
                    <span className="ml-auto text-xs text-slate-500">
                      Completed at {new Date(habit.completedAt).toLocaleTimeString()}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-4 text-slate-500 text-sm">
                No habits completed yet today
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
