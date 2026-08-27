import React, { useMemo, useState } from 'react';
import {
  Department,
  Employee,
  Attendance,
  TabType,
  EmployeeWithDepartment,
  AttendanceWithEmployee
} from './types';
import { Navbar } from './components/Navbar';
import { Dashboard } from './components/Dashboard';
import { Departments } from './components/Departments';
import { Employees } from './components/Employees';
import { Attendance as AttendanceComponent } from './components/Attendance';
import { Reports } from './components/Reports';
import { PhpCodeHub } from './components/PhpCodeHub';
import { MysqlStudio } from './components/MysqlStudio';
import { AdminLogin } from './components/AdminLogin';
import { ConfirmDeleteModal } from './components/ConfirmDeleteModal';
import { EmployeeModal } from './components/EmployeeModal';
import { DepartmentModal } from './components/DepartmentModal';
import { AttendanceModal } from './components/AttendanceModal';
import { useDepartments, useEmployees, useAttendance } from './hooks/useResources';
import { api, ApiError } from './api/client';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');

  // Cosmetic Admin Auth State (localStorage only — per design decision).
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(() => {
    const saved = localStorage.getItem('ems_admin_logged_in');
    return saved !== null ? saved === 'true' : true;
  });
  const [adminName, setAdminName] = useState<string>(() => {
    return localStorage.getItem('ems_admin_name') || 'System Administrator';
  });

  const handleLoginSuccess = (name: string) => {
    setIsAdminLoggedIn(true);
    setAdminName(name);
    localStorage.setItem('ems_admin_logged_in', 'true');
    localStorage.setItem('ems_admin_name', name);
  };

  const handleLogout = () => {
    setIsAdminLoggedIn(false);
    localStorage.setItem('ems_admin_logged_in', 'false');
  };

  // API-backed data sources.
  const departmentsState = useDepartments();
  const employeesState = useEmployees();
  const attendanceState = useAttendance();

  const departments: Department[] = departmentsState.data;
  const employeesJoined: EmployeeWithDepartment[] = employeesState.data;
  const attendanceJoined: AttendanceWithEmployee[] = attendanceState.data;

  // Helper getters for JOINs — `employeesJoined` already includes Department_Name
  // because the API reads from `vw_employee_details`. We still need the base
  // `Employee` view for `Departments.tsx`, which only references `e.Department_ID`.
  const employees: Employee[] = useMemo(
    () =>
      employeesJoined.map(({ Department_Name, Manager_Name, ...rest }) => rest),
    [employeesJoined]
  );

  const employeesWithDepartment: EmployeeWithDepartment[] = employeesJoined;

  // Attendance already comes joined from the API.
  const attendanceWithEmployee: AttendanceWithEmployee[] = attendanceJoined;
  const attendance: Attendance[] = useMemo(
    () =>
      attendanceJoined.map(
        ({ Employee_Name, Department_Name, Designation, ...rest }) => rest
      ),
    [attendanceJoined]
  );

  // Modal shortcut triggers
  const [isAddEmpModalOpen, setIsAddEmpModalOpen] = useState(false);
  const [isAddDeptModalOpen, setIsAddDeptModalOpen] = useState(false);
  const [isAddAttModalOpen, setIsAddAttModalOpen] = useState(false);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);

  const handleResetData = () => setIsResetConfirmOpen(true);

  const handleConfirmReset = async () => {
    try {
      await api.admin.reset();
    } catch (err) {
      console.error('Reset failed:', err);
    }
    await Promise.all([
      departmentsState.refetch(),
      employeesState.refetch(),
      attendanceState.refetch()
    ]);
    setIsResetConfirmOpen(false);
  };

  const refetchAll = () =>
    Promise.all([
      departmentsState.refetch(),
      employeesState.refetch(),
      attendanceState.refetch()
    ]);

  // Department CRUD Handlers
  const handleAddDepartment = async (dept: Partial<Department>) => {
    await api.departments.create(dept);
    await departmentsState.refetch();
  };

  const handleUpdateDepartment = async (dept: Partial<Department>) => {
    if (dept.Department_ID == null) return;
    await api.departments.update(dept.Department_ID, dept);
    await departmentsState.refetch();
  };

  // Returns a structured result so Departments.tsx can show the FK error inline.
  const handleDeleteDepartment = async (
    deptId: number
  ): Promise<{ success: boolean; message?: string }> => {
    try {
      await api.departments.remove(deptId);
      await departmentsState.refetch();
      return { success: true };
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        return { success: false, message: err.message };
      }
      return {
        success: false,
        message: err instanceof Error ? err.message : 'Failed to delete department.'
      };
    }
  };

  // Employee CRUD Handlers
  const handleAddEmployee = async (emp: Partial<Employee>) => {
    await api.employees.create(emp);
    await employeesState.refetch();
  };

  const handleUpdateEmployee = async (emp: Partial<Employee>) => {
    if (emp.Employee_ID == null) return;
    await api.employees.update(emp.Employee_ID, emp);
    await employeesState.refetch();
  };

  const handleDeleteEmployee = async (empId: number) => {
    await api.employees.remove(empId);
    await refetchAll();
  };

  // Attendance CRUD Handlers
  const handleAddAttendance = async (att: Partial<Attendance>) => {
    await api.attendance.create(att);
    await attendanceState.refetch();
  };

  const handleUpdateAttendance = async (att: Partial<Attendance>) => {
    if (att.Attendance_ID == null) return;
    await api.attendance.update(att.Attendance_ID, att);
    await attendanceState.refetch();
  };

  const handleDeleteAttendance = async (attId: number) => {
    await api.attendance.remove(attId);
    await attendanceState.refetch();
  };

  // KPI count for today's attendance.
  const todayStr = new Date().toISOString().split('T')[0];
  const todayPresent = attendanceWithEmployee.filter(
    (a) => a.Attendance_Date === todayStr && (a.Status === 'Present' || a.Status === 'Late')
  ).length;

  if (!isAdminLoggedIn) {
    return <AdminLogin onLoginSuccess={handleLoginSuccess} />;
  }

  const globalError =
    departmentsState.error || employeesState.error || attendanceState.error;

  return (
    <div className="min-h-screen bg-rose-50/30 font-sans text-slate-800 flex flex-col">
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        totalEmployees={employees.length}
        totalDepartments={departments.length}
        todayPresent={todayPresent}
        isAdminLoggedIn={isAdminLoggedIn}
        adminName={adminName}
        onLogout={handleLogout}
        onResetData={handleResetData}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {globalError && (
          <div className="mb-4 p-4 bg-rose-50 border border-rose-200 rounded-2xl text-sm text-rose-800 flex items-start justify-between">
            <span>
              <strong className="font-bold">API Error:</strong> {globalError}
            </span>
            <button
              onClick={() => void refetchAll()}
              className="text-xs font-semibold underline ms-4 hover:opacity-80"
            >
              Retry
            </button>
          </div>
        )}

        {activeTab === 'dashboard' && (
          <Dashboard
            departments={departments}
            employees={employeesWithDepartment}
            attendance={attendanceWithEmployee}
            setActiveTab={setActiveTab}
            onOpenAddEmp={() => setIsAddEmpModalOpen(true)}
            onOpenAddDept={() => setIsAddDeptModalOpen(true)}
            onOpenAddAtt={() => setIsAddAttModalOpen(true)}
          />
        )}

        {activeTab === 'departments' && (
          <Departments
            departments={departments}
            employees={employees}
            onAddDepartment={handleAddDepartment}
            onUpdateDepartment={handleUpdateDepartment}
            onDeleteDepartment={handleDeleteDepartment}
          />
        )}

        {activeTab === 'employees' && (
          <Employees
            employees={employeesWithDepartment}
            departments={departments}
            onAddEmployee={handleAddEmployee}
            onUpdateEmployee={handleUpdateEmployee}
            onDeleteEmployee={handleDeleteEmployee}
          />
        )}

        {activeTab === 'attendance' && (
          <AttendanceComponent
            attendance={attendanceWithEmployee}
            employees={employeesWithDepartment}
            onAddAttendance={handleAddAttendance}
            onUpdateAttendance={handleUpdateAttendance}
            onDeleteAttendance={handleDeleteAttendance}
          />
        )}

        {activeTab === 'reports' && (
          <Reports
            departments={departments}
            employees={employeesWithDepartment}
            attendance={attendanceWithEmployee}
          />
        )}

        {activeTab === 'mysql' && (
          <MysqlStudio
            departments={departments}
            employees={employeesWithDepartment}
            attendance={attendanceWithEmployee}
            onAddDepartment={handleAddDepartment}
            onUpdateDepartment={handleUpdateDepartment}
            onDeleteDepartment={handleDeleteDepartment}
            onAddEmployee={handleAddEmployee}
            onUpdateEmployee={handleUpdateEmployee}
            onDeleteEmployee={handleDeleteEmployee}
            onAddAttendance={handleAddAttendance}
            onDeleteAttendance={handleDeleteAttendance}
          />
        )}

        {activeTab === 'codehub' && <PhpCodeHub />}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-pink-100 py-4 text-center text-xs text-slate-500 mt-auto shadow-sm">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div>
            <strong className="text-pink-900 font-bold">Employee Management System (EMS)</strong> &bull; Production Ready Node.js + Express + MySQL Architecture
          </div>
          <div className="flex items-center space-x-3 text-pink-600/70 font-mono">
            <span>MySQL XAMPP Compatible</span>
            <span>&bull;</span>
            <span>React 19 + Vite</span>
          </div>
        </div>
      </footer>

      {/* Shortcut Modals */}
      <EmployeeModal
        isOpen={isAddEmpModalOpen}
        onClose={() => setIsAddEmpModalOpen(false)}
        onSave={handleAddEmployee}
        departments={departments}
      />

      <DepartmentModal
        isOpen={isAddDeptModalOpen}
        onClose={() => setIsAddDeptModalOpen(false)}
        onSave={handleAddDepartment}
      />

      <AttendanceModal
        isOpen={isAddAttModalOpen}
        onClose={() => setIsAddAttModalOpen(false)}
        onSave={handleAddAttendance}
        employees={employeesWithDepartment}
      />

      <ConfirmDeleteModal
        isOpen={isResetConfirmOpen}
        title="Reset All MySQL Database Tables"
        message="Are you sure you want to re-initialize all departments, employees, and attendance data back to initial sample values?"
        warningNote="This will execute DROP DATABASE & RE-SEED on ems_db."
        confirmText="Reset Database"
        onConfirm={handleConfirmReset}
        onClose={() => setIsResetConfirmOpen(false)}
      />
    </div>
  );
}
