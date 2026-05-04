 
import { gql } from "@apollo/client";

 
export const LOGIN_MUTATION = gql`
  mutation Login($username: String!, $password: String!) {
    login(username: $username, password: $password) {
      token
      permissions
      user {
        userId
        username
        email
        fullName
        branchId
        employeeId
        RoleId  
      }
    }
  }
`;
// graphql/users.ts
export const GET_USERS = gql`
  query GetUsers {
    users {
      userId        
      username
      email
      fullName
      isActive
      RoleId  
    }
  }
`;

export const CREATE_USER = gql`
  mutation CreateUser($input: CreateUserInput!) {
    createUser(input: $input) {
      userID
      username
      email
      fullName
    }
  }
`;

export const UPDATE_USER = gql`
  mutation UpdateUser($id: Int!, $input: UpdateUserInput!) {
    updateUser(id: $id, input: $input) {
      userID
      email
      fullName
      isActive
    }
  }
`;

export const DELETE_USER = gql`
  mutation DeleteUser($id: Int!) {
    deleteUser(id: $id)
  }
`;