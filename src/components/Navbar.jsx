import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useState, useEffect } from 'react';

export default function Navbar() {
  const { signOut } = useAuth()
  const location = useLocation()
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  
  const active = (path) => location.pathname.startsWith(path)
  
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth >= 768) {
        setIsMenuOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const NavLinks = () => (
    <>
      <Link to="/dashboard" className={`block px-4 py-2 text-sm rounded-md hover:bg-slate-100 transition ${active('/dashboard') ? 'text-brand-700 font-medium' : 'text-slate-600'}`}>
        Dashboard
      </Link>
      <Link to="/habits" className={`block px-4 py-2 text-sm rounded-md hover:bg-slate-100 transition ${active('/habits') ? 'text-brand-700 font-medium' : 'text-slate-600'}`}>
        Habits
      </Link>
      <Link to="/suggestions" className={`block px-4 py-2 text-sm rounded-md hover:bg-slate-100 transition ${active('/suggestions') ? 'text-brand-700 font-medium' : 'text-slate-600'}`}>
        Suggestions
      </Link>
      <button 
        onClick={signOut} 
        className="block w-full text-left px-4 py-2 text-sm rounded-md bg-brand-600 text-white hover:bg-brand-700 transition mt-2"
      >
        Logout
      </button>
    </>
  );

  return (
    <nav className="sticky top-0 z-10 backdrop-blur bg-white/70 border-b border-slate-200">
      <div className="max-w-5xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center justify-between w-full md:w-auto">
            <Link to="/dashboard" className="text-lg font-semibold text-brand-700">
              AI Habit Tracker
            </Link>
            {isMobile && (
              <button 
                onClick={toggleMenu}
                className="md:hidden p-2 rounded-md text-slate-600 hover:bg-slate-100 focus:outline-none"
                aria-label="Toggle menu"
              >
                <svg 
                  className="w-6 h-6" 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24" 
                  xmlns="http://www.w3.org/2000/svg"
                >
                  {isMenuOpen ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
                  )}
                </svg>
              </button>
            )}
          </div>
          
          {!isMobile && (
            <div className="hidden md:flex items-center space-x-4">
              <NavLinks />
            </div>
          )}
        </div>
        
        {/* Mobile menu */}
        {isMobile && isMenuOpen && (
          <div className="md:hidden mt-2 py-2 space-y-1 bg-white rounded-md shadow-lg">
            <NavLinks />
          </div>
        )}
      </div>
    </nav>
  )
}
