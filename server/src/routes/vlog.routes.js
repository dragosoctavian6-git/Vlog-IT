import { Router } from 'express';
import mongoose from 'mongoose';
import Vlog from '../models/Vlog.js';
import requireAuth from '../middleware/requireAuth.js';

const router = Router();
const populateCreator = { path: 'creator', select: 'name' };

router.get('/', async (req, res, next) => {
  try {
    const selectedTags = (req.query.tags || '')
      .split(',')
      .map((tag) => tag.trim().toLowerCase())
      .filter(Boolean);
    const filter = selectedTags.length ? { tags: { $in: selectedTags } } : {};
    const vlogs = await Vlog.find(filter).populate(populateCreator).sort({ createdAt: -1 });
    res.json({ vlogs });
  } catch (error) {
    next(error);
  }
});

router.get('/leaderboard', async (_req, res, next) => {
  try {
    const vlogs = await Vlog.aggregate([
      { $addFields: { likesCount: { $size: { $ifNull: ['$likes', []] } } } },
      { $sort: { likesCount: -1, createdAt: -1 } },
      { $limit: 3 },
      {
        $lookup: {
          from: 'users',
          localField: 'creator',
          foreignField: '_id',
          as: 'creator'
        }
      },
      { $unwind: '$creator' },
      { $project: { title: 1, description: 1, tags: 1, likes: 1, likesCount: 1, creator: { _id: 1, name: 1 } } }
    ]);
    res.json({ vlogs });
  } catch (error) {
    next(error);
  }
});

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const { title, description, tags = [], videoUrl = '', imageUrl = '' } = req.body;
    if (!title?.trim() || !description?.trim()) {
      return res.status(400).json({ message: 'Titlul si descrierea sunt obligatorii.' });
    }
    const vlog = await Vlog.create({
      title: title.trim(),
      description: description.trim(),
      tags: Array.isArray(tags) ? tags.map((tag) => String(tag).trim().toLowerCase()).filter(Boolean) : [],
      videoUrl,
      imageUrl,
      creator: req.user.id
    });
    await vlog.populate(populateCreator);
    res.status(201).json({ vlog });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'ID de vlog invalid.' });
    }
    const vlog = await Vlog.findById(req.params.id).populate(populateCreator);
    if (!vlog) return res.status(404).json({ message: 'Vlogul nu a fost gasit.' });
    res.json({ vlog });
  } catch (error) {
    next(error);
  }
});

router.post('/:id/like', requireAuth, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'ID de vlog invalid.' });
    }
    const vlog = await Vlog.findById(req.params.id);
    if (!vlog) return res.status(404).json({ message: 'Vlogul nu a fost gasit.' });
    const alreadyLiked = vlog.likes.some((id) => id.equals(req.user._id));
    if (alreadyLiked) vlog.likes.pull(req.user._id);
    else vlog.likes.addToSet(req.user._id);
    await vlog.save();
    res.json({ likes: vlog.likes.length, liked: !alreadyLiked });
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', requireAuth, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'ID de vlog invalid.' });
    }
    const vlog = await Vlog.findById(req.params.id);
    if (!vlog) return res.status(404).json({ message: 'Vlogul nu a fost gasit.' });
    if (!vlog.creator.equals(req.user._id)) {
      return res.status(403).json({ message: 'Poti modifica doar vlogurile tale.' });
    }
    for (const field of ['title', 'description', 'videoUrl', 'imageUrl', 'tags']) {
      if (req.body[field] !== undefined) vlog[field] = req.body[field];
    }
    await vlog.save();
    await vlog.populate(populateCreator);
    res.json({ vlog });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'ID de vlog invalid.' });
    }
    const vlog = await Vlog.findById(req.params.id);
    if (!vlog) return res.status(404).json({ message: 'Vlogul nu a fost gasit.' });
    if (!vlog.creator.equals(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Nu ai permisiunea sa stergi acest vlog.' });
    }
    await vlog.deleteOne();
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

export default router;
