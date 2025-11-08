import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { uploadResume, deleteUploadedResume } from '../services/api';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['.pdf', '.doc', '.docx'];
    const fileExtension = '.' + file.name.split('.').pop().toLowerCase();
    
    if (!allowedTypes.includes(fileExtension)) {
      setMessage('❌ Please upload PDF, DOC, or DOCX files only');
      e.target.value = ''; // Clear the file input
      return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      setMessage('❌ File size must be less than 5MB');
      e.target.value = ''; // Clear the file input
      return;
    }

    setMessage('');
    setLoading(true);
    setUploadProgress(0);

    try {
      console.log('📤 Uploading resume from profile page...');
      
      // Show initial progress
      setUploadProgress(30);
      
      // Upload resume using the real API
      const uploadResult = await uploadResume(file);
      const resumeUrl = uploadResult.resumeUrl;
      
      setUploadProgress(100);
      console.log('✅ Resume uploaded successfully:', resumeUrl);
      
      // Update user context with new resume
      const updatedUser = { 
        ...user, 
        resume: resumeUrl,
        hasResume: true
      };
      
      updateUser(updatedUser);
      setMessage('✅ Resume uploaded successfully!');
      
      // Clear file input
      e.target.value = '';
      
    } catch (error) {
      console.error('❌ Resume upload failed:', error);
      setMessage(`❌ ${error.message || 'Failed to upload resume. Please try again.'}`);
    } finally {
      setLoading(false);
      setUploadProgress(0);
    }
  };

  const handleDeleteResume = async () => {
    if (!user?.resume) return;

    if (!window.confirm('Are you sure you want to delete your resume? This will affect your job applications.')) {
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      // Extract filename from resume URL
      const filename = user.resume.split('/').pop();
      console.log('🗑️ Deleting resume:', filename);
      
      await deleteUploadedResume(filename);
      
      // Update user context to remove resume
      const updatedUser = { 
        ...user, 
        resume: null,
        hasResume: false
      };
      
      updateUser(updatedUser);
      setMessage('✅ Resume deleted successfully');
      
    } catch (error) {
      console.error('❌ Error deleting resume:', error);
      setMessage('❌ Failed to delete resume. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getFileTypeFromUrl = (url) => {
    if (!url) return 'Unknown';
    const extension = url.split('.').pop().toLowerCase();
    if (extension === 'pdf') return 'PDF';
    if (extension === 'doc') return 'Word Document';
    if (extension === 'docx') return 'Word Document';
    return 'File';
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-2xl">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Your Profile</h1>
          
          {/* Current User Info */}
          <div className="mb-6">
            <h2 className="text-lg font-semibold mb-4">Personal Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-3 bg-gray-50 rounded-lg">
                <label className="text-sm text-gray-500">Name</label>
                <p className="font-medium">{user?.name}</p>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <label className="text-sm text-gray-500">Email</label>
                <p className="font-medium">{user?.email}</p>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <label className="text-sm text-gray-500">Role</label>
                <p className="font-medium capitalize">{user?.role}</p>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <label className="text-sm text-gray-500">Member Since</label>
                <p className="font-medium">
                  {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                </p>
              </div>
            </div>
          </div>

          {/* Resume Section */}
          <div className="border-t pt-6">
            <h2 className="text-lg font-semibold mb-4">Your Resume</h2>
            
            {/* Current Resume Status */}
            <div className="mb-6 p-4 rounded-lg border-2 border-dashed border-blue-200 bg-blue-50">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <span className={`text-2xl ${user?.resume ? 'text-green-500' : 'text-red-500'}`}>
                    {user?.resume ? '📄' : '📝'}
                  </span>
                  <div>
                    <span className="font-medium block">
                      {user?.resume ? 'Resume Uploaded' : 'No Resume Uploaded'}
                    </span>
                    {user?.resume && (
                      <span className="text-sm text-gray-600">
                        {getFileTypeFromUrl(user.resume)} • Last updated: {new Date().toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
                {user?.resume && (
                  <div className="flex space-x-2">
                    <a 
                      href={user.resume} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="px-3 py-1 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition-colors"
                    >
                      View
                    </a>
                    <button
                      onClick={handleDeleteResume}
                      disabled={loading}
                      className="px-3 py-1 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
              
              {!user?.resume && (
                <p className="text-sm text-gray-600">
                  Upload your resume to apply for jobs. Employers will be able to view your resume when you apply.
                </p>
              )}
            </div>

            {/* Upload Progress */}
            {uploadProgress > 0 && uploadProgress < 100 && (
              <div className="mb-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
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
              </div>
            )}

            {/* Upload New Resume */}
            <div className={`border-2 border-dashed rounded-lg p-6 text-center transition-all duration-300 ${
              loading 
                ? 'border-blue-400 bg-blue-50' 
                : user?.resume 
                  ? 'border-green-300 bg-green-50 hover:border-green-400'
                  : 'border-gray-300 hover:border-blue-400'
            }`}>
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleResumeUpload}
                className="hidden"
                id="resume-upload"
                disabled={loading}
              />
              <label
                htmlFor="resume-upload"
                className={`cursor-pointer block ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <div className="text-4xl mb-3">
                  {loading ? '⏳' : user?.resume ? '📄' : '📤'}
                </div>
                <div className="text-gray-700 mb-2 font-medium">
                  {loading ? (
                    'Uploading your resume...'
                  ) : user?.resume ? (
                    'Click to update your resume'
                  ) : (
                    'Click to upload your resume'
                  )}
                </div>
                <div className="text-sm text-gray-500 space-y-1">
                  <div>Supported formats: PDF, DOC, DOCX</div>
                  <div>Maximum file size: 5MB</div>
                  {user?.resume && (
                    <div className="text-green-600 font-medium mt-2">
                      ✅ You can replace your current resume
                    </div>
                  )}
                </div>
              </label>
            </div>

            {/* Status Message */}
            {message && (
              <div className={`mt-4 p-4 rounded-lg text-center transition-all duration-300 ${
                message.includes('✅') 
                  ? 'bg-green-50 text-green-700 border border-green-200' 
                  : 'bg-red-50 text-red-700 border border-red-200'
              }`}>
                <div className="flex items-center justify-center space-x-2">
                  <span className="text-lg">{message.includes('✅') ? '✅' : '❌'}</span>
                  <span>{message}</span>
                </div>
              </div>
            )}

            {/* Resume Tips */}
            <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <h3 className="font-medium text-yellow-800 mb-2">💡 Resume Tips</h3>
              <ul className="text-sm text-yellow-700 space-y-1">
                <li>• Keep your resume updated with your latest experience</li>
                <li>• Use a professional file name</li>
                <li>• Ensure your contact information is current</li>
                <li>• Highlight relevant skills for the jobs you're targeting</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;