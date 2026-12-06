import mongoose from "mongoose";

const likeSchema = new mongoose.Schema(
  {
    vlog: { type: mongoose.Schema.Types.ObjectId, ref: "Vlog", required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

// un utilizator poate aprecia un vlog o singură dată
likeSchema.index({ vlog: 1, user: 1 }, { unique: true });

export default mongoose.model("Like", likeSchema);
