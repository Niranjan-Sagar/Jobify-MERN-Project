import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { getEmployerApplications, getEmployerJobs, updateApplicationStatus } from '../services/api';

const EmployerDashboard = () => {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState('all');
  const [refreshCount, setRefreshCount] = useState(0);

  const fetchData = useCallback(async () => {
    if (!user) return;

    setLoading(true);
    try {
      console.log('🔵 FETCHING DATA FOR EMPLOYER:', user.id, user.name);

      const [jobsData, applicationsData] = await Promise.all([
        getEmployerJobs(user.id),
        getEmployerApplications(user.id)
      ]);

      console.log('📊 EMPLOYER JOBS DATA:', jobsData);
      console.log('📥 EMPLOYER APPLICATIONS DATA:', applicationsData);

      setJobs(jobsData);
      setApplications(applicationsData);

    } catch (error) {
      console.error('❌ ERROR FETCHING DATA:', error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user, refreshCount, fetchData]);

  const handleStatusUpdate = async (applicationId, newStatus) => {
    try {
      console.log('🔄 Updating application status:', applicationId, newStatus);
      const updatedApplication = await updateApplicationStatus(applicationId, newStatus);
      
      setApplications(prevApplications => 
        prevApplications.map(app =>
          app._id === applicationId ? { ...app, status: updatedApplication.application.status } : app
        )
      );
      
      alert(`✅ Application ${newStatus} successfully!`);
    } catch (error) {
      console.error('❌ Error updating application:', error);
      alert('❌ Failed to update application status');
    }
  };

  const employerApplications = applications.filter(app => 
    jobs.some(job => {
      const appId = typeof app.jobId === 'object' ? app.jobId?._id : app.jobId;
      return appId === job._id;
    })
  );

  const filteredApplications = selectedJob === 'all'
    ? employerApplications
    : employerApplications.filter(app => {
        const appId = typeof app.jobId === 'object' ? app.jobId?._id : app.jobId;
        return appId === selectedJob;
      });

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-xl">Loading applications...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Employer Dashboard</h1>
          <p className="text-gray-600">Manage applications for your job postings</p>
          <div className="flex items-center space-x-4 mt-2 text-sm">
            <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full">
              Your Jobs: {jobs.length}
            </span>
            <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full">
              Applications: {employerApplications.length}
            </span>
            <button
              onClick={() => setRefreshCount(prev => prev + 1)}
              className="bg-gray-600 text-white px-3 py-1 rounded-lg hover:bg-gray-700 text-sm"
            >
              🔄 Refresh
            </button>
          </div>
        </div>

        {/* Job Filter */}
        {jobs.length > 0 ? (
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Filter by Job:
            </label>
            <select
              value={selectedJob}
              onChange={(e) => setSelectedJob(e.target.value)}
              className="border border-gray-300 rounded-lg px-4 py-2"
            >
              <option value="all">All Jobs ({employerApplications.length} applications)</option>
              {jobs.map(job => {
                const jobApplications = employerApplications.filter(app => {
                  const appId = typeof app.jobId === 'object' ? app.jobId?._id : app.jobId;
                  return appId === job._id;
                });
                return (
                  <option key={job._id} value={job._id}>
                    {job.title} ({jobApplications.length} applications)
                  </option>
                );
              })}
            </select>
          </div>
        ) : (
          <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-yellow-700">
              📝 You haven't posted any jobs yet. <a href="/post-job" className="underline">Post a job</a> to start receiving applications.
            </p>
          </div>
        )}

        {/* Applications List */}
        <div className="grid gap-6">
          {jobs.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-gray-400 text-6xl mb-4">📝</div>
              <h3 className="text-xl font-medium text-gray-900 mb-2">No Jobs Posted</h3>
              <p className="text-gray-600">Post your first job to start receiving applications.</p>
              <a
                href="/post-job"
                className="inline-block mt-4 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
              >
                Post Your First Job
              </a>
            </div>
          ) : filteredApplications.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-gray-400 text-6xl mb-4">📭</div>
              <h3 className="text-xl font-medium text-gray-900 mb-2">No applications yet</h3>
              <p className="text-gray-600 mb-4">
                Applications will appear here when candidates apply to your {jobs.length} job{jobs.length > 1 ? 's' : ''}.
              </p>
              <button
                onClick={() => setRefreshCount(prev => prev + 1)}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
              >
                🔄 Check for New Applications
              </button>
            </div>
          ) : (
            filteredApplications.map(application => (
              <div key={application._id} className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-500">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {application.applicantName}
                    </h3>
                    <p className="text-gray-600">{application.applicantEmail}</p>
                    <p className="text-sm text-gray-500 mt-1">
                      📅 Applied on {new Date(application.appliedAt).toLocaleDateString()} at {new Date(application.appliedAt).toLocaleTimeString()}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    application.status === 'applied' ? 'bg-yellow-100 text-yellow-800' :
                    application.status === 'shortlisted' ? 'bg-green-100 text-green-800' :
                    application.status === 'accepted' ? 'bg-blue-100 text-blue-800' :
                    application.status === 'rejected' ? 'bg-red-100 text-red-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {application.status ? application.status.charAt(0).toUpperCase() + application.status.slice(1) : 'New'}
                  </span>
                </div>

                <div className="mb-4">
                  <h4 className="font-medium text-gray-700 mb-2">Job Applied For:</h4>
                  {/* --- START OF BUG FIX --- */}
                  {/* I replaced 'app.jobId' with 'application.jobId' in the two .find() calls below */}
                  <p className="text-blue-600 font-medium">
                    {application.jobTitle || jobs.find(job => {
                      const appId = typeof application.jobId === 'object' ? application.jobId?._id : application.jobId;
                      return appId === job._id;
                    })?.title}
                    at {application.jobCompany || jobs.find(job => {
                      const appId = typeof application.jobId === 'object' ? application.jobId?._id : application.jobId;
                      return appId === job._id;
                    })?.company}
                  </p>
                  {/* --- END OF BUG FIX --- */}
                </div>

                {/* Resume Section FIX */}
                <div className="border-t pt-4">
                  <h4 className="font-medium text-gray-700 mb-3">Applicant's Resume:</h4>
                  {application.resume ? (
                    <div className="flex items-center space-x-4">
                      <a
                        href={application.resume}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        <span>📄</span>
                        <span>View Resume</span>
                      </a>
                    </div>
                  ) : (
                    <p className="text-gray-500 italic">No resume uploaded by applicant</p>
                  )}
                </div>
                {/* END: Resume Section FIX */}

                {/* Cover Letter Section */}
                {application.coverLetter && (
                  <div className="border-t pt-4 mt-4">
                    <h4 className="font-medium text-gray-700 mb-2">Cover Letter:</h4>
                    <p className="text-gray-700 bg-gray-50 p-3 rounded-lg text-sm">
                      {application.coverLetter}
                    </p>
                  </div>
                )}

                {/* Action Buttons - These buttons are now fully functional */}
                <div className="flex flex-wrap gap-3 mt-4 pt-4 border-t">
                  <button
                    onClick={() => handleStatusUpdate(application._id, 'shortlisted')}
                    disabled={application.status === 'shortlisted'}
                    className={`px-4 py-2 rounded-lg transition-colors text-sm font-medium ${
                      application.status === 'shortlisted'
                        ? 'bg-gray-400 text-white cursor-not-allowed'
                        : 'bg-green-600 text-white hover:bg-green-700'
                    }`}
                  >
                    ⭐ Shortlist
                  </button>
                  <button
                    onClick={() => handleStatusUpdate(application._id, 'accepted')}
                    disabled={application.status === 'accepted'}
                    className={`px-4 py-2 rounded-lg transition-colors text-sm font-medium ${
                      application.status === 'accepted'
                        ? 'bg-gray-400 text-white cursor-not-allowed'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                  >
                    ✅ Accept
                  </button>
                  <button
                    onClick={() => handleStatusUpdate(application._id, 'rejected')}
                    disabled={application.status === 'rejected'}
                    className={`px-4 py-2 rounded-lg transition-colors text-sm font-medium ${
                      application.status === 'rejected'
                        ? 'bg-gray-400 text-white cursor-not-allowed'
                        : 'bg-red-600 text-white hover:bg-red-700'
                    }`}
                  >
                    ❌ Reject
                  </button>
                  <button
                    onClick={() => handleStatusUpdate(application._id, 'applied')}
                    disabled={application.status === 'applied'}
                    className={`px-4 py-2 rounded-lg transition-colors text-sm font-medium ${
                      application.status === 'applied'
                        ? 'bg-gray-400 text-white cursor-not-allowed'
                        : 'bg-yellow-600 text-white hover:bg-yellow-700'
                    }`}
                  >
                    🔄 Reset to Applied
                  </button>
                  <button className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors text-sm font-medium">
                    📧 Contact
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Applications Summary */}
        {employerApplications.length > 0 && (
          <div className="mt-8 p-6 bg-white rounded-lg shadow-md">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Applications Summary</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-3 bg-yellow-50 rounded-lg">
                <div className="text-2xl font-bold text-yellow-700">
                  {employerApplications.filter(app => app.status === 'applied').length}
                </div>
                <div className="text-sm text-yellow-600">Pending</div>
              </div>
              <div className="text-center p-3 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-700">
                  {employerApplications.filter(app => app.status === 'shortlisted').length}
                </div>
                <div className="text-sm text-green-600">Shortlisted</div>
              </div>
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-700">
                  {employerApplications.filter(app => app.status === 'accepted').length}
                </div>
                <div className="text-sm text-blue-600">Accepted</div>
              </div>
              <div className="text-center p-3 bg-red-50 rounded-lg">
                <div className="text-2xl font-bold text-red-700">
                  {employerApplications.filter(app => app.status === 'rejected').length}
                </div>
                <div className="text-sm text-red-600">Rejected</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmployerDashboard;