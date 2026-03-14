import express from "express";
import { Expo } from "../models/Expo.js";
import { ExhibitorApplication } from "../models/ExhibitorApplication.js";
import { User } from "../models/User.js";
import { authenticate, authorize, ROLES } from "../middleware/auth.js";

const router = express.Router();

// Exhibitor: my applications
router.get(
  "/my-applications",
  authenticate,
  authorize(ROLES.EXHIBITOR),
  async (req, res) => {
    try {
      const applications = await ExhibitorApplication.find({ exhibitor: req.currentUser._id })
        .populate("expo", "title date location isPublished")
        .sort({ createdAt: -1 });
      return res.json(applications);
    } catch (error) {
      console.error("My applications error:", error);
      return res.status(500).json({ message: "Server error" });
    }
  }
);

// Exhibitor: get other exhibitors in an expo (for messaging / collaboration)
router.get(
  "/neighbors/:expoId",
  authenticate,
  authorize(ROLES.EXHIBITOR),
  async (req, res) => {
    try {
      const expo = await Expo.findById(req.params.expoId).select("booths");
      if (!expo) return res.status(404).json({ message: "Expo not found" });
      const exhibitorIds = [...new Set(
        (expo.booths || [])
          .filter((b) => b.exhibitor)
          .map((b) => b.exhibitor.toString())
      )].filter((id) => id !== req.currentUser._id.toString());
      if (exhibitorIds.length === 0) return res.json([]);
      const users = await User.find({ _id: { $in: exhibitorIds } }).select("_id name email companyName").lean();
      const boothByUser = {};
      (expo.booths || []).forEach((b) => {
        if (b.exhibitor) boothByUser[b.exhibitor.toString()] = b.label;
      });
      const list = users.map((u) => ({ ...u, id: u._id.toString(), boothLabel: boothByUser[u._id.toString()] || null }));
      return res.json(list);
    } catch (error) {
      console.error("Neighbors error:", error);
      return res.status(500).json({ message: "Server error" });
    }
  }
);

// Exhibitor: my assigned booths (expos where I have a booth)
router.get(
  "/my-booths",
  authenticate,
  authorize(ROLES.EXHIBITOR),
  async (req, res) => {
    try {
      const expos = await Expo.find({ "booths.exhibitor": req.currentUser._id })
        .select("title date location booths");
      const myBooths = [];
      for (const expo of expos) {
        const booths = expo.booths.filter(
          (b) => b.exhibitor && b.exhibitor.toString() === req.currentUser._id.toString()
        );
        for (const booth of booths) {
          myBooths.push({
            expo: { _id: expo._id, title: expo.title, date: expo.date, location: expo.location },
            booth: { _id: booth._id, label: booth.label, location: booth.location, size: booth.size, status: booth.status, productsDescription: booth.productsDescription, staffInfo: booth.staffInfo }
          });
        }
      }
      return res.json(myBooths);
    } catch (error) {
      console.error("My booths error:", error);
      return res.status(500).json({ message: "Server error" });
    }
  }
);

// Exhibitor: apply to an expo
router.post(
  "/apply",
  authenticate,
  authorize(ROLES.EXHIBITOR),
  async (req, res) => {
    try {
      const { expoId, companyName, products, documents, preferredBoothId } = req.body;
      if (!expoId || !companyName) {
        return res
          .status(400)
          .json({ message: "Expo ID and company name are required" });
      }

      const expo = await Expo.findById(expoId);
      if (!expo) return res.status(404).json({ message: "Expo not found" });
      if (!expo.isPublished) return res.status(400).json({ message: "Expo is not open for applications" });

      const existing = await ExhibitorApplication.findOne({ expo: expoId, exhibitor: req.currentUser._id });
      if (existing) return res.status(400).json({ message: "You have already applied to this expo" });

      const application = await ExhibitorApplication.create({
        expo: expoId,
        exhibitor: req.currentUser._id,
        companyName,
        products,
        documents: Array.isArray(documents) ? documents : undefined,
        preferredBoothId: preferredBoothId || undefined
      });

      return res.status(201).json(application);
    } catch (error) {
      console.error("Apply exhibitor error:", error);
      return res.status(500).json({ message: "Server error" });
    }
  }
);

// Exhibitor: update own booth details (productsDescription, staffInfo)
router.put(
  "/booth/:boothId",
  authenticate,
  authorize(ROLES.EXHIBITOR),
  async (req, res) => {
    try {
      const { productsDescription, staffInfo } = req.body;
      const expos = await Expo.find({ "booths._id": req.params.boothId, "booths.exhibitor": req.currentUser._id });
      const expo = expos[0];
      if (!expo) return res.status(404).json({ message: "Booth not found or you are not assigned to it" });
      const booth = expo.booths.id(req.params.boothId);
      if (!booth) return res.status(404).json({ message: "Booth not found" });
      if (productsDescription != null) booth.productsDescription = productsDescription;
      if (staffInfo != null) booth.staffInfo = staffInfo;
      await expo.save();
      return res.json(booth);
    } catch (error) {
      console.error("Update booth error:", error);
      return res.status(500).json({ message: "Server error" });
    }
  }
);

// Admin: all applications. Organizer: only for expos they created.
router.get(
  "/applications",
  authenticate,
  authorize(ROLES.ADMIN, ROLES.ORGANIZER),
  async (req, res) => {
    try {
      const isAdmin = req.currentUser.role === ROLES.ADMIN;
      let query = {};
      if (!isAdmin) {
        const myExpos = await Expo.find({ createdBy: req.currentUser._id }).select("_id");
        const expoIds = myExpos.map((e) => e._id);
        query = { expo: { $in: expoIds } };
      }
      const applications = await ExhibitorApplication.find(query)
        .populate("exhibitor", "name email companyName")
        .populate("expo", "title date location")
        .sort({ createdAt: -1 });
      return res.json(applications);
    } catch (error) {
      console.error("List applications error:", error);
      return res.status(500).json({ message: "Server error" });
    }
  }
);

// List applications for a specific expo (organizer must own expo)
router.get(
  "/applications/expo/:expoId",
  authenticate,
  authorize(ROLES.ADMIN, ROLES.ORGANIZER),
  async (req, res) => {
    try {
      const expo = await Expo.findById(req.params.expoId);
      if (!expo) return res.status(404).json({ message: "Expo not found" });
      if (req.currentUser.role === ROLES.ORGANIZER && expo.createdBy.toString() !== req.currentUser._id.toString()) {
        return res.status(403).json({ message: "You can only view applications for your own expos" });
      }
      const applications = await ExhibitorApplication.find({ expo: req.params.expoId })
        .populate("exhibitor", "name email companyName")
        .sort({ createdAt: -1 });
      return res.json(applications);
    } catch (error) {
      console.error("List applications error:", error);
      return res.status(500).json({ message: "Server error" });
    }
  }
);

// Approve/reject: organizer only for their expos
router.post(
  "/applications/:id/decide",
  authenticate,
  authorize(ROLES.ADMIN, ROLES.ORGANIZER),
  async (req, res) => {
    try {
      const { status, boothId } = req.body;
      if (!["approved", "rejected"].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }
      const application = await ExhibitorApplication.findById(req.params.id);
      if (!application) return res.status(404).json({ message: "Application not found" });
      const expo = await Expo.findById(application.expo);
      if (!expo) return res.status(404).json({ message: "Expo not found" });
      if (req.currentUser.role === ROLES.ORGANIZER && expo.createdBy.toString() !== req.currentUser._id.toString()) {
        return res.status(403).json({ message: "You can only decide applications for your own expos" });
      }
      application.status = status;
      await application.save();
      if (status === "approved" && boothId) {
        const booth = expo.booths.id(boothId);
        if (!booth) return res.status(404).json({ message: "Booth not found" });
        booth.exhibitor = application.exhibitor;
        booth.status = "occupied";
        await expo.save();
      }
      return res.json(application);
    } catch (error) {
      console.error("Decide application error:", error);
      return res.status(500).json({ message: "Server error" });
    }
  }
);

export default router;

