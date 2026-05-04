import { gql } from '@apollo/client';

export const GET_CRITICAL_STOCK_ALERTS = gql`
  query GetCriticalStockAlerts {
    criticalStockAlerts {
      productID
      productName
      currentQuantity
      minQuantity
      alertLevel
    }
  }
`;

export const GET_DASHBOARD_KPIS_TODAY = gql`
  query GetDashboardKPIsToday {
    dashboardKPIsToday {
      totalBills
      totalSales
      averageBill
      minBill
      maxBill
      totalTaxes
      totalTransactionFees
    }
  }
`;

export const GET_LOW_STOCK_PRODUCTS = gql`
  query GetLowStockProducts {
    lowStockProducts {
      productID
      productName
      currentQuantity
      minQuantity
    }
  }
`;

export const GET_ORDERS_BY_DAY_FILTERED = gql`
  query GetOrdersByDayFiltered($fromDate: DateTime!, $toDate: DateTime!, $branchID: Int, $shiftID: Int) {
    ordersByDayFiltered(fromDate: $fromDate, toDate: $toDate, branchID: $branchID, shiftID: $shiftID) {
      orderDay
      totalOrders
    }
  }
`;

export const GET_ORDERS_BY_HOUR_FILTERED = gql`
  query GetOrdersByHourFiltered($fromDate: DateTime!, $toDate: DateTime!, $branchID: Int, $shiftID: Int) {
    ordersByHourFiltered(fromDate: $fromDate, toDate: $toDate, branchID: $branchID, shiftID: $shiftID) {
      orderHour
      totalOrders
    }
  }
`;

export const GET_SALES_BY_DAY_FILTERED = gql`
  query GetSalesByDayFiltered($fromDate: DateTime!, $toDate: DateTime!, $branchID: Int, $shiftID: Int) {
    salesByDayFiltered(fromDate: $fromDate, toDate: $toDate, branchID: $branchID, shiftID: $shiftID) {
      saleDate
      totalBills
      totalSales
    }
  }
`;

export const GET_TOP_PRODUCTS_FILTERED = gql`
  query GetTopProductsFiltered($fromDate: DateTime!, $toDate: DateTime!, $branchID: Int, $shiftID: Int, $topN: Int!) {
    topProductsFiltered(fromDate: $fromDate, toDate: $toDate, branchID: $branchID, shiftID: $shiftID, topN: $topN) {
      productID
      productName
      totalQuantity
    }
  }
`;

export const GET_TOP_SELLING_PRODUCTS = gql`
  query GetTopSellingProducts {
    topSellingProducts {
      productID
      productName
      totalQuantity
      totalSales
    }
  }
`;
