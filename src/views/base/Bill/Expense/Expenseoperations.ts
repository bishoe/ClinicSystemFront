import { gql } from "@apollo/client";

// ════════════════════════════════════════════════════════════════
//  Fragments
// ════════════════════════════════════════════════════════════════

export const EXPENSE_TYPE_FIELDS = gql`
  fragment ExpenseTypeFields on ExpenseTypeDto {
    expenseTypeID
    title
    category
    description
    isActive
    expenseCount
  }
`;

export const EXPENSE_FIELDS = gql`
  fragment ExpenseFields on ExpenseDto {
    expenseID
    expenseTypeID
    expenseTypeTitle
    expenseTypeCategory
    amount
    expenseDate
    employeeID
    employeeName
    branchID
    branchName
    notes
    receiptPath
    createdAt
  }
`;

// ════════════════════════════════════════════════════════════════
//  Queries
// ════════════════════════════════════════════════════════════════

export const GET_EXPENSE_TYPES = gql`
  ${EXPENSE_TYPE_FIELDS}
  query GetExpenseTypes($activeOnly: Boolean!) {
    expenseTypes(activeOnly: $activeOnly) {
      ...ExpenseTypeFields
    }
  }
`;

export const GET_EXPENSE_TYPES_BY_CATEGORY = gql`
  query GetExpenseTypesByCategory {
    expenseTypesByCategory {
      category
      types {
        expenseTypeID
        title
        isActive
        expenseCount
      }
    }
  }
`;

export const GET_EXPENSES = gql`
  ${EXPENSE_FIELDS}
  query GetExpenses($filter: ExpenseFilterInput!) {
    expenses(filter: $filter) {
      items { ...ExpenseFields }
      totalCount
      page
      pageSize
      totalPages
      hasNext
      hasPrev
    }
  }
`;

export const GET_EXPENSE = gql`
  ${EXPENSE_FIELDS}
  query GetExpense($id: Int!) {
    expense(id: $id) { ...ExpenseFields }
  }
`;

// Expenseoperations.ts — رجّع DateTime!
export const GET_EXPENSE_SUMMARY = gql`
  query GetExpenseSummary($fromDate: DateTime!, $toDate: DateTime!, $branchId: Int) {
    expenseSummary(fromDate: $fromDate, toDate: $toDate, branchId: $branchId) {
      totalAmount
      totalCount
      byType   { expenseTypeID title category count totalAmount }
      byCategory { category count totalAmount }
    }
  }
`;

export const GET_CURRENT_MONTH_EXPENSES = gql`
  query GetCurrentMonthExpenses($branchId: Int) {
    currentMonthExpenses(branchId: $branchId) {
      totalAmount
      totalCount
      byCategory { category count totalAmount }
    }
  }
`;

// ════════════════════════════════════════════════════════════════
//  Mutations
// ════════════════════════════════════════════════════════════════

export const CREATE_EXPENSE_TYPE = gql`
  mutation CreateExpenseType($input: CreateExpenseTypeInput!) {
    createExpenseType(input: $input) {
      expenseTypeID success message
    }
  }
`;

export const UPDATE_EXPENSE_TYPE = gql`
  mutation UpdateExpenseType($input: UpdateExpenseTypeInput!) {
    updateExpenseType(input: $input) {
      expenseTypeID success message
    }
  }
`;

export const DELETE_EXPENSE_TYPE = gql`
  mutation DeleteExpenseType($id: Int!) {
    deleteExpenseType(id: $id) {
      expenseTypeID success message
    }
  }
`;

export const CREATE_EXPENSE = gql`
  mutation CreateExpense($input: CreateExpenseInput!) {
    createExpense(input: $input) {
      expenseID success message
    }
  }
`;

export const UPDATE_EXPENSE = gql`
  mutation UpdateExpense($input: UpdateExpenseInput!) {
    updateExpense(input: $input) {
      expenseID success message
    }
  }
`;

export const DELETE_EXPENSE = gql`
  mutation DeleteExpense($id: Int!) {
    deleteExpense(id: $id) {
      expenseID success message
    }
  }
`;