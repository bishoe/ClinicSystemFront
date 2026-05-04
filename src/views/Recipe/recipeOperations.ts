import { gql } from '@apollo/client';

export const GET_PRODUCTS = gql`
  query GetProducts($searchName: String, $pageNumber: Int, $pageSize: Int) {
    productsWithComponents(
      searchName: $searchName
      pageNumber: $pageNumber
      pageSize: $pageSize
    ) {
      totalRecords
      items {
        productID
        productName
        price
        preparationTime
      }
    }
  }
`;

export const GET_PRODUCT_DETAILS = gql`
  query GetProductDetails($productId: Int!) {
    productFullDetails(productId: $productId) {
      productID
      productName
      preparationTime
      productComponents {
        componentID
        componentName
        quantity
        unit
      }
    }
  }
`;

export const UPDATE_PREP_TIME = gql`
  mutation UpdatePrepTime($productId: Int!, $preparationTime: Int!) {
    updatePreparationTime(productId: $productId, preparationTime: $preparationTime)
  }
`;

export const UPSERT_COMPONENT = gql`
  mutation UpsertComponent($input: ComponentInput!) {
    upsertProductComponent(input: $input) {
      componentID
      componentName
      quantity
      unit
    }
  }
`;

export const DELETE_COMPONENT = gql`
  mutation DeleteComponent($componentId: Int!) {
    deleteProductComponent(componentId: $componentId)
  }
`;
