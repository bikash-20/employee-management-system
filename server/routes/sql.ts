import { Router } from 'express';
import { pool } from '../db.js';

export const sqlRouter = Router();

/**
 * Read-only SQL execution endpoint used by the (optional) "Run on real MySQL"
 * mode in MysqlStudio. Refuses anything that isn't SELECT/SHOW/DESCRIBE/EXPLAIN.
 */
const ALLOWED_PREFIXES = ['SELECT', 'SHOW', 'DESCRIBE', 'DESC', 'EXPLAIN'];

sqlRouter.post('/execute', async (req, res, next) => {
  try {
    const sql = String((req.body as { sql?: unknown })?.sql ?? '').trim();
    if (!sql) {
      res.status(400).json({ error: 'SQL is required.' });
      return;
    }
    const head = sql.split(/\s+/)[0]?.toUpperCase() ?? '';
    if (!ALLOWED_PREFIXES.includes(head)) {
      res.status(400).json({
        error: `Only read-only statements are allowed (${ALLOWED_PREFIXES.join(', ')}). Got "${head}".`
      });
      return;
    }

    const start = performance.now();
    const [rows, fields] = await pool.query(sql);
    const elapsed = performance.now() - start;

    const rowArr = Array.isArray(rows) ? (rows as Record<string, unknown>[]) : [];
    const columns = Array.isArray(fields)
      ? (fields as Array<{ name: string }>).map((f) => f.name)
      : rowArr[0]
        ? Object.keys(rowArr[0])
        : [];

    res.json({
      columns,
      rows: rowArr,
      executionTimeMs: Math.round(elapsed)
    });
  } catch (err) {
    next(err);
  }
});