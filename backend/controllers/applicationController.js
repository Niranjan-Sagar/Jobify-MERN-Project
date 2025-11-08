import Application from "../models/Application.js";
import User from "../models/User.js";
import Job from "../models/Job.js";

// CREATE a new application
export const createApplication = async (req, res) => {
  try {
    const { jobId, applicantId, resume, coverLetter } = req.body;
    console.log('📥 Application submission:', { jobId, applicantId });

    const applicant = await User.findById(applicantId);
    if (!applicant) {
      console.log('❌ Applicant not found:', applicantId);
      return res.status(404).json({ message: "Applicant not found" });
    }

    const job = await Job.findById(jobId);
    if (!job) {
      console.log('❌ Job not found:', jobId);
      return res.status(404).json({ message: "Job not found" });
    }

    const existingApplication = await Application.findOne({ jobId, applicantId });
    if (existingApplication) {
      console.log('⚠️ User already applied to this job');
      return res.status(400).json({ message: "You have already applied to this job" });
    }

    const application = new Application({
      jobId,
      applicantId,
      resume,
      applicantName: applicant.name,
      applicantEmail: applicant.email,
      coverLetter: coverLetter || "",
      status: "applied"
    });

    await application.save();
    console.log('✅ Application created successfully:', { id: application._id, job: job.title });

    const populatedApplication = await Application.findById(application._id)
      .populate('jobId', 'title company location postedBy')
      .populate('applicantId', 'name email');

    res.status(201).json({
      message: "Application submitted successfully!",
      application: populatedApplication
    });
  } catch (error) {
    console.error('❌ Error creating application:', error);
    res.status(500).json({ message: error.message });
  }
};

// GET all applications for a specific job (for employer)
export const getApplicationsByJob = async (req, res) => {
  try {
    const jobId = req.params.jobId;
    console.log(`📥 Fetching applications for job: ${jobId}`);
    
    const applications = await Application.find({ jobId })
      .populate('applicantId', 'name email phone skills experience education')
      .populate('jobId', 'title company location postedBy')
      .sort({ appliedAt: -1, createdAt: -1 });

    console.log(`📊 Found ${applications.length} applications for job ${jobId}`);
    res.status(200).json(applications);
  } catch (error) {
    console.error(`❌ Error fetching applications for job ${req.params.jobId}:`, error);
    res.status(500).json({ message: error.message });
  }
};

// GET all applications by a user (for job seeker)
export const getApplicationsByUser = async (req, res) => {
  try {
    const userId = req.params.userId;
    console.log(`📥 Fetching applications for user: ${userId}`);
    
    const applications = await Application.find({ applicantId: userId })
      .populate('jobId', 'title company location salary jobType experience postedByName')
      .sort({ appliedAt: -1, createdAt: -1 });

    console.log(`📊 Found ${applications.length} applications for user ${userId}`);
    res.status(200).json(applications);
  } catch (error) {
    console.error(`❌ Error fetching applications for user ${req.params.userId}:`, error);
    res.status(500).json({ message: error.message });
  }
};

// GET all applications (for admin/employer overview)
export const getAllApplications = async (req, res) => {
  try {
    const applications = await Application.find()
      .populate('jobId', 'title company location postedBy')
      .populate('applicantId', 'name email')
      .sort({ appliedAt: -1, createdAt: -1 });

    res.status(200).json(applications);
  } catch (error) {
    console.error('❌ Error fetching all applications:', error);
    res.status(500).json({ message: error.message });
  }
};

// GET application by ID
export const getApplicationById = async (req, res) => {
  try {
    const applicationId = req.params.id;
    console.log(`📥 Fetching application: ${applicationId}`);
    
    const application = await Application.findById(applicationId)
      .populate('jobId', 'title company location postedBy description salary jobType experience')
      .populate('applicantId', 'name email phone skills experience education');

    if (!application) {
      console.log(`❌ Application not found: ${applicationId}`);
      return res.status(404).json({ message: "Application not found" });
    }

    console.log(`✅ Retrieved application: ${application._id} - Status: ${application.status}`);
    res.status(200).json(application);
  } catch (error) {
    console.error(`❌ Error fetching application ${req.params.id}:`, error);
    res.status(500).json({ message: error.message });
  }
};

// UPDATE application status (This is the one that was failing)
export const updateApplicationStatus = async (req, res) => {
  try {
    const applicationId = req.params.id; // This was receiving "undefined"
    const { status } = req.body;
    
    console.log(`🔄 Updating application ${applicationId} to status: ${status}`);
    
    // Validate status
    const validStatuses = ['applied', 'shortlisted', 'accepted', 'rejected'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ 
        message: "Invalid status. Must be one of: applied, shortlisted, accepted, rejected" 
      });
    }

    const application = await Application.findByIdAndUpdate(
      applicationId,
      { 
        status
        // 'statusUpdatedAt' will be updated by your Mongoose pre-save hook
      },
      { new: true }
    )
    .populate('applicantId', 'name email')
    .populate('jobId', 'title company');

    if (!application) {
      console.log(`❌ Application not found for update: ${applicationId}`);
      return res.status(404).json({ message: "Application not found" });
    }

    console.log(`✅ Application status updated: ${application._id} -> ${application.status}`);
    
    res.status(200).json({ 
      message: "Application status updated successfully", 
      application 
    });
  } catch (error) {
    console.error(`❌ Error updating application ${req.params.id}:`, error);
    res.status(500).json({ message: error.message });
  }
};

// DELETE application
export const deleteApplication = async (req, res) => {
  try {
    const applicationId = req.params.id;
    console.log(`🗑️ Deleting application: ${applicationId}`);
    
    const application = await Application.findByIdAndDelete(applicationId);
    
    if (!application) {
      console.log(`❌ Application not found for deletion: ${applicationId}`);
      return res.status(404).json({ message: "Application not found" });
    }

    console.log(`✅ Application deleted: ${applicationId}`);
    res.status(200).json({ message: "Application deleted successfully" });
  } catch (error) {
    console.error(`❌ Error deleting application ${req.params.id}:`, error);
    res.status(500).json({ message: error.message });
  }
};

// GET applications by status
export const getApplicationsByStatus = async (req, res) => {
  try {
    const status = req.params.status;
    console.log(`📥 Fetching applications with status: ${status}`);
    
    const applications = await Application.find({ status })
      .populate('jobId', 'title company location')
      .populate('applicantId', 'name email')
      .sort({ appliedAt: -1 });

    console.log(`📊 Found ${applications.length} applications with status ${status}`);
    
    res.status(200).json(applications);
  } catch (error) {
    console.error(`❌ Error fetching applications by status ${req.params.status}:`, error);
    res.status(500).json({ message: error.message });
  }
};

// GET application statistics for employer
export const getEmployerStats = async (req, res) => {
  try {
    const employerId = req.params.employerId;
    console.log(`📊 Fetching application stats for employer: ${employerId}`);
    
    // Get all jobs by this employer
    const jobs = await Job.find({ postedBy: employerId });
    const jobIds = jobs.map(job => job._id);
    
    // Get applications for these jobs
    const applications = await Application.find({ jobId: { $in: jobIds } });
    
    const stats = {
      totalApplications: applications.length,
      applicationsByStatus: {
        applied: applications.filter(app => app.status === 'applied').length,
        shortlisted: applications.filter(app => app.status === 'shortlisted').length,
        accepted: applications.filter(app => app.status === 'accepted').length,
        rejected: applications.filter(app => app.status === 'rejected').length
      },
      applicationsByJob: jobs.map(job => {
        const jobApplications = applications.filter(app => app.jobId.toString() === job._id.toString());
        return {
          jobId: job._id,
          jobTitle: job.title,
          count: jobApplications.length,
          statusBreakdown: {
            applied: jobApplications.filter(app => app.status === 'applied').length,
            shortlisted: jobApplications.filter(app => app.status === 'shortlisted').length,
            accepted: jobApplications.filter(app => app.status === 'accepted').length,
            rejected: jobApplications.filter(app => app.status === 'rejected').length
          }
        };
      }),
      recentApplications: await Application.find({ jobId: { $in: jobIds } })
        .populate('jobId', 'title company')
        .populate('applicantId', 'name email')
        .sort({ appliedAt: -1 })
        .limit(10)
    };

    console.log(`📈 Stats for employer ${employerId}:`, {
      total: stats.totalApplications,
      byStatus: stats.applicationsByStatus
    });
    
    res.status(200).json(stats);
  } catch (error) {
    console.error(`❌ Error fetching stats for employer ${req.params.employerId}:`, error);
    res.status(500).json({ message: error.message });
  }
};

// BULK update application statuses
export const bulkUpdateStatus = async (req, res) => {
  try {
    const { applicationIds, status } = req.body;
    
    console.log(`🔄 Bulk updating ${applicationIds.length} applications to status: ${status}`);
    
    if (!applicationIds || !Array.isArray(applicationIds) || applicationIds.length === 0) {
      return res.status(400).json({ message: "applicationIds array is required" });
    }

    const validStatuses = ['applied', 'shortlisted', 'accepted', 'rejected'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ 
        message: "Invalid status. Must be one of: applied, shortlisted, accepted, rejected" 
      });
    }

    const result = await Application.updateMany(
      { _id: { $in: applicationIds } },
      { 
        status,
        // 'updatedAt' is handled by timestamps, 'statusUpdatedAt' by pre-save hook
      }
    );

    console.log(`✅ Bulk update completed: ${result.modifiedCount} applications updated`);
    
    // Fetch updated applications
    const updatedApplications = await Application.find({ _id: { $in: applicationIds } })
      .populate('jobId', 'title company')
      .populate('applicantId', 'name email');

    res.status(200).json({ 
      message: `${result.modifiedCount} applications updated successfully`,
      updatedApplications 
    });
  } catch (error) {
    console.error('❌ Error in bulk update:', error);
    res.status(500).json({ message: error.message });
  }
};