import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
const Navbar = () => {
  const { user, logout, isEmployer, isAuthenticated } = useAuth();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <nav className="bg-white/80 backdrop-blur-lg border-b border-gray-200/60 shadow-sm sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link 
  to="/" 
  className="flex items-center space-x-2 group"
>
  <img src="/Jobify.png" alt="Jobify" className="h-10 w-auto rounded-[20%]"/>
  <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
    Jobify
  </span>
</Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-8">
            <Link 
              to="/" 
              className={`font-medium transition-all duration-300 hover:text-blue-600 ${
                location.pathname === '/' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-700'
              }`}
            >
              Home
            </Link>
            
            {isAuthenticated ? (
              <>
                {isEmployer ? (
                  <Link 
                    to="/post-job" 
                    className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-4 py-2 rounded-lg font-medium hover:shadow-lg transition-all duration-300 transform hover:scale-105"
                  >
                    📝 Post Job
                  </Link>
                ) : (
                  <Link 
                    to="/dashboard" 
                    className={`font-medium transition-all duration-300 hover:text-blue-600 ${
                      location.pathname === '/dashboard' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-700'
                    }`}
                  >
                    📊 Dashboard
                  </Link>
                )}

                {user && user.role === 'employer' && (
  <Link to="/employer-dashboard" className="text-gray-700 hover:text-blue-600">
    Dashboard
  </Link>
)}
                
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-blue-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                      {user?.name?.charAt(0).toUpperCase()}
                    </div>
                    <span className="font-medium text-gray-700">{user?.name}</span>
                  </div>
                  <button 
                    onClick={logout}
                    className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-200 transition-all duration-300"
                  >
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-4">
                <Link 
                  to="/login" 
                  className="font-medium text-gray-700 hover:text-blue-600 transition-all duration-300"
                >
                  Login
                </Link>
                <Link 
                  to="/register" 
                  className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-2 rounded-lg font-medium hover:shadow-lg transition-all duration-300 transform hover:scale-105"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button 
            className="md:hidden text-gray-700"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            ☰
          </button>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-200 bg-white/95 backdrop-blur-lg">
            <div className="flex flex-col space-y-4">
              <Link to="/" className="font-medium text-gray-700">Home</Link>
              {isAuthenticated ? (
                <>
                  {isEmployer ? (
                    <Link to="/post-job" className="font-medium text-gray-700">Post Job</Link>
                  ) : (
                    <Link to="/dashboard" className="font-medium text-gray-700">Dashboard</Link>
                  )}
                  <button 
                    onClick={logout}
                    className="text-left font-medium text-gray-700"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="font-medium text-gray-700">Login</Link>
                  <Link to="/register" className="font-medium text-gray-700">Register</Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;