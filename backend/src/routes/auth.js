import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const router = Router();

const signToken = (user) =>
  jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });

const publicUser = ({ _id, username, name, surname, email, phone }) => ({ _id, username, name, surname, email, phone });

router.post("/register", async (req, res) => {
  const { username, name, surname, email, password, phone } = req.body;
  if (!password || password.length < 8 || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
    return res.status(400).json({ message: "Parola trebuie să aibă minim 8 caractere, o majusculă și o cifră" });
  }
  if (await User.exists({ $or: [{ username }, { email: email?.toLowerCase() }] })) {
    return res.status(409).json({ message: "Numele de utilizator sau emailul este deja folosit" });
  }
  const user = await User.create({
    username, name, surname, email,
    // câmp opțional: un string gol înseamnă că utilizatorul nu a completat telefonul
    phone: phone?.trim() || undefined,
    password: await bcrypt.hash(password, 10),
  });
  res.status(201).json({ token: signToken(user), user: publicUser(user) });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email?.toLowerCase() }).select("+password");
  if (!user || !(await bcrypt.compare(password || "", user.password))) {
    return res.status(401).json({ message: "Email sau parolă greșită" });
  }
  res.json({ token: signToken(user), user: publicUser(user) });
});

export default router;
