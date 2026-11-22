import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.routes.js';
import vlogRoutes from './routes/vlog.routes.js';
import tagRoutes from './routes/tag.routes.js';

const app = express();

app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json());

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/vlogs', vlogRoutes);
app.use('/api/tags', tagRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({
    message: err.status ? err.message : 'A aparut o eroare pe server.'
  });
});

export default app;
