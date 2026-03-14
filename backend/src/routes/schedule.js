import express from "express";
import { Expo } from "../models/Expo.js";
import { authenticate, authorize, ROLES } from "../middleware/auth.js";

const router = express.Router();

// Public: get schedule for an expo
router.get("/:expoId", async (req, res) => {
  try {
    const expo = await Expo.findById(req.params.expoId);
    if (!expo) {
      return res.status(404).json({ message: "Expo not found" });
    }

    return res.json(expo.sessions || []);
  } catch (error) {
    console.error("Get schedule error:", error);
    return res.status(500).json({ message: "Server error" });
  }
});

// Admin/Organizer: create session (organizer only for own expos)
router.post(
  "/:expoId",
  authenticate,
  authorize(ROLES.ADMIN, ROLES.ORGANIZER),
  async (req, res) => {
    try {
      const { title, description, speaker, location, startTime, endTime, capacity } =
        req.body;

      if (!title || !startTime || !endTime) {
        return res
          .status(400)
          .json({ message: "Title, start time and end time are required" });
      }

      const expo = await Expo.findById(req.params.expoId);
      if (!expo) return res.status(404).json({ message: "Expo not found" });
      if (req.currentUser.role === ROLES.ORGANIZER && expo.createdBy.toString() !== req.currentUser._id.toString()) {
        return res.status(403).json({ message: "You can only add sessions to your own expos" });
      }

      expo.sessions.push({
        title,
        description,
        speaker,
        location,
        startTime,
        endTime,
        capacity
      });
      await expo.save();

      return res.status(201).json(expo.sessions[expo.sessions.length - 1]);
    } catch (error) {
      console.error("Create session error:", error);
      return res.status(500).json({ message: "Server error" });
    }
  }
);

// Admin/Organizer: update session (organizer only own expos)
router.put(
  "/:expoId/:sessionId",
  authenticate,
  authorize(ROLES.ADMIN, ROLES.ORGANIZER),
  async (req, res) => {
    try {
      const expo = await Expo.findById(req.params.expoId);
      if (!expo) return res.status(404).json({ message: "Expo not found" });
      if (req.currentUser.role === ROLES.ORGANIZER && expo.createdBy.toString() !== req.currentUser._id.toString()) {
        return res.status(403).json({ message: "You can only edit sessions of your own expos" });
      }

      const session = expo.sessions.id(req.params.sessionId);
      if (!session) {
        return res.status(404).json({ message: "Session not found" });
      }

      Object.assign(session, req.body);
      await expo.save();

      return res.json(session);
    } catch (error) {
      console.error("Update session error:", error);
      return res.status(500).json({ message: "Server error" });
    }
  }
);

router.delete(
  "/:expoId/:sessionId",
  authenticate,
  authorize(ROLES.ADMIN, ROLES.ORGANIZER),
  async (req, res) => {
    try {
      const expo = await Expo.findById(req.params.expoId);
      if (!expo) return res.status(404).json({ message: "Expo not found" });
      if (req.currentUser.role === ROLES.ORGANIZER && expo.createdBy.toString() !== req.currentUser._id.toString()) {
        return res.status(403).json({ message: "You can only delete sessions of your own expos" });
      }
      expo.sessions.pull(req.params.sessionId);
      await expo.save();
      return res.json({ message: "Session deleted" });
    } catch (error) {
      console.error("Delete session error:", error);
      return res.status(500).json({ message: "Server error" });
    }
  }
);

export default router;

