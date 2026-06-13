import { gql } from '@apollo/client';

// ════════════════════════════════════════════════════════════════
//  QUERIES
// ════════════════════════════════════════════════════════════════

export const GET_SERVICES = gql`
  query GetServices($activeOnly: Boolean!) {
    services(activeOnly: $activeOnly) {
      serviceID
      serviceName
      defaultPrice
      category
      description
      isActive
    }
  }
`;

export const GET_SERVICES_BY_CATEGORY = gql`
  query GetServicesByCategory {
    servicesByCategory {
      category
      services {
        serviceID
        serviceName
        defaultPrice
        category
        description
        isActive
      }
    }
  }
`;

 

// ════════════════════════════════════════════════════════════════
//  MUTATIONS
// ════════════════════════════════════════════════════════════════

export const CREATE_SERVICE = gql`
  mutation CreateService($input: CreateServiceInput!) {
    createService(input: $input) {
      serviceID
      success
      message
    }
  }
`;

export const UPDATE_SERVICE = gql`
  mutation UpdateService($input: UpdateServiceInput!) {
    updateService(input: $input) {
      serviceID
      success
      message
    }
  }
`;

export const DELETE_SERVICE = gql`
  mutation DeleteService($serviceId: Int!) {
    deleteService(serviceId: $serviceId) {
      serviceID
      success
      message
    }
  }
`;export const GET_SERVICE_CATEGORIES = gql`
  query GetServiceCategories {
    serviceCategories {
      categoryID
      categoryName
    }
  }
`;