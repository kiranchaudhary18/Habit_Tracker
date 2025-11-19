import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function Signup() {
  const { signUp } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const onSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await signUp(email, password)
      alert('Check your email for confirmation. Once confirmed, sign in.')
      navigate('/login')
    } catch (e) {
      alert(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen grid place-items-center">
      <div className="w-full max-w-md p-6 bg-white rounded-2xl shadow-sm border border-slate-200">
        <div className="text-2xl font-semibold text-slate-800 mb-2">Create account</div>
        <div className="text-slate-500 mb-6">Sign up to start tracking habits</div>
        <form onSubmit={onSubmit} className="space-y-3">
          <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-brand-400" />
          <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-brand-400" />
          <button disabled={loading} className="w-full px-3 py-2 rounded-md bg-brand-600 text-white hover:bg-brand-700 transition disabled:opacity-60">{loading ? 'Creating...' : 'Sign Up'}</button>
        </form>
        <div className="text-sm text-slate-600 mt-4">Already have an account? <Link to="/login" className="text-brand-700 font-medium">Sign in</Link></div>
      </div>
    </div>
  )
}
