import 'dotenv/config';
import mysql, { type RowDataPacket, type ResultSetHeader } from 'mysql2/promise';

const host = process.env.MYSQL_HOST ?? 'localhost';
const port = Number(process.env.MYSQL_PORT ?? 3306);
const user = process.env.MYSQL_USER ?? 'root';
const password = process.env.MYSQL_PASSWORD ?? '';
const database = process.env.MYSQL_DATABASE ?? 'ems_db';

/**
 * Pool used by the Express server. Connects to a specific database.
 */
export const pool = mysql.createPool({
  host,
  port,
  user,
  password,
  database,
  waitForConnections: true,
  connectionLimit: 10,
  multipleStatements: false,
  decimalNumbers: true,
});

/**
 * SELECT-style query: returns rows typed as T.
 */
export async function queryRows<T extends RowDataPacket>(
  sql: string,
  params: unknown[] = []
): Promise<T[]> {
  const [rows] = await pool.query<(T & RowDataPacket)[]>(sql, params);
  return rows;
}

/**
 * INSERT/UPDATE/DELETE-style query: returns ResultSetHeader.
 */
export async function execute(
  sql: string,
  params: unknown[] = []
): Promise<ResultSetHeader> {
  const [result] = await pool.query<ResultSetHeader>(sql, params);
  return result;
}

export const config = { host, port, user, password, database };
