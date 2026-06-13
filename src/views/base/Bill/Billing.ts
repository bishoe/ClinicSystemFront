// src/types/billing.ts

// ════════════════════════════════════════════════════════════════
//  SERVICES
// ════════════════════════════════════════════════════════════════
export interface ServiceListDto {
  serviceID:    number;
  serviceName:  string;
  defaultPrice: number;
  category:     string | null;
  description:  string | null;
  isActive:     boolean;
}

export interface ServicesByCategoryDto {
  category: string;
  services: ServiceListDto[];
}

export interface CreateServiceInput {
  serviceName:  string;
  defaultPrice: number;
  category:     string | null;
  description:  string | null;
}

export interface UpdateServiceInput extends CreateServiceInput {
  serviceID: number;
  isActive:  boolean;
}

// ════════════════════════════════════════════════════════════════
//  INVOICES
// ════════════════════════════════════════════════════════════════
export interface InvoiceListDto {
  invoiceID:       number;
  patientID:       number;
  patientName:     string;
  phoneNumber:     string | null;
  invoiceDate:     string;
  totalAmount:     number;
  discountAmount:  number;
  paidAmount:      number;
  remainingAmount: number;
  status:          InvoiceStatus;
  paymentMethod:   PaymentMethod | null;
  itemsCount:      number;
}

export interface InvoiceItemDto {
  invoiceItemID: number;
  serviceID:     number | null;
  description:   string;
  quantity:      number;
  unitPrice:     number;
  lineTotal:     number;
}

export interface InvoiceDetailDto extends Omit<InvoiceListDto, "itemsCount"> {
  address:        string | null;
  appointmentID:  number | null;
  dueDate:        string;
  notes:          string | null;
  createdAt:      string;
  items:          InvoiceItemDto[];
}

export interface CreateInvoiceItemInput {
  serviceID:   number | null;
  description: string;
  quantity:    number;
  unitPrice:   number;
}

export interface CreateInvoiceInput {
  patientID:      number;
  appointmentID:  number | null;
  dueDate:        string | null;
  discountAmount: number;
  paymentMethod:  PaymentMethod | null;
  notes:          string | null;
  items:          CreateInvoiceItemInput[];
}

export interface UpdateInvoicePaymentInput {
  invoiceID:     number;
  paidAmount:    number;
  paymentMethod: PaymentMethod;
  notes:         string | null;
    referenceNumber: string | null;  // ← ضيف دي

}

export interface CancelInvoiceInput {
  invoiceID: number;
  reason:    string | null;
}

export interface InvoiceFilterInput {
  fromDate?:     string;
  toDate?:       string;
  status?:       InvoiceStatus;
  paymentMethod?: PaymentMethod;
  patientID?:    number;
  search?:       string;
  page:          number;
  pageSize:      number;
}

// ════════════════════════════════════════════════════════════════
//  EXPENSES
// ════════════════════════════════════════════════════════════════
export interface ExpenseListDto {
  expenseID:   number;
  title:       string;
  amount:      number;
  category:    string | null;
  expenseDate: string;
  notes:       string | null;
  branchName:  string | null;
}

export interface CreateExpenseInput {
  title:       string;
  amount:      number;
  category:    string | null;
  expenseDate: string;
  notes:       string | null;
  branchID:    number | null;
}

export interface UpdateExpenseInput extends CreateExpenseInput {
  expenseID: number;
}

export interface ExpenseFilterInput {
  fromDate?:  string;
  toDate?:    string;
  category?:  string;
  branchID?:  number;
  search?:    string;
  page:       number;
  pageSize:   number;
}

// ════════════════════════════════════════════════════════════════
//  REPORTS
// ════════════════════════════════════════════════════════════════
export interface RevenueByServiceDto {
  serviceName: string;
  category:    string | null;
  count:       number;
  totalAmount: number;
}

export interface ExpenseByCategoryDto {
  category:    string;
  count:       number;
  totalAmount: number;
}

export interface FinancialSummaryDto {
  fromDate:              string;
  toDate:                string;
  totalRevenue:          number;
  totalCollected:        number;
  totalPending:          number;
  totalExpenses:         number;
  netProfit:             number;
  invoicesCount:         number;
  paidInvoicesCount:     number;
  pendingInvoicesCount:  number;
  revenueByService:      RevenueByServiceDto[];
  expenseByCategory:     ExpenseByCategoryDto[];
}

export interface DailyRevenueDto {
  date:          string;
  revenue:       number;
  expenses:      number;
  invoicesCount: number;
}

// ════════════════════════════════════════════════════════════════
//  SHARED
// ════════════════════════════════════════════════════════════════
export interface PagedResult<T> {
  items:      T[];
  totalCount: number;
  page:       number;
  pageSize:   number;
  totalPages: number;
}

export interface MutationPayload {
  success: boolean;
  message: string;
}

// ════════════════════════════════════════════════════════════════
//  ENUMS
// ════════════════════════════════════════════════════════════════
export type InvoiceStatus  = "Pending" | "Paid" | "PartiallyPaid" | "Cancelled";
export type PaymentMethod  = "Cash" | "Card" | "Transfer" | "Mixed";