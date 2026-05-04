import { gql } from '@apollo/client';

// GraphQL Query: Get all reservations
export const GET_ALL_RESERVATIONS = gql`
  query GetAllReservations {
    allReservations {
      reservationID
      customerID
      tableID
      reservationDate
      statusID
      name
      tableNumber
      statusName
      createdBy
     createdAt
    }
  }
`;

// GraphQL Query: Get reservation by ID
export const GET_RESERVATION_BY_ID = gql`
  query GETreservationById($reservationId: Int!) {
    reservationById(reservationId: $reservationId) {
      reservationID
      customerID
      tableID
      reservationDate
      statusID
      name
      tableNumber
      createdBy
     createdAt
    }
  }
`;
 // GraphQL Mutation: Create a new reservation
export const CREATE_RESERVATION = gql`
  mutation addReservation(
    $customerId: Int!
    $reservationDate: DateTime!
    $statusID: Int!
    $tableId: Int!
    $createdBy:Int!
  ) {
    addReservation(
      customerId: $customerId
      reservationDate: $reservationDate
      statusID: $statusID
      tableId: $tableId
      createdBy:$createdBy
    ) {
      customerID
      reservationDate
      reservationID
      statusID
      tableID
      createdBy
    }
  }
`;


// GraphQL Mutation: Update a reservation
export const UPDATE_RESERVATION = gql`
  mutation UpdateReservation(
  $reservationId :Int! 
  $customerId: Int!
    $reservationDate: DateTime!
    $statusID: Int!
    $tableId: Int!) {
    updateReservation(
    reservationId: $reservationId, 
customerId :$customerId,
    reservationDate:$reservationDate,
    statusID:$statusID,
    tableId:$tableId,

    ) {
      reservationID
      customerID
      tableID
      reservationDate
      statusID
    }
  }
`;

// GraphQL Mutation: Delete a reservation
export const DELETE_RESERVATION = gql`
  mutation DeleteReservation($id: Int!) {
    deleteReservation(id: $id) {
      success
      message
    }
  }
`;

