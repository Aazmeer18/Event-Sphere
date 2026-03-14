import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User, USER_ROLES } from "../models/User.js";
import { authenticate } from "../middleware/auth.js";

const router = express.Router();

function generateToken(user) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not set in .env");
  }
  return jwt.sign(
    {
      id: user._id.toString(),
      role: user.role,
      email: user.email,
      name: user.name
    },
    secret,
    { expiresIn: "7d" }
  );
}

router.post("/register", async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role,
      companyName,
      companyLocation,
      companyWebsite,
      companyType,
      phone,
      logo,
      companyDescription
    } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: "Name, email, password and role are required" });
    }

    if (!Object.values(USER_ROLES).includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }
    // Admin can only be created via fixed login (env), not registration
    if (role === USER_ROLES.ADMIN) {
      return res.status(403).json({ message: "Admin accounts cannot be registered" });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: "Email already registered" });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const isOrganizer = role === USER_ROLES.ORGANIZER;
    const user = await User.create({
      name,
      email,
      passwordHash,
      role,
      isApproved: isOrganizer ? false : true, // organizers need admin approval
      companyName: role === USER_ROLES.EXHIBITOR || isOrganizer ? companyName : undefined,
      companyLocation: role === USER_ROLES.EXHIBITOR || isOrganizer ? companyLocation : undefined,
      companyWebsite: role === USER_ROLES.EXHIBITOR || isOrganizer ? companyWebsite : undefined,
      companyType: role === USER_ROLES.EXHIBITOR || isOrganizer ? companyType : undefined,
      phone: role === USER_ROLES.EXHIBITOR || isOrganizer ? phone : undefined,
      logo: role === USER_ROLES.EXHIBITOR || isOrganizer ? logo : undefined,
      companyDescription:
        role === USER_ROLES.EXHIBITOR || isOrganizer ? companyDescription : undefined
    });

    if (isOrganizer) {
      return res.status(201).json({
        message: "Account created. You will get dashboard access after admin approval.",
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
          isApproved: false
        }
      });
    }

    const token = generateToken(user);
    return res.status(201).json({
      token,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        companyName: user.companyName,
        companyLocation: user.companyLocation,
        companyWebsite: user.companyWebsite,
        companyType: user.companyType,
        phone: user.phone,
        logo: user.logo,
        companyDescription: user.companyDescription
      }
    });
  } catch (error) {
    console.error("Register error:", error);
    return res.status(500).json({
      message: error.message || "Server error"
    });
  }
});

// Fixed super-admin: login with env credentials (no DB admin needed for first login)
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (adminEmail && adminPassword && email === adminEmail && password === adminPassword) {
      let user = await User.findOne({ email: adminEmail, role: USER_ROLES.ADMIN });
      if (!user) {
        const passwordHash = await bcrypt.hash(adminPassword, 10);
        user = await User.create({
          name: "Super Admin",
          email: adminEmail,
          passwordHash,
          role: USER_ROLES.ADMIN
        });
      }
      const token = generateToken(user);
      return res.json({
        token,
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
          companyName: user.companyName,
          companyLocation: user.companyLocation,
          companyWebsite: user.companyWebsite,
          companyType: user.companyType,
          phone: user.phone,
          logo: user.logo,
          companyDescription: user.companyDescription
        }
      });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    if (user.role === USER_ROLES.ORGANIZER && user.isApproved !== true) {
      return res.status(403).json({
        message: "Your account is pending admin approval. You will get access after approval.",
        pendingApproval: true
      });
    }

    const token = generateToken(user);

    return res.json({
      token,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        companyName: user.companyName,
        phone: user.phone,
        logo: user.logo,
        companyDescription: user.companyDescription
      }
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({
      message: error.message || "Server error"
    });
  }
});

// Get current user profile (any authenticated user)
router.get("/me", authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.currentUser._id)
      .select("-passwordHash")
      .lean();
    if (!user) return res.status(404).json({ message: "User not found" });
    user.id = user._id.toString();
    return res.json(user);
  } catch (error) {
    console.error("Me error:", error);
    return res.status(500).json({ message: "Server error" });
  }
});

// Update profile (exhibitor: name, companyName, phone, logo, companyDescription)
router.put(
  "/profile",
  authenticate,
  async (req, res) => {
    try {
      const {
        name,
        companyName,
        companyLocation,
        companyWebsite,
        companyType,
        phone,
        logo,
        companyDescription
      } = req.body;
      const user = await User.findById(req.currentUser._id);
      if (!user) return res.status(404).json({ message: "User not found" });
      if (name != null) user.name = name;
      if (companyName != null) user.companyName = companyName;
      if (companyLocation != null) user.companyLocation = companyLocation;
      if (companyWebsite != null) user.companyWebsite = companyWebsite;
      if (companyType != null) user.companyType = companyType;
      if (phone != null) user.phone = phone;
      if (logo != null) user.logo = logo;
      if (companyDescription != null) user.companyDescription = companyDescription;
      await user.save();
      return res.json({
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        companyName: user.companyName,
        companyLocation: user.companyLocation,
        companyWebsite: user.companyWebsite,
        companyType: user.companyType,
        phone: user.phone,
        logo: user.logo,
        companyDescription: user.companyDescription
      });
    } catch (error) {
      console.error("Profile update error:", error);
      return res.status(500).json({ message: "Server error" });
    }
  }
);

export default router;

