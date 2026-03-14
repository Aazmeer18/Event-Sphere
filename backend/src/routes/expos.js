import express from "express";
import { Expo } from "../models/Expo.js";
import { authenticate, authorize, ROLES } from "../middleware/auth.js";

const router = express.Router();

// Public: list all published expos
router.get("/", async (req, res) => {
  try {
    const expos = await Expo.find({ isPublished: true }).sort({ date: 1 });
    return res.json(expos);
  } catch (error) {
    console.error("Get expos error:", error);
    return res.status(500).json({ message: "Server error" });
  }
});

// Admin: all expos. Organizer: only expos they created.
router.get(
  "/manage",
  authenticate,
  authorize(ROLES.ADMIN, ROLES.ORGANIZER),
  async (req, res) => {
    try {
      const isAdmin = req.currentUser.role === ROLES.ADMIN;
      const filter = isAdmin ? {} : { createdBy: req.currentUser._id };
      const expos = await Expo.find(filter).sort({ date: -1 });
      return res.json(expos);
    } catch (error) {
      console.error("Get manage expos error:", error);
      return res.status(500).json({ message: "Server error" });
    }
  }
);

// Public: exhibitors at an expo (for attendee search; booth + company + products)
router.get("/:id/exhibitors", async (req, res) => {
  try {
    const expo = await Expo.findOne({ _id: req.params.id, isPublished: true }).populate(
      "booths.exhibitor",
      "name email companyName logo companyDescription"
    );
    if (!expo) return res.status(404).json({ message: "Expo not found" });
    const { ExhibitorApplication } = await import("../models/ExhibitorApplication.js");
    const exhibitorIds = [...new Set((expo.booths || []).filter((b) => b.exhibitor).map((b) => b.exhibitor._id))];
    const applications = exhibitorIds.length
      ? await ExhibitorApplication.find({ expo: expo._id, exhibitor: { $in: exhibitorIds }, status: "approved" })
          .select("exhibitor products")
          .lean()
      : [];
    const productsByExhibitor = Object.fromEntries(
      applications.map((a) => [a.exhibitor.toString(), a.products || ""])
    );
    const list = (expo.booths || [])
      .filter((b) => b.exhibitor)
      .map((b) => ({
        booth: { _id: b._id, label: b.label, location: b.location, size: b.size },
        exhibitor: {
          _id: b.exhibitor._id,
          name: b.exhibitor.name,
          email: b.exhibitor.email,
          companyName: b.exhibitor.companyName,
          logo: b.exhibitor.logo,
          companyDescription: b.exhibitor.companyDescription
        },
        products: productsByExhibitor[b.exhibitor._id.toString()] || ""
      }));
    return res.json(list);
  } catch (error) {
    console.error("Get exhibitors error:", error);
    return res.status(500).json({ message: "Server error" });
  }
});

// Public: single expo by id (for floor plan / booth selection; published only)
router.get("/:id", async (req, res) => {
  try {
    const expo = await Expo.findOne({ _id: req.params.id, isPublished: true })
      .populate("createdBy", "name email")
      .populate("booths.exhibitor", "name email companyName");
    if (!expo) return res.status(404).json({ message: "Expo not found" });
    return res.json(expo);
  } catch (error) {
    console.error("Get expo error:", error);
    return res.status(500).json({ message: "Server error" });
  }
});

// Admin/Organizer: create expo
router.post(
  "/",
  authenticate,
  authorize(ROLES.ADMIN, ROLES.ORGANIZER),
  async (req, res) => {
    try {
      const { title, description, date, location, theme } = req.body;
      if (!title || !date || !location) {
        return res
          .status(400)
          .json({ message: "Title, date and location are required" });
      }

      const expo = await Expo.create({
        title,
        description,
        date,
        location,
        theme,
        createdBy: req.currentUser._id,
        isPublished: true
      });

      return res.status(201).json(expo);
    } catch (error) {
      console.error("Create expo error:", error);
      return res.status(500).json({ message: "Server error" });
    }
  }
);

// Admin: any expo. Organizer: only own expos.
router.put(
  "/:id",
  authenticate,
  authorize(ROLES.ADMIN, ROLES.ORGANIZER),
  async (req, res) => {
    try {
      const expo = await Expo.findById(req.params.id);
      if (!expo) {
        return res.status(404).json({ message: "Expo not found" });
      }
      if (req.currentUser.role === ROLES.ORGANIZER && expo.createdBy.toString() !== req.currentUser._id.toString()) {
        return res.status(403).json({ message: "You can only edit your own expos" });
      }
      Object.assign(expo, req.body);
      await expo.save();
      return res.json(expo);
    } catch (error) {
      console.error("Update expo error:", error);
      return res.status(500).json({ message: "Server error" });
    }
  }
);

router.delete(
  "/:id",
  authenticate,
  authorize(ROLES.ADMIN, ROLES.ORGANIZER),
  async (req, res) => {
    try {
      const expo = await Expo.findById(req.params.id);
      if (!expo) {
        return res.status(404).json({ message: "Expo not found" });
      }
      if (req.currentUser.role === ROLES.ORGANIZER && expo.createdBy.toString() !== req.currentUser._id.toString()) {
        return res.status(403).json({ message: "You can only delete your own expos" });
      }
      await Expo.findByIdAndDelete(req.params.id);
      return res.json({ message: "Expo deleted" });
    } catch (error) {
      console.error("Delete expo error:", error);
      return res.status(500).json({ message: "Server error" });
    }
  }
);

// Publish/unpublish: organizer only own expos
router.post(
  "/:id/publish",
  authenticate,
  authorize(ROLES.ADMIN, ROLES.ORGANIZER),
  async (req, res) => {
    try {
      const expo = await Expo.findById(req.params.id);
      if (!expo) return res.status(404).json({ message: "Expo not found" });
      if (req.currentUser.role === ROLES.ORGANIZER && expo.createdBy.toString() !== req.currentUser._id.toString()) {
        return res.status(403).json({ message: "You can only publish your own expos" });
      }
      expo.isPublished = true;
      await expo.save();
      return res.json(expo);
    } catch (error) {
      console.error("Publish expo error:", error);
      return res.status(500).json({ message: "Server error" });
    }
  }
);

router.post(
  "/:id/unpublish",
  authenticate,
  authorize(ROLES.ADMIN, ROLES.ORGANIZER),
  async (req, res) => {
    try {
      const expo = await Expo.findById(req.params.id);
      if (!expo) return res.status(404).json({ message: "Expo not found" });
      if (req.currentUser.role === ROLES.ORGANIZER && expo.createdBy.toString() !== req.currentUser._id.toString()) {
        return res.status(403).json({ message: "You can only unpublish your own expos" });
      }
      expo.isPublished = false;
      await expo.save();
      return res.json(expo);
    } catch (error) {
      console.error("Unpublish expo error:", error);
      return res.status(500).json({ message: "Server error" });
    }
  }
);

// Booths: organizer only for own expos
router.post(
  "/:id/booths",
  authenticate,
  authorize(ROLES.ADMIN, ROLES.ORGANIZER),
  async (req, res) => {
    try {
      const { label, location, size, price } = req.body;
      if (!label) return res.status(400).json({ message: "Booth label is required" });
      const expo = await Expo.findById(req.params.id);
      if (!expo) return res.status(404).json({ message: "Expo not found" });
      if (req.currentUser.role === ROLES.ORGANIZER && expo.createdBy.toString() !== req.currentUser._id.toString()) {
        return res.status(403).json({ message: "You can only add booths to your own expos" });
      }
      expo.booths.push({ label, location, size, price });
      await expo.save();
      return res.status(201).json(expo.booths[expo.booths.length - 1]);
    } catch (error) {
      console.error("Add booth error:", error);
      return res.status(500).json({ message: "Server error" });
    }
  }
);

router.put(
  "/:expoId/booths/:boothId",
  authenticate,
  authorize(ROLES.ADMIN, ROLES.ORGANIZER),
  async (req, res) => {
    try {
      const expo = await Expo.findById(req.params.expoId);
      if (!expo) return res.status(404).json({ message: "Expo not found" });
      if (req.currentUser.role === ROLES.ORGANIZER && expo.createdBy.toString() !== req.currentUser._id.toString()) {
        return res.status(403).json({ message: "You can only edit booths of your own expos" });
      }
      const booth = expo.booths.id(req.params.boothId);
      if (!booth) return res.status(404).json({ message: "Booth not found" });
      Object.assign(booth, req.body);
      await expo.save();
      return res.json(booth);
    } catch (error) {
      console.error("Update booth error:", error);
      return res.status(500).json({ message: "Server error" });
    }
  }
);

export default router;

