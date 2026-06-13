import { gql } from '@apollo/client';

// ════════════════════════════════════════════════════════════════
//  INVENTORY ITEM FRAGMENTS
// ════════════════════════════════════════════════════════════════

export const INVENTORY_ITEM_FRAGMENT = gql`
  fragment InventoryItemFields on InventoryItemDto {
    itemID
    itemName
    description
    quantity
    unitPrice
    totalValue
    supplierID
    supplierName
    isActive
    isLowStock
    createdAt
  }
`;

// ════════════════════════════════════════════════════════════════
//  INVENTORY ITEM QUERIES
// ════════════════════════════════════════════════════════════════

export const GET_INVENTORY_ITEMS = gql`
  query GetInventoryItems($filter: InventoryFilterInput!) {
    inventoryItems(filter: $filter) {
      items {
        itemID
        itemName
        description
        quantity
        unitPrice
        totalValue
        supplierID
        supplierName
        isActive
        isLowStock
        createdAt
      }
      totalCount
      page
      pageSize
      totalPages
    }
  }
`;

export const GET_INVENTORY_ITEM = gql`
  query GetInventoryItem($id: Int!) {
    inventoryItem(id: $id) {
      itemID
      itemName
      description
      quantity
      unitPrice
      totalValue
      supplierID
      supplierName
      isActive
      isLowStock
      createdAt
    }
  }
`;

export const GET_LOW_STOCK_ITEMS = gql`
  query GetLowStockItems($page: Int!, $pageSize: Int!) {
    lowStockItems(page: $page, pageSize: $pageSize) {
      items {
        itemID
        itemName
        description
        quantity
        unitPrice
        totalValue
        supplierID
        supplierName
        isActive
        isLowStock
        createdAt
      }
      totalCount
      page
      pageSize
      totalPages
    }
  }
`;

export const GET_INVENTORY_SUMMARY = gql`
  query GetInventorySummary {
    inventorySummary {
      totalItems
      activeItems
      lowStockItems
      totalInventoryValue
      totalSuppliers
      lowStockList {
        itemID
        itemName
        quantity
        supplierName
        supplierPhone
      }
    }
  }
`;

// ════════════════════════════════════════════════════════════════
//  INVENTORY ITEM MUTATIONS
// ════════════════════════════════════════════════════════════════

export const CREATE_INVENTORY_ITEM = gql`
  mutation CreateInventoryItem($input: CreateInventoryItemInput!) {
    createInventoryItem(input: $input) {
      itemID
      success
      message
    }
  }
`;

export const UPDATE_INVENTORY_ITEM = gql`
  mutation UpdateInventoryItem($input: UpdateInventoryItemInput!) {
    updateInventoryItem(input: $input) {
      itemID
      success
      message
    }
  }
`;

export const ADJUST_INVENTORY_QUANTITY = gql`
  mutation AdjustInventoryQuantity($input: AdjustQuantityInput!) {
    adjustInventoryQuantity(input: $input) {
      itemID
      success
      message
      newQuantity
    }
  }
`;

export const DELETE_INVENTORY_ITEM = gql`
  mutation DeleteInventoryItem($id: Int!) {
    deleteInventoryItem(id: $id) {
      itemID
      success
      message
    }
  }
`;

// ════════════════════════════════════════════════════════════════
//  SUPPLIER QUERIES
// ════════════════════════════════════════════════════════════════

export const GET_SUPPLIERS = gql`
  query GetSuppliers($filter: SupplierFilterInput!) {
    suppliers(filter: $filter) {
      items {
        supplierID
        supplierName
        contactPerson
        contactEmail
        contactPhone
        address
        isActive
        itemsCount
      }
      totalCount
      page
      pageSize
      totalPages
    }
  }
`;

export const GET_ACTIVE_SUPPLIERS = gql`
  query GetActiveSuppliers {
    activeSuppliers {
      supplierID
      supplierName
      contactPerson
      contactEmail
      contactPhone
      address
      isActive
      itemsCount
    }
  }
`;

export const GET_SUPPLIER = gql`
  query GetSupplier($id: Int!) {
    supplier(id: $id) {
      supplierID
      supplierName
      contactPerson
      contactEmail
      contactPhone
      address
      isActive
      createdAt
      items {
        itemID
        itemName
        description
        quantity
        unitPrice
        totalValue
        isActive
        isLowStock
        createdAt
      }
    }
  }
`;

// ════════════════════════════════════════════════════════════════
//  SUPPLIER MUTATIONS
// ════════════════════════════════════════════════════════════════

export const CREATE_SUPPLIER = gql`
  mutation CreateSupplier($input: CreateSupplierInput!) {
    createSupplier(input: $input) {
      supplierID
      success
      message
    }
  }
`;

export const UPDATE_SUPPLIER = gql`
  mutation UpdateSupplier($input: UpdateSupplierInput!) {
    updateSupplier(input: $input) {
      supplierID
      success
      message
    }
  }
`;

export const DELETE_SUPPLIER = gql`
  mutation DeleteSupplier($id: Int!) {
    deleteSupplier(id: $id) {
      supplierID
      success
      message
    }
  }
`;
