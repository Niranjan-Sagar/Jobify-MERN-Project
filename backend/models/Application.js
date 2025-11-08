import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema({
  jobId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "Job", 
    required: [true, "Job ID is required"] 
  },
  applicantId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User", 
    required: [true, "Applicant ID is required"] 
  },
  resume: { 
    type: String, 
    required: [true, "Resume is required"],
    validate: {
      validator: function(v) {
        // Basic URL validation for resume links
        return v && v.length > 0;
      },
      message: "Resume URL is required"
    }
  },
  applicantName: { 
    type: String, 
    required: [true, "Applicant name is required"],
    trim: true,
    maxlength: [100, "Applicant name cannot exceed 100 characters"]
  },
  applicantEmail: { 
    type: String, 
    required: [true, "Applicant email is required"],
    trim: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, "Please enter a valid email"]
  },
  status: { 
    type: String, 
    enum: {
      values: ["applied", "shortlisted", "accepted", "rejected"],
      message: "Status must be one of: applied, shortlisted, accepted, rejected"
    }, 
    default: "applied" 
  },
  appliedAt: { 
    type: Date, 
    default: Date.now 
  },
  coverLetter: {
    type: String,
    default: "",
    maxlength: [2000, "Cover letter cannot exceed 2000 characters"]
  },
  statusUpdatedAt: {
    type: Date,
    default: Date.now
  },
  notes: {
    type: String,
    default: "",
    maxlength: [500, "Notes cannot exceed 500 characters"]
  },
  rating: {
    type: Number,
    min: 1,
    max: 5,
    default: null
  },
  interviewDate: {
    type: Date,
    default: null
  },
  isArchived: {
    type: Boolean,
    default: false
  }
}, { 
  timestamps: true 
});

// Compound index to ensure one application per job per user
applicationSchema.index({ jobId: 1, applicantId: 1 }, { unique: true });

// Index for better query performance
applicationSchema.index({ applicantId: 1, appliedAt: -1 });
applicationSchema.index({ jobId: 1, status: 1 });
applicationSchema.index({ status: 1 });
applicationSchema.index({ appliedAt: -1 });
applicationSchema.index({ statusUpdatedAt: -1 });
applicationSchema.index({ isArchived: 1 });

// Virtual for application age in days
applicationSchema.virtual('daysSinceApplied').get(function() {
  const now = new Date();
  const applied = new Date(this.appliedAt);
  const diffTime = Math.abs(now - applied);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Virtual for status age in days
applicationSchema.virtual('daysInCurrentStatus').get(function() {
  const now = new Date();
  const statusUpdate = new Date(this.statusUpdatedAt);
  const diffTime = Math.abs(now - statusUpdate);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Instance method to update status with timestamp
applicationSchema.methods.updateStatus = function(newStatus, notes = "") {
  this.status = newStatus;
  this.statusUpdatedAt = new Date();
  if (notes) {
    this.notes = notes;
  }
  return this.save();
};

// Instance method to check if application is recent (within 7 days)
applicationSchema.methods.isRecent = function() {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  return this.appliedAt > sevenDaysAgo;
};

// Instance method to get status history (simplified)
applicationSchema.methods.getStatusHistory = function() {
  return [
    {
      status: this.status,
      date: this.statusUpdatedAt,
      notes: this.notes
    }
  ];
};

// Static method to find applications by status for a specific employer
applicationSchema.statics.findByEmployerAndStatus = async function(employerId, status) {
  const applications = await this.aggregate([
    {
      $lookup: {
        from: "jobs",
        localField: "jobId",
        foreignField: "_id",
        as: "job"
      }
    },
    {
      $unwind: "$job"
    },
    {
      $match: {
        "job.postedBy": new mongoose.Types.ObjectId(employerId),
        ...(status && { status: status })
      }
    },
    {
      $lookup: {
        from: "users",
        localField: "applicantId",
        foreignField: "_id",
        as: "applicant"
      }
    },
    {
      $unwind: "$applicant"
    },
    {
      $sort: { appliedAt: -1 }
    },
    {
      $project: {
        resume: 1,
        applicantName: 1,
        applicantEmail: 1,
        status: 1,
        appliedAt: 1,
        coverLetter: 1,
        statusUpdatedAt: 1,
        notes: 1,
        rating: 1,
        interviewDate: 1,
        "job.title": 1,
        "job.company": 1,
        "job.location": 1,
        "applicant.skills": 1,
        "applicant.experience": 1,
        "applicant.education": 1
      }
    }
  ]);
  
  return applications;
};

// Static method to get application statistics for an employer
applicationSchema.statics.getEmployerStats = async function(employerId) {
  const stats = await this.aggregate([
    {
      $lookup: {
        from: "jobs",
        localField: "jobId",
        foreignField: "_id",
        as: "job"
      }
    },
    {
      $unwind: "$job"
    },
    {
      $match: {
        "job.postedBy": new mongoose.Types.ObjectId(employerId)
      }
    },
    {
      $group: {
        _id: "$status",
        count: { $sum: 1 }
      }
    }
  ]);

  // Convert to object format
  const statsObj = {
    applied: 0,
    shortlisted: 0,
    accepted: 0,
    rejected: 0,
    total: 0
  };

  stats.forEach(stat => {
    statsObj[stat._id] = stat.count;
    statsObj.total += stat.count;
  });

  return statsObj;
};

// Static method to find recent applications (last 30 days)
applicationSchema.statics.findRecentApplications = function(days = 30) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  
  return this.find({
    appliedAt: { $gte: date }
  }).sort({ appliedAt: -1 });
};

// Middleware to update statusUpdatedAt when status changes
applicationSchema.pre('save', function(next) {
  if (this.isModified('status')) {
    this.statusUpdatedAt = new Date();
  }
  next();
});

// Transform output to include virtuals
applicationSchema.set('toJSON', { 
  virtuals: true,
  transform: function(doc, ret) {
    ret.id = ret._id;
    delete ret._id;
    return ret;
  }
});

applicationSchema.set('toObject', { 
  virtuals: true,
  transform: function(doc, ret) {
    ret.id = ret._id;
    delete ret._id;
    return ret;
  }
});

const Application = mongoose.model("Application", applicationSchema);
export default Application;