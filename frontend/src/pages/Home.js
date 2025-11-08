import React, { useState, useEffect, useRef } from 'react';
import { getJobs } from '../services/api';
import JobCard from '../components/JobCard';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const Home = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredJobs, setFilteredJobs] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [heroVisible, setHeroVisible] = useState(false);
  const [statsVisible, setStatsVisible] = useState(false);
  const [jobsVisible, setJobsVisible] = useState(false);
  
  const { isAuthenticated } = useAuth();
  const searchRef = useRef(null);
  const heroRef = useRef(null);
  const statsRef = useRef(null);
  const jobsRef = useRef(null);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const jobsData = await getJobs();
      setJobs(jobsData);
      setFilteredJobs(jobsData);
      
      // Trigger animations after data loads
      setTimeout(() => {
        setStatsVisible(true);
        setJobsVisible(true);
      }, 500);
      
    } catch (error) {
      setError('Failed to fetch jobs. Please try again later.');
      console.error('Error fetching jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
    setHeroVisible(true);
    
    // Intersection Observer for scroll animations
    const observers = [];
    
    if (statsRef.current) {
      const statsObserver = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setStatsVisible(true);
          }
        },
        { threshold: 0.3 }
      );
      statsObserver.observe(statsRef.current);
      observers.push(statsObserver);
    }
    
    if (jobsRef.current) {
      const jobsObserver = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setJobsVisible(true);
          }
        },
        { threshold: 0.2 }
      );
      jobsObserver.observe(jobsRef.current);
      observers.push(jobsObserver);
    }
    
    return () => observers.forEach(observer => observer.disconnect());
  }, []);

  // Enhanced search with animation
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredJobs(jobs);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    
    const searchLower = searchTerm.toLowerCase();
    const filtered = jobs.filter(job => {
      if (!job) return false;
      
      return (
        (job.title && job.title.toLowerCase().includes(searchLower)) ||
        (job.company && job.company.toLowerCase().includes(searchLower)) ||
        (job.location && job.location.toLowerCase().includes(searchLower)) ||
        (job.description && job.description.toLowerCase().includes(searchLower))
      );
    });
    
    // Add delay for search animation
    setTimeout(() => {
      setFilteredJobs(filtered);
      setIsSearching(false);
    }, 300);
    
  }, [searchTerm, jobs]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchRef.current) {
      searchRef.current.focus();
    }
  };

  const handleClearSearch = () => {
    setSearchTerm('');
    if (searchRef.current) {
      searchRef.current.focus();
    }
  };

  // Floating animation elements
  const FloatingElement = ({ children, delay = 0 }) => (
    <div 
      className="animate-float" 
      style={{ animationDelay: `${delay}s` }}
    >
      {children}
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-8">
        <div className="container mx-auto px-4">
          {/* Animated Loading Skeleton */}
          <div className="text-center mb-12">
            <div className="animate-pulse">
              <div className="h-12 bg-gradient-to-r from-blue-200 to-purple-200 rounded-full w-1/3 mx-auto mb-6"></div>
              <div className="h-6 bg-gray-200 rounded w-1/2 mx-auto"></div>
            </div>
          </div>
          
          {/* Shimmer Loading Cards */}
          {[...Array(3)].map((_, i) => (
            <div 
              key={i} 
              className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-lg p-8 mb-6 animate-pulse"
              style={{ animationDelay: `${i * 0.2}s` }}
            >
              <div className="flex justify-between items-start mb-6">
                <div className="flex-1">
                  <div className="h-8 bg-gradient-to-r from-gray-200 to-gray-300 rounded-2xl w-2/3 mb-4"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
                  <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                </div>
                <div className="h-12 w-24 bg-gray-200 rounded-2xl ml-6"></div>
              </div>
              <div className="h-12 bg-gray-100 rounded-2xl"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 overflow-hidden">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse-slow"></div>
        <div className="absolute top-1/3 right-1/4 w-72 h-72 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-bounce-slow"></div>
        <div className="absolute bottom-1/4 left-1/2 w-72 h-72 bg-pink-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-ping-slow"></div>
      </div>

      {/* Hero Section with Staggered Animations */}
      <section 
        ref={heroRef}
        className="relative bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-700 text-white py-32 overflow-hidden"
      >
        {/* Animated Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: `radial-gradient(circle at 25% 25%, white 2%, transparent 2.5%),
                            radial-gradient(circle at 75% 75%, white 2%, transparent 2.5%)`,
            backgroundSize: '60px 60px'
          }}></div>
        </div>

        {/* Floating Shapes */}
        <FloatingElement delay={0}>
          <div className="absolute top-20 left-10 w-16 h-16 bg-white/10 rounded-2xl rotate-45"></div>
        </FloatingElement>
        <FloatingElement delay={1}>
          <div className="absolute top-40 right-20 w-12 h-12 bg-white/10 rounded-full"></div>
        </FloatingElement>
        <FloatingElement delay={2}>
          <div className="absolute bottom-20 left-20 w-20 h-20 bg-white/5 rounded-3xl rotate-12"></div>
        </FloatingElement>

        <div className="container mx-auto px-4 text-center relative z-10">
          {/* Main Heading with Typing Animation */}
          <div className={`transform transition-all duration-1000 ${
            heroVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'
          }`}>
            <h1 className="text-6xl md:text-7xl font-black mb-6 leading-tight">
              Find Your{' '}
              <span className="gradient-text animate-gradient bg-gradient-to-r from-yellow-400 via-orange-400 to-red-400 bg-clip-text text-transparent">
                Dream Career
              </span>
            </h1>
          </div>

          {/* Subtitle with Fade-in */}
          <div className={`transform transition-all duration-1000 delay-300 ${
            heroVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'
          }`}>
            <p className="text-xl md:text-2xl mb-12 text-blue-100 max-w-3xl mx-auto leading-relaxed">
              Discover <span className="font-semibold text-yellow-300">thousands</span> of amazing opportunities from top companies worldwide. 
              Your next career adventure starts <span className="font-semibold text-green-300">right here</span>.
            </p>
          </div>

          {/* Enhanced Search Bar with Glow Effect */}
          <div className={`max-w-4xl mx-auto transform transition-all duration-1000 delay-500 ${
            heroVisible ? 'translate-y-0 opacity-100 scale-100' : 'translate-y-10 opacity-0 scale-95'
          }`}>
            <form 
              onSubmit={handleSearchSubmit} 
              className="bg-white/20 backdrop-blur-xl rounded-3xl p-3 border-2 border-white/30 shadow-2xl animate-glow"
            >
              <div className="flex items-center">
                <div className="flex-1 flex items-center">
                  <span className="text-white/80 ml-6 text-2xl">🚀</span>
                  <input
                    ref={searchRef}
                    type="text"
                    placeholder="Search dream jobs, amazing companies, perfect locations..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-transparent border-none text-white placeholder-white/70 focus:outline-none px-6 py-5 text-xl font-medium"
                  />
                </div>
                <button 
                  type="submit"
                  disabled={isSearching}
                  className="bg-gradient-to-r from-yellow-400 to-orange-400 text-gray-900 px-8 py-5 rounded-2xl font-bold text-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                >
                  {isSearching ? (
                    <span className="flex items-center">
                      <div className="w-5 h-5 border-2 border-gray-900 border-t-transparent rounded-full animate-spin mr-2"></div>
                      Searching...
                    </span>
                  ) : (
                    '✨ Find Jobs'
                  )}
                </button>
              </div>
            </form>

            {/* Search Status with Smooth Transitions */}
            {searchTerm && (
              <div className="mt-6 text-white/90 text-lg animate-fade-in">
                <div className="flex items-center justify-center space-x-4">
                  <span>🔍 Searching for: <strong>"{searchTerm}"</strong></span>
                  <span className="bg-white/20 px-3 py-1 rounded-full text-sm">
                    {filteredJobs.length} amazing matches found
                  </span>
                  <button 
                    onClick={handleClearSearch}
                    className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-xl font-semibold transition-all duration-300 transform hover:scale-110"
                  >
                    ✨ Clear Search
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Scroll Indicator */}
          <div className={`mt-16 animate-bounce ${
            heroVisible ? 'opacity-100' : 'opacity-0'
          }`}>
            <div className="text-white/60 text-sm">👇 Scroll to explore opportunities</div>
          </div>
        </div>
      </section>

      {/* Animated Stats Section */}
      <section 
        ref={statsRef}
        className="relative py-20 bg-gradient-to-r from-white/90 to-blue-50/90 backdrop-blur-sm overflow-hidden"
      >
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            {[
              { number: jobs.length, label: 'Active Jobs', emoji: '💼', color: 'from-blue-500 to-cyan-500', delay: 0 },
              { number: '24/7', label: 'Job Support', emoji: '🛠️', color: 'from-green-500 to-emerald-500', delay: 200 },
              { number: '100%', label: 'Free Service', emoji: '🎁', color: 'from-purple-500 to-pink-500', delay: 400 }
            ].map((stat, index) => (
              <div
                key={index}
                className={`transform transition-all duration-1000 delay-${stat.delay} ${
                  statsVisible 
                    ? 'translate-y-0 opacity-100 scale-100' 
                    : 'translate-y-10 opacity-0 scale-95'
                }`}
              >
                <div className="bg-white/80 backdrop-blur-lg rounded-3xl p-8 shadow-2xl border border-white/60 hover-lift group">
                  <div className={`text-4xl mb-4 bg-gradient-to-r ${stat.color} bg-clip-text text-transparent font-black group-hover:scale-110 transition-transform duration-300`}>
                    {stat.number}+
                  </div>
                  <div className="flex items-center justify-center space-x-3 text-gray-700">
                    <span className="text-2xl">{stat.emoji}</span>
                    <span className="text-lg font-semibold">{stat.label}</span>
                  </div>
                  <div className="mt-4 h-1 bg-gradient-to-r from-gray-200 to-gray-300 rounded-full overflow-hidden">
                    <div 
                      className={`h-full bg-gradient-to-r ${stat.color} transition-all duration-1000 delay-${stat.delay + 500}`}
                      style={{ width: statsVisible ? '100%' : '0%' }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Jobs Section with Staggered Animations */}
      <section 
        ref={jobsRef}
        className="relative py-20"
      >
        <div className="container mx-auto px-4">
          {/* Section Header */}
          <div className={`text-center mb-16 transform transition-all duration-1000 ${
            jobsVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'
          }`}>
            <h2 className="text-5xl font-black text-gray-800 mb-6">
              Amazing <span className="gradient-text">Job Opportunities</span> 🚀
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Discover your next career move from our curated selection of top-tier positions
            </p>
          </div>

          {/* Results Count */}
          <div className={`flex justify-between items-center mb-12 transform transition-all duration-1000 delay-300 ${
            jobsVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'
          }`}>
            <div>
              <h3 className="text-3xl font-bold text-gray-800 mb-2">
                {searchTerm ? `Results for "${searchTerm}"` : 'Featured Positions'}
              </h3>
              <p className="text-gray-600 text-lg">
                🎯 Found <strong>{filteredJobs.length}</strong> perfect match{filteredJobs.length !== 1 ? 'es' : ''} for you
              </p>
            </div>
            
            {!isAuthenticated && (
              <div className="bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-2xl p-6 shadow-2xl animate-pulse-glow">
                <p className="text-lg font-semibold">
                  ⭐ <strong>Join Now</strong> to unlock amazing opportunities!
                </p>
              </div>
            )}
          </div>

          {/* Error State */}
          {error && (
            <div className="bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-2xl p-8 text-center mb-8 shadow-2xl animate-shake">
              <div className="text-4xl mb-4">⚠️</div>
              <div className="text-2xl font-bold mb-4">{error}</div>
              <button
                onClick={fetchJobs}
                className="bg-white text-red-600 px-8 py-4 rounded-2xl font-bold text-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105"
              >
                🔄 Try Again
              </button>
            </div>
          )}

          {/* Jobs Grid with Staggered Animation */}
          {filteredJobs.length === 0 ? (
            <div className={`text-center py-20 transform transition-all duration-1000 ${
              jobsVisible ? 'translate-y-0 opacity-100 scale-100' : 'translate-y-10 opacity-0 scale-95'
            }`}>
              <div className="text-8xl mb-6 animate-bounce">
                {searchTerm ? '🔍' : '💼'}
              </div>
              <h3 className="text-4xl font-black text-gray-800 mb-4">
                {searchTerm ? 'No Perfect Matches Yet' : 'Amazing Opportunities Coming Soon!'}
              </h3>
              <p className="text-xl text-gray-600 mb-8 max-w-md mx-auto">
                {searchTerm 
                  ? `We couldn't find jobs matching "${searchTerm}". Try different keywords or browse all opportunities!` 
                  : 'Exciting new positions are being added constantly. Check back soon for amazing opportunities!'
                }
              </p>
              <div className="flex gap-6 justify-center">
                {searchTerm && (
                  <button
                    onClick={handleClearSearch}
                    className="bg-gradient-to-r from-blue-500 to-purple-500 text-white px-8 py-4 rounded-2xl font-bold text-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105"
                  >
                    🌟 Show All Opportunities
                  </button>
                )}
                <button
                  onClick={fetchJobs}
                  className="bg-gradient-to-r from-gray-500 to-gray-700 text-white px-8 py-4 rounded-2xl font-bold text-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105"
                >
                  🔄 Refresh Opportunities
                </button>
              </div>
            </div>
          ) : (
            <div className="grid gap-8">
              {filteredJobs.map((job, index) => (
                <div
                  key={job._id}
                  className={`transform transition-all duration-500 ${
                    jobsVisible 
                      ? 'translate-y-0 opacity-100 scale-100' 
                      : 'translate-y-10 opacity-0 scale-95'
                  }`}
                  style={{ transitionDelay: `${index * 100}ms` }}
                >
                  <JobCard 
                    job={job} 
                    onApply={fetchJobs}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Enhanced CTA Section */}
      {!isAuthenticated && (
        <section className="relative py-24 bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-700 text-white overflow-hidden">
          {/* Animated Background */}
          <div className="absolute inset-0">
            <div className="absolute inset-0 bg-black/20"></div>
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-transparent via-white/10 to-transparent animate-shine"></div>
          </div>

          <div className="container mx-auto px-4 text-center relative z-10">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-5xl md:text-6xl font-black mb-8 animate-pulse-glow">
                Ready for Your{' '}
                <span className="bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent">
                  Career Adventure?
                </span>
              </h2>
              <p className="text-xl md:text-2xl mb-12 text-blue-100 leading-relaxed">
                Join <strong className="text-yellow-300">thousands</strong> of successful professionals who 
                transformed their careers with us. Your dream job is waiting! 🎉
              </p>
              
              <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
                <Link to="/register" className="group">
                  <button className="bg-gradient-to-r from-yellow-400 to-orange-400 text-gray-900 px-12 py-6 rounded-2xl font-black text-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-110 group-hover:animate-bounce">
                    🚀 Start Your Journey Now
                  </button>
                </Link>
                
                <Link to="/" className="group">
                  <button className="border-2 border-white text-white px-12 py-6 rounded-2xl font-bold text-xl hover:bg-white/10 transition-all duration-300 transform hover:scale-105 group-hover:border-yellow-400">
                    💫 Learn More
                  </button>
                </Link>
              </div>

              {/* Trust Indicators */}
              <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 text-blue-100">
                {[
                  { icon: '⭐', text: '4.9/5 Satisfaction' },
                  { icon: '🏆', text: 'Award Winning' },
                  { icon: '🔒', text: '100% Secure' }
                ].map((item, index) => (
                  <div key={index} className="flex items-center justify-center space-x-3 text-lg">
                    <span className="text-2xl">{item.icon}</span>
                    <span>{item.text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default Home;