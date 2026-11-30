import multer from "multer";
import path from "node:path";
import crypto from "node:crypto";
import fs from "node:fs";

export const UPLOAD_DIR = path.join(import.meta.dirname, "../../uploads");
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: UPLOAD_DIR,
  filename: (req, file, cb) =>
    cb(null, `${Date.now()}-${crypto.randomUUID()}${path.extname(file.originalname).toLowerCase()}`),
});

const allowedTypes = { video: "video/", thumbnail: "image/" };

const upload = multer({
  storage,
  limits: { fileSize: 500 * 1024 * 1024 }, // 500 MB
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith(allowedTypes[file.fieldname])) {
      const err = new multer.MulterError("LIMIT_UNEXPECTED_FILE", file.fieldname);
      err.message = `Tip de fișier nepermis (${file.mimetype})`;
      return cb(err);
    }
    cb(null, true);
  },
});

export const vlogFiles = upload.fields([
  { name: "video", maxCount: 1 },
  { name: "thumbnail", maxCount: 1 },
]);

// "/uploads/abc.mp4" -> șterge fișierul de pe disc; ignoră căile lipsă
export async function removeUpload(publicPath) {
  if (!publicPath) return;
  await fs.promises.rm(path.join(UPLOAD_DIR, path.basename(publicPath)), { force: true });
}

export const publicPath = (file) => file && `/uploads/${file.filename}`;
