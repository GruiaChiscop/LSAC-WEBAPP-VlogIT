import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import requireAuth from "../middleware/auth.js";
import Vlog from "../models/Vlog.js";
import Comment from "../models/Comment.js";
import Like from "../models/Like.js";
import { removeUpload } from "../middleware/upload.js";

const router = Router();

const signToken = (user) =>
  jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });

const publicUser = ({ _id, username, name, surname, email, phone }) => ({ _id, username, name, surname, email, phone });

router.post("/register", async (req, res) => {
  const { username, name, surname, email, password, phone } = req.body;
  if (username?.includes("@")) {
    return res.status(400).json({ message: "Numele de utilizator nu poate conține @" });
  }
  if (!password || password.length < 8 || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
    return res.status(400).json({ message: "Parola trebuie să aibă minim 8 caractere, o majusculă și o cifră" });
  }
  if (await User.exists({ $or: [{ username }, { email: email?.toLowerCase() }] })) {
    return res.status(409).json({ message: "Numele de utilizator sau emailul este deja folosit" });
  }
  const user = await User.create({
    username, name, surname, email,
    phone: phone?.trim() || undefined,
    password: await bcrypt.hash(password, 10),
  });
  res.status(201).json({ token: signToken(user), user: publicUser(user) });
});

router.post("/login", async (req, res) => {
  const { identifier, password } = req.body;
  const value = String(identifier ?? "").trim();
  const query = value.includes("@") ? { email: value.toLowerCase() } : { username: value };
  const user = value && (await User.findOne(query).select("+password"));
  if (!user || !(await bcrypt.compare(password || "", user.password))) {
    return res.status(401).json({ message: "Date de autentificare greșite" });
  }
  res.json({ token: signToken(user), user: publicUser(user) });
});

router.get("/me", requireAuth, async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) return res.status(401).json({ message: "Contul nu mai există" });
  res.json({ ...publicUser(user), createdAt: user.createdAt });
});

router.patch("/me", requireAuth, async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) return res.status(401).json({ message: "Contul nu mai există" });
  const { username, name, surname, email, phone } = req.body;

  if (username !== undefined && username.includes("@")) {
    return res.status(400).json({ message: "Numele de utilizator nu poate conține @" });
  }
  const taken = [];
  if (username !== undefined && username.trim() !== user.username) taken.push({ username: username.trim() });
  if (email !== undefined && email.trim().toLowerCase() !== user.email) taken.push({ email: email.trim().toLowerCase() });
  if (taken.length && (await User.exists({ $or: taken, _id: { $ne: user._id } }))) {
    return res.status(409).json({ message: "Numele de utilizator sau emailul este deja folosit" });
  }

  for (const [field, value] of Object.entries({ username, name, surname, email })) {
    if (value !== undefined) user[field] = value;
  }
  if (phone !== undefined) user.phone = phone?.trim() || undefined;

  await user.save();
  res.json({ ...publicUser(user), createdAt: user.createdAt });
});

router.delete("/me", requireAuth, async (req, res) => {
  const user = await User.findById(req.userId).select("+password");
  if (!user) return res.status(401).json({ message: "Contul nu mai există" });
  if (!(await bcrypt.compare(req.body?.password || "", user.password))) {
    return res.status(403).json({ message: "Parola nu este corectă" });
  }

  const vlogs = await Vlog.find({ author: user._id });
  const vlogIds = vlogs.map((vlog) => vlog._id);

  const likedVlogIds = await Like.find({ user: user._id, vlog: { $nin: vlogIds } }).distinct("vlog");
  await Vlog.updateMany({ _id: { $in: likedVlogIds } }, { $inc: { likesCount: -1 } });

  await Like.deleteMany({ $or: [{ user: user._id }, { vlog: { $in: vlogIds } }] });
  await Comment.deleteMany({ $or: [{ author: user._id }, { vlog: { $in: vlogIds } }] });
  await Vlog.deleteMany({ author: user._id });
  await user.deleteOne();
  await Promise.all(vlogs.flatMap((vlog) => [removeUpload(vlog.video?.path), removeUpload(vlog.thumbnail)]));

  res.status(204).end();
});

export default router;
