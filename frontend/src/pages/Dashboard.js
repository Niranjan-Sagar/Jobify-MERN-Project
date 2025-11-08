import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
// --- START OF FIX ---
// Import the *correct* function for getting employer applications
import { getUserApplications, getEmployerJobs, getEmployerApplications, updateApplicationStatus } from '../services/api';
// --- END OF FIX ---

const Dashboard = () => {
  const [applications, setApplications] = useState([]);
  const [postedJobs, setPostedJobs] = useState([]);
  // --- START OF FIX ---
  // This state will now hold all applications for the employer
  const [jobApplications, setJobApplications] = useState([]); 
  // --- END OF FIX ---
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedJob, setSelectedJob] = useState(null);
  const { user, isEmployer } = useAuth();

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      if (isEmployer) {
        // --- START OF FIX ---
        // This is now the correct and efficient way to fetch employer data
        console.log('🔵 (Dashboard.js) Fetching Employer Data...');
        const [jobsData, applicationsData] = await Promise.all([
          getEmployerJobs(user.id),
          getEmployerApplications(user.id)
        ]);
        
        const myJobs = jobsData || [];
        const myApplications = applicationsData || [];

        console.log('📊 (Dashboard.js) Employer Jobs:', myJobs);
        console.log('📥 (Dashboard.js) Employer Applications:', myApplications);

        setPostedJobs(myJobs);
        setJobApplications(myApplications); // <-- Set all applications
        // --- END OF FIX ---
      } else {
        // For job seekers: get their applications with proper job details
        console.log('🔵 (Dashboard.js) Fetching Job Seeker Data...');
        const apps = await getUserApplications(user.id);
        console.log('📥 (Dashboard.js) Job Seeker Applications:', apps); // DEBUG
        setApplications(apps);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user, isEmployer]);

  // Update application status (for employers)
  const handleStatusUpdate = async (applicationId, newStatus) => {
    try {
      await updateApplicationStatus(applicationId, newStatus);
      // --- START OF FIX ---
      // This correctly updates the local state after a change
      setJobApplications(prevApps => 
        prevApps.map(app => 
          app._id === applicationId ? { ...app, status: newStatus } : app
        )
      );
      // --- END OF FIX ---
      alert(`✅ Application ${newStatus} successfully!`);
    } catch (error) {
      alert('❌ Error updating application: ' + error.message);
    }
  };

  // Calculate stats - ENHANCED WITH ACCEPTED STATUS
  const stats = {
    totalApplications: applications.length,
    pendingApplications: applications.filter(app => app.status === 'applied').length,
    shortlistedApplications: applications.filter(app => app.status === 'shortlisted').length,
    acceptedApplications: applications.filter(app => app.status === 'accepted').length,
    rejectedApplications: applications.filter(app => app.status === 'rejected').length,
    totalJobsPosted: postedJobs.length,
    // --- START OF FIX ---
    // This now correctly counts all applications for the employer
    totalCandidates: jobApplications.length 
    // --- END OF FIX ---
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50 py-8">
        <div className="container mx-auto px-4">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-300 rounded w-1/4 mb-8"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="bg-white rounded-2xl p-6 shadow-lg">
                  <div className="h-6 bg-gray-300 rounded w-1/2 mb-4"></div>
                  <div className="h-8 bg-gray-300 rounded w-3/4"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50 py-8">
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Header */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-800 mb-2">
              Welcome back, {user?.name}!
            </h1>
            <p className="text-gray-600 text-lg">
              {isEmployer ? 'Manage your job postings and applicants' : 'Track your job applications and progress'}
            </p>
          </div>
          <div className="bg-white/80 backdrop-blur-lg rounded-2xl px-6 py-3 shadow-lg border border-gray-200/60 mt-4 lg:mt-0">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm font-medium text-gray-700">Active</span>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Stat Card 1 */}
          <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-6 shadow-lg border border-gray-200/60 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
            <div className="flex items-center justify-between mb-4">
              <div className="text-2xl">
                {isEmployer ? '🏢' : '📊'}
              </div>
              <div className="text-green-600 text-sm font-semibold bg-green-100 px-2 py-1 rounded-full">
                +12%
              </div>
            </div>
            <div className="text-3xl font-bold text-gray-800 mb-2">
              {isEmployer ? stats.totalJobsPosted : stats.totalApplications}
            </div>
            <div className="text-gray-600 text-sm">
              {isEmployer ? 'Jobs Posted' : 'Total Applications'}
            </div>
          </div>

          {/* Stat Card 2 */}
          <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-6 shadow-lg border border-gray-200/60 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
            <div className="flex items-center justify-between mb-4">
              <div className="text-2xl">
                {isEmployer ? '👥' : '⏳'}
              </div>
              <div className="text-blue-600 text-sm font-semibold bg-blue-100 px-2 py-1 rounded-full">
                Active
              </div>
            </div>
            <div className="text-3xl font-bold text-gray-800 mb-2">
              {isEmployer ? stats.totalCandidates : stats.pendingApplications}
            </div>
            <div className="text-gray-600 text-sm">
              {isEmployer ? 'Total Candidates' : 'Pending Reviews'}
            </div>
          </div>

          {/* Stat Card 3 */}
          <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-6 shadow-lg border border-gray-200/60 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
            <div className="flex items-center justify-between mb-4">
              <div className="text-2xl">⭐</div>
              <div className="text-yellow-600 text-sm font-semibold bg-yellow-100 px-2 py-1 rounded-full">
                Great!
              </div>
            </div>
            <div className="text-3xl font-bold text-gray-800 mb-2">
              {isEmployer ? Math.round((stats.totalCandidates / Math.max(stats.totalJobsPosted, 1)) * 10) / 10 : stats.shortlistedApplications}
            </div>
            <div className="text-gray-600 text-sm">
              {isEmployer ? 'Avg. per Job' : 'Shortlisted'}
            </div>
          </div>

          {/* Stat Card 4 */}
          <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-6 shadow-lg border border-gray-200/60 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
            <div className="flex items-center justify-between mb-4">
              <div className="text-2xl">
                {isEmployer ? '🎯' : '📈'}
              </div>
              <div className="text-purple-600 text-sm font-semibold bg-purple-100 px-2 py-1 rounded-full">
                Target
              </div>
            </div>
            <div className="text-3xl font-bold text-gray-800 mb-2">
              {isEmployer ? '95%' : `${Math.round(((stats.shortlistedApplications + stats.acceptedApplications) / Math.max(stats.totalApplications, 1)) * 100)}%`}
            </div>
            <div className="text-gray-600 text-sm">
              {isEmployer ? 'Success Rate' : 'Positive Rate'}
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-lg border border-gray-200/60 mb-8">
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setActiveTab('overview')}
              className={`flex-1 py-4 px-6 text-center font-medium transition-all duration-300 ${
                activeTab === 'overview'
                  ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50/50'
                  : 'text-gray-600 hover:text-blue-600 hover:bg-gray-50/50'
              }`}
            >
              📋 Overview
            </button>
            <button
              onClick={() => setActiveTab(isEmployer ? 'jobs' : 'applications')}
              className={`flex-1 py-4 px-6 text-center font-medium transition-all duration-300 ${
                activeTab === (isEmployer ? 'jobs' : 'applications')
                  ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50/50'
                  : 'text-gray-600 hover:text-blue-600 hover:bg-gray-50/50'
              }`}
            >
              {isEmployer ? '🏢 My Jobs' : '📨 Applications'}
            </button>
            <button
              onClick={() => setActiveTab('analytics')}
              className={`flex-1 py-4 px-6 text-center font-medium transition-all duration-300 ${
                activeTab === 'analytics'
                  ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50/50'
                  : 'text-gray-600 hover:text-blue-600 hover:bg-gray-50/50'
              }`}
            >
              📊 Analytics
            </button>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {activeTab === 'overview' && (
              <div className="animate-fade-in">
                {isEmployer ? (
                  <EmployerOverview
                    postedJobs={postedJobs}
                    // --- START OF FIX ---
                    // Pass the main list of applications down
                    jobApplications={jobApplications}
                    // --- END OF FIX ---
                    onViewApplicants={setSelectedJob}
                  />
                ) : (
                  <JobSeekerOverview applications={applications} stats={stats} />
                )}
              </div>
            )}

            {activeTab === (isEmployer ? 'jobs' : 'applications') && (
              <div className="animate-fade-in">
                {isEmployer ? (
                  <JobsManagement
                    postedJobs={postedJobs}
                    // --- START OF FIX ---
                    // Pass the main list of applications down
                    jobApplications={jobApplications}
                    // --- END OF FIX ---
                    onViewApplicants={setSelectedJob}
                    onStatusUpdate={handleStatusUpdate}
                  />
                ) : (
                  <ApplicationsList applications={applications} />
                )}
              </div>
            )}

            {activeTab === 'analytics' && (
              <div className="animate-fade-in">
                <AnalyticsSection
                  isEmployer={isEmployer}
                  stats={stats}
                  applications={applications}
                  postedJobs={postedJobs}
                />
              </div>
            )}
          </div>
        </div>

        {/* Applicant Modal */}
        {selectedJob && (
          <ApplicantModal
            job={selectedJob}
            // --- START OF FIX ---
            // Filter the main application list to find ones for the selected job
            applications={jobApplications.filter(app => {
              const appId = typeof app.jobId === 'object' ? app.jobId?._id : app.jobId;
              return appId === selectedJob._id;
            }) || []}
            // --- END OF FIX ---
            onClose={() => setSelectedJob(null)}
            onStatusUpdate={handleStatusUpdate}
          />
        )}
      </div>
    </div>
  );
};

// Employer Overview Component
const EmployerOverview = ({ postedJobs, jobApplications, onViewApplicants }) => (
  <div className="space-y-6">
    <h3 className="text-2xl font-bold text-gray-800 mb-6">Recent Activity</h3>

    {postedJobs.length === 0 ? (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">🏢</div>
        <h4 className="text-xl font-semibold text-gray-700 mb-2">No Jobs Posted Yet</h4>
        <p className="text-gray-600 mb-6">Start by posting your first job opportunity!</p>
        <a href="/post-job" className="bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-700 transition-colors inline-block">
          Post Your First Job
        </a>
      </div>
    ) : (
      <div className="grid gap-6">
        {postedJobs.slice(0, 3).map(job => {
          // --- START OF FIX ---
          // Count applications for *this specific job*
          const appCount = jobApplications.filter(app => {
            const appId = typeof app.jobId === 'object' ? app.jobId?._id : app.jobId;
            return appId === job._id;
          }).length;
          // --- END OF FIX ---
          return (
            <div key={job._id} className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-6 border border-blue-200/60">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h4 className="text-lg font-semibold text-gray-800 mb-2">{job.title}</h4>
                  <p className="text-gray-600">{job.company} • {job.location}</p>
                </div>
                <div className="bg-white px-3 py-1 rounded-full text-sm font-semibold text-blue-600">
                  {appCount} {appCount === 1 ? 'applicant' : 'applicants'}
                </div>
              </div>
              <div className="flex space-x-4 text-sm text-gray-600">
                <span>📅 Posted {new Date(job.createdAt).toLocaleDateString()}</span>
                <span>👁️ 245 views</span>
              </div>
              <button
                onClick={() => onViewApplicants(job)}
                className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                View Applicants
              </button>
            </div>
          )
        })}
      </div>
    )}
  </div>
);

// Job Seeker Overview Component - ENHANCED WITH ACCEPTED STATUS
// This component looks perfect. No changes needed.
const JobSeekerOverview = ({ applications, stats }) => (
  <div className="space-y-6">
    <h3 className="text-2xl font-bold text-gray-800 mb-6">Application Status</h3>

    {applications.length === 0 ? (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">💼</div>
        <h4 className="text-xl font-semibold text-gray-700 mb-2">No Applications Yet</h4>
        <p className="text-gray-600 mb-6">Start applying to jobs to see your progress here!</p>
        <a href="/" className="bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-700 transition-colors inline-block">
          Browse Jobs
        </a>
      </div>
    ) : (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Status Cards */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4 text-center">
          <div className="text-3xl mb-2">⏳</div>
          <div className="text-xl font-bold text-yellow-700 mb-1">{stats.pendingApplications}</div>
          <div className="text-yellow-600 font-medium text-sm">Pending</div>
        </div>

        <div className="bg-green-50 border border-green-200 rounded-2xl p-4 text-center">
          <div className="text-3xl mb-2">⭐</div>
          <div className="text-xl font-bold text-green-700 mb-1">{stats.shortlistedApplications}</div>
          <div className="text-green-600 font-medium text-sm">Shortlisted</div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 text-center">
          <div className="text-3xl mb-2">✅</div>
          <div className="text-xl font-bold text-blue-700 mb-1">{stats.acceptedApplications}</div>
          <div className="text-blue-600 font-medium text-sm">Accepted</div>
        </div>

        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-center">
          <div className="text-3xl mb-2">📝</div>
          <div className="text-xl font-bold text-red-700 mb-1">{stats.rejectedApplications}</div>
          <div className="text-red-600 font-medium text-sm">Rejected</div>
        </div>
      </div>
    )}
  </div>
);

// Jobs Management Component (Employer)
const JobsManagement = ({ postedJobs, jobApplications, onViewApplicants, onStatusUpdate }) => (
  <div className="space-y-6">
    <div className="flex justify-between items-center mb-6">
      <h3 className="text-2xl font-bold text-gray-800">My Job Postings</h3>
      <a href="/post-job" className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition-all duration-300 inline-block">
        + Post New Job
      </a>
    </div>

    {postedJobs.length === 0 ? (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">📭</div>
        <h4 className="text-xl font-semibold text-gray-700 mb-2">No Jobs Posted</h4>
        <p className="text-gray-600">Create your first job posting to start receiving applications.</p>
      </div>
    ) : (
      <div className="space-y-6">
        {postedJobs.map(job => {
          // --- START OF FIX ---
          // Count applications for *this specific job*
          const appCount = jobApplications.filter(app => {
            const appId = typeof app.jobId === 'object' ? app.jobId?._id : app.jobId;
            return appId === job._id;
          }).length;
          // --- END OF FIX ---
          return (
            <div key={job._id} className="bg-white border border-gray-200 rounded-2xl p-6 hover:shadow-lg transition-all duration-300">
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <h4 className="text-xl font-semibold text-gray-800 mb-2">{job.title}</h4>
                  <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                    <span>🏢 {job.company}</span>
                    <span>📍 {job.location}</span>
                    <span>💰 {job.salary || 'Salary not specified'}</span>
                    <span>📅 {new Date(job.createdAt).toLocaleDateString()}</span>
                  </div>
                  <p className="text-gray-700 line-clamp-2">{job.description}</p>
                </div>
                <div className="ml-6 text-right">
                  <div className="text-2xl font-bold text-blue-600 mb-1">
                    {appCount}
                  </div>
                  <div className="text-sm text-gray-600">Applicants</div>
                </div>
              </div>
              <div className="flex space-x-3">
                <button
                  onClick={() => onViewApplicants(job)}
                  className="bg-blue-100 text-blue-700 px-4 py-2 rounded-lg font-medium hover:bg-blue-200 transition-colors"
                >
                  👥 View Applicants ({appCount})
                </button>
                <button className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-200 transition-colors">
                  Edit Job
                </button>
                <button className="bg-red-100 text-red-700 px-4 py-2 rounded-lg font-medium hover:bg-red-200 transition-colors">
                  Delete
                </button>
              </div>
            </div>
          )
        })}
      </div>
    )}
  </div>
);

// Applications List Component (Job Seeker) - ENHANCED WITH BETTER STATUS DISPLAY
// This component looks perfect. No changes needed.
const ApplicationsList = ({ applications }) => (
  <div className="space-y-6">
    <h3 className="text-2xl font-bold text-gray-800 mb-6">My Applications</h3>

    {applications.length === 0 ? (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">📨</div>
        <h4 className="text-xl font-semibold text-gray-700 mb-2">No Applications</h4>
        <p className="text-gray-600">You haven't applied to any jobs yet.</p>
      </div>
    ) : (
      <div className="space-y-4">
        {applications.map(application => (
          <div key={application._id} className="bg-white border border-gray-200 rounded-2xl p-6 hover:shadow-lg transition-all duration-300">
            <div className="flex justify-between items-start mb-4">
              <div className="flex-1">
                <h4 className="text-xl font-semibold text-gray-800 mb-2">
                  {application.jobId?.title || application.jobTitle || 'Job Title'}
                </h4>
                <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                  <span>🏢 {application.jobId?.company || application.jobCompany || 'Company'}</span>
                  <span>📍 {application.jobId?.location || 'Location'}</span>
                  <span>📅 Applied {new Date(application.appliedAt || application.createdAt).toLocaleDateString()}</span>
                </div>
                {application.coverLetter && (
                  <p className="text-gray-700 text-sm mt-2 line-clamp-2">
                    <span className="font-medium">Cover Letter:</span> {application.coverLetter}
                  </p>
                )}
              </div>
              <div className={`px-4 py-2 rounded-full text-sm font-semibold ${
                application.status === 'applied' ? 'bg-yellow-100 text-yellow-800' :
                application.status === 'shortlisted' ? 'bg-green-100 text-green-800' :
                application.status === 'accepted' ? 'bg-blue-100 text-blue-800' :
                application.status === 'rejected' ? 'bg-red-100 text-red-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                {application.status ? application.status.charAt(0).toUpperCase() + application.status.slice(1) : 'Applied'}
              </div>
            </div>
            <div className="flex justify-between items-center">
              <div className="text-sm text-gray-600">
                <span className="font-medium">Resume:</span>{' '}
                {application.resume ? (
                  <a
                    href={application.resume}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-700 underline"
                  >
                    View Resume
                  </a>
                ) : (
                  <span className="text-gray-500">No resume uploaded</span>
                )}
              </div>
              <div className="text-xs text-gray-500">
                Last updated: {new Date(application.updatedAt || application.createdAt).toLocaleDateString()}
              </div>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
);

// Applicant Modal Component - ENHANCED WITH ACCEPTED STATUS
// This component looks perfect. No changes needed.
const ApplicantModal = ({ job, applications, onClose, onStatusUpdate }) => (
  <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
    <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
      <div className="flex justify-between items-center p-6 border-b border-gray-200">
        <div>
          <h3 className="text-2xl font-bold text-gray-800">Applicants for {job.title}</h3>
          <p className="text-gray-600">{applications.length} applicants</p>
        </div>
        <button
          onClick={onClose}
          className="text-gray-500 hover:text-gray-700 text-2xl"
        >
          ✕
        </button>
      </div>

      <div className="p-6">
        {applications.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">👥</div>
            <h4 className="text-xl font-semibold text-gray-700 mb-2">No Applicants Yet</h4>
            <p className="text-gray-600">No one has applied to this job yet.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {applications.map((application) => (
              <div key={application._id} className="border border-gray-200 rounded-2xl p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h4 className="text-lg font-semibold text-gray-800 mb-2">
                      {application.applicantName || application.applicantId?.name}
                    </h4>
                    <p className="text-gray-600 mb-2">
                      📧 {application.applicantEmail || application.applicantId?.email}
                    </p>
                    <p className="text-sm text-gray-500">
                      📅 Applied {new Date(application.appliedAt || application.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-sm font-semibold ${
                    application.status === 'applied' ? 'bg-yellow-100 text-yellow-800' :
                    application.status === 'shortlisted' ? 'bg-green-100 text-green-800' :
                    application.status === 'accepted' ? 'bg-blue-100 text-blue-800' :
                    application.status === 'rejected' ? 'bg-red-100 text-red-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
                  </div>
                </div>

                {/* Resume Section */}
                <div className="mb-4">
                  <p className="text-sm font-medium text-gray-700 mb-2">Resume:</p>
                  {/* --- START: Resume Link FIX --- */}
                  {application.resume ? (
                    <a
                      href={application.resume}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center space-x-2 bg-blue-50 text-blue-700 px-3 py-2 rounded-lg hover:bg-blue-100 transition-colors"
                    >
                      <span>📄</span>
                      <span>View Resume</span>
                    </a>
                  ) : (
                    <p className="text-gray-500 italic">No resume provided</p>
                  )}
                  {/* --- END: Resume Link FIX --- */}
                </div>

                {/* Cover Letter Section */}
                {application.coverLetter && (
                  <div className="mb-4">
                    <p className="text-sm font-medium text-gray-700 mb-2">Cover Letter:</p>
                    <p className="text-gray-700 bg-gray-50 p-3 rounded-lg text-sm">
                      {application.coverLetter}
                    </p>
                  </div>
                )}

                {/* Action Buttons - ENHANCED WITH ACCEPTED STATUS */}
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => onStatusUpdate(application._id, 'shortlisted')}
                    disabled={application.status === 'shortlisted'}
                    className="bg-green-100 text-green-700 px-3 py-2 rounded-lg font-medium hover:bg-green-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                  >
                    ⭐ Shortlist
                  </button>
                  <button
                    onClick={() => onStatusUpdate(application._id, 'accepted')}
                    disabled={application.status === 'accepted'}
                    className="bg-blue-100 text-blue-700 px-3 py-2 rounded-lg font-medium hover:bg-blue-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                  >
                    ✅ Accept
                  </button>
                  <button
                    onClick={() => onStatusUpdate(application._id, 'rejected')}
                    disabled={application.status === 'rejected'}
                    className="bg-red-100 text-red-700 px-3 py-2 rounded-lg font-medium hover:bg-red-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                  >
                    ❌ Reject
                  </button>
                  <button
                    onClick={() => onStatusUpdate(application._id, 'applied')}
                    disabled={application.status === 'applied'}
                    className="bg-yellow-100 text-yellow-700 px-3 py-2 rounded-lg font-medium hover:bg-yellow-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                  >
                    🔄 Reset
                  </button>
                  <button className="bg-gray-100 text-gray-700 px-3 py-2 rounded-lg font-medium hover:bg-gray-200 transition-colors text-sm">
                    📧 Contact
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  </div>
);

// Analytics Section Component - ENHANCED WITH ACCEPTED STATUS
// This component looks perfect. No changes needed.
const AnalyticsSection = ({ isEmployer, stats, applications, postedJobs }) => (
  <div className="space-y-8">
    <h3 className="text-2xl font-bold text-gray-800 mb-6">Performance Analytics</h3>

    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Progress Chart */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6">
        <h4 className="text-lg font-semibold text-gray-800 mb-4">Application Progress</h4>
        <div className="space-y-4">
          <div className="flex justify-between text-sm">
            <span>Pending Review</span>
            <span className="font-semibold">{stats.pendingApplications}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-yellow-500 h-2 rounded-full transition-all duration-1000"
              style={{ width: `${(stats.pendingApplications / Math.max(stats.totalApplications, 1)) * 100}%` }}
            ></div>
          </div>

          <div className="flex justify-between text-sm">
            <span>Shortlisted</span>
            <span className="font-semibold">{stats.shortlistedApplications}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-green-500 h-2 rounded-full transition-all duration-1000"
              style={{ width: `${(stats.shortlistedApplications / Math.max(stats.totalApplications, 1)) * 100}%` }}
            ></div>
          </div>

          <div className="flex justify-between text-sm">
            <span>Accepted</span>
            <span className="font-semibold">{stats.acceptedApplications}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-500 h-2 rounded-full transition-all duration-1000"
              style={{ width: `${(stats.acceptedApplications / Math.max(stats.totalApplications, 1)) * 100}%` }}
            ></div>
          </div>

          <div className="flex justify-between text-sm">
            <span>Rejected</span>
            <span className="font-semibold">{stats.rejectedApplications}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-red-500 h-2 rounded-full transition-all duration-1000"
              style={{ width: `${(stats.rejectedApplications / Math.max(stats.totalApplications, 1)) * 100}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Activity Summary */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6">
        <h4 className="text-lg font-semibold text-gray-800 mb-4">Activity Summary</h4>
        <div className="space-y-3">
          <div className="flex justify-between items-center py-2 border-b border-gray-100">
            <span className="text-gray-600">Total {isEmployer ? 'Jobs Posted' : 'Applications'}</span>
            <span className="font-semibold text-blue-600">
              {isEmployer ? stats.totalJobsPosted : stats.totalApplications}
            </span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-gray-100">
            <span className="text-gray-600">Active {isEmployer ? 'Listings' : 'Processes'}</span>
            <span className="font-semibold text-green-600">
              {isEmployer ? stats.totalJobsPosted : stats.pendingApplications + stats.shortlistedApplications + stats.acceptedApplications}
            </span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-gray-100">
            <span className="text-gray-600">Success Rate</span>
            <span className="font-semibold text-purple-600">
              {isEmployer ? '95%' : `${Math.round(((stats.shortlistedApplications + stats.acceptedApplications) / Math.max(stats.totalApplications, 1)) * 100)}%`}
            </span>
          </div>
          <div className="flex justify-between items-center py-2">
            <span className="text-gray-600">Response Rate</span>
            <span className="font-semibold text-orange-600">
              {Math.round(((stats.totalApplications - stats.pendingApplications) / Math.max(stats.totalApplications, 1)) * 100)}%
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
);

export default Dashboard;