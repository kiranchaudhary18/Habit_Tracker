import { useState } from 'react'
import { getHabitSuggestions } from '../utils/ai'
import { supabase } from '../utils/supabaseClient'
import { useAuth } from '../context/AuthContext.jsx'

export default function AIBox() {
  const { user } = useAuth()
  const [goalType, setGoalType] = useState('fitness')
  const [loading, setLoading] = useState(false)
  const [suggestions, setSuggestions] = useState([])

  const generate = async () => {
    try {
      setLoading(true)
      const list = await getHabitSuggestions(goalType)
      setSuggestions(list)
    } catch (e) {
      alert(e.message)
    } finally {
      setLoading(false)
    }
  }

  const addToHabit = async (title) => {
    const { error } = await supabase
      .from('habits')
      .insert({ title, goal_type: goalType, user_id: user.id, streak: 0 })
    if (error) return alert(error.message)
    alert('Habit added')
  }

  return (
    <div className="p-4 bg-white rounded-xl shadow-sm border border-slate-200 space-y-3">
      <div className="flex items-center justify-between">
        <div className="font-semibold text-slate-700">AI Habit Suggestions</div>
        <div className="flex gap-2">
          <select value={goalType} onChange={(e) => setGoalType(e.target.value)} className="px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-brand-400">
            <option value="fitness">fitness</option>
            <option value="study">study</option>
            <option value="health">health</option>
            <option value="finance">finance</option>
            <option value="gaming">gaming</option>
          </select>
          <button disabled={loading} onClick={generate} className="px-3 py-2 rounded-md bg-brand-600 text-white hover:bg-brand-700 transition disabled:opacity-60">{loading ? 'Thinking...' : 'Get Suggestions'}</button>
        </div>
      </div>
      <ul className="space-y-2">
        {suggestions.map((s, i) => (
          <li key={i} className="p-3 border rounded-md flex items-center justify-between">
            <span className="text-slate-700">{s}</span>
            <button onClick={() => addToHabit(s)} className="px-3 py-1.5 rounded-md bg-emerald-600 text-white hover:bg-emerald-700 transition">Add to Habit</button>
          </li>
        ))}
      </ul>
    </div>
  )
}
