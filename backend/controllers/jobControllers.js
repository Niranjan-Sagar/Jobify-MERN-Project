import Job from "../models/Job.js";

// Get jobs by employer
export const getJobsByEmployer = async (req, res) => {
  try {
    const jobs = await Job.find({ postedBy: req.params.employerId });
    res.status(200).json(jobs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create job
export const createJob = async (req, res) => {
  try {
    const { title, description, company, location, postedBy, postedByName } = req.body;

    const job = new Job({
      title,
      description,
      company,
      location,
      postedBy,
      postedByName
    });

    await job.save();
    res.status(201).json({ message: "Job posted successfully", job });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all jobs
export const getAllJobs = async (req, res) => {
  try {
    const jobs = await Job.find();
    res.status(200).json(jobs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};