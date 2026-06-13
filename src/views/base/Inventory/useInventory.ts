import { useQuery, useMutation, useApolloClient } from '@apollo/client';
import { useCallback } from 'react';
import { AdjustQuantityInput, CreateInventoryItemInput, InventoryFilterInput, InventoryItemDto, InventoryItemMutationPayload, InventorySummaryDto, PagedResult, UpdateInventoryItemInput } from './Inventory.types';
import { ADJUST_INVENTORY_QUANTITY, CREATE_INVENTORY_ITEM, DELETE_INVENTORY_ITEM, GET_INVENTORY_ITEM, GET_INVENTORY_ITEMS, GET_INVENTORY_SUMMARY, GET_LOW_STOCK_ITEMS, UPDATE_INVENTORY_ITEM } from './inventory';
 
// ════════════════════════════════════════════════════════════════
//  useInventoryItems — Paginated list with filtering
// ════════════════════════════════════════════════════════════════
export function useInventoryItems(filter: InventoryFilterInput) {
  const { data, loading, error, refetch } = useQuery<{
    inventoryItems: PagedResult<InventoryItemDto>;
  }>(GET_INVENTORY_ITEMS, {
    variables: { filter },
    notifyOnNetworkStatusChange: true,
  });

  return {
    items: data?.inventoryItems?.items ?? [],
    totalCount: data?.inventoryItems?.totalCount ?? 0,
    totalPages: data?.inventoryItems?.totalPages ?? 0,
    loading,
    error,
    refetch,
  };
}

// ════════════════════════════════════════════════════════════════
//  useInventoryItem — Single item detail
// ════════════════════════════════════════════════════════════════
export function useInventoryItem(id: number) {
  const { data, loading, error } = useQuery<{
    inventoryItem: InventoryItemDto | null;
  }>(GET_INVENTORY_ITEM, {
    variables: { id },
    skip: id <= 0,
  });

  return {
    item: data?.inventoryItem ?? null,
    loading,
    error,
  };
}

// ════════════════════════════════════════════════════════════════
//  useLowStockItems — Low-stock shortcut
// ════════════════════════════════════════════════════════════════
export function useLowStockItems(page = 1, pageSize = 20) {
  const { data, loading, error, refetch } = useQuery<{
    lowStockItems: PagedResult<InventoryItemDto>;
  }>(GET_LOW_STOCK_ITEMS, { variables: { page, pageSize } });

  return {
    items: data?.lowStockItems?.items ?? [],
    totalCount: data?.lowStockItems?.totalCount ?? 0,
    loading,
    error,
    refetch,
  };
}

// ════════════════════════════════════════════════════════════════
//  useInventorySummary — Dashboard KPIs
// ════════════════════════════════════════════════════════════════
export function useInventorySummary() {
  const { data, loading, error, refetch } = useQuery<{
    inventorySummary: InventorySummaryDto;
  }>(GET_INVENTORY_SUMMARY);

  return {
    summary: data?.inventorySummary ?? null,
    loading,
    error,
    refetch,
  };
}

// ════════════════════════════════════════════════════════════════
//  useInventoryMutations — CRUD + AdjustQuantity
// ════════════════════════════════════════════════════════════════
export function useInventoryMutations() {
  const client = useApolloClient();

  const invalidate = useCallback(() => {
    client.refetchQueries({
      include: ['GetInventoryItems', 'GetInventorySummary', 'GetLowStockItems'],
    });
  }, [client]);

  const [createItemMutation, { loading: creating }] = useMutation<{
    createInventoryItem: InventoryItemMutationPayload;
  }>(CREATE_INVENTORY_ITEM);

  const [updateItemMutation, { loading: updating }] = useMutation<{
    updateInventoryItem: InventoryItemMutationPayload;
  }>(UPDATE_INVENTORY_ITEM);

  const [adjustQuantityMutation, { loading: adjusting }] = useMutation<{
    adjustInventoryQuantity: InventoryItemMutationPayload;
  }>(ADJUST_INVENTORY_QUANTITY);

  const [deleteItemMutation, { loading: deleting }] = useMutation<{
    deleteInventoryItem: InventoryItemMutationPayload;
  }>(DELETE_INVENTORY_ITEM);

  const createItem = async (input: CreateInventoryItemInput) => {
    const { data } = await createItemMutation({ variables: { input } });
    invalidate();
    return data?.createInventoryItem;
  };

  const updateItem = async (input: UpdateInventoryItemInput) => {
    const { data } = await updateItemMutation({ variables: { input } });
    invalidate();
    return data?.updateInventoryItem;
  };

  const adjustQuantity = async (input: AdjustQuantityInput) => {
    const { data } = await adjustQuantityMutation({ variables: { input } });
    invalidate();
    return data?.adjustInventoryQuantity;
  };

  const deleteItem = async (id: number) => {
    const { data } = await deleteItemMutation({ variables: { id } });
    invalidate();
    return data?.deleteInventoryItem;
  };

  return {
    createItem,
    updateItem,
    adjustQuantity,
    deleteItem,
    creating,
    updating,
    adjusting,
    deleting,
  };
}
