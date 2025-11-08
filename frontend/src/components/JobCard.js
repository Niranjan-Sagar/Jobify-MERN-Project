import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { applyForJob, getUserApplications, uploadResume } from '../services/api';

const JobCard = ({ job, onApply }) => {
  const { user, isJobSeeker, updateUser } = useAuth();
  const [isApplying, setIsApplying] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);
  const [checkingApplication, setCheckingApplication] = useState(true);
  const [showResumeUpload, setShowResumeUpload] = useState(false);
  const [userResume, setUserResume] = useState(user?.resume || '');
  const [uploadingResume, setUploadingResume] = useState(false);
  const [uploadError, setUploadError] = useState('');

  // Check if user already applied to this job
  useEffect(() => {
    const checkIfApplied = async () => {
      if (!user || !isJobSeeker) {
        setCheckingApplication(false);
        return;
      }

      try {
        const userApplications = await getUserApplications(user.id);
        const alreadyApplied = userApplications.some(app => app.jobId === job._id);
        setHasApplied(alreadyApplied);
      } catch (error) {
        console.error('Error checking applications:', error);
      } finally {
        setCheckingApplication(false);
      }
    };

    checkIfApplied();
  }, [user, job._id, isJobSeeker]);

  // Update resume when user changes
  useEffect(() => {
    setUserResume(user?.resume || '');
  }, [user]);

  const handleResumeUpload = async (file) => {
    if (!file) return;

    setUploadingResume(true);
    setUploadError('');

    try {
      console.log('📤 Uploading resume for job application...');
      const uploadResult = await uploadResume(file);
      const resumeUrl = uploadResult.resumeUrl;
      
      console.log('✅ Resume uploaded successfully:', resumeUrl);
      
      // Update local state
      setUserResume(resumeUrl);
      
      // Update user context with new resume
      if (updateUser && user) {
        const updatedUser = { ...user, resume: resumeUrl, hasResume: true };
        updateUser(updatedUser);
      }
      
      setShowResumeUpload(false);
      return resumeUrl;
    } catch (error) {
      console.error('❌ Resume upload failed:', error);
      setUploadError(error.message || 'Failed to upload resume. Please try again.');
      throw error;
    } finally {
      setUploadingResume(false);
    }
  };

  const handleApply = async () => {
    if (!user) {
      alert('Please login to apply for jobs');
      return;
    }

    // Check if user has uploaded a resume
    if (!userResume) {
      setShowResumeUpload(true);
      return;
    }

    // Prevent applying if already applied
    if (hasApplied) {
      alert('❌ You have already applied to this job!');
      return;
    }

    setIsApplying(true);
    try {
      const applicationData = {
        jobId: job._id,
        applicantId: user.id,
        resume: userResume,
        coverLetter: `I am excited to apply for the ${job.title} position at ${job.company}. I believe my skills and experience make me a strong candidate for this role.`
      };
      
      const response = await applyForJob(applicationData);
      
      // Mark as applied after success
      setHasApplied(true);
      
      alert('🎉 Application submitted successfully!');
      if (onApply) onApply();
    } catch (error) {
      console.error('Application error:', error);
      alert('❌ Error applying for job: ' + (error.response?.data?.message || error.message));
    } finally {
      setIsApplying(false);
    }
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['.pdf', '.doc', '.docx'];
    const fileExtension = '.' + file.name.split('.').pop().toLowerCase();
    
    if (!allowedTypes.includes(fileExtension)) {
      setUploadError('Please upload a PDF, DOC, or DOCX file');
      event.target.value = '';
      return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('File size must be less than 5MB');
      event.target.value = '';
      return;
    }

    try {
      const resumeUrl = await handleResumeUpload(file);
      // Resume URL is now set and modal will close automatically
    } catch (error) {
      // Error is already handled in handleResumeUpload
    }
  };

  const isJobPoster = user && job.postedBy === user.id;

  return (
    <div className="bg-white/80 backdrop-blur-lg rounded-xl shadow-lg border border-gray-200/60 p-6 mb-6 hover:shadow-xl transition-all duration-500 transform hover:-translate-y-1">
      {/* Resume Upload Modal */}
      {showResumeUpload && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-800">Upload Your Resume</h3>
              <button
                onClick={() => setShowResumeUpload(false)}
                className="text-gray-500 hover:text-gray-700 text-xl"
                disabled={uploadingResume}
              >
                ✕
              </button>
            </div>
            
            <p className="text-gray-600 mb-4">
              You need to upload your resume before applying to jobs. 
              Supported formats: PDF, DOC, DOCX (Max 5MB)
            </p>

            {uploadError && (
              <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-3">
                <div className="flex items-center">
                  <span className="text-red-600 mr-2">⚠️</span>
                  <span className="text-red-800 text-sm">{uploadError}</span>
                </div>
              </div>
            )}

            <div className="space-y-4">
              {/* File Upload Input */}
              <div className={`border-2 border-dashed rounded-xl p-6 text-center transition-all duration-300 ${
                uploadingResume 
                  ? 'border-blue-400 bg-blue-50' 
                  : 'border-gray-300 hover:border-green-400'
              }`}>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="resume-upload-input"
                  disabled={uploadingResume}
                />
                <label
                  htmlFor="resume-upload-input"
                  className={`cursor-pointer block ${uploadingResume ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <div className="text-3xl mb-3">
                    {uploadingResume ? '⏳' : '📄'}
                  </div>
                  <div className="text-sm text-gray-600 mb-2">
                    {uploadingResume ? (
                      'Uploading resume...'
                    ) : (
                      'Click to upload your resume'
                    )}
                  </div>
                  <div className="text-xs text-gray-500">
                    PDF, DOC, DOCX • Max 5MB
                  </div>
                </label>
              </div>

              {/* Upload Progress */}
              {uploadingResume && (
                <div className="bg-blue-50 rounded-lg p-3">
                  <div className="flex justify-between text-sm text-blue-700 mb-1">
                    <span>Uploading...</span>
                    <span>Please wait</span>
                  </div>
                  <div className="w-full bg-blue-200 rounded-full h-2">
                    <div className="bg-blue-600 h-2 rounded-full animate-pulse"></div>
                  </div>
                </div>
              )}

              {/* Current Resume Status */}
              {userResume && !uploadingResume && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="text-green-600">✅</span>
                      <span className="text-sm text-green-800">Resume already uploaded</span>
                    </div>
                    <a 
                      href={userResume} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-green-600 hover:text-green-700 text-sm"
                    >
                      View
                    </a>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex space-x-3">
                <button
                  onClick={() => setShowResumeUpload(false)}
                  disabled={uploadingResume}
                  className="flex-1 py-2 px-4 border border-gray-300 text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>
                {userResume && !uploadingResume && (
                  <button
                    onClick={() => {
                      setShowResumeUpload(false);
                      handleApply();
                    }}
                    className="flex-1 py-2 px-4 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700"
                  >
                    Apply Now
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Job Header */}
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <h3 className="text-xl font-bold text-gray-800 mb-2 group-hover:text-blue-600 transition-colors">
            {job.title}
          </h3>
          <div className="flex items-center space-x-4 text-sm text-gray-600 mb-2">
            <span className="flex items-center space-x-1">
              🏢 <span className="font-medium">{job.company}</span>
            </span>
            <span className="flex items-center space-x-1">
              📍 <span>{job.location}</span>
            </span>
          </div>
        </div>
        
        <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-3 py-1 rounded-full text-sm font-medium">
          💼 Hiring
        </div>
      </div>

      {/* Job Description Preview */}
      <p className="text-gray-600 mb-4 line-clamp-3">
        {job.description.length > 150 && !showDetails 
          ? `${job.description.substring(0, 150)}...` 
          : job.description
        }
      </p>

      {/* Expand/Collapse Button */}
      {job.description.length > 150 && (
        <button
          onClick={() => setShowDetails(!showDetails)}
          className="text-blue-600 hover:text-blue-700 text-sm font-medium mb-4 transition-colors"
        >
          {showDetails ? '▲ Show Less' : '▼ Read More'}
        </button>
      )}

      {/* Resume Status for Job Seekers */}
      {isJobSeeker && user && (
        <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-2">
              <span className={`w-2 h-2 rounded-full ${userResume ? 'bg-green-500' : 'bg-red-500'}`}></span>
              <span className="text-gray-700">
                {userResume ? '✅ Resume uploaded' : '📝 No resume uploaded'}
              </span>
            </div>
            <button
              onClick={() => setShowResumeUpload(true)}
              className="text-blue-600 hover:text-blue-700 text-xs font-medium"
            >
              {userResume ? 'Update Resume' : 'Upload Resume'}
            </button>
          </div>
          {userResume && (
            <div className="mt-2 flex items-center space-x-2 text-xs">
              <a 
                href={userResume} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-green-600 hover:text-green-700"
              >
                📄 View Resume
              </a>
              <span className="text-gray-500">•</span>
              <button
                onClick={() => setShowResumeUpload(true)}
                className="text-blue-600 hover:text-blue-700"
              >
                🔄 Update
              </button>
            </div>
          )}
        </div>
      )}

      {/* Job Footer */}
      <div className="flex justify-between items-center pt-4 border-t border-gray-200/60">
        <div className="flex items-center space-x-2 text-sm text-gray-500">
          <span>⏰ Posted {new Date(job.createdAt).toLocaleDateString()}</span>
          {job.salary && (
            <span>• 💰 {job.salary}</span>
          )}
        </div>
        
        {isJobSeeker && (
          <div>
            {checkingApplication ? (
              <button
                disabled
                className="bg-gray-400 text-white px-6 py-2 rounded-lg font-medium opacity-70 cursor-not-allowed"
              >
                <span className="flex items-center space-x-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Checking...</span>
                </span>
              </button>
            ) : hasApplied ? (
              <button
                disabled
                className="bg-green-600 text-white px-6 py-2 rounded-lg font-medium cursor-not-allowed"
                title="You have already applied to this job"
              >
                <span className="flex items-center space-x-2">
                  <span>✅</span>
                  <span>Applied</span>
                </span>
              </button>
            ) : (
              <button
                onClick={handleApply}
                disabled={isApplying}
                className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-2 rounded-lg font-medium hover:shadow-lg transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                title={!userResume ? "Upload your resume first" : "Apply for this job"}
              >
                {isApplying ? (
                  <span className="flex items-center space-x-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Applying...</span>
                  </span>
                ) : (
                  <span className="flex items-center space-x-2">
                    <span>✨</span>
                    <span>Apply Now</span>
                  </span>
                )}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Job Poster Information */}
      {isJobPoster && (
        <div className="mt-3 pt-3 border-t border-gray-200/60">
          <div className="text-sm text-gray-500">
            <span>👥 <span className="font-medium">Posted by you</span></span>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobCard;