import { gql } from "@apollo/client";

// ─────────────────────────────────────────────
//  Fragments
// ─────────────────────────────────────────────

export const EMPLOYEE_LIST_FRAGMENT = gql`
  fragment EmployeeListFields on EmployeeListDto {
    employeeID
    fullName
    jobTitle
    branchID
    branchName
    hireDate
    isActive
  }
`;

export const EMPLOYEE_DETAIL_FRAGMENT = gql`
  fragment EmployeeDetailFields on EmployeeDto {
    employeeID
    userID
    firstName
    lastName
    fullName
    jobTitle
    hireDate
    salary
    branchID
    branchName
    createdAt
    isActive
  }
`;

export const DROPDOWN_FRAGMENT = gql`
  fragment DropdownFields on DropdownItem {
    value
    label
  }
`;

// ─────────────────────────────────────────────
//  Queries
// ─────────────────────────────────────────────

export const GET_EMPLOYEES = gql`
  query GetEmployees($filter: EmployeeFilterInput!) {
    employees(filter: $filter) {
      items {
        ...EmployeeListFields
      }
      totalCount
      page
      pageSize
      totalPages
    }
  }
  ${EMPLOYEE_LIST_FRAGMENT}
`;

export const GET_EMPLOYEE_BY_ID = gql`
  query GetEmployeeById($employeeId: Int!) {
    employeeById(employeeId: $employeeId) {
      ...EmployeeDetailFields
    }
  }
  ${EMPLOYEE_DETAIL_FRAGMENT}
`;

export const GET_BRANCHES_DROPDOWN = gql`
  query GetBranchesDropdown {
    branchesDropdown {
      ...DropdownFields
    }
  }
  ${DROPDOWN_FRAGMENT}
`;

// ─────────────────────────────────────────────
//  Mutations
// ─────────────────────────────────────────────

export const CREATE_EMPLOYEE = gql`
  mutation CreateEmployee($input: CreateEmployeeInput!) {
    createEmployee(input: $input) {
      ...EmployeeDetailFields
    }
  }
  ${EMPLOYEE_DETAIL_FRAGMENT}
`;

export const UPDATE_EMPLOYEE = gql`
  mutation UpdateEmployee($input: UpdateEmployeeInput!) {
    updateEmployee(input: $input) {
      ...EmployeeDetailFields
    }
  }
  ${EMPLOYEE_DETAIL_FRAGMENT}
`;

export const DELETE_EMPLOYEE = gql`
  mutation DeleteEmployee($employeeId: Int!) {
    deleteEmployee(employeeId: $employeeId)
  }
`;

export const TOGGLE_EMPLOYEE_STATUS = gql`
  mutation ToggleEmployeeStatus($employeeId: Int!) {
    toggleEmployeeStatus(employeeId: $employeeId)
  }
`;