import express from "express";
import { Message } from "../models/Message.js";
import { Expo } from "../models/Expo.js";
import { User } from "../models/User.js";
import { authenticate, authorize, ROLES } from "../middleware/auth.js";

const router = express.Router();

// List messages (inbox + sent) for current user
router.get(
  "/",
  authenticate,
  authorize(ROLES.EXHIBITOR, ROLES.ORGANIZER, ROLES.ADMIN, ROLES.ATTENDEE),
  async (req, res) => {
    try {
      const list = await Message.find({
        $or: [{ from: req.currentUser._id }, { to: req.currentUser._id }]
      })
        .populate("from", "name email companyName")
        .populate("to", "name email companyName")
        .populate("expo", "title")
        .sort({ createdAt: -1 });
      return res.json(list);
    } catch (error) {
      console.error("List messages error:", error);
      return res.status(500).json({ message: "Server error" });
    }
  }
);

// Send message (exhibitor → organizer or another exhibitor)
router.post(
  "/",
  authenticate,
  authorize(ROLES.EXHIBITOR, ROLES.ORGANIZER, ROLES.ADMIN, ROLES.ATTENDEE),
  async (req, res) => {
    try {
      const { toUserId, subject, body, expoId } = req.body;
      if (!toUserId || !body) {
        return res.status(400).json({ message: "Recipient and body are required" });
      }
      const toUser = await User.findById(toUserId).select("_id name");
      if (!toUser) return res.status(404).json({ message: "Recipient not found" });
      if (toUserId === req.currentUser._id.toString()) {
        return res.status(400).json({ message: "Cannot send message to yourself" });
      }
      const msg = await Message.create({
        from: req.currentUser._id,
        to: toUserId,
        subject: subject || "",
        body,
        expo: expoId || undefined
      });
      const populated = await Message.findById(msg._id)
        .populate("from", "name email companyName")
        .populate("to", "name email companyName")
        .populate("expo", "title");
      return res.status(201).json(populated);
    } catch (error) {
      console.error("Send message error:", error);
      return res.status(500).json({ message: "Server error" });
    }
  }
);

// Mark as read
router.patch(
  "/:id/read",
  authenticate,
  authorize(ROLES.EXHIBITOR, ROLES.ORGANIZER, ROLES.ADMIN, ROLES.ATTENDEE),
  async (req, res) => {
    try {
      const msg = await Message.findById(req.params.id);
      if (!msg) return res.status(404).json({ message: "Message not found" });
      if (msg.to.toString() !== req.currentUser._id.toString()) {
        return res.status(403).json({ message: "Not your message" });
      }
      msg.readAt = new Date();
      await msg.save();
      return res.json(msg);
    } catch (error) {
      console.error("Mark read error:", error);
      return res.status(500).json({ message: "Server error" });
    }
  }
);

export default router;
