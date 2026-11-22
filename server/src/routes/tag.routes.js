import { Router } from 'express';
import Vlog from '../models/Vlog.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const tags = await Vlog.distinct('tags');
    const search = String(req.query.search || '').trim().toLowerCase();
    res.json({ tags: tags.filter((tag) => tag.includes(search)).sort() });
  } catch (error) {
    next(error);
  }
});

export default router;
