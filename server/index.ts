import 'dotenv/config';
import express, { type ErrorRequestHandler } from 'express';
import cors from 'cors';
import { pool, config } from './db.js';
import { departmentsRouter } from './routes/departments.js';
import { employeesRouter } from './routes/employees.js';
import { attendanceRouter } from './routes/attendance.js';
import { sqlRouter } from './routes/sql.js';
import { adminRouter } from './routes/admin.js';

const app = express();
const PORT = Number(process.env.PORT ?? 4000);

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.use('/api/departments', departmentsRouter);
app.use('/api/employees', employeesRouter);
app.use('/api/attendance', attendanceRouter);
app.use('/api/sql', sqlRouter);
app.use('/api/admin', adminRouter);

const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  console.error('[api error]', err);
  const message = err instanceof Error ? err.message : 'Unknown server error';
  res.status(500).json({ error: message });
};
app.use(errorHandler);

async function start() {
  try {
    await pool.query('SELECT 1');
    console.log(
      `MySQL connected on ${config.host}:${config.port}/${config.database}`
    );
    app.listen(PORT, () => {
      console.log(`Express listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

start();