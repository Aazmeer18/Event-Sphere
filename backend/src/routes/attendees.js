import express from "express";
import { Expo } from "../models/Expo.js";
import { ExpoRegistration } from "../models/ExpoRegistration.js";
import { SessionBookmark } from "../models/SessionBookmark.js";
import { SessionReminder } from "../models/SessionReminder.js";
import { authenticate, authorize, ROLES } from "../middleware/auth.js";

const router = express.Router();

// Attendee: get my expo registrations, session registrations, and bookmarks
router.get(
  "/my-registrations",
  authenticate,
  authorize(ROLES.ATTENDEE),
  async (req, res) => {
    try {
      const expoRegs = await ExpoRegistration.find({ user: req.currentUser._id })
        .populate("expo", "title date location")
        .lean();
      const expoIds = expoRegs.map((r) => r.expo._id);

      const exposWithMe = await Expo.find({
        "sessions.attendees": req.currentUser._id
      }).select("_id title sessions").lean();

      const sessionRegistrations = [];
      for (const expo of exposWithMe) {
        for (const session of expo.sessions || []) {
          const hasMe = (session.attendees || []).some(
            (id) => id.toString() === req.currentUser._id.toString()
          );
          if (hasMe) {
            sessionRegistrations.push({
              expoId: expo._id,
              expoTitle: expo.title,
              sessionId: session._id,
              sessionTitle: session.title,
              startTime: session.startTime,
              endTime: session.endTime
            });
          }
        }
      }

      const bookmarks = await SessionBookmark.find({ user: req.currentUser._id })
        .populate("expoId", "title date")
        .lean();

      return res.json({
        expoRegistrations: expoRegs.map((r) => ({ expoId: r.expo._id, expo: r.expo })),
        sessionRegistrations,
        bookmarks: bookmarks.map((b) => ({
          _id: b._id,
          expoId: b.expoId._id,
          expoTitle: b.expoId.title,
          expoDate: b.expoId.date,
          sessionId: b.sessionId
        }))
      });
    } catch (error) {
      console.error("My registrations error:", error);
      return res.status(500).json({ message: "Server error" });
    }
  }
);

// Attendee: register for an expo
router.post(
  "/register-expo/:expoId",
  authenticate,
  authorize(ROLES.ATTENDEE),
  async (req, res) => {
    try {
      const expo = await Expo.findOne({ _id: req.params.expoId, isPublished: true });
      if (!expo) return res.status(404).json({ message: "Expo not found" });

      const existing = await ExpoRegistration.findOne({
        expo: req.params.expoId,
        user: req.currentUser._id
      });
      if (existing) return res.status(400).json({ message: "Already registered for this event" });

      await ExpoRegistration.create({
        expo: req.params.expoId,
        user: req.currentUser._id
      });
      return res.json({ message: "Registered for event", expoId: expo._id });
    } catch (error) {
      console.error("Register expo error:", error);
      return res.status(500).json({ message: "Server error" });
    }
  }
);

// Attendee: register for a session
router.post(
  "/register-session/:expoId/:sessionId",
  authenticate,
  authorize(ROLES.ATTENDEE),
  async (req, res) => {
    try {
      const expo = await Expo.findById(req.params.expoId);
      if (!expo) return res.status(404).json({ message: "Expo not found" });

      const session = expo.sessions.id(req.params.sessionId);
      if (!session) return res.status(404).json({ message: "Session not found" });

      if (session.capacity && (session.attendees || []).length >= session.capacity) {
        return res.status(400).json({ message: "Session is full" });
      }
      if (!session.attendees) session.attendees = [];

      const already = session.attendees.some(
        (id) => id.toString() === req.currentUser._id.toString()
      );
      if (already) return res.status(400).json({ message: "Already registered for this session" });

      session.attendees.push(req.currentUser._id);
      await expo.save();
      return res.json({ message: "Registered for session", sessionId: session._id });
    } catch (error) {
      console.error("Register session error:", error);
      return res.status(500).json({ message: "Server error" });
    }
  }
);

// Attendee: unregister from session
router.delete(
  "/register-session/:expoId/:sessionId",
  authenticate,
  authorize(ROLES.ATTENDEE),
  async (req, res) => {
    try {
      const expo = await Expo.findById(req.params.expoId);
      if (!expo) return res.status(404).json({ message: "Expo not found" });
      const session = expo.sessions.id(req.params.sessionId);
      if (!session) return res.status(404).json({ message: "Session not found" });
      session.attendees.pull(req.currentUser._id);
      await expo.save();
      return res.json({ message: "Unregistered from session" });
    } catch (error) {
      console.error("Unregister session error:", error);
      return res.status(500).json({ message: "Server error" });
    }
  }
);

// Attendee: list bookmarks (with session details for reminders)
router.get(
  "/bookmarks",
  authenticate,
  authorize(ROLES.ATTENDEE),
  async (req, res) => {
    try {
      const list = await SessionBookmark.find({ user: req.currentUser._id })
        .populate("expoId", "title date location")
        .lean();
      const result = [];
      for (const b of list) {
        const expo = await Expo.findById(b.expoId._id).select("sessions").lean();
        const session = (expo?.sessions || []).find(
          (s) => s._id.toString() === b.sessionId.toString()
        );
        result.push({
          _id: b._id,
          expoId: b.expoId._id,
          expoTitle: b.expoId.title,
          expoDate: b.expoId.date,
          sessionId: b.sessionId,
          sessionTitle: session?.title,
          startTime: session?.startTime,
          endTime: session?.endTime,
          location: session?.location
        });
      }
      return res.json(result);
    } catch (error) {
      console.error("Bookmarks error:", error);
      return res.status(500).json({ message: "Server error" });
    }
  }
);

// Attendee: add bookmark
router.post(
  "/bookmarks",
  authenticate,
  authorize(ROLES.ATTENDEE),
  async (req, res) => {
    try {
      const { expoId, sessionId } = req.body;
      if (!expoId || !sessionId) {
        return res.status(400).json({ message: "expoId and sessionId required" });
      }
      const expo = await Expo.findById(expoId);
      if (!expo) return res.status(404).json({ message: "Expo not found" });
      const session = expo.sessions.id(sessionId);
      if (!session) return res.status(404).json({ message: "Session not found" });

      const existing = await SessionBookmark.findOne({
        user: req.currentUser._id,
        expoId,
        sessionId
      });
      if (existing) return res.status(400).json({ message: "Already bookmarked" });

      const bookmark = await SessionBookmark.create({
        user: req.currentUser._id,
        expoId,
        sessionId
      });
      return res.status(201).json(bookmark);
    } catch (error) {
      console.error("Add bookmark error:", error);
      return res.status(500).json({ message: "Server error" });
    }
  }
);

// Attendee: remove bookmark
router.delete(
  "/bookmarks/:id",
  authenticate,
  authorize(ROLES.ATTENDEE),
  async (req, res) => {
    try {
      const b = await SessionBookmark.findOne({
        _id: req.params.id,
        user: req.currentUser._id
      });
      if (!b) return res.status(404).json({ message: "Bookmark not found" });
      await SessionBookmark.deleteOne({ _id: req.params.id });
      return res.json({ message: "Bookmark removed" });
    } catch (error) {
      console.error("Remove bookmark error:", error);
      return res.status(500).json({ message: "Server error" });
    }
  }
);

// Attendee: list my reminders (with session details)
router.get(
  "/reminders",
  authenticate,
  authorize(ROLES.ATTENDEE),
  async (req, res) => {
    try {
      const list = await SessionReminder.find({ user: req.currentUser._id })
        .populate("expoId", "title date location")
        .lean();
      const result = [];
      for (const r of list) {
        const expo = await Expo.findById(r.expoId._id).select("sessions").lean();
        const session = (expo?.sessions || []).find(
          (s) => s._id.toString() === r.sessionId.toString()
        );
        result.push({
          _id: r._id,
          expoId: r.expoId._id,
          expoTitle: r.expoId.title,
          expoDate: r.expoId.date,
          sessionId: r.sessionId,
          sessionTitle: session?.title,
          startTime: session?.startTime,
          endTime: session?.endTime,
          remindAt: r.remindAt
        });
      }
      return res.json(result);
    } catch (error) {
      console.error("Reminders error:", error);
      return res.status(500).json({ message: "Server error" });
    }
  }
);

// Attendee: add reminder (remindAt optional; default 15 min before session start)
router.post(
  "/reminders",
  authenticate,
  authorize(ROLES.ATTENDEE),
  async (req, res) => {
    try {
      const { expoId, sessionId, remindAt } = req.body;
      if (!expoId || !sessionId) {
        return res.status(400).json({ message: "expoId and sessionId required" });
      }
      const expo = await Expo.findById(expoId);
      if (!expo) return res.status(404).json({ message: "Expo not found" });
      const session = expo.sessions.id(sessionId);
      if (!session) return res.status(404).json({ message: "Session not found" });

      let remindAtDate;
      if (remindAt) {
        remindAtDate = new Date(remindAt);
        if (isNaN(remindAtDate.getTime())) {
          return res.status(400).json({ message: "Invalid remindAt date" });
        }
      } else {
        const start = new Date(session.startTime);
        remindAtDate = new Date(start.getTime() - 15 * 60 * 1000);
      }

      const existing = await SessionReminder.findOne({
        user: req.currentUser._id,
        expoId,
        sessionId
      });
      if (existing) return res.status(400).json({ message: "Reminder already set" });

      const reminder = await SessionReminder.create({
        user: req.currentUser._id,
        expoId,
        sessionId,
        remindAt: remindAtDate
      });
      return res.status(201).json(reminder);
    } catch (error) {
      console.error("Add reminder error:", error);
      return res.status(500).json({ message: "Server error" });
    }
  }
);

// Attendee: remove reminder
router.delete(
  "/reminders/:id",
  authenticate,
  authorize(ROLES.ATTENDEE),
  async (req, res) => {
    try {
      const r = await SessionReminder.findOne({
        _id: req.params.id,
        user: req.currentUser._id
      });
      if (!r) return res.status(404).json({ message: "Reminder not found" });
      await SessionReminder.deleteOne({ _id: req.params.id });
      return res.json({ message: "Reminder removed" });
    } catch (error) {
      console.error("Remove reminder error:", error);
      return res.status(500).json({ message: "Server error" });
    }
  }
);

export default router;
