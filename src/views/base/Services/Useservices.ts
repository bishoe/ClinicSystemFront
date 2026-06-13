import { useQuery, useMutation, useApolloClient } from '@apollo/client';
import { useCallback } from 'react';
import { CreateServiceInput, ServiceCategoryDto, ServiceListDto, ServiceMutationPayload, UpdateServiceInput } from './Services';
import { CREATE_SERVICE, DELETE_SERVICE, GET_SERVICE_CATEGORIES, GET_SERVICES, GET_SERVICES_BY_CATEGORY, UPDATE_SERVICE } from './Servicesquery';
 
 

// ════════════════════════════════════════════════════════════════
//  useServices
// ════════════════════════════════════════════════════════════════
export function useServices(activeOnly = true) {
  const { data, loading, error, refetch } = useQuery<{
    services: ServiceListDto[];
  }>(GET_SERVICES, {
    variables: { activeOnly },
    notifyOnNetworkStatusChange: true,
  });

  return {
    services: data?.services ?? [],
    loading,
    error,
    refetch,
  };
}

// ════════════════════════════════════════════════════════════════
//  useServicesByCategory
// ════════════════════════════════════════════════════════════════
export function useServicesByCategory() {
  const { data, loading, error } = useQuery<{
    servicesByCategory: { category: string; services: ServiceListDto[] }[];
  }>(GET_SERVICES_BY_CATEGORY);

  return {
    categories: data?.servicesByCategory ?? [],
    loading,
    error,
  };
}

// ════════════════════════════════════════════════════════════════
//  useServiceCategories
// ════════════════════════════════════════════════════════════════
 
// ════════════════════════════════════════════════════════════════
//  useServiceMutations
// ════════════════════════════════════════════════════════════════
export function useServiceMutations() {
  const client = useApolloClient();

  const invalidate = useCallback(() => {
    client.refetchQueries({
      include: ['GetServices', 'GetServicesByCategory'],
    });
  }, [client]);

  const [createServiceMutation, { loading: creating }] = useMutation<{
    createService: ServiceMutationPayload;
  }>(CREATE_SERVICE);

  const [updateServiceMutation, { loading: updating }] = useMutation<{
    updateService: ServiceMutationPayload;
  }>(UPDATE_SERVICE);

  const [deleteServiceMutation, { loading: deleting }] = useMutation<{
    deleteService: ServiceMutationPayload;
  }>(DELETE_SERVICE);

  const createService = async (input: CreateServiceInput) => {
    const { data } = await createServiceMutation({ variables: { input } });
    invalidate();
    return data?.createService;
  };

  const updateService = async (input: UpdateServiceInput) => {
    const { data } = await updateServiceMutation({ variables: { input } });
    invalidate();
    return data?.updateService;
  };

  const deleteService = async (serviceId: number) => {
    const { data } = await deleteServiceMutation({ variables: { serviceId } });
    invalidate();
    return data?.deleteService;
  };

  return { createService, updateService, deleteService, creating, updating, deleting };
}
 
export function useServiceCategories() {
  const { data } = useQuery<{ serviceCategories: ServiceCategoryDto[] }>(
    GET_SERVICE_CATEGORIES
  );
  return data?.serviceCategories ?? [];
}