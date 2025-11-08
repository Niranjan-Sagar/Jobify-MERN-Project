import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { createJob } from '../services/api';

const PostJob = () => {
  const [formData, setFormData] = useState({
    title: '',
    company: '',
    location: '',
    description: '',
    salary: '',
    jobType: 'full-time',
    experience: 'mid-level'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);

  const { user } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setShowSuccessPopup(false);

    // Validation
    if (!formData.title.trim() || !formData.company.trim() || 
        !formData.location.trim() || !formData.description.trim()) {
      setError('Please fill in all required fields');
      setLoading(false);
      return;
    }

    if (formData.description.length < 50) {
      setError('Job description should be at least 50 characters long');
      setLoading(false);
      return;
    }

    try {
      const jobData = {
        ...formData,
        postedBy: user.id,
        postedByName: user.name // Include employer's actual name
      };
      
      console.log('📤 Sending job data:', jobData); // DEBUG
      
      await createJob(jobData);
      
      // Show success popup
      setShowSuccessPopup(true);
      
      // Redirect after success
      setTimeout(() => {
        window.location.href = '/employer-dashboard'; // Redirect to employer dashboard
      }, 2000);
      
    } catch (error) {
      console.error('❌ Job creation error:', error);
      setError(error.response?.data?.message || 'Failed to post job. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const jobTypes = [
    { value: 'full-time', label: 'Full Time', emoji: '💼' },
    { value: 'part-time', label: 'Part Time', emoji: '⏰' },
    { value: 'contract', label: 'Contract', emoji: '📝' },
    { value: 'internship', label: 'Internship', emoji: '🎓' },
    { value: 'remote', label: 'Remote', emoji: '🏠' }
  ];

  const experienceLevels = [
    { value: 'entry', label: 'Entry Level', emoji: '🆕' },
    { value: 'mid-level', label: 'Mid Level', emoji: '⚡' },
    { value: 'senior', label: 'Senior Level', emoji: '👑' },
    { value: 'executive', label: 'Executive', emoji: '💎' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">
            Post a New Job Opportunity
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Reach thousands of qualified candidates and find the perfect fit for your team
          </p>
        </div>

        {/* SUCCESS POPUP NOTIFICATION */}
        {showSuccessPopup && (
          <div className="fixed top-4 right-4 bg-green-500 text-white px-6 py-4 rounded-lg shadow-lg z-50 animate-fade-in">
            <div className="flex items-center space-x-3">
              <span className="text-xl">✅</span>
              <div>
                <div className="font-semibold">Job Posted Successfully!</div>
                <div className="text-sm text-green-100">Redirecting to employer dashboard...</div>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Form */}
          <div className="lg:col-span-2">
            <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-xl border border-gray-200/60 p-8">
              {error && (
                <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4">
                  <div className="flex items-center">
                    <div className="text-red-600 text-lg mr-3">⚠️</div>
                    <div className="text-red-800">{error}</div>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-8">
                {/* Job Title & Company */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      Job Title *
                    </label>
                    <input
                      type="text"
                      name="title"
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                      placeholder="e.g., Senior Frontend Developer"
                      value={formData.title}
                      onChange={handleChange}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      Company Name *
                    </label>
                    <input
                      type="text"
                      name="company"
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                      placeholder="Your company name"
                      value={formData.company}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                {/* Location & Salary */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      Location *
                    </label>
                    <input
                      type="text"
                      name="location"
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                      placeholder="e.g., Remote, San Francisco, CA"
                      value={formData.location}
                      onChange={handleChange}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      Salary Range (Optional)
                    </label>
                    <input
                      type="text"
                      name="salary"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                      placeholder="e.g., $80,000 - $120,000"
                      value={formData.salary}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                {/* Job Type & Experience */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      Job Type
                    </label>
                    <select
                      name="jobType"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                      value={formData.jobType}
                      onChange={handleChange}
                    >
                      {jobTypes.map(type => (
                        <option key={type.value} value={type.value}>
                          {type.emoji} {type.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      Experience Level
                    </label>
                    <select
                      name="experience"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                      value={formData.experience}
                      onChange={handleChange}
                    >
                      {experienceLevels.map(level => (
                        <option key={level.value} value={level.value}>
                          {level.emoji} {level.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Job Description */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Job Description *
                  </label>
                  <div className="relative">
                    <textarea
                      name="description"
                      required
                      rows="8"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 resize-none"
                      placeholder="Describe the role, responsibilities, requirements, and benefits..."
                      value={formData.description}
                      onChange={handleChange}
                    />
                    <div className="absolute bottom-3 right-3 text-sm text-gray-500">
                      {formData.description.length}/50
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    Minimum 50 characters. Include key responsibilities, requirements, and what makes your company great!
                  </p>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-4 px-6 rounded-xl font-semibold text-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                >
                  {loading ? (
                    <span className="flex items-center justify-center">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-3"></div>
                      Posting Job...
                    </span>
                  ) : (
                    '🚀 Post Job Opportunity'
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* Sidebar - Tips */}
          <div className="space-y-6">
            {/* Tips Card */}
            <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6">
              <h3 className="font-semibold text-blue-800 mb-4 flex items-center">
                💡 Writing Tips
              </h3>
              <ul className="space-y-3 text-sm text-blue-700">
                <li className="flex items-start">
                  <span className="mr-2">•</span>
                  Be specific about role requirements
                </li>
                <li className="flex items-start">
                  <span className="mr-2">•</span>
                  Highlight company culture & benefits
                </li>
                <li className="flex items-start">
                  <span className="mr-2">•</span>
                  Include key responsibilities
                </li>
                <li className="flex items-start">
                  <span className="mr-2">•</span>
                  Mention growth opportunities
                </li>
              </ul>
            </div>

            {/* Stats Card */}
            <div className="bg-green-50 border border-green-200 rounded-2xl p-6">
              <h3 className="font-semibold text-green-800 mb-4 flex items-center">
                📊 Why Post Here?
              </h3>
              <div className="space-y-3 text-sm text-green-700">
                <div className="flex justify-between">
                  <span>Active Job Seekers</span>
                  <span className="font-semibold">10,000+</span>
                </div>
                <div className="flex justify-between">
                  <span>Avg. Response Time</span>
                  <span className="font-semibold">24-48h</span>
                </div>
                <div className="flex justify-between">
                  <span>Success Rate</span>
                  <span className="font-semibold">85%</span>
                </div>
              </div>
            </div>

            {/* Preview Card */}
            <div className="bg-purple-50 border border-purple-200 rounded-2xl p-6">
              <h3 className="font-semibold text-purple-800 mb-4 flex items-center">
                👀 Quick Preview
              </h3>
              <div className="text-sm text-purple-700 space-y-2">
                <div className="font-medium">{formData.title || 'Job Title'}</div>
                <div className="text-purple-600">
                  {formData.company || 'Company'} • {formData.location || 'Location'}
                </div>
                {formData.salary && (
                  <div className="text-green-600">💰 {formData.salary}</div>
                )}
                <div className="text-xs text-purple-500">
                  Posted by: {user?.name || 'You'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostJob;