import { Router } from 'express';
import { runSeed } from '../seed.js';
import { pool } from '../db.js';

export const adminRouter = Router();

/**
 * Re-seed the database. With cosmetic-only auth we leave this open, but in
 * production this would sit behind a real auth middleware.
 */
adminRouter.post('/reset', async (_req, res, next) => {
  try {
    await runSeed();
    res.json({ ok: true, message: 'Database reset and reseeded.' });
  } catch (err) {
    next(err);
  } finally {
    // After a fresh seed the original pool may be pointing at tables that were
    // dropped and recreated. Touch the pool so it picks up fresh schema state.
    await pool.query('SELECT 1');
  }
});
