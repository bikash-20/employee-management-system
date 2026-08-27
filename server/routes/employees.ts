import { Router } from 'express';
import type { RowDataPacket } from 'mysql2';
import { execute, queryRows } from '../db.js';

export const employeesRouter = Router();

interface EmployeeRow extends RowDataPacket {
  Employee_ID: number;
  Name: string;
  Gender: 'Male' | 'Female' | 'Other';
  DOB: string;
  Phone: string;
  Email: string;
  Address: string;
  Department_ID: number;
  Designation: string;
  Salary: number | string;
  Join_Date: string;
  Department_Name?: string;
  Manager_Name?: string;
}

const REQUIRED_FIELDS = [
  'Name',
  'Gender',
  'DOB',
  'Phone',
  'Email',
  'Address',
  'Department_ID',
  'Designation',
  'Salary',
  'Join_Date'
] as const;

function pickFields(body: Record<string, unknown>): Partial<EmployeeRow> {
  const out: Record<string, unknown> = {};
  for (const key of REQUIRED_FIELDS) {
    if (body[key] !== undefined) out[key] = body[key];
  }
  return out as Partial<EmployeeRow>;
}

employeesRouter.get('/', async (_req, res, next) => {
  try {
    const rows = await queryRows<EmployeeRow>(
      'SELECT * FROM vw_employee_details ORDER BY Employee_ID ASC'
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

employeesRouter.post('/', async (req, res, next) => {
  try {
    const body = pickFields(req.body as Record<string, unknown>);
    const missing = REQUIRED_FIELDS.filter((f) => body[f] === undefined);
    if (missing.length > 0) {
      res.status(400).json({ error: `Missing required field(s): ${missing.join(', ')}` });
      return;
    }
    const result = await execute(
      `INSERT INTO employees
        (Name, Gender, DOB, Phone, Email, Address, Department_ID, Designation, Salary, Join_Date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        body.Name,
        body.Gender,
        body.DOB,
        body.Phone,
        body.Email,
        body.Address,
        body.Department_ID,
        body.Designation,
        body.Salary,
        body.Join_Date
      ]
    );
    const id = result.insertId;
    const rows = await queryRows<EmployeeRow>(
      'SELECT * FROM vw_employee_details WHERE Employee_ID = ?',
      [id]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
});

employeesRouter.put('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      res.status(400).json({ error: 'Invalid employee id.' });
      return;
    }
    const body = pickFields(req.body as Record<string, unknown>);
    const result = await execute(
      `UPDATE employees SET
        Name = ?, Gender = ?, DOB = ?, Phone = ?, Email = ?, Address = ?,
        Department_ID = ?, Designation = ?, Salary = ?, Join_Date = ?
       WHERE Employee_ID = ?`,
      [
        body.Name,
        body.Gender,
        body.DOB,
        body.Phone,
        body.Email,
        body.Address,
        body.Department_ID,
        body.Designation,
        body.Salary,
        body.Join_Date,
        id
      ]
    );
    if (result.affectedRows === 0) {
      res.status(404).json({ error: `Employee ${id} not found.` });
      return;
    }
    const rows = await queryRows<EmployeeRow>(
      'SELECT * FROM vw_employee_details WHERE Employee_ID = ?',
      [id]
    );
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

employeesRouter.delete('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      res.status(400).json({ error: 'Invalid employee id.' });
      return;
    }
    // FK CASCADE in the schema drops attendance rows automatically.
    const result = await execute(
      'DELETE FROM employees WHERE Employee_ID = ?',
      [id]
    );
    if (result.affectedRows === 0) {
      res.status(404).json({ error: `Employee ${id} not found.` });
      return;
    }
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});