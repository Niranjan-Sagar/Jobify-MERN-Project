import mongoose from "mongoose";

const jobSchema = new mongoose.Schema({
  title: { 
    type: String, 
    required: [true, "Job title is required"],
    trim: true,
    maxlength: [100, "Job title cannot exceed 100 characters"]
  },
  description: { 
    type: String, 
    required: [true, "Job description is required"],
    minlength: [50, "Job description should be at least 50 characters long"],
    maxlength: [5000, "Job description cannot exceed 5000 characters"]
  },
  company: { 
    type: String, 
    required: [true, "Company name is required"],
    trim: true,
    maxlength: [100, "Company name cannot exceed 100 characters"]
  },
  location: { 
    type: String, 
    required: [true, "Job location is required"],
    trim: true,
    maxlength: [100, "Location cannot exceed 100 characters"]
  },
  salary: { 
    type: String, 
    default: "",
    trim: true,
    maxlength: [50, "Salary information cannot exceed 50 characters"]
  },
  jobType: { 
    type: String, 
    default: "full-time",
    enum: {
      values: ["full-time", "part-time", "contract", "internship", "remote", "freelance"],
      message: "Job type must be one of: full-time, part-time, contract, internship, remote, freelance"
    }
  },
  experience: { 
    type: String, 
    default: "mid-level",
    enum: {
      values: ["entry", "mid-level", "senior", "executive", "intern"],
      message: "Experience level must be one of: entry, mid-level, senior, executive, intern"
    }
  },
  postedBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User", 
    required: [true, "Posted by user ID is required"] 
  },
  postedByName: { 
    type: String, 
    required: [true, "Posted by name is required"],
    trim: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  applicationDeadline: {
    type: Date,
    default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days from now
  },
  skillsRequired: [{
    type: String,
    trim: true
  }],
  benefits: [{
    type: String,
    trim: true
  }]
}, { 
  timestamps: true 
});

// Index for better query performance
jobSchema.index({ postedBy: 1, createdAt: -1 });
jobSchema.index({ jobType: 1 });
jobSchema.index({ experience: 1 });
jobSchema.index({ location: 1 });
jobSchema.index({ isActive: 1 });

// Virtual for checking if job is still active
jobSchema.virtual('isExpired').get(function() {
  return this.applicationDeadline < new Date();
});

// Virtual for days since posted
jobSchema.virtual('daysSincePosted').get(function() {
  const now = new Date();
  const posted = new Date(this.createdAt);
  const diffTime = Math.abs(now - posted);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Instance method to check if job can accept applications
jobSchema.methods.canAcceptApplications = function() {
  return this.isActive && !this.isExpired;
};

// Static method to find active jobs
jobSchema.statics.findActiveJobs = function() {
  return this.find({ 
    isActive: true,
    applicationDeadline: { $gte: new Date() }
  });
};

// Static method to find jobs by employer with applications count
jobSchema.statics.findByEmployerWithStats = async function(employerId) {
  const jobs = await this.find({ postedBy: employerId }).sort({ createdAt: -1 });
  
  // This would typically be populated with actual application counts
  // For now, we'll return the jobs as is
  return jobs;
};

// Transform output to include virtuals
jobSchema.set('toJSON', { virtuals: true });
jobSchema.set('toObject', { virtuals: true });

const Job = mongoose.model("Job", jobSchema);
export default Job;