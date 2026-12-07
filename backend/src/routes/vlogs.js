import { Router } from "express";
import Vlog from "../models/Vlog.js";
import Comment from "../models/Comment.js";
import Like from "../models/Like.js";
import requireAuth from "../middleware/auth.js";
import { vlogFiles, removeUpload, publicPath } from "../middleware/upload.js";

const router = Router();

const cleanupOnError = (handler) => async (req, res, next) => {
  try {
    await handler(req, res, next);
  } catch (err) {
    const files = Object.values(req.files || {}).flat();
    await Promise.all(files.map((file) => removeUpload(publicPath(file))));
    next(err);
  }
};

router.get("/", async (req, res) => {
  const filter = req.query.author ? { author: String(req.query.author) } : {};
  const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 50, 1), 50);
  const vlogs = await Vlog.find(filter).sort({ createdAt: -1 }).limit(limit).populate("author", "username");
  res.json(vlogs);
});

const PAGE_SIZES = [10, 30, 50, 100];
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const DIACRITIC_CLASSES = { a: "[aăâAĂÂ]", i: "[iîIÎ]", s: "[sșşSȘŞ]", t: "[tțţTȚŢ]" };
const searchPattern = (text) =>
  escapeRegex(text.normalize("NFD").replace(/\p{M}/gu, ""))
    .replace(/[aist]/gi, (letter) => DIACRITIC_CLASSES[letter.toLowerCase()]);

async function sendPage(req, res, filter) {
  const pageSize = PAGE_SIZES.includes(Number(req.query.pageSize)) ? Number(req.query.pageSize) : PAGE_SIZES[0];
  const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
  const search = String(req.query.search ?? "").trim().slice(0, 100);
  if (search) filter.title = { $regex: searchPattern(search), $options: "i" };

  const [vlogs, total] = await Promise.all([
    Vlog.find(filter).sort({ createdAt: -1 }).skip((page - 1) * pageSize).limit(pageSize).populate("author", "username"),
    Vlog.countDocuments(filter),
  ]);
  res.json({ vlogs, total, page, pageSize });
}

router.get("/all", (req, res) => sendPage(req, res, {}));

router.get("/mine", requireAuth, (req, res) => sendPage(req, res, { author: req.userId }));

router.get("/:id/comments", async (req, res) => {
  const comments = await Comment.find({ vlog: req.params.id })
    .sort({ createdAt: 1 })
    .populate("author", "username");
  res.json(comments);
});

router.post("/:id/comments", requireAuth, async (req, res) => {
  if (!(await Vlog.exists({ _id: req.params.id }))) {
    return res.status(404).json({ message: "Vlogul nu există" });
  }
  const comment = await Comment.create({ vlog: req.params.id, author: req.userId, text: req.body.text });
  res.status(201).json(await comment.populate("author", "username"));
});

router.delete("/:id/comments/:commentId", requireAuth, async (req, res) => {
  const comment = await Comment.findOne({ _id: req.params.commentId, vlog: req.params.id }).populate("vlog", "author");
  if (!comment) return res.status(404).json({ message: "Comentariul nu există" });
  if (!comment.author.equals(req.userId) && !comment.vlog.author.equals(req.userId)) {
    return res.status(403).json({ message: "Nu poți șterge acest comentariu" });
  }
  await comment.deleteOne();
  res.status(204).end();
});

router.put("/:id/like", requireAuth, async (req, res) => {
  if (!(await Vlog.exists({ _id: req.params.id }))) {
    return res.status(404).json({ message: "Vlogul nu există" });
  }
  const { upsertedCount } = await Like.updateOne(
    { vlog: req.params.id, user: req.userId },
    { $setOnInsert: { vlog: req.params.id, user: req.userId } },
    { upsert: true }
  );
  const vlog = upsertedCount
    ? await Vlog.findByIdAndUpdate(req.params.id, { $inc: { likesCount: 1 } }, { new: true })
    : await Vlog.findById(req.params.id);
  res.json({ liked: true, likesCount: vlog.likesCount });
});

router.delete("/:id/like", requireAuth, async (req, res) => {
  const { deletedCount } = await Like.deleteOne({ vlog: req.params.id, user: req.userId });
  const vlog = deletedCount
    ? await Vlog.findByIdAndUpdate(req.params.id, { $inc: { likesCount: -1 } }, { new: true })
    : await Vlog.findById(req.params.id);
  if (!vlog) return res.status(404).json({ message: "Vlogul nu există" });
  res.json({ liked: false, likesCount: vlog.likesCount });
});

router.get("/:id/like", requireAuth, async (req, res) => {
  res.json({ liked: Boolean(await Like.exists({ vlog: req.params.id, user: req.userId })) });
});

router.get("/:id", async (req, res) => {
  const vlog = await Vlog.findById(req.params.id).populate("author", "username");
  if (!vlog) return res.status(404).json({ message: "Vlogul nu există" });
  res.json(vlog);
});

router.post("/", requireAuth, vlogFiles, cleanupOnError(async (req, res) => {
  const video = req.files?.video?.[0];
  const thumbnail = req.files?.thumbnail?.[0];
  const vlog = await Vlog.create({
    title: req.body.title,
    description: req.body.description,
    videoUrl: req.body.videoUrl,
    video: video && { path: publicPath(video), mimeType: video.mimetype, size: video.size },
    thumbnail: publicPath(thumbnail),
    author: req.userId,
  });
  res.status(201).json(vlog);
}));

router.put("/:id", requireAuth, vlogFiles, cleanupOnError(async (req, res) => {
  const vlog = await Vlog.findById(req.params.id);
  if (!vlog) return res.status(404).json({ message: "Vlogul nu există" });
  if (!vlog.author.equals(req.userId)) return res.status(403).json({ message: "Nu poți edita vlogul altcuiva" });

  for (const field of ["title", "description"]) {
    if (req.body[field] !== undefined) vlog[field] = req.body[field];
  }

  const oldFiles = [];
  const video = req.files?.video?.[0];
  if (video) {
    oldFiles.push(vlog.video?.path);
    vlog.video = { path: publicPath(video), mimeType: video.mimetype, size: video.size };
    vlog.videoUrl = undefined;
  } else if (req.body.videoUrl) {
    oldFiles.push(vlog.video?.path);
    vlog.video = undefined;
    vlog.videoUrl = req.body.videoUrl;
  }
  const thumbnail = req.files?.thumbnail?.[0];
  if (thumbnail) {
    oldFiles.push(vlog.thumbnail);
    vlog.thumbnail = publicPath(thumbnail);
  }

  await vlog.save();
  await Promise.all(oldFiles.map(removeUpload));
  res.json(vlog);
}));

router.delete("/:id", requireAuth, async (req, res) => {
  const vlog = await Vlog.findById(req.params.id);
  if (!vlog) return res.status(404).json({ message: "Vlogul nu există" });
  if (!vlog.author.equals(req.userId)) return res.status(403).json({ message: "Nu poți șterge vlogul altcuiva" });
  await vlog.deleteOne();
  await Comment.deleteMany({ vlog: vlog._id });
  await Like.deleteMany({ vlog: vlog._id });
  await Promise.all([removeUpload(vlog.video?.path), removeUpload(vlog.thumbnail)]);
  res.status(204).end();
});

export default router;
