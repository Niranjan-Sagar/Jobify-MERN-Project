import React, { useState } from 'react';
import { uploadResume, updateUserProfile } from '../services/api';
import { useAuth } from '../context/AuthContext';

const ResumeUpload = ({ onResumeUpload, currentResume }) => {
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState('');
  const { user, updateUser } = useAuth();

  const handleFileUpload = async (file) => {
    if (!file) return;

    // Validate file type
    const allowedTypes = ['.pdf', '.doc', '.docx'];
    const fileExtension = '.' + file.name.split('.').pop().toLowerCase();
    
    if (!allowedTypes.includes(fileExtension)) {
      setError('❌ Please upload PDF, DOC, or DOCX files only');
      return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('❌ File size must be less than 5MB');
      return;
    }

    setUploading(true);
    setError('');
    setUploadProgress(0);

    try {
      console.log('📤 Uploading resume via ResumeUpload component...');
      
      // Show initial progress
      setUploadProgress(30);
      
      // Upload resume using the real API
      const uploadResult = await uploadResume(file);
      const resumeUrl = uploadResult.resumeUrl;
      
      setUploadProgress(100);
      console.log('✅ Resume uploaded successfully:', resumeUrl);
      
      // Update user profile with resume URL
      if (user) {
        try {
          const updatedUserData = { 
            resume: resumeUrl,
            hasResume: true
          };
          
          await updateUserProfile(user.id, updatedUserData);
          
          // Update auth context with new user data
          if (updateUser) {
            const updatedUser = { 
              ...user, 
              ...updatedUserData
            };
            updateUser(updatedUser);
          }
        } catch (profileError) {
          console.warn('⚠️ Could not update user profile, but resume was uploaded:', profileError);
        }
      }
      
      // Call the callback with the resume URL
      if (onResumeUpload) {
        onResumeUpload(resumeUrl);
      }
      
    } catch (error) {
      console.error('❌ Resume upload failed:', error);
      setError(`❌ ${error.message || 'Failed to upload resume. Please try again.'}`);
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFileUpload(e.target.files[0]);
      // Clear the input for future uploads
      e.target.value = '';
    }
  };

  const handleRemoveResume = () => {
    if (window.confirm('Are you sure you want to remove your resume? This will affect your job applications.')) {
      if (onResumeUpload) {
        onResumeUpload('');
      }
    }
  };

  return (
    <div className="w-full">
      {currentResume && !uploading ? (
        <div className="bg-green-50 border border-green-200 rounded-2xl p-6 text-center">
          <div className="text-4xl mb-3">✅</div>
          <p className="text-green-800 font-semibold mb-2">Resume Uploaded Successfully!</p>
          <p className="text-green-700 text-sm mb-4">
            Your resume is ready for job applications
          </p>
          <div className="space-y-3">
            <a 
              href={currentResume} 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-block bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              📄 View Your Resume
            </a>
            <button
              onClick={handleRemoveResume}
              className="block w-full text-sm text-red-600 hover:text-red-800 mt-2"
            >
              🗑️ Remove Resume
            </button>
          </div>
        </div>
      ) : (
        <div 
          className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all duration-300 ${
            dragActive 
              ? 'border-blue-500 bg-blue-50 scale-105' 
              : uploading
                ? 'border-blue-400 bg-blue-50'
                : 'border-gray-300 hover:border-blue-400 hover:bg-blue-50'
          } ${uploading ? 'opacity-100' : ''}`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <input
            type="file"
            accept=".pdf,.doc,.docx"
            onChange={handleFileSelect}
            disabled={uploading}
            className="hidden"
            id="resume-upload"
          />
          
          {/* Upload Progress */}
          {uploading && (
            <div className="mb-6">
              <div className="text-4xl mb-3">⏳</div>
              <div className="flex justify-between text-sm text-blue-700 mb-2">
                <span>Uploading resume...</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="w-full bg-blue-200 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                ></div>
              </div>
              <p className="text-sm text-gray-500 mt-2">Please don't close this window</p>
            </div>
          )}

          {!uploading && (
            <div>
              <div className="text-5xl mb-4">📄</div>
              
              <p className="text-lg font-semibold text-gray-800 mb-2">
                Upload Your Resume
              </p>
              <p className="text-gray-600 mb-4">
                Drag & drop your resume here or click to browse
              </p>
              <p className="text-sm text-gray-500 mb-4">
                PDF, DOC, DOCX formats • Max 5MB
              </p>
              
              <label
                htmlFor="resume-upload"
                className="inline-block bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-3 rounded-lg font-semibold cursor-pointer hover:shadow-lg transition-all duration-300 transform hover:scale-105"
              >
                📁 Choose Resume File
              </label>
              
              <div className="mt-4 text-xs text-gray-500 space-y-1">
                <p>💡 Your resume will be sent to employers when you apply</p>
                <p>🔒 We keep your resume secure and private</p>
                <p>🔄 You can update your resume anytime</p>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center justify-center space-x-2 text-red-700">
                <span>⚠️</span>
                <span className="text-sm">{error}</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ResumeUpload;