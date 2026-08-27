import { Router } from 'express';
import type { RowDataPacket } from 'mysql2';
import { execute, queryRows } from '../db.js';

export const departmentsRouter = Router();

interface DepartmentRow extends RowDataPacket {
  Department_ID: number;
  Department_Name: string;
  Manager_Name: string;
}

departmentsRouter.get('/', async (_req, res, next) => {
  try {
    const rows = await queryRows<DepartmentRow>(
      'SELECT Department_ID, Department_Name, Manager_Name FROM departments ORDER BY Department_ID ASC'
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

departmentsRouter.post('/', async (req, res, next) => {
  try {
    const { Department_Name, Manager_Name } = req.body as Partial<DepartmentRow>;
    if (!Department_Name || !Manager_Name) {
      res.status(400).json({ error: 'Department_Name and Manager_Name are required.' });
      return;
    }
    const result = await execute(
      'INSERT INTO departments (Department_Name, Manager_Name) VALUES (?, ?)',
      [Department_Name, Manager_Name]
    );
    const insertId = result.insertId;
    const rows = await queryRows<DepartmentRow>(
      'SELECT Department_ID, Department_Name, Manager_Name FROM departments WHERE Department_ID = ?',
      [insertId]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
});

departmentsRouter.put('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      res.status(400).json({ error: 'Invalid department id.' });
      return;
    }
    const { Department_Name, Manager_Name } = req.body as Partial<DepartmentRow>;
    const result = await execute(
      'UPDATE departments SET Department_Name = ?, Manager_Name = ? WHERE Department_ID = ?',
      [Department_Name, Manager_Name, id]
    );
    if (result.affectedRows === 0) {
      res.status(404).json({ error: `Department ${id} not found.` });
      return;
    }
    const rows = await queryRows<DepartmentRow>(
      'SELECT Department_ID, Department_Name, Manager_Name FROM departments WHERE Department_ID = ?',
      [id]
    );
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

departmentsRouter.delete('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      res.status(400).json({ error: 'Invalid department id.' });
      return;
    }
    // Enforce FK RESTRICT at the API layer (matches the UI label in Departments.tsx).
    const counts = await queryRows<RowDataPacket & { assigned: number }>(
      'SELECT COUNT(*) AS assigned FROM employees WHERE Department_ID = ?',
      [id]
    );
    const assigned = Number(counts[0]?.assigned ?? 0);
    if (assigned > 0) {
      res.status(409).json({
        error: `Foreign Key Violation: Department ID ${id} is assigned to ${assigned} employee(s). Cannot delete.`
      });
      return;
    }
    const result = await execute(
      'DELETE FROM departments WHERE Department_ID = ?',
      [id]
    );
    if (result.affectedRows === 0) {
      res.status(404).json({ error: `Department ${id} not found.` });
      return;
    }
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});