// ════════════════════════════════════════════════════════════════
//  TypeScript Types — mirroring C# DTOs
// ════════════════════════════════════════════════════════════════

// ── Inventory Item ───────────────────────────────────────────────
export interface InventoryItemDto {
  itemID: number;
  itemName: string;
  description?: string | null;
  quantity: number;
  unitPrice: number;
  totalValue: number;
  supplierID?: number | null;
  supplierName?: string | null;
  isActive: boolean;
  isLowStock: boolean;
  createdAt: string;
}

export interface CreateInventoryItemInput {
  itemName: string;
  description?: string | null;
  quantity: number;
  unitPrice: number;
  supplierID?: number | null;
  lowStockThreshold?: number;
}

export interface UpdateInventoryItemInput {
  itemID: number;
  itemName: string;
  description?: string | null;
  quantity: number;
  unitPrice: number;
  supplierID?: number | null;
  isActive: boolean;
  lowStockThreshold?: number;
}

export interface AdjustQuantityInput {
  itemID: number;
  delta: number;
  reason: string;
}

export interface InventoryFilterInput {
  search?: string | null;
  supplierID?: number | null;
  isActive?: boolean | null;
  lowStockOnly?: boolean | null;
  page?: number;
  pageSize?: number;
}

// ── Supplier ─────────────────────────────────────────────────────
export interface SupplierListDto {
  supplierID: number;
  supplierName: string;
  contactPerson?: string | null;
  contactEmail?: string | null;
  contactPhone?: string | null;
  address?: string | null;
  isActive: boolean;
  itemsCount: number;
}

export interface SupplierDetailDto extends SupplierListDto {
  createdAt: string;
  items: InventoryItemDto[];
}

export interface CreateSupplierInput {
  supplierName: string;
  contactPerson?: string | null;
  contactEmail?: string | null;
  contactPhone?: string | null;
  address?: string | null;
}

export interface UpdateSupplierInput {
  supplierID: number;
  supplierName: string;
  contactPerson?: string | null;
  contactEmail?: string | null;
  contactPhone?: string | null;
  address?: string | null;
  isActive: boolean;
}

export interface SupplierFilterInput {
  search?: string | null;
  isActive?: boolean | null;
  page?: number;
  pageSize?: number;
}

// ── Summary & Paged ──────────────────────────────────────────────
export interface LowStockItemDto {
  itemID: number;
  itemName: string;
  quantity: number;
  supplierName?: string | null;
  supplierPhone?: string | null;
}

export interface InventorySummaryDto {
  totalItems: number;
  activeItems: number;
  lowStockItems: number;
  totalInventoryValue: number;
  totalSuppliers: number;
  lowStockList: LowStockItemDto[];
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// ── Mutation Payloads ────────────────────────────────────────────
export interface InventoryItemMutationPayload {
  itemID: number;
  success: boolean;
  message: string;
  newQuantity?: number | null;
}

export interface SupplierMutationPayload {
  supplierID: number;
  success: boolean;
  message: string;
}