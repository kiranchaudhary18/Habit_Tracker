import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function Login() {
  const { signIn } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname || '/dashboard'

  const onSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await signIn(email, password)
      navigate(from, { replace: true })
    } catch (e) {
      alert(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen grid place-items-center">
      <div className="w-full max-w-md p-6 bg-white rounded-2xl shadow-sm border border-slate-200">
        <div className="text-2xl font-semibold text-slate-800 mb-2">Welcome back</div>
        <div className="text-slate-500 mb-6">Sign in to continue</div>
        <form onSubmit={onSubmit} className="space-y-3">
          <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-brand-400" />
          <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-brand-400" />
          <button disabled={loading} className="w-full px-3 py-2 rounded-md bg-brand-600 text-white hover:bg-brand-700 transition disabled:opacity-60">{loading ? 'Signing in...' : 'Sign In'}</button>
        </form>
        <div className="text-sm text-slate-600 mt-4">No account? <Link to="/signup" className="text-brand-700 font-medium">Create one</Link></div>
      </div>
    </div>
  )
}
