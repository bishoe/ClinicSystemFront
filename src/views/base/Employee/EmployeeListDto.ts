// ─────────────────────────────────────────────
//  Employee Types & Interfaces
// ─────────────────────────────────────────────

export interface EmployeeListDto {
  employeeID: number;
  fullName: string;
  jobTitle: string;
  branchID: number | null;
  branchName: string | null;
  hireDate: string;
  isActive: boolean;
}

export interface EmployeeDto {
  employeeID: number;
  userID: number | null;
  firstName: string;
  lastName: string;
  fullName: string;
  jobTitle: string;
  hireDate: string;
  salary: number | null;
  branchID: number | null;
  branchName: string | null;
  createdAt: string;
  isActive: boolean;
}

export interface PaginatedEmployees {
  items: EmployeeListDto[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface EmployeeFilterInput {
  searchTerm?: string;
  branchID?: number | null;
  isActive?: boolean | null;
  page: number;
  pageSize: number;
}

export interface CreateEmployeeInput {
  firstName: string;
  lastName: string;
  jobTitle: string;
  hireDate: string;
  salary?: number | null;
  branchID?: number | null;
  userID?: number | null;
}

export interface UpdateEmployeeInput {
  employeeID: number;
  firstName?: string;
  lastName?: string;
  jobTitle?: string;
  hireDate?: string;
  salary?: number | null;
  branchID?: number | null;
}

export interface DropdownItem {
  value: string;
  label: string;
}