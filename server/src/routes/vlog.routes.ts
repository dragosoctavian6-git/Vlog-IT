import { Router } from "express";
import mongoose from "mongoose";
import fs from "fs";
import path from "path";
import Vlog from "../models/Vlog";
import { requireAuth } from "../middleware/auth";
import { UPLOAD_DIR, uploadVlogFiles } from "../middleware/upload";

const router = Router();
const populateCreator = { path: "creator", select: "name" };

function parseTags(raw: unknown): string[] {
  let list: unknown[] = [];
  if (Array.isArray(raw)) list = raw;
  else if (typeof raw === "string" && raw.trim()) {
    try {
      const parsed = JSON.parse(raw);
      list = Array.isArray(parsed) ? parsed : raw.split(",");
    } catch {
      list = raw.split(",");
    }
  }
  return [
    ...new Set(
      list
        .map((tag) => String(tag).trim().toLowerCase())
        .filter(Boolean),
    ),
  ].slice(0, 10);
}

function removeUploadedFile(url?: string) {
  if (!url || !url.startsWith("/uploads/")) return;
  fs.promises.unlink(path.join(UPLOAD_DIR, path.basename(url))).catch(() => {});
}

router.get("/", async (req, res, next) => {
  try {
    const selectedTags = String(req.query.tags || "")
      .split(",")
      .map((tag) => tag.trim().toLowerCase())
      .filter(Boolean);
    const filter = selectedTags.length ? { tags: { $in: selectedTags } } : {};
    const vlogs = await Vlog.find(filter).populate(populateCreator).sort({ createdAt: -1 });
    res.json({ vlogs });
  } catch (error) {
    next(error);
  }
});

router.get("/leaderboard", async (_req, res, next) => {
  try {
    const vlogs = await Vlog.aggregate([
      { $addFields: { likesCount: { $size: { $ifNull: ["$likes", []] } } } },
      { $sort: { likesCount: -1, createdAt: -1 } },
      { $limit: 3 },
      {
        $lookup: {
          from: "users",
          localField: "creator",
          foreignField: "_id",
          as: "creator",
        },
      },
      { $unwind: "$creator" },
      {
        $project: {
          title: 1,
          description: 1,
          tags: 1,
          likes: 1,
          likesCount: 1,
          views: 1,
          commentsCount: 1,
          imageUrl: 1,
          videoUrl: 1,
          creator: { _id: 1, name: 1 },
        },
      },
    ]);
    res.json({ vlogs });
  } catch (error) {
    next(error);
  }
});

router.post(
  "/",
  requireAuth,
  (req, res, next) => {
    uploadVlogFiles(req, res, (err) => {
      if (err) return res.status(400).json({ message: err.message });
      next();
    });
  },
  async (req, res, next) => {
    try {
      const user = req.user;
      if (!user) return res.status(401).json({ message: "Trebuie sa te autentifici." });

      const title = String(req.body?.title ?? "").trim();
      const description = String(req.body?.description ?? "").trim();
      if (!title || !description) {
        return res.status(400).json({ message: "Titlul si descrierea sunt obligatorii." });
      }

      const files = req.files as { [field: string]: Express.Multer.File[] } | undefined;
      const video = files?.video?.[0];
      const thumbnail = files?.thumbnail?.[0];

      const vlog = await Vlog.create({
        title,
        description,
        tags: parseTags(req.body?.tags),
        videoUrl: video ? `/uploads/${video.filename}` : "",
        imageUrl: thumbnail ? `/uploads/${thumbnail.filename}` : "",
        creator: new mongoose.Types.ObjectId(user.id),
      });
      await vlog.populate(populateCreator);
      res.status(201).json({ vlog });
    } catch (error) {
      next(error);
    }
  },
);

router.get("/mine", requireAuth, async (req, res, next) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ message: "Trebuie sa te autentifici." });
    const vlogs = await Vlog.find({ creator: user.id })
      .populate(populateCreator)
      .sort({ createdAt: -1 });
    res.json({ vlogs });
  } catch (error) {
    next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "ID de vlog invalid." });
    }
    const vlog = await Vlog.findById(req.params.id).populate(populateCreator);
    if (!vlog) return res.status(404).json({ message: "Vlogul nu a fost gasit." });
    res.json({ vlog });
  } catch (error) {
    next(error);
  }
});

router.get("/:id/comments", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "ID de vlog invalid." });
    }
    const vlog = await Vlog.findById(req.params.id)
      .select("+comments")
      .populate("comments.author", "name");
    if (!vlog) return res.status(404).json({ message: "Vlogul nu a fost gasit." });
    res.json({ comments: vlog.comments });
  } catch (error) {
    next(error);
  }
});

router.post("/:id/comments", requireAuth, async (req, res, next) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ message: "Trebuie sa te autentifici." });
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "ID de vlog invalid." });
    }

    const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
    if (!text || text.length > 500) {
      return res.status(400).json({ message: "Comentariul trebuie sa aiba intre 1 si 500 de caractere." });
    }

    const commentId = new mongoose.Types.ObjectId();
    const vlog = await Vlog.findByIdAndUpdate(
      req.params.id,
      {
        $push: {
          comments: {
            _id: commentId,
            author: new mongoose.Types.ObjectId(user.id),
            text,
          },
        },
        $inc: { commentsCount: 1 },
      },
    );
    if (!vlog) return res.status(404).json({ message: "Vlogul nu a fost gasit." });

    const updated = await Vlog.findById(req.params.id)
      .select("+comments")
      .populate("comments.author", "name");
    const comment = updated?.comments.id(commentId);
    if (!comment) return res.status(500).json({ message: "Comentariul nu a putut fi incarcat." });
    res.status(201).json({ comment });
  } catch (error) {
    next(error);
  }
});

router.post("/:id/view", requireAuth, async (req, res, next) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ message: "Trebuie sa te autentifici." });
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "ID de vlog invalid." });
    }

    const userId = new mongoose.Types.ObjectId(user.id);
    const vlog = await Vlog.findOneAndUpdate(
      { _id: req.params.id, viewedBy: { $ne: userId } },
      { $addToSet: { viewedBy: userId }, $inc: { views: 1 } },
      { new: true },
    );
    if (vlog) return res.json({ views: vlog.views, counted: true });

    const existing = await Vlog.findById(req.params.id).select("views");
    if (!existing) return res.status(404).json({ message: "Vlogul nu a fost gasit." });
    res.json({ views: existing.views ?? 0, counted: false });
  } catch (error) {
    next(error);
  }
});

router.post("/:id/like", requireAuth, async (req, res, next) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ message: "Trebuie sa te autentifici." });
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "ID de vlog invalid." });
    }

    const userId = new mongoose.Types.ObjectId(user.id);
    const unlikedVlog = await Vlog.findOneAndUpdate(
      { _id: req.params.id, likes: userId },
      { $pull: { likes: userId } },
      { new: true },
    );
    if (unlikedVlog) {
      return res.json({ likes: unlikedVlog.likes.length, liked: false });
    }

    const likedVlog = await Vlog.findOneAndUpdate(
      { _id: req.params.id, likes: { $ne: userId } },
      { $addToSet: { likes: userId } },
      { new: true },
    );
    if (likedVlog) {
      return res.json({ likes: likedVlog.likes.length, liked: true });
    }

    const vlog = await Vlog.findById(req.params.id).select("likes");
    if (!vlog) return res.status(404).json({ message: "Vlogul nu a fost gasit." });
    res.json({
      likes: vlog.likes.length,
      liked: vlog.likes.some((id) => id.equals(userId)),
    });
  } catch (error) {
    next(error);
  }
});

router.patch("/:id", requireAuth, async (req, res, next) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ message: "Trebuie sa te autentifici." });
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "ID de vlog invalid." });
    }

    const vlog = await Vlog.findById(req.params.id);
    if (!vlog) return res.status(404).json({ message: "Vlogul nu a fost gasit." });
    if (!vlog.creator.equals(user.id)) {
      return res.status(403).json({ message: "Poti modifica doar vlogurile tale." });
    }

    const { title, description, videoUrl, imageUrl, tags } = req.body;
    if (title !== undefined) vlog.title = title;
    if (description !== undefined) vlog.description = description;
    if (videoUrl !== undefined) vlog.videoUrl = videoUrl;
    if (imageUrl !== undefined) vlog.imageUrl = imageUrl;
    if (tags !== undefined) vlog.tags = parseTags(tags);
    await vlog.save();
    await vlog.populate(populateCreator);
    res.json({ vlog });
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", requireAuth, async (req, res, next) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ message: "Trebuie sa te autentifici." });
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "ID de vlog invalid." });
    }

    const vlog = await Vlog.findById(req.params.id);
    if (!vlog) return res.status(404).json({ message: "Vlogul nu a fost gasit." });
    if (!vlog.creator.equals(user.id) && user.role !== "admin") {
      return res.status(403).json({ message: "Nu ai permisiunea sa stergi acest vlog." });
    }

    removeUploadedFile(vlog.videoUrl);
    removeUploadedFile(vlog.imageUrl);
    await vlog.deleteOne();
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

export default router;