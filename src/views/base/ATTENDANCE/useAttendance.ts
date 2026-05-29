import { useQuery, useMutation, ApolloError } from "@apollo/client";
import { AttendanceFilterInput, Attendance, CreateAttendanceInput, UpdateAttendanceInput, ClockOutInput } from "./attendance.types";
import { GET_ATTENDANCES, GET_ATTENDANCE_BY_ID, GET_ATTENDANCES_BY_EMPLOYEE, GET_TODAY_ATTENDANCE, CREATE_ATTENDANCE, UPDATE_ATTENDANCE, CLOCK_OUT, DELETE_ATTENDANCE } from "./ATTENDANCE_FIELDS";
 

// ─── useAttendances ───────────────────────────────────────────
export const useAttendances = (filter?: AttendanceFilterInput) => {
  const { data, loading, error, refetch } = useQuery<{
    attendances: Attendance[];
  }>(GET_ATTENDANCES, {
    variables: { filter },
    fetchPolicy: "cache-and-network",
    notifyOnNetworkStatusChange: true,
  });

  return {
    attendances: data?.attendances ?? [],
    loading,
    error,
    refetch,
  };
};

// ─── useAttendanceById ────────────────────────────────────────
export const useAttendanceById = (id: number | null) => {
  const { data, loading, error } = useQuery<{
    attendanceById: Attendance | null;
  }>(GET_ATTENDANCE_BY_ID, {
    variables: { id },
    skip: id === null,
    fetchPolicy: "cache-first",
  });

  return {
    attendance: data?.attendanceById ?? null,
    loading,
    error,
  };
};

// ─── useAttendancesByEmployee ─────────────────────────────────
export const useAttendancesByEmployee = (
  employeeId: number,
  from?: string,
  to?: string
) => {
  const { data, loading, error, refetch } = useQuery<{
    attendancesByEmployee: Attendance[];
  }>(GET_ATTENDANCES_BY_EMPLOYEE, {
    variables: { employeeId, from, to },
    fetchPolicy: "cache-and-network",
  });

  return {
    attendances: data?.attendancesByEmployee ?? [],
    loading,
    error,
    refetch,
  };
};

// ─── useTodayAttendance ───────────────────────────────────────
export const useTodayAttendance = (employeeId: number) => {
  const { data, loading, error, refetch } = useQuery<{
    todayAttendance: Attendance | null;
  }>(GET_TODAY_ATTENDANCE, {
    variables: { employeeId },
    fetchPolicy: "network-only",
    pollInterval: 60_000, // refresh every minute
  });

  return {
    attendance: data?.todayAttendance ?? null,
    loading,
    error,
    refetch,
  };
};

// ─── useCreateAttendance ──────────────────────────────────────
export const useCreateAttendance = () => {
  const [mutate, { loading, error }] = useMutation<{
    createAttendance: { success: boolean; error: string | null; attendance: Attendance | null };
  }>(CREATE_ATTENDANCE, {
    refetchQueries: [{ query: GET_ATTENDANCES, variables: { filter: { isActive: true } } }],
    awaitRefetchQueries: true,
  });

  const create = async (input: CreateAttendanceInput) => {
    const { data } = await mutate({ variables: { input } });
    return data?.createAttendance;
  };

  return { create, loading, error };
};

// ─── useUpdateAttendance ──────────────────────────────────────
export const useUpdateAttendance = () => {
  const [mutate, { loading, error }] = useMutation<{
    updateAttendance: { success: boolean; error: string | null; attendance: Attendance | null };
  }>(UPDATE_ATTENDANCE);

  const update = async (input: UpdateAttendanceInput) => {
    const { data } = await mutate({
      variables: { input },
      update(cache, { data }) {
        if (data?.updateAttendance.attendance) {
          cache.modify({
            id: cache.identify({ __typename: "Attendances", attendanceID: input.attendanceID }),
            fields: {
              clockIn: () => data.updateAttendance.attendance!.clockIn,
              notes:   () => data.updateAttendance.attendance!.notes,
            },
          });
        }
      },
    });
    return data?.updateAttendance;
  };

  return { update, loading, error };
};

// ─── useClockOut ──────────────────────────────────────────────
export const useClockOut = () => {
  const [mutate, { loading, error }] = useMutation<{
    clockOut: { success: boolean; error: string | null; attendance: Attendance | null };
  }>(CLOCK_OUT);

  const clockOut = async (input: ClockOutInput) => {
    const { data } = await mutate({
      variables: { input },
      update(cache, { data }) {
        if (data?.clockOut.attendance) {
          cache.modify({
            id: cache.identify({ __typename: "Attendances", attendanceID: input.attendanceID }),
            fields: {
              clockOut: () => data.clockOut.attendance!.clockOut,
            },
          });
        }
      },
    });
    return data?.clockOut;
  };

  return { clockOut, loading, error };
};

// ─── useDeleteAttendance ──────────────────────────────────────
export const useDeleteAttendance = () => {
  const [mutate, { loading }] = useMutation<{
    deleteAttendance: { success: boolean; message: string };
  }>(DELETE_ATTENDANCE, {
    update(cache, { data }, { variables }) {
      if (data?.deleteAttendance.success && variables?.id) {
        cache.evict({
          id: cache.identify({ __typename: "Attendances", attendanceID: variables.id }),
        });
        cache.gc();
      }
    },
  });

  const remove = async (id: number) => {
    const { data } = await mutate({ variables: { id } });
    return data?.deleteAttendance;
  };

  return { remove, loading };
};
