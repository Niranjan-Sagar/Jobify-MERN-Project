import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { registerUser, loginUser, uploadResume } from '../services/api';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'jobseeker'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [step, setStep] = useState(1);
  const [resume, setResume] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleResumeUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['.pdf', '.doc', '.docx'];
    const fileExtension = '.' + file.name.split('.').pop().toLowerCase();
    
    if (!allowedTypes.includes(fileExtension)) {
      setError('Please upload a PDF, DOC, or DOCX file');
      e.target.value = ''; // Clear the file input
      return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('File size must be less than 5MB');
      e.target.value = ''; // Clear the file input
      return;
    }

    setResume(file);
    setError('');
  };

  const validateStep1 = () => {
    if (!formData.name.trim()) {
      setError('Please enter your full name');
      return false;
    }
    if (!formData.email.trim()) {
      setError('Please enter your email address');
      return false;
    }
    if (!/\S+@\S+\.\S+/.test(formData.email)) {
      setError('Please enter a valid email address');
      return false;
    }
    return true;
  };

  const validateStep2 = () => {
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (validateStep1()) {
      setStep(2);
      setError('');
    }
  };

  const handleBack = () => {
    setStep(1);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateStep2()) return;

    setLoading(true);
    setError('');

    try {
      let resumeUrl = null;

      // Upload resume if provided
      if (resume) {
        try {
          setUploadProgress(50);
          console.log('📤 Uploading resume during registration...');
          const uploadResult = await uploadResume(resume);
          resumeUrl = uploadResult.resumeUrl;
          setUploadProgress(100);
          console.log('✅ Resume uploaded successfully:', resumeUrl);
        } catch (uploadError) {
          console.error('❌ Resume upload failed:', uploadError);
          setError(`Resume upload failed: ${uploadError.message}`);
          setLoading(false);
          return;
        }
      }

      // Register user with resume URL
      const userData = {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role,
        resume: resumeUrl // Include resume URL in registration
      };
      
      console.log('📝 Registering user with data:', { ...userData, password: '***' });
      
      // Register user
      await registerUser(userData);

      // Auto login after registration
      const loginResponse = await loginUser({
        email: formData.email,
        password: formData.password
      });
      
      // Update user data with resume information
      const userWithResume = {
        ...loginResponse.user,
        resume: resumeUrl,
        hasResume: !!resumeUrl
      };
      
      login(userWithResume, loginResponse.token);
      
      // Success message based on role
      const successMessage = formData.role === 'jobseeker' 
        ? '🎉 Welcome! Start exploring job opportunities.' 
        : '🏢 Welcome! Start posting jobs and finding talent.';
      
      // Success animation delay
      setTimeout(() => {
        navigate('/', { replace: true });
      }, 2000);
      
    } catch (error) {
      console.error('❌ Registration error:', error);
      setError(error.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
      setUploadProgress(0);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div className="text-center">
          <Link 
            to="/" 
            className="flex items-center space-x-2 group"
          >
            <img src="/Jobify.png" alt="Jobify" className="h-10 w-auto rounded-[20%]"/>
            <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Jobify
            </span>
          </Link>
          
          <h2 className="text-3xl font-bold text-gray-900">
            Join Our Community
          </h2>
          <p className="mt-2 text-gray-600">
            Create your account and start your journey
          </p>
        </div>

        {/* Progress Steps */}
        <div className="flex justify-center mb-8">
          <div className="flex items-center space-x-4">
            <div className={`flex items-center justify-center w-8 h-8 rounded-full ${
              step >= 1 ? 'bg-green-600 text-white' : 'bg-gray-300 text-gray-600'
            } transition-all duration-300`}>
              1
            </div>
            <div className={`w-12 h-1 ${
              step >= 2 ? 'bg-green-600' : 'bg-gray-300'
            } transition-all duration-300`}></div>
            <div className={`flex items-center justify-center w-8 h-8 rounded-full ${
              step >= 2 ? 'bg-green-600 text-white' : 'bg-gray-300 text-gray-600'
            } transition-all duration-300`}>
              2
            </div>
          </div>
        </div>

        {/* Registration Form */}
        <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-xl border border-gray-200/60 p-8">
          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4 animate-shake">
              <div className="flex items-center">
                <div className="text-red-600 text-lg mr-3">⚠️</div>
                <div className="text-red-800 text-sm">{error}</div>
              </div>
            </div>
          )}

          {/* Upload Progress Bar */}
          {uploadProgress > 0 && uploadProgress < 100 && (
            <div className="mb-6">
              <div className="flex justify-between text-sm text-gray-600 mb-2">
                <span>Uploading resume...</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-green-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                ></div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Step 1: Personal Info */}
            {step === 1 && (
              <div className="space-y-6 animate-fade-in">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Full Name
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span className="text-gray-400">👤</span>
                    </div>
                    <input
                      name="name"
                      type="text"
                      required
                      className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300"
                      placeholder="Enter your full name"
                      value={formData.name}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span className="text-gray-400">📧</span>
                    </div>
                    <input
                      name="email"
                      type="email"
                      required
                      className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300"
                      placeholder="Enter your email"
                      value={formData.email}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleNext}
                  className="w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-xl text-white bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-all duration-300 transform hover:scale-105"
                >
                  Continue →
                </button>
              </div>
            )}

            {/* Step 2: Account Setup */}
            {step === 2 && (
              <div className="space-y-6 animate-fade-in">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Account Type
                  </label>
                  <div className="grid grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={() => setFormData({...formData, role: 'jobseeker'})}
                      className={`p-4 border-2 rounded-xl text-center transition-all duration-300 ${
                        formData.role === 'jobseeker' 
                          ? 'border-green-500 bg-green-50 shadow-md' 
                          : 'border-gray-300 hover:border-green-300'
                      }`}
                    >
                      <div className="text-2xl mb-2">💼</div>
                      <div className="font-medium text-gray-700">Job Seeker</div>
                      <div className="text-xs text-gray-500 mt-1">Find jobs</div>
                    </button>
                    
                    <button
                      type="button"
                      onClick={() => setFormData({...formData, role: 'employer'})}
                      className={`p-4 border-2 rounded-xl text-center transition-all duration-300 ${
                        formData.role === 'employer' 
                          ? 'border-blue-500 bg-blue-50 shadow-md' 
                          : 'border-gray-300 hover:border-blue-300'
                      }`}
                    >
                      <div className="text-2xl mb-2">🏢</div>
                      <div className="font-medium text-gray-700">Employer</div>
                      <div className="text-xs text-gray-500 mt-1">Post jobs</div>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Password
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span className="text-gray-400">🔒</span>
                    </div>
                    <input
                      name="password"
                      type={showPassword ? "text" : "password"}
                      required
                      className="block w-full pl-10 pr-12 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300"
                      placeholder="Create a password"
                      value={formData.password}
                      onChange={handleChange}
                    />
                    <button
                      type="button"
                      className="absolute inset-y-0 right-0 pr-3 flex items-center"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      <span className="text-gray-400 hover:text-gray-600">
                        {showPassword ? '🙈' : '👁️'}
                      </span>
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    Must be at least 6 characters long
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span className="text-gray-400">🔒</span>
                    </div>
                    <input
                      name="confirmPassword"
                      type={showPassword ? "text" : "password"}
                      required
                      className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300"
                      placeholder="Confirm your password"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                {/* Resume Upload Section */}
                {formData.role === 'jobseeker' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Upload Resume (Optional)
                    </label>
                    <div className={`border-2 border-dashed rounded-xl p-4 text-center transition-all duration-300 ${
                      resume 
                        ? 'border-green-400 bg-green-50' 
                        : 'border-gray-300 hover:border-green-400'
                    }`}>
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        onChange={handleResumeUpload}
                        className="hidden"
                        id="resume-upload"
                      />
                      <label
                        htmlFor="resume-upload"
                        className="cursor-pointer block"
                      >
                        <div className="text-2xl mb-2">📄</div>
                        <div className="text-sm text-gray-600">
                          {resume ? (
                            <span className="text-green-600">
                              ✅ {resume.name} ({Math.round(resume.size / 1024)} KB)
                            </span>
                          ) : (
                            'Click to upload resume (PDF, DOC, DOCX)'
                          )}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          Max file size: 5MB • Optional but recommended
                        </div>
                      </label>
                    </div>
                    {resume && (
                      <button
                        type="button"
                        onClick={() => {
                          setResume(null);
                          document.getElementById('resume-upload').value = '';
                        }}
                        className="mt-2 text-xs text-red-600 hover:text-red-700"
                      >
                        Remove file
                      </button>
                    )}
                  </div>
                )}

                <div className="flex space-x-4">
                  <button
                    type="button"
                    onClick={handleBack}
                    className="flex-1 py-3 px-4 border border-gray-300 text-sm font-medium rounded-xl text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-all duration-300"
                  >
                    ← Back
                  </button>

                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-xl text-white bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105"
                  >
                    {loading ? (
                      <span className="flex items-center">
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                        {uploadProgress > 0 ? 'Uploading...' : 'Creating Account...'}
                      </span>
                    ) : (
                      'Create Account 🎉'
                    )}
                  </button>
                </div>
              </div>
            )}
          </form>

          <div className="mt-6 text-center">
            <p className="text-gray-600">
              Already have an account?{' '}
              <Link to="/login" className="font-medium text-green-600 hover:text-green-500 transition-colors">
                Sign in here
              </Link>
            </p>
          </div>
        </div>

        {/* Security Info */}
        <div className="bg-green-50 border border-green-200 rounded-2xl p-6 text-center">
          <h3 className="text-sm font-medium text-green-800 mb-2">🔒 Your data is secure</h3>
          <p className="text-xs text-green-600">
            We use industry-standard encryption to protect your personal information
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;