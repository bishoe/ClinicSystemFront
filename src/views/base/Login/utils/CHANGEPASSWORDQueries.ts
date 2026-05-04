 
import { gql } from "@apollo/client";

export const CHANGE_PASSWORD = gql`
  mutation ChangePassword(
    $userId: Int!
    $currentPassword: String!
    $newPassword: String!
  ) {
    changePassword(
      userId: $userId
      currentPassword: $currentPassword
      newPassword: $newPassword
    )
  }
`;
