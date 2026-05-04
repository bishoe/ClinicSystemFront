import { gql } from '@apollo/client';

// Queries
export const GET_ALL_RESERVATIONS_STATUSES = gql`
  query  {
    allReservationsStatuses {
      statusID
      statusName
      createdBy
      createdAt
     

    }
  }
`;

export const GET_RESERVATIONS_STATUSES_BY_ID = gql`
  query GetReservationsStatusesByID($statusID: Int!) {
    getReservationsStatusesByID(statusID: $statusID) {
      statusID
      statusName
      createdBy
      createdAt

    }
  }
`;

// Mutations
export const CREATE_RESERVATIONS_STATUSES = gql`
  mutation createReservationsStatuses($statusName: String!,$createdBy: Int!
) {
    createReservationsStatuses(statusName: $statusName,createdBy :$createdBy
) {
      statusID
      statusName
      createdBy

    }
  }
`;

export const UPDATE_RESERVATIONS_STATUSES = gql`
  mutation UpdateReservationsStatuses($statusID: Int!, $statusName: String!$updatedBy:Int!
) {
    updateReservationsStatuses(statusID: $statusID, statusName: $statusName,updatedBy:$updatedBy
) {
      statusID
      statusName
      updatedBy
    }
  }
`;

export const DELETE_RESERVATIONS_STATUSES = gql`
  mutation DeleteReservationsStatuses($statusID: Int!) {
    deleteReservationsStatuses(statusID: $statusID)
  }
`;
