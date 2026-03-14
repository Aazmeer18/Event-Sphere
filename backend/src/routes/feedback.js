import express from "express";
import { Feedback } from "../models/Feedback.js";
import { authenticate } from "../middleware/auth.js";

const router = express.Router();

// Any authenticated user can submit feedback
router.post("/:expoId", authenticate, async (req, res) => {
  try {
    const { rating, comments } = req.body;
    if (!rating) {
      return res.status(400).json({ message: "Rating is required" });
    }

    const feedback = await Feedback.create({
      expo: req.params.expoId,
      user: req.user.id,
      rating,
      comments
    });

    return res.status(201).json(feedback);
  } catch (error) {
    console.error("Create feedback error:", error);
    return res.status(500).json({ message: "Server error" });
  }
});

// Admin/Organizer: read feedback for an expo
router.get("/:expoId", authenticate, async (req, res) => {
  try {
    const feedback = await Feedback.find({ expo: req.params.expoId })
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    return res.json(feedback);
  } catch (error) {
    console.error("Get feedback error:", error);
    return res.status(500).json({ message: "Server error" });
  }
});

export default router;

