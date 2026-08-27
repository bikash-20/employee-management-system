import { useCallback, useEffect, useState } from 'react';
import { api, ApiError } from '../api/client';
import type {
  Attendance,
  AttendanceWithEmployee,
  Department,
  Employee,
  EmployeeWithDepartment
} from '../types';

interface ResourceState<T> {
  data: T;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

function useResource<T>(loader: () => Promise<T>, initial: T): ResourceState<T> {
  const [data, setData] = useState<T>(initial);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await loader();
      setData(result);
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : 'Failed to load data';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [loader]);

  useEffect(() => {
    void refetch();
  }, [refetch]);

  return { data, loading, error, refetch };
}

export function useDepartments() {
  return useResource<Department[]>(() => api.departments.list(), []);
}

export function useEmployees() {
  return useResource<EmployeeWithDepartment[]>(() => api.employees.list(), []);
}

export function useAttendance() {
  return useResource<AttendanceWithEmployee[]>(() => api.attendance.list(), []);
}

// Re-export the Employee/Attendance base types so consumers can use the narrowed shapes.
export type { Employee, Attendance };
