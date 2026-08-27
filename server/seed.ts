import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import mysql from 'mysql2/promise';
import { config } from './db.js';

/**
 * Bengali seed data ported from the former src/data/initialData.ts.
 * Authoritative copy now lives here so the frontend no longer ships seed data.
 */
const departments = [
  { Department_ID: 1, Department_Name: 'Human Resources', Manager_Name: 'শ্রাবন্তী সেন (Srabanti Sen)' },
  { Department_ID: 2, Department_Name: 'Engineering', Manager_Name: 'তানভীর আহমেদ (Tanvir Ahmed)' },
  { Department_ID: 3, Department_Name: 'Finance', Manager_Name: 'আরিফ হোসেন (Arif Hossain)' },
  { Department_ID: 4, Department_Name: 'Marketing', Manager_Name: 'অনন্যা মুখার্জী (Ananya Mukherjee)' },
  { Department_ID: 5, Department_Name: 'Operations', Manager_Name: 'সৌম্য সমাদ্দার (Soumya Samaddar)' }
];

interface SeedEmployee {
  Employee_ID: number;
  Name: string;
  Gender: 'Male' | 'Female' | 'Other';
  DOB: string;
  Phone: string;
  Email: string;
  Address: string;
  Department_ID: number;
  Designation: string;
  Salary: number;
  Join_Date: string;
}

const employees: SeedEmployee[] = [
  { Employee_ID: 101, Name: 'তানিম রহমান (Tanim Rahman)', Gender: 'Male', DOB: '1990-05-14', Phone: '+880 1711-234567', Email: 'tanim.rahman@company.bd', Address: '১২৪ আইটি পার্ক, গুলশান, ঢাকা', Department_ID: 2, Designation: 'Senior Lead Software Engineer', Salary: 95000.00, Join_Date: '2021-03-15' },
  { Employee_ID: 102, Name: 'নুসরাত জাহান (Nusrat Jahan)', Gender: 'Female', DOB: '1993-08-22', Phone: '+880 1812-876543', Email: 'nusrat.jahan@company.bd', Address: '৪৫৬ গ্র্যান্ড এভিনিউ, ধানমন্ডি, ঢাকা', Department_ID: 1, Designation: 'HR Operations Manager', Salary: 72000.00, Join_Date: '2022-01-10' },
  { Employee_ID: 103, Name: 'অর্ঘ্য চৌধুরী (Arghya Chowdhury)', Gender: 'Male', DOB: '1988-11-30', Phone: '+880 1913-345678', Email: 'arghya.chowdhury@company.bd', Address: '৭৮৯ মতিঝিল বা/এ, ঢাকা', Department_ID: 3, Designation: 'Senior Financial Analyst', Salary: 84000.00, Join_Date: '2020-07-01' },
  { Employee_ID: 104, Name: 'অনন্যা মুখার্জী (Ananya Mukherjee)', Gender: 'Female', DOB: '1995-02-18', Phone: '+880 1614-901234', Email: 'ananya.mukherjee@company.bd', Address: '৩২১ ক্রিয়েটিভ লেন, বনানী, ঢাকা', Department_ID: 4, Designation: 'Digital Marketing Strategist', Salary: 68000.00, Join_Date: '2023-04-18' },
  { Employee_ID: 105, Name: 'মেহেদী হাসান (Mehedi Hasan)', Gender: 'Male', DOB: '1992-09-05', Phone: '+880 1515-456789', Email: 'mehedi.hasan@company.bd', Address: '৫৫৫ টেক হাব, উত্তরা, ঢাকা', Department_ID: 2, Designation: 'Full Stack Developer', Salary: 82000.00, Join_Date: '2022-09-01' },
  { Employee_ID: 106, Name: 'সাদিয়া ইসলাম (Sadia Islam)', Gender: 'Female', DOB: '1991-12-12', Phone: '+880 1316-678901', Email: 'sadia.islam@company.bd', Address: '৮৮৮ সিডিএ আবাসিক এলাকা, চট্টগ্রাম', Department_ID: 5, Designation: 'Operations Coordinator', Salary: 61000.00, Join_Date: '2021-11-15' }
];

interface SeedAttendance {
  Employee_ID: number;
  Attendance_Date: string;
  Check_In: string;
  Check_Out: string;
  Status: 'Present' | 'Absent' | 'Late' | 'Half Day';
}

const attendance: SeedAttendance[] = [
  { Employee_ID: 101, Attendance_Date: '2026-08-06', Check_In: '08:55:00', Check_Out: '17:05:00', Status: 'Present' },
  { Employee_ID: 102, Attendance_Date: '2026-08-06', Check_In: '09:02:00', Check_Out: '17:00:00', Status: 'Present' },
  { Employee_ID: 103, Attendance_Date: '2026-08-06', Check_In: '09:25:00', Check_Out: '17:30:00', Status: 'Late' },
  { Employee_ID: 104, Attendance_Date: '2026-08-06', Check_In: '08:45:00', Check_Out: '17:15:00', Status: 'Present' },
  { Employee_ID: 105, Attendance_Date: '2026-08-06', Check_In: '00:00:00', Check_Out: '00:00:00', Status: 'Absent' },
  { Employee_ID: 106, Attendance_Date: '2026-08-06', Check_In: '09:00:00', Check_Out: '13:00:00', Status: 'Half Day' },

  { Employee_ID: 101, Attendance_Date: '2026-08-05', Check_In: '08:50:00', Check_Out: '17:10:00', Status: 'Present' },
  { Employee_ID: 102, Attendance_Date: '2026-08-05', Check_In: '08:58:00', Check_Out: '17:00:00', Status: 'Present' },
  { Employee_ID: 103, Attendance_Date: '2026-08-05', Check_In: '09:00:00', Check_Out: '17:00:00', Status: 'Present' },
  { Employee_ID: 104, Attendance_Date: '2026-08-05', Check_In: '09:15:00', Check_Out: '17:00:00', Status: 'Late' },
  { Employee_ID: 105, Attendance_Date: '2026-08-05', Check_In: '08:40:00', Check_Out: '17:00:00', Status: 'Present' },
  { Employee_ID: 106, Attendance_Date: '2026-08-05', Check_In: '08:55:00', Check_Out: '17:05:00', Status: 'Present' }
];

/**
 * Strip `CREATE DATABASE` and `USE` lines so we can run the rest as multi-statement
 * against an already-selected database.
 */
function schemaStatementsForPool(rawSql: string): string[] {
  // Remove line comments
  const stripped = rawSql
    .split('\n')
    .filter((line) => !line.trim().startsWith('--'))
    .join('\n');

  // Drop CREATE DATABASE / USE statements (we connect with the DB selected)
  const cleaned = stripped
    .replace(/CREATE\s+DATABASE[^;]*;/gi, '')
    .replace(/USE\s+`?\w+`?\s*;/gi, '');

  return cleaned
    .split(/;\s*(?=$|\n)/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

/**
 * Recreate ems_db from scratch and re-seed Bengali sample data.
 * Safe to call repeatedly.
 */
export async function runSeed(): Promise<void> {
  // 1) Connect WITHOUT a database to run CREATE DATABASE / DROP DATABASE
  const root = await mysql.createConnection({
    host: config.host,
    port: config.port,
    user: config.user,
    password: config.password,
    multipleStatements: true,
  });
  await root.query(`DROP DATABASE IF EXISTS \`${config.database}\``);
  await root.query(
    `CREATE DATABASE \`${config.database}\` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
  );
  await root.end();

  // 2) Open a pool into the freshly created DB to run schema + seed
  const pool = mysql.createPool({
    host: config.host,
    port: config.port,
    user: config.user,
    password: config.password,
    database: config.database,
    multipleStatements: true,
    connectionLimit: 2,
  });

  try {
    const rawSql = fs.readFileSync(
      path.resolve(process.cwd(), 'db/schema.sql'),
      'utf8'
    );
    const statements = schemaStatementsForPool(rawSql);
    for (const stmt of statements) {
      await pool.query(stmt);
    }

    // 3) Seed departments
    for (const d of departments) {
      await pool.query(
        'INSERT INTO departments (Department_ID, Department_Name, Manager_Name) VALUES (?, ?, ?)',
        [d.Department_ID, d.Department_Name, d.Manager_Name]
      );
    }

    // 4) Seed employees
    for (const e of employees) {
      await pool.query(
        `INSERT INTO employees
          (Employee_ID, Name, Gender, DOB, Phone, Email, Address, Department_ID, Designation, Salary, Join_Date)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          e.Employee_ID,
          e.Name,
          e.Gender,
          e.DOB,
          e.Phone,
          e.Email,
          e.Address,
          e.Department_ID,
          e.Designation,
          e.Salary,
          e.Join_Date
        ]
      );
    }

    // 5) Seed attendance (let AUTO_INCREMENT pick IDs to match schema defaults)
    for (const a of attendance) {
      await pool.query(
        `INSERT INTO attendance
          (Employee_ID, Attendance_Date, Check_In, Check_Out, Status)
         VALUES (?, ?, ?, ?, ?)`,
        [a.Employee_ID, a.Attendance_Date, a.Check_In, a.Check_Out, a.Status]
      );
    }
  } finally {
    await pool.end();
  }
}

// CLI entrypoint: `npm run db:seed`
const isMain =
  import.meta.url === `file://${process.argv[1]}` ||
  process.argv[1]?.endsWith('seed.ts') ||
  process.argv[1]?.endsWith('seed.js');

if (isMain) {
  runSeed()
    .then(() => {
      console.log('Seed complete.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}