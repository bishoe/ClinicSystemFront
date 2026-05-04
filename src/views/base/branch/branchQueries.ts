import { gql } from "@apollo/client";

// استعلام العرض والبحث والبيجينج
export const GET_BRANCHES_ADVANCED = gql`
  query GetBranches($first: Int, $after: String, $where: BranchesFilterInput) {
    branches(first: $first, after: $after, where: $where, order: [{ branchID: DESC }]) {
      nodes {
        branchID
        branchName
        location
        phone
        isActive
        createdAt
      }
      pageInfo {
        hasNextPage
        endCursor
        hasPreviousPage
        startCursor
      }
      totalCount
    }
  }
`;
export const DELETE_BRANCH = gql`
  mutation DeleteBranch($id: Int!) {
    deleteBranch(branchId: $id)
  }
`;
export const GET_ALL_BRANCHES = gql`
  query GetAllBranches {
    allBranchesList {
      branchID
      branchName
      createdAt
      createdBy
      isActive
      location
      phone
      updatedAt
      updatedBy
    }
  }
`;

// ميوتشن الإضافة
export const CREATE_BRANCH = gql`
  mutation CreateBranch($name: String!, $location: String, $phone: String, $createdBy: Int!) {
    createBranch(branchName: $name, location: $location, phone: $phone, createdBy: $createdBy) {
      branchID
      branchName
    }
  }
`;

// ميوتشن التعديل
export const UPDATE_BRANCH = gql`
  mutation UpdateBranch($id: Int!, $name: String, $location: String, $phone: String, $isActive: Boolean) {
    updateBranch(branchId: $id, branchName: $name, location: $location, phone: $phone, isActive: $isActive) {
      branchID
      branchName
      isActive
    }
  }
`;