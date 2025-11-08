import express from "express";
import {
  createApplication,
  getApplicationsByJob,
  getApplicationsByUser,
  getAllApplications,
  getApplicationById,
  updateApplicationStatus,
  deleteApplication,
  getApplicationsByStatus,
  getEmployerStats,
  bulkUpdateStatus
} from "../controllers/applicationController.js";

const router = express.Router();

// ALL application logic is now in the controller.
// This file just defines the routes.

// POST /api/applications/
router.post("/", createApplication);

// GET /api/applications/job/:jobId
router.get("/job/:jobId", getApplicationsByJob);

// GET /api/applications/user/:userId
router.get("/user/:userId", getApplicationsByUser);

// GET /api/applications/
router.get("/", getAllApplications);

// GET /api/applications/:id
router.get("/:id", getApplicationById);

// PUT /api/applications/:id
router.put("/:id", updateApplicationStatus);

// DELETE /api/applications/:id
router.delete("/:id", deleteApplication);

// GET /api/applications/status/:status
router.get("/status/:status", getApplicationsByStatus);

// GET /api/applications/employer/:employerId/stats
router.get("/employer/:employerId/stats", getEmployerStats);

// PUT /api/applications/bulk/update
router.put("/bulk/update", bulkUpdateStatus);

export default router;