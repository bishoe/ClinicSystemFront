import { gql } from "@apollo/client";

// Query to get all vendors
export const GET_ALL_VENDORS = gql`
  query {
    vendors {
      vendorID
      vendorName
      vendorContactName
      vendorEmail
      vendorPhoneNumber
      vendorAddress
      vendorCity
      vendorState
      vendorCountry
      vendorPostalCode
    }
  }
`;

// Mutation to add a new vendor
export const ADD_VENDOR = gql`
  mutation AddVendor(
    $vendorName: String!
    $vendorContactName: String!
    $vendorEmail: String!
    $vendorPhoneNumber: String!
    $vendorAddress: String!
    $vendorCity: String!
    $vendorState: String!
    $vendorCountry: String!
    $vendorPostalCode: String!
    $createdBy: Int!
  ) {
    addVendor(
      vendorName: $vendorName
      vendorContactName: $vendorContactName
      vendorEmail: $vendorEmail
      vendorPhoneNumber: $vendorPhoneNumber
      vendorAddress: $vendorAddress
      vendorCity: $vendorCity
      vendorState: $vendorState
      vendorCountry: $vendorCountry
      vendorPostalCode: $vendorPostalCode
      createdBy: $createdBy
    ) {
      vendorID
      vendorName
    }
  }
`;

// // Mutation to update an existing vendor
// export const UPDATE_VENDOR = gql`
//   mutation UpdateVendor(
//     $vendorID: Int!
//     $vendorName: String!
//     $vendorContactName: String!
//     $vendorEmail: String!
//     $vendorPhoneNumber: String!
//     $vendorAddress: String!
//     $vendorCity: String!
//     $vendorState: String!
//     $vendorCountry: String!
//     $vendorPostalCode: String!
//   ) {
//     updateVendor(
//       vendorID: $vendorID
//       vendorName: $vendorName
//       vendorContactName: $vendorContactName
//       vendorEmail: $vendorEmail
//       vendorPhoneNumber: $vendorPhoneNumber
//       vendorAddress: $vendorAddress
//       vendorCity: $vendorCity
//       vendorState: $vendorState
//       vendorCountry: $vendorCountry
//       vendorPostalCode: $vendorPostalCode
//     ) {
//       vendorID
//       vendorName
//     }
//   }
// `;
// في ملف vendorsQueries.ts
// يجب تحديث هذا الاستعلام
export const UPDATE_VENDOR = gql`
  mutation UpdateVendor(
    $vendorId: Int!
    $vendorName: String!
    $vendorContactName: String!
    $vendorEmail: String!
    $vendorPhoneNumber: String!
    $vendorAddress: String!
    $vendorCity: String!
    $vendorState: String!
    $vendorCountry: String!
    $vendorPostalCode: String!,$updatedBy:Int!
  ) {
    updateVendor(
      vendorId: $vendorId
      vendorName: $vendorName
      vendorContactName: $vendorContactName
      vendorEmail: $vendorEmail
      vendorPhoneNumber: $vendorPhoneNumber
      vendorAddress: $vendorAddress
      vendorCity: $vendorCity
      vendorState: $vendorState
      vendorCountry: $vendorCountry
      vendorPostalCode: $vendorPostalCode
      updatedBy:$updatedBy
    ) {
      vendorID
      vendorName
    }
  }
`;
// Mutation to delete a vendor
export const DELETE_VENDOR = gql`
  mutation DeleteVendor($vendorID: Int!) {
    deleteVendor(vendorID: $vendorID)
  }
`;
