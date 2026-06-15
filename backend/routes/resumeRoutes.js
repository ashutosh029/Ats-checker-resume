import { Router } from "express";
import { protect } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";
import {
  uploadResume,
  analyzeResume,
  getHistory,
  getReport,
  downloadReport,
} from "../controllers/resumeController.js";

const router = Router();

router.post("/upload", protect, upload.single("resume"), uploadResume);
router.post("/analyze", protect, analyzeResume);
router.get("/history", protect, getHistory);
router.get("/report/:id", protect, getReport);
router.get("/report/:id/download", protect, downloadReport);

export default router;
