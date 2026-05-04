import { gql } from '@apollo/client';

// Query to get all employees
export const GET_ALL_EMPLOYEES = gql`
  query{
    allEmployees {
      employeeID
      fullName
       hireDate
      phone
      email
      createdBy
      updatedBy
      branchID
      branchName
    }
  }
`;
//GetAllEmployees
// Query to get an employee by ID
export const GET_EMPLOYEE_BY_ID = gql`
   query employeeById($employeeId: Int!, $branchId: Int!) {
    employeeById(employeeId: $employeeId, branchId: $branchId) {
      employeeID
      fullName
      hireDate
      phone
      email
      createdBy
      updatedBy
      branchID
      branchName
    }
  }
`;


// Mutation to add a new employee
export const ADD_EMPLOYEE = gql`
  mutation AddEmployee(
    $fullName: String!,
    $hireDate: DateTime!,
    $phone: String!,
    $email: String!,
    $createdBy: Int!,
    $branchId: Int!
  ) {
    addEmployee(
      fullName: $fullName,
      hireDate: $hireDate,
      phone: $phone,
      email: $email,
      createdBy: $createdBy,
      branchId: $branchId
    )
  }
`;

// ✅ تعديل UPDATE_EMPLOYEE - إضافة $branchId
export const UPDATE_EMPLOYEE = gql`
  mutation UpdateEmployee(
    $employeeId: Int!,
    $fullName: String!,
    $hireDate: DateTime!,
    $phone: String!,
    $email: String!,
    $branchId: Int!
  ) {
    updateEmployee(
      employeeId: $employeeId,
      fullName: $fullName,
      hireDate: $hireDate,
      phone: $phone,
      email: $email,
      branchId: $branchId
    )
  }
`;


// Mutation to delete an employee
export const DELETE_EMPLOYEE = gql`
  mutation DeleteEmployee($employeeID: Int!) {
    deleteEmployee(employeeID: $employeeID)
  }
`;
