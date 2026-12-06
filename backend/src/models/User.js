import mongoose from "mongoose";
import { isValidPhoneNumber } from "libphonenumber-js";

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    surname: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    // opțional, salvat în format internațional E.164 (ex. +40712345678)
    phone: {
      type: String,
      trim: true,
      validate: {
        validator: (v) => isValidPhoneNumber(v),
        message: "Numărul de telefon nu este valid",
      },
    },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
