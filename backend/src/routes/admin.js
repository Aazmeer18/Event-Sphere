import express from "express";
import { User } from "../models/User.js";
import { authenticate, authorize, ROLES } from "../middleware/auth.js";

const router = express.Router();

// All routes require admin
router.use(authenticate);
router.use(authorize(ROLES.ADMIN));

// List organizers (pending only or all)
router.get("/organizers", async (req, res) => {
  try {
    const pending = req.query.pending === "true";
    const filter = { role: ROLES.ORGANIZER };
    if (pending) filter.isApproved = { $ne: true };
    const organizers = await User.find(filter)
      .select("name email companyName companyLocation isApproved createdAt")
      .sort({ createdAt: -1 });
    return res.json(organizers);
  } catch (error) {
    console.error("List organizers error:", error);
    return res.status(500).json({ message: "Server error" });
  }
});

// Approve organizer
router.post("/organizers/:id/approve", async (req, res) => {
  try {
    const user = await User.findOneAndUpdate(
      { _id: req.params.id, role: ROLES.ORGANIZER },
      { isApproved: true },
      { new: true }
    );
    if (!user) {
      return res.status(404).json({ message: "Organizer not found" });
    }
    return res.json({
      message: "Organizer approved. They can now log in and access the dashboard.",
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        isApproved: user.isApproved
      }
    });
  } catch (error) {
    console.error("Approve organizer error:", error);
    return res.status(500).json({ message: "Server error" });
  }
});

export default router;
