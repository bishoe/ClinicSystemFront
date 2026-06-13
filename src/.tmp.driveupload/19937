// src/types/inventory.ts
export interface InventoryItem {
  itemID: number;
  itemName: string;
  description: string | null;
  quantity: number;
  unitPrice: number;
  totalValue: number;
  supplierID: number | null;
  supplierName: string | null;
  isLowStock: boolean;
  isActive: boolean;
}

export interface InventoryReportResult {
  items: InventoryItem[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  grandTotalValue: number;
  lowStockCount: number;
}

export interface InventoryReportFilterInput {
  supplierID?: number | null;
  minPrice?: number | null;
  maxPrice?: number | null;
  lowStockThreshold?: number;
  pageNumber?: number;
  pageSize?: number;
}

export interface GetInventoryReportResponse {
  inventoryReport: InventoryReportResult;
}

export interface GetInventoryReportVariables {
  filter?: InventoryReportFilterInput;
}
export interface SupplierOption {
  supplierID: number;
  supplierName: string;
}

export interface SuppliersResponse {
  suppliers: {
    items: SupplierOption[];
    totalCount: number;
  };
}

export interface SupplierFilterInput {
  search?: string;
  isActive?: boolean;
  page: number;
  pageSize: number;
}