import type {
  Department,
  Employee,
  EmployeeWithDepartment,
  Attendance,
  AttendanceWithEmployee
} from '../types';

const BASE = '/api';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(init.headers ?? {}) },
    ...init
  });

  if (res.status === 204) {
    return undefined as T;
  }

  const text = await res.text();
  const payload = text ? safeJsonParse(text) : undefined;

  if (!res.ok) {
    const message =
      (payload && typeof payload === 'object' && 'error' in payload && String((payload as { error: unknown }).error)) ||
      `Request failed (${res.status})`;
    throw new ApiError(message, res.status);
  }
  return payload as T;
}

function safeJsonParse(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

export const api = {
  health: () => request<{ ok: boolean }>('/health'),

  departments: {
    list: () => request<Department[]>('/departments'),
    create: (d: Partial<Department>) =>
      request<Department>('/departments', { method: 'POST', body: JSON.stringify(d) }),
    update: (id: number, d: Partial<Department>) =>
      request<Department>(`/departments/${id}`, { method: 'PUT', body: JSON.stringify(d) }),
    remove: (id: number) =>
      request<void>(`/departments/${id}`, { method: 'DELETE' })
  },

  employees: {
    list: () => request<EmployeeWithDepartment[]>('/employees'),
    create: (e: Partial<Employee>) =>
      request<EmployeeWithDepartment>('/employees', { method: 'POST', body: JSON.stringify(e) }),
    update: (id: number, e: Partial<Employee>) =>
      request<EmployeeWithDepartment>(`/employees/${id}`, { method: 'PUT', body: JSON.stringify(e) }),
    remove: (id: number) =>
      request<void>(`/employees/${id}`, { method: 'DELETE' })
  },

  attendance: {
    list: () => request<AttendanceWithEmployee[]>('/attendance'),
    create: (a: Partial<Attendance>) =>
      request<AttendanceWithEmployee>('/attendance', { method: 'POST', body: JSON.stringify(a) }),
    update: (id: number, a: Partial<Attendance>) =>
      request<AttendanceWithEmployee>(`/attendance/${id}`, { method: 'PUT', body: JSON.stringify(a) }),
    remove: (id: number) =>
      request<void>(`/attendance/${id}`, { method: 'DELETE' })
  },

  admin: {
    reset: () => request<{ ok: boolean; message: string }>('/admin/reset', { method: 'POST' })
  },

  sql: {
    execute: (sql: string) =>
      request<{
        columns: string[];
        rows: Record<string, unknown>[];
        executionTimeMs: number;
      }>('/sql/execute', { method: 'POST', body: JSON.stringify({ sql }) })
  }
};