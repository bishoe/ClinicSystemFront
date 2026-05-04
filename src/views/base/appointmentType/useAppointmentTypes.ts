import { useQuery, useMutation, useLazyQuery } from "@apollo/client";
import { CREATE_APPOINTMENT_TYPE, DELETE_APPOINTMENT_TYPE, GET_APPOINTMENT_TYPE, GET_APPOINTMENT_TYPES, SEARCH_APPOINTMENT_TYPES, TOGGLE_APPOINTMENT_TYPE_ACTIVE, UPDATE_APPOINTMENT_TYPE } from "./appointmentTypes";
import { CreateAppointmentTypeData, CreateAppointmentTypeInput, DeleteAppointmentTypeData, DeleteAppointmentTypeInput, GetAppointmentTypeData, GetAppointmentTypesData, SearchAppointmentTypesData, ToggleAppointmentTypeActiveInput, ToggleAppointmentTypeData, UpdateAppointmentTypeData, UpdateAppointmentTypeInput } from "./appointmentType.types";
 

// ── useAppointmentTypes ───────────────────────────────────────────────────────
export const useAppointmentTypes = () => {
  const { data, loading, error, refetch } =
    useQuery<GetAppointmentTypesData>(GET_APPOINTMENT_TYPES, {
      fetchPolicy: "cache-and-network",
    });
  return { appointmentTypes: data?.appointmentTypes ?? [], loading, error, refetch };
};

// ── useAppointmentType (single) ───────────────────────────────────────────────
export const useAppointmentType = (id: number) => {
  const { data, loading, error } =
    useQuery<GetAppointmentTypeData>(GET_APPOINTMENT_TYPE, {
      variables: { id },
      skip: !id,
      fetchPolicy: "cache-first",
    });
  return { appointmentType: data?.appointmentType, loading, error };
};

// ── useSearchAppointmentTypes ─────────────────────────────────────────────────
export const useSearchAppointmentTypes = () => {
  const [search, { data, loading, error }] =
    useLazyQuery<SearchAppointmentTypesData>(SEARCH_APPOINTMENT_TYPES);
  return {
    search: (keyword: string) => search({ variables: { keyword } }),
    results: data?.searchAppointmentTypes ?? [],
    loading,
    error,
  };
};

// ── useCreateAppointmentType ──────────────────────────────────────────────────
export const useCreateAppointmentType = () => {
  const [mutate, { loading, error }] =
    useMutation<CreateAppointmentTypeData>(CREATE_APPOINTMENT_TYPE, {
      refetchQueries: [{ query: GET_APPOINTMENT_TYPES }],
      awaitRefetchQueries: true,
    });

  const createAppointmentType = async (input: CreateAppointmentTypeInput) => {
    const { data } = await mutate({ variables: { input } });
    if (data?.createAppointmentType.error)
      throw new Error(data.createAppointmentType.error);
    return data?.createAppointmentType.appointmentType;
  };
  return { createAppointmentType, loading, error };
};

// ── useUpdateAppointmentType ──────────────────────────────────────────────────
export const useUpdateAppointmentType = () => {
  const [mutate, { loading, error }] =
    useMutation<UpdateAppointmentTypeData>(UPDATE_APPOINTMENT_TYPE, {
      refetchQueries: [{ query: GET_APPOINTMENT_TYPES }],
      awaitRefetchQueries: true,
    });

  const updateAppointmentType = async (input: UpdateAppointmentTypeInput) => {
    const { data } = await mutate({ variables: { input } });
    if (data?.updateAppointmentType.error)
      throw new Error(data.updateAppointmentType.error);
    return data?.updateAppointmentType.appointmentType;
  };
  return { updateAppointmentType, loading, error };
};

// ── useDeleteAppointmentType ──────────────────────────────────────────────────
export const useDeleteAppointmentType = () => {
  const [mutate, { loading, error }] =
    useMutation<DeleteAppointmentTypeData>(DELETE_APPOINTMENT_TYPE, {
      refetchQueries: [{ query: GET_APPOINTMENT_TYPES }],
      awaitRefetchQueries: true,
    });

  const deleteAppointmentType = async (input: DeleteAppointmentTypeInput) => {
    const { data } = await mutate({ variables: { input } });
    if (data?.deleteAppointmentType.error)
      throw new Error(data.deleteAppointmentType.error);
    return data?.deleteAppointmentType.success;
  };
  return { deleteAppointmentType, loading, error };
};

// ── useToggleAppointmentTypeActive ────────────────────────────────────────────
export const useToggleAppointmentTypeActive = () => {
  const [mutate, { loading, error }] =
    useMutation<ToggleAppointmentTypeData>(TOGGLE_APPOINTMENT_TYPE_ACTIVE, {
      refetchQueries: [{ query: GET_APPOINTMENT_TYPES }],
    });

  const toggleActive = async (input: ToggleAppointmentTypeActiveInput) => {
    const { data } = await mutate({ variables: { input } });
    if (data?.toggleAppointmentTypeActive.error)
      throw new Error(data.toggleAppointmentTypeActive.error);
    return data?.toggleAppointmentTypeActive.appointmentType;
  };
  return { toggleActive, loading, error };
};
