// src/apollo/operations.ts
import { gql } from "@apollo/client";

// ════════════════════════════════════════════════════════════════
//  SERVICES QUERIES
// ════════════════════════════════════════════════════════════════
export const GET_SERVICES = gql`
  query GetServices($activeOnly: Boolean!) {
    services(activeOnly: $activeOnly) {
      serviceID
      serviceName
      defaultPrice
      category
      description
      isActive
    }
  }
`;

export const GET_SERVICES_BY_CATEGORY = gql`
  query GetServicesByCategory {
    servicesByCategory {
      category
      services {
        serviceID
        serviceName
        defaultPrice
        category
        isActive
      }
    }
  }
`;

export const GET_SERVICE_CATEGORIES = gql`
  query GetServiceCategories {
    serviceCategories
  }
`;

// ════════════════════════════════════════════════════════════════
//  INVOICES QUERIES
// ════════════════════════════════════════════════════════════════
export const GET_INVOICES = gql`
  query GetInvoices($filter: InvoiceFilterInput!) {
    invoices(filter: $filter) {
      items {
        invoiceID
        patientID
        patientName
        phoneNumber
        invoiceDate
        totalAmount
        discountAmount
        paidAmount
        remainingAmount
        status
        paymentMethod
        itemsCount
      }
      totalCount
      page
      pageSize
      totalPages
    }
  }
`;

export const GET_INVOICE_BY_ID = gql`
  query GetInvoiceById($invoiceId: Int!) {
    invoiceById(invoiceId: $invoiceId) {
      invoiceID
      patientID
      patientName
      phoneNumber
      address
      appointmentID
      invoiceDate
      dueDate
      totalAmount
      discountAmount
      paidAmount
      remainingAmount
      status
      paymentMethod
      notes
      createdAt
      items {
        invoiceItemID
        serviceID
        description
        quantity
        unitPrice
        lineTotal
      }
    }
  }
`;

export const GET_PATIENT_INVOICES = gql`
  query GetPatientInvoices($patientId: Int!, $page: Int!, $pageSize: Int!) {
    patientInvoices(patientId: $patientId, page: $page, pageSize: $pageSize) {
      items {
        invoiceID
        patientID
        patientName
        phoneNumber
        invoiceDate
        totalAmount
        discountAmount
        paidAmount
        remainingAmount
        status
        paymentMethod
        itemsCount
      }
      totalCount
      totalPages
    }
  }
`;

// ════════════════════════════════════════════════════════════════
//  EXPENSES QUERIES
// // ════════════════════════════════════════════════════════════════
// export const GET_EXPENSES = gql`
//   query GetExpenses($filter: ExpenseFilterInput!) {
//     expenses(filter: $filter) {
//       items {
//         expenseID
//         title
//         amount
//         category
//         expenseDate
//         notes
//         branchName
//       }
//       totalCount
//       page
//       pageSize
//       totalPages
//     }
//   }
// `;

// export const GET_EXPENSE_CATEGORIES = gql`
//   query GetExpenseCategories {
//     expenseCategories
//   }
// `;

// ════════════════════════════════════════════════════════════════
//  REPORTS QUERIES
// ════════════════════════════════════════════════════════════════
export const GET_FINANCIAL_SUMMARY = gql`
  query GetFinancialSummary($fromDate: DateTime!, $toDate: DateTime!) {
    financialSummary(fromDate: $fromDate, toDate: $toDate) {
      fromDate toDate
      totalRevenue totalCollected totalPending
      totalExpenses netProfit
      invoicesCount paidInvoicesCount pendingInvoicesCount
      revenueByService { serviceName category count totalAmount }
      expenseByCategory { category count totalAmount }
    }
  }
`;

export const GET_TODAY_SUMMARY = gql`
  query GetTodaySummary {
    todaySummary {
      totalRevenue totalCollected totalPending
      totalExpenses netProfit
      invoicesCount paidInvoicesCount pendingInvoicesCount
    }
  }
`;

export const GET_DAILY_REVENUE = gql`
  query GetDailyRevenue($fromDate: DateTime!, $toDate: DateTime!) {
    dailyRevenue(fromDate: $fromDate, toDate: $toDate) {
      date revenue expenses invoicesCount
    }
  }
`;

// ════════════════════════════════════════════════════════════════
//  SERVICES MUTATIONS
// ════════════════════════════════════════════════════════════════
export const CREATE_SERVICE = gql`
  mutation CreateService($input: CreateServiceInput!) {
    createService(input: $input) {
      serviceID success message
    }
  }
`;

export const UPDATE_SERVICE = gql`
  mutation UpdateService($input: UpdateServiceInput!) {
    updateService(input: $input) {
      serviceID success message
    }
  }
`;

export const DELETE_SERVICE = gql`
  mutation DeleteService($serviceId: Int!) {
    deleteService(serviceId: $serviceId) {
      serviceID success message
    }
  }
`;

// ════════════════════════════════════════════════════════════════
//  INVOICES MUTATIONS
// ════════════════════════════════════════════════════════════════
export const CREATE_INVOICE = gql`
  mutation CreateInvoice($input: CreateInvoiceInput!) {
    createInvoice(input: $input) {
      invoiceID success message
    }
  }
`;

export const UPDATE_INVOICE_PAYMENT = gql`
  mutation UpdateInvoicePayment($input: UpdateInvoicePaymentInput!) {
    updateInvoicePayment(input: $input) {
      invoiceID success message
    }
  }
`;

export const CANCEL_INVOICE = gql`
  mutation CancelInvoice($input: CancelInvoiceInput!) {
    cancelInvoice(input: $input) {
      invoiceID success message
    }
  }
`;

// ════════════════════════════════════════════════════════════════
//  EXPENSES MUTATIONS
// ════════════════════════════════════════════════════════════════
 

 
 