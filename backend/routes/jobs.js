import express from "express";
import Job from "../models/Job.js";

const router = express.Router();

// CREATE Job (POST) - for employers
router.post("/", async (req, res) => {
  try {
    const { 
      title, 
      description, 
      company, 
      location, 
      salary, 
      jobType, 
      experience, 
      postedBy, 
      postedByName 
    } = req.body;

    // Validate required fields
    if (!title || !description || !company || !location || !postedBy || !postedByName) {
      return res.status(400).json({ 
        message: "Missing required fields: title, description, company, location, postedBy, postedByName" 
      });
    }

    const job = new Job({
      title,
      description,
      company,
      location,
      salary: salary || "",
      jobType: jobType || "full-time",
      experience: experience || "mid-level",
      postedBy,
      postedByName
    });

    await job.save();
    
    console.log('✅ Job created successfully:', {
      id: job._id,
      title: job.title,
      company: job.company,
      postedBy: job.postedBy,
      postedByName: job.postedByName
    });
    
    res.status(201).json({ 
      message: "Job posted successfully", 
      job 
    });
  } catch (error) {
    console.error('❌ Error creating job:', error);
    res.status(500).json({ message: error.message });
  }
});

// GET All Jobs (GET) - for job seekers
router.get("/", async (req, res) => {
  try {
    const jobs = await Job.find().sort({ createdAt: -1 });
    console.log(`📊 Retrieved ${jobs.length} jobs`);
    res.status(200).json(jobs);
  } catch (error) {
    console.error('❌ Error fetching jobs:', error);
    res.status(500).json({ message: error.message });
  }
});

// GET Jobs by Employer (NEW ROUTE)
router.get("/employer/:employerId", async (req, res) => {
  try {
    const employerId = req.params.employerId;
    console.log(`🔵 Fetching jobs for employer: ${employerId}`);
    
    const jobs = await Job.find({ postedBy: employerId }).sort({ createdAt: -1 });
    
    console.log(`📊 Found ${jobs.length} jobs for employer ${employerId}`);
    console.log('📋 Jobs details:', jobs.map(job => ({
      id: job._id,
      title: job.title,
      company: job.company,
      applications: 'N/A'
    })));
    
    res.status(200).json(jobs);
  } catch (error) {
    console.error(`❌ Error fetching jobs for employer ${req.params.employerId}:`, error);
    res.status(500).json({ message: error.message });
  }
});

// GET Single Job (GET)
router.get("/:id", async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      console.log(`❌ Job not found: ${req.params.id}`);
      return res.status(404).json({ message: "Job not found" });
    }
    
    console.log(`📄 Retrieved job: ${job.title} by ${job.company}`);
    res.status(200).json(job);
  } catch (error) {
    console.error(`❌ Error fetching job ${req.params.id}:`, error);
    res.status(500).json({ message: error.message });
  }
});

// UPDATE Job (PUT) - for employers
router.put("/:id", async (req, res) => {
  try {
    const job = await Job.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!job) {
      console.log(`❌ Job not found for update: ${req.params.id}`);
      return res.status(404).json({ message: "Job not found" });
    }
    
    console.log(`✅ Job updated: ${job.title}`);
    res.status(200).json({ message: "Job updated successfully", job });
  } catch (error) {
    console.error(`❌ Error updating job ${req.params.id}:`, error);
    res.status(500).json({ message: error.message });
  }
});

// DELETE Job (DELETE) - for employers
router.delete("/:id", async (req, res) => {
  try {
    const job = await Job.findByIdAndDelete(req.params.id);
    if (!job) {
      console.log(`❌ Job not found for deletion: ${req.params.id}`);
      return res.status(404).json({ message: "Job not found" });
    }
    
    console.log(`🗑️ Job deleted: ${job.title} by ${job.company}`);
    res.status(200).json({ message: "Job deleted successfully" });
  } catch (error) {
    console.error(`❌ Error deleting job ${req.params.id}:`, error);
    res.status(500).json({ message: error.message });
  }
});

// GET Jobs with search and filters (NEW ROUTE)
router.get("/search/filters", async (req, res) => {
  try {
    const { title, company, location, jobType, experience } = req.query;
    let filter = {};

    if (title) filter.title = { $regex: title, $options: 'i' };
    if (company) filter.company = { $regex: company, $options: 'i' };
    if (location) filter.location = { $regex: location, $options: 'i' };
    if (jobType) filter.jobType = jobType;
    if (experience) filter.experience = experience;

    const jobs = await Job.find(filter).sort({ createdAt: -1 });
    res.status(200).json(jobs);
  } catch (error) {
    console.error('❌ Error searching jobs:', error);
    res.status(500).json({ message: error.message });
  }
});

// GET Job statistics for employer (NEW ROUTE)
router.get("/employer/:employerId/stats", async (req, res) => {
  try {
    const employerId = req.params.employerId;
    
    const totalJobs = await Job.countDocuments({ postedBy: employerId });
    const recentJobs = await Job.find({ postedBy: employerId })
      .sort({ createdAt: -1 })
      .limit(5);
    
    const jobsByType = await Job.aggregate([
      { $match: { postedBy: employerId } },
      { $group: { _id: "$jobType", count: { $sum: 1 } } }
    ]);

    res.status(200).json({
      totalJobs,
      recentJobs: recentJobs.map(job => ({
        id: job._id,
        title: job.title,
        company: job.company,
        createdAt: job.createdAt
      })),
      jobsByType
    });
  } catch (error) {
    console.error(`❌ Error fetching stats for employer ${req.params.employerId}:`, error);
    res.status(500).json({ message: error.message });
  }
});

export default router;