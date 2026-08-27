import { Router } from 'express';
import type { RowDataPacket } from 'mysql2';
import { execute, queryRows } from '../db.js';

export const attendanceRouter = Router();

interface AttendanceRow extends RowDataPacket {
  Attendance_ID: number;
  Employee_ID: number;
  Attendance_Date: string;
  Check_In: string | null;
  Check_Out: string | null;
  Status: 'Present' | 'Absent' | 'Late' | 'Half Day';
  Employee_Name?: string;
  Department_Name?: string;
  Designation?: string;
}

const REQUIRED_FIELDS = ['Employee_ID', 'Attendance_Date', 'Status'] as const;

function pickFields(body: Record<string, unknown>): Partial<AttendanceRow> {
  const out: Record<string, unknown> = {};
  for (const key of ['Employee_ID', 'Attendance_Date', 'Check_In', 'Check_Out', 'Status']) {
    if (body[key] !== undefined) out[key] = body[key];
  }
  return out as Partial<AttendanceRow>;
}

const SELECT_WITH_EMP = `
  SELECT a.Attendance_ID, a.Employee_ID, a.Attendance_Date, a.Check_In, a.Check_Out, a.Status,
         e.Name AS Employee_Name,
         d.Department_Name AS Department_Name,
         e.Designation AS Designation
  FROM attendance a
  JOIN employees e ON a.Employee_ID = e.Employee_ID
  JOIN departments d ON e.Department_ID = d.Department_ID
`;

attendanceRouter.get('/', async (_req, res, next) => {
  try {
    const rows = await queryRows<AttendanceRow>(
      `${SELECT_WITH_EMP} ORDER BY a.Attendance_Date DESC, a.Attendance_ID DESC`
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

attendanceRouter.post('/', async (req, res, next) => {
  try {
    const body = pickFields(req.body as Record<string, unknown>);
    const missing = REQUIRED_FIELDS.filter((f) => body[f] === undefined);
    if (missing.length > 0) {
      res.status(400).json({ error: `Missing required field(s): ${missing.join(', ')}` });
      return;
    }
    const result = await execute(
      `INSERT INTO attendance (Employee_ID, Attendance_Date, Check_In, Check_Out, Status)
       VALUES (?, ?, ?, ?, ?)`,
      [
        body.Employee_ID,
        body.Attendance_Date,
        body.Check_In ?? null,
        body.Check_Out ?? null,
        body.Status
      ]
    );
    const id = result.insertId;
    const rows = await queryRows<AttendanceRow>(
      `${SELECT_WITH_EMP} WHERE a.Attendance_ID = ?`,
      [id]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
});

attendanceRouter.put('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      res.status(400).json({ error: 'Invalid attendance id.' });
      return;
    }
    const body = pickFields(req.body as Record<string, unknown>);
    const result = await execute(
      `UPDATE attendance SET
        Employee_ID = ?, Attendance_Date = ?, Check_In = ?, Check_Out = ?, Status = ?
       WHERE Attendance_ID = ?`,
      [
        body.Employee_ID,
        body.Attendance_Date,
        body.Check_In ?? null,
        body.Check_Out ?? null,
        body.Status,
        id
      ]
    );
    if (result.affectedRows === 0) {
      res.status(404).json({ error: `Attendance record ${id} not found.` });
      return;
    }
    const rows = await queryRows<AttendanceRow>(
      `${SELECT_WITH_EMP} WHERE a.Attendance_ID = ?`,
      [id]
    );
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

attendanceRouter.delete('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      res.status(400).json({ error: 'Invalid attendance id.' });
      return;
    }
    const result = await execute(
      'DELETE FROM attendance WHERE Attendance_ID = ?',
      [id]
    );
    if (result.affectedRows === 0) {
      res.status(404).json({ error: `Attendance record ${id} not found.` });
      return;
    }
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});