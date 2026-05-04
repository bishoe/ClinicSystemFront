import { useQuery, useMutation, useLazyQuery } from "@apollo/client";
import { GetClinicsData, GetClinicData, SearchClinicsData, CreateClinicData, CreateClinicInput, UpdateClinicData, UpdateClinicInput, DeleteClinicData, DeleteClinicInput, ToggleActiveData, ToggleActiveInput } from "./clinic.types";
import { GET_CLINICS, GET_CLINIC, SEARCH_CLINICS, CREATE_CLINIC, UPDATE_CLINIC, DELETE_CLINIC, TOGGLE_CLINIC_ACTIVE } from "./clinics";
 

// ── useClinics ────────────────────────────────────────────────────────────────
export const useClinics = () => {
  const { data, loading, error, refetch } = useQuery<GetClinicsData>(GET_CLINICS, {
    fetchPolicy: "cache-and-network",
  });
  return { clinics: data?.clinics ?? [], loading, error, refetch };
};

// ── useClinic (single) ────────────────────────────────────────────────────────
export const useClinic = (id: number) => {
  const { data, loading, error } = useQuery<GetClinicData>(GET_CLINIC, {
    variables: { id },
    skip: !id,
    fetchPolicy: "cache-first",
  });
  return { clinic: data?.clinic, loading, error };
};

// ── useSearchClinics ──────────────────────────────────────────────────────────
export const useSearchClinics = () => {
  const [search, { data, loading, error }] = useLazyQuery<SearchClinicsData>(SEARCH_CLINICS);
  return {
    search: (keyword: string) => search({ variables: { keyword } }),
    results: data?.searchClinics ?? [],
    loading,
    error,
  };
};

// ── useCreateClinic ───────────────────────────────────────────────────────────
export const useCreateClinic = () => {
  const [mutate, { loading, error }] = useMutation<CreateClinicData>(CREATE_CLINIC, {
    refetchQueries: [{ query: GET_CLINICS }],
    awaitRefetchQueries: true,
  });

  const createClinic = async (input: CreateClinicInput) => {
    const { data } = await mutate({ variables: { input } });
    if (data?.createClinic.error) throw new Error(data.createClinic.error);
    return data?.createClinic.clinic;
  };

  return { createClinic, loading, error };
};

// ── useUpdateClinic ───────────────────────────────────────────────────────────
export const useUpdateClinic = () => {
  const [mutate, { loading, error }] = useMutation<UpdateClinicData>(UPDATE_CLINIC, {
    refetchQueries: [{ query: GET_CLINICS }],
    awaitRefetchQueries: true,
  });

  const updateClinic = async (input: UpdateClinicInput) => {
    const { data } = await mutate({ variables: { input } });
    if (data?.updateClinic.error) throw new Error(data.updateClinic.error);
    return data?.updateClinic.clinic;
  };

  return { updateClinic, loading, error };
};

// ── useDeleteClinic ───────────────────────────────────────────────────────────
export const useDeleteClinic = () => {
  const [mutate, { loading, error }] = useMutation<DeleteClinicData>(DELETE_CLINIC, {
    refetchQueries: [{ query: GET_CLINICS }],
    awaitRefetchQueries: true,
  });

  const deleteClinic = async (input: DeleteClinicInput) => {
    const { data } = await mutate({ variables: { input } });
    if (data?.deleteClinic.error) throw new Error(data.deleteClinic.error);
    return data?.deleteClinic.success;
  };

  return { deleteClinic, loading, error };
};

// ── useToggleClinicActive ─────────────────────────────────────────────────────
export const useToggleClinicActive = () => {
  const [mutate, { loading, error }] = useMutation<ToggleActiveData>(TOGGLE_CLINIC_ACTIVE, {
    refetchQueries: [{ query: GET_CLINICS }],
  });

  const toggleActive = async (input: ToggleActiveInput) => {
    const { data } = await mutate({ variables: { input } });
    if (data?.toggleClinicActive.error) throw new Error(data.toggleClinicActive.error);
    return data?.toggleClinicActive.clinic;
  };

  return { toggleActive, loading, error };
};
