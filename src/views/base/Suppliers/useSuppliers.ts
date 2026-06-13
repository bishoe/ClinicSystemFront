import { useQuery, useMutation, useApolloClient } from '@apollo/client';
import { useCallback } from 'react';
import { CreateSupplierInput, PagedResult, SupplierDetailDto, SupplierFilterInput, SupplierListDto, SupplierMutationPayload, UpdateSupplierInput } from '../Inventory/Inventory.types';
import { CREATE_SUPPLIER, DELETE_SUPPLIER, GET_ACTIVE_SUPPLIERS, GET_SUPPLIER, GET_SUPPLIERS, UPDATE_SUPPLIER } from '../Inventory/inventory';



// ════════════════════════════════════════════════════════════════
//  useSuppliers — Paginated list with filtering
// ════════════════════════════════════════════════════════════════
export function useSuppliers(filter: SupplierFilterInput) {
  const { data, loading, error, refetch } = useQuery<{
    suppliers: PagedResult<SupplierListDto>;
  }>(GET_SUPPLIERS, {
    variables: { filter },
    notifyOnNetworkStatusChange: true,
  });

  return {
    suppliers: data?.suppliers?.items ?? [],
    totalCount: data?.suppliers?.totalCount ?? 0,
    totalPages: data?.suppliers?.totalPages ?? 0,
    loading,
    error,
    refetch,
  };
}

// ════════════════════════════════════════════════════════════════
//  useActiveSuppliers — Dropdown list (cached 30 min server-side)
// ════════════════════════════════════════════════════════════════
export function useActiveSuppliers() {
  const { data, loading, error } = useQuery<{
    activeSuppliers: SupplierListDto[];
  }>(GET_ACTIVE_SUPPLIERS, {
    fetchPolicy: 'cache-first', // server already caches 30 min
  });

  return {
    suppliers: data?.activeSuppliers ?? [],
    loading,
    error,
  };
}

// ════════════════════════════════════════════════════════════════
//  useSupplier — Single supplier with items
// ════════════════════════════════════════════════════════════════
export function useSupplier(id: number) {
  const { data, loading, error, refetch } = useQuery<{
    supplier: SupplierDetailDto | null;
  }>(GET_SUPPLIER, {
    variables: { id },
    skip: id <= 0,
  });

  return {
    supplier: data?.supplier ?? null,
    loading,
    error,
    refetch,
  };
}

// ════════════════════════════════════════════════════════════════
//  useSupplierMutations — CRUD
// ════════════════════════════════════════════════════════════════
export function useSupplierMutations() {
  const client = useApolloClient();

  const invalidate = useCallback(() => {
    client.refetchQueries({
      include: ['GetSuppliers', 'GetActiveSuppliers', 'GetInventorySummary'],
    });
  }, [client]);

  const [createSupplierMutation, { loading: creating }] = useMutation<{
    createSupplier: SupplierMutationPayload;
  }>(CREATE_SUPPLIER);

  const [updateSupplierMutation, { loading: updating }] = useMutation<{
    updateSupplier: SupplierMutationPayload;
  }>(UPDATE_SUPPLIER);

  const [deleteSupplierMutation, { loading: deleting }] = useMutation<{
    deleteSupplier: SupplierMutationPayload;
  }>(DELETE_SUPPLIER);

  const createSupplier = async (input: CreateSupplierInput) => {
    const { data } = await createSupplierMutation({ variables: { input } });
    invalidate();
    return data?.createSupplier;
  };

  const updateSupplier = async (input: UpdateSupplierInput) => {
    const { data } = await updateSupplierMutation({ variables: { input } });
    invalidate();
    return data?.updateSupplier;
  };

  const deleteSupplier = async (id: number) => {
    const { data } = await deleteSupplierMutation({ variables: { id } });
    invalidate();
    return data?.deleteSupplier;
  };

  return {
    createSupplier,
    updateSupplier,
    deleteSupplier,
    creating,
    updating,
    deleting,
  };
}
