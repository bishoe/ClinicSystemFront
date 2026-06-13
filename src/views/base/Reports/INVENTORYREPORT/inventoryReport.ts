// src/graphql/queries/inventoryReport.ts
import { gql } from '@apollo/client';

export const GET_INVENTORY_REPORT = gql`
  query GetInventoryReport($filter: InventoryReportFilterInput) {
    inventoryReport(filter: $filter) {
      items {
        itemID
        itemName
        description
        quantity
        unitPrice
        totalValue
        supplierID
        supplierName
        isLowStock
        isActive
      }
      totalCount
      pageNumber
      pageSize
      totalPages
      grandTotalValue
      lowStockCount
    }
  }
`;
export const GET_SUPPLIERS_LIST = gql`
   query GetSuppliersList($filter: SupplierFilterInput!) {
    suppliers(filter: $filter) {
      items {
        supplierID
        supplierName
      }
      totalCount
    }
  }
`;

  



