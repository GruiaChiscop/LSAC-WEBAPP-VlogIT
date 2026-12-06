import mongoose from "mongoose";

const vlogSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    // un vlog are fie un link extern (ex. YouTube), fie un fișier încărcat pe platformă
    videoUrl: { type: String, trim: true },
    video: {
      path: String,
      mimeType: String,
      size: Number,
    },
    thumbnail: String,
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    // numărul de aprecieri e ținut aici ca lista de vloguri să nu numere Like-urile la fiecare cerere
    likesCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

vlogSchema.pre("validate", function () {
  const hasUrl = Boolean(this.videoUrl);
  const hasFile = Boolean(this.video?.path);
  if (hasUrl === hasFile) {
    this.invalidate("videoUrl", "Vlogul trebuie să aibă fie un link video, fie un fișier încărcat (nu ambele)");
  }
});

export default mongoose.model("Vlog", vlogSchema);
