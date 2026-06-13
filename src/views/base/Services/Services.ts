// ════════════════════════════════════════════════════════════════
//  Services — TypeScript Types
// ════════════════════════════════════════════════════════════════

export interface ServiceListDto {
  serviceID: number;
  serviceName: string;
  defaultPrice: number;
  category?: string | null;
  description?: string | null;
  isActive: boolean;
}

export interface ServicesByCategoryDto {
  category: string;
  services: ServiceListDto[];
}

export interface CreateServiceInput {
  serviceName: string;
  defaultPrice: number;
  category?: string | null;
  description?: string | null;
}

export interface UpdateServiceInput {
  serviceID: number;
  serviceName: string;
  defaultPrice: number;
  category?: string | null;
  description?: string | null;
  isActive: boolean;
}

export interface ServiceMutationPayload {
  serviceID: number;
  success: boolean;
  message: string;
}

export interface ServiceFilterState {
  search: string;
  category: string;
  activeOnly: boolean;
}export interface ServiceCategoryDto {
  categoryID: number;
  categoryName: string;
}