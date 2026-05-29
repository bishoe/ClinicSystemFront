import { gql } from "@apollo/client";

export const GET_SHIFT_SETTINGS = gql`
  query GetShiftSettings {
    shiftSettings {
      shiftDurationHours
      shiftWarnBeforeMinutes
      autoStartShift
      autoEndShift
      autoLogoutOnShiftEnd
    }
  }
`;

export const UPDATE_SHIFT_SETTINGS = gql`
  mutation UpdateShiftSettings($input: UpdateShiftSettingsInput!) {
    updateShiftSettings(input: $input) {
      success
      errors
      settings {
        shiftDurationHours
        shiftWarnBeforeMinutes
        autoStartShift
        autoEndShift
        autoLogoutOnShiftEnd
      }
    }
  }
`;
