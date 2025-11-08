import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const registerUser = async (userData) => {
  const response = await api.post('/auth/register', userData);
  return response.data;
};

export const loginUser = async (userData) => {
  const response = await api.post('/auth/login', userData);
  return response.data;
};

// Job APIs
export const getJobs = async () => {
  const response = await api.get('/jobs');
  return response.data;
};

export const createJob = async (jobData) => {
  const response = await api.post('/jobs', jobData);
  return response.data;
};

export const getJobById = async (id) => {
  const response = await api.get(`/jobs/${id}`);
  return response.data;
};

export const updateJob = async (id, jobData) => {
  const response = await api.put(`/jobs/${id}`, jobData);
  return response.data;
};

export const deleteJob = async (id) => {
  const response = await api.delete(`/jobs/${id}`);
  return response.data;
};

// Application APIs
export const applyForJob = async (applicationData) => {
  const response = await api.post('/applications', applicationData);
  return response.data;
};

export const getUserApplications = async (userId) => {
  try {
    const response = await api.get(`/applications/user/${userId}`);
    console.log('📥 User applications response:', response.data); // DEBUG
    return response.data;
  } catch (error) {
    console.error('❌ Error fetching user applications:', error);
    throw error;
  }
};

export const getJobApplications = async (jobId) => {
  try {
    const response = await api.get(`/applications/job/${jobId}`);
    console.log(`📥 Job ${jobId} applications:`, response.data); // DEBUG
    return response.data;
  } catch (error) {
    console.error(`❌ Error fetching job ${jobId} applications:`, error);
    return [];
  }
};

export const updateApplicationStatus = async (id, status) => {
  try {
    console.log(`🔄 Updating application ${id} to status:`, status);
    const response = await api.put(`/applications/${id}`, { status });
    console.log('✅ Application status update response:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Error updating application status:', error);
    throw error;
  }
};

export const getApplicationById = async (applicationId) => {
  const response = await api.get(`/applications/${applicationId}`);
  return response.data;
};

export const deleteApplication = async (applicationId) => {
  const response = await api.delete(`/applications/${applicationId}`);
  return response.data;
};

// User APIs
export const getUserProfile = async (userId) => {
  const response = await api.get(`/users/${userId}`);
  return response.data;
};

export const updateUserProfile = async (userId, userData) => {
  const response = await api.put(`/users/${userId}`, userData);
  return response.data;
};

// File Upload APIs - REAL IMPLEMENTATION (REPLACED MOCK)
export const uploadResume = async (file) => {
  try {
    console.log('📤 Starting resume upload:', file.name, file.type, file.size);
    
    const formData = new FormData();
    formData.append('resume', file);

    const response = await api.post('/upload/resume', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      timeout: 30000, // 30 second timeout for large files
    });

    console.log('✅ Resume upload successful:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Error uploading resume:', error);
    
    if (error.code === 'ECONNABORTED') {
      throw new Error('Upload timeout. Please try again with a smaller file.');
    }
    
    const errorMessage = error.response?.data?.message || 
                        error.response?.data?.error || 
                        'Failed to upload resume. Please try again.';
    throw new Error(errorMessage);
  }
};

// Delete uploaded resume
export const deleteUploadedResume = async (filename) => {
  try {
    const response = await api.delete(`/upload/resume/${filename}`);
    console.log('✅ Resume deleted:', filename);
    return response.data;
  } catch (error) {
    console.error('❌ Error deleting resume:', error);
    throw new Error(error.response?.data?.message || 'Failed to delete resume');
  }
};

// Get upload statistics
export const getUploadStats = async () => {
  try {
    const response = await api.get('/upload/stats');
    return response.data;
  } catch (error) {
    console.error('❌ Error getting upload stats:', error);
    return { success: false, stats: { totalFiles: 0, totalSize: '0 MB' } };
  }
};

// Employer-specific APIs
export const getEmployerJobs = async (employerId) => {
  try {
    console.log(`🔵 Fetching jobs for employer: ${employerId}`);
    const response = await api.get(`/jobs/employer/${employerId}`);
    console.log('📊 Employer jobs response:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Error fetching employer jobs:', error);
    // If the endpoint doesn't exist, fall back to filtering all jobs
    try {
      console.log('🔄 Falling back to filtering all jobs...');
      const allJobs = await getJobs();
      const employerJobs = allJobs.filter(job => job.postedBy === employerId);
      console.log('📊 Filtered employer jobs:', employerJobs);
      return employerJobs;
    } catch (fallbackError) {
      console.error('❌ Fallback also failed:', fallbackError);
      return [];
    }
  }
};

// Enhanced application APIs for employer dashboard - IMPROVED
export const getEmployerApplications = async (employerId) => {
  try {
    console.log(`🔵 FETCHING APPLICATIONS FOR EMPLOYER: ${employerId}`);
    
    // Get all jobs by this employer first
    const jobs = await getEmployerJobs(employerId);
    console.log('📊 Employer jobs found:', jobs.length);
    
    if (jobs.length === 0) {
      console.log('ℹ️ No jobs found for this employer');
      return [];
    }
    
    // Then get applications for each job
    const applicationsPromises = jobs.map(job => {
      console.log(`📥 Fetching applications for job: ${job._id} - ${job.title}`);
      return getJobApplications(job._id);
    });
    
    const applicationsArrays = await Promise.all(applicationsPromises);
    console.log('📦 Applications arrays:', applicationsArrays);
    
    // Flatten the arrays and add job info to each application
    const allApplications = applicationsArrays.flat().map(app => ({
      ...app,
      jobTitle: jobs.find(job => job._id === app.jobId)?.title,
      jobCompany: jobs.find(job => job._id === app.jobId)?.company,
      jobLocation: jobs.find(job => job._id === app.jobId)?.location
    }));
    
    console.log('📥 All employer applications processed:', allApplications.length);
    console.log('📋 Applications details:', allApplications);
    return allApplications;
  } catch (error) {
    console.error('❌ Error fetching employer applications:', error);
    return [];
  }
};

// Utility function to check if user has applied to a job
export const checkUserApplication = async (userId, jobId) => {
  try {
    const userApplications = await getUserApplications(userId);
    return userApplications.some(app => app.jobId === jobId);
  } catch (error) {
    console.error('Error checking user application:', error);
    return false;
  }
};

// Enhanced job application with resume check
export const applyForJobWithResume = async (applicationData, userResume) => {
  if (!userResume) {
    throw new Error('Please upload your resume before applying for jobs');
  }
  
  const applicationWithResume = {
    ...applicationData,
    resume: userResume
  };
  
  return await applyForJob(applicationWithResume);
};

// Batch operations for employers
export const bulkUpdateApplicationStatus = async (applicationIds, status) => {
  const updatePromises = applicationIds.map(id => 
    updateApplicationStatus(id, status)
  );
  return await Promise.all(updatePromises);
};

// Search and filter applications
export const searchApplications = async (filters = {}) => {
  const { jobId, status, applicantName, dateRange } = filters;
  let url = '/applications/search?';
  
  const params = new URLSearchParams();
  if (jobId) params.append('jobId', jobId);
  if (status) params.append('status', status);
  if (applicantName) params.append('applicantName', applicantName);
  if (dateRange) params.append('dateRange', dateRange);
  
  const response = await api.get(url + params.toString());
  return response.data;
};

// Analytics and reporting - ENHANCED WITH ACCEPTED STATUS
export const getApplicationAnalytics = async (employerId) => {
  try {
    const applications = await getEmployerApplications(employerId);
    
    const analytics = {
      totalApplications: applications.length,
      applicationsByStatus: {
        applied: applications.filter(app => app.status === 'applied').length,
        shortlisted: applications.filter(app => app.status === 'shortlisted').length,
        accepted: applications.filter(app => app.status === 'accepted').length,
        rejected: applications.filter(app => app.status === 'rejected').length
      },
      applicationsByJob: {},
      recentApplications: applications.slice(0, 10)
    };
    
    // Group by job
    applications.forEach(app => {
      const jobKey = app.jobTitle || 'Unknown Job';
      if (!analytics.applicationsByJob[jobKey]) {
        analytics.applicationsByJob[jobKey] = 0;
      }
      analytics.applicationsByJob[jobKey]++;
    });
    
    return analytics;
  } catch (error) {
    console.error('Error generating analytics:', error);
    return null;
  }
};

// Resume management (for user profile)
export const deleteResume = async (userId) => {
  const response = await api.put(`/users/${userId}`, { resume: '' });
  return response.data;
};

// Enhanced error handling wrapper
export const apiCallWithErrorHandling = async (apiCall, errorMessage = 'Operation failed') => {
  try {
    const response = await apiCall();
    return response;
  } catch (error) {
    console.error(`${errorMessage}:`, error);
    throw new Error(error.response?.data?.message || errorMessage);
  }
};

// NEW: Get all applications with detailed information
export const getAllApplicationsWithDetails = async () => {
  try {
    const response = await api.get('/applications');
    return response.data;
  } catch (error) {
    console.error('Error fetching all applications:', error);
    return [];
  }
};

// NEW: Get applications by status
export const getApplicationsByStatus = async (status) => {
  try {
    const response = await api.get(`/applications/status/${status}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching applications by status ${status}:`, error);
    return [];
  }
};

// NEW: Get application statistics
export const getApplicationStats = async (employerId) => {
  try {
    const applications = await getEmployerApplications(employerId);
    
    return {
      total: applications.length,
      byStatus: {
        applied: applications.filter(app => app.status === 'applied').length,
        shortlisted: applications.filter(app => app.status === 'shortlisted').length,
        accepted: applications.filter(app => app.status === 'accepted').length,
        rejected: applications.filter(app => app.status === 'rejected').length
      },
      byJob: applications.reduce((acc, app) => {
        const jobTitle = app.jobTitle || 'Unknown';
        acc[jobTitle] = (acc[jobTitle] || 0) + 1;
        return acc;
      }, {})
    };
  } catch (error) {
    console.error('Error getting application stats:', error);
    return { total: 0, byStatus: {}, byJob: {} };
  }
};

export default api;