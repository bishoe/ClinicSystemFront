import { gql } from "@apollo/client";

export const SHIFT_FIELDS = gql`
  fragment ShiftFields on ShiftDto {
    shiftID
    employeeID
    employeeName
    clinicID
    clinicName
    userID
    startTime
    endTime
    isActive
    durationHours
    status
  }
`;

export const GET_MY_ACTIVE_SHIFT = gql`
  ${SHIFT_FIELDS}
  query GetMyActiveShift {
    myActiveShift {
      ...ShiftFields
    }
  }
`;

export const GET_SHIFTS = gql`
  ${SHIFT_FIELDS}
  query GetShifts($filter: ShiftFilterInput!) {
    shifts(filter: $filter) {
      items { ...ShiftFields }
      totalCount
      page
      pageSize
      totalPages
    }
  }
`;

export const GET_SHIFT_BY_ID = gql`
  ${SHIFT_FIELDS}
  query GetShiftById($id: Int!) {
    shiftById(id: $id) {
      ...ShiftFields
    }
  }
`;

export const START_SHIFT = gql`
  ${SHIFT_FIELDS}
  mutation StartShift($input: StartShiftInput!) {
    startShift(input: $input) {
      success
      errors
      shift { ...ShiftFields }
    }
  }
`;

export const END_SHIFT = gql`
  ${SHIFT_FIELDS}
  mutation EndShift($input: EndShiftInput!) {
    endShift(input: $input) {
      success
      errors
      shift { ...ShiftFields }
    }
  }
`;

export const END_MY_SHIFT = gql`
  ${SHIFT_FIELDS}
  mutation EndMyShift {
    endMyShift {
      success
      errors
      shift { ...ShiftFields }
    }
  }
`;
