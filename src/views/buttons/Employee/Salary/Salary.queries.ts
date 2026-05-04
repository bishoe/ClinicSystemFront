// import { gql } from "@apollo/client";

// // ─── Queries ──────────────────────────────────────────────────────────────────

// export const GET_SALARY_STRUCTURE = gql`
//   query GetSalaryStructure($employeeId: Int) {
//     salaryStructure(employeeId: $employeeId) {
//       salaryStructureID
//       employeeID
//       employeeName
//       branchName
//       basicSalary
//       housingAllowance
//       transportAllowance
//       mealAllowance
//       otherAllowances
//       totalSalary
//       effectiveDate
//     }
//   }
// `;

// export const GET_MONTHLY_SALARIES = gql`
//   query GetMonthlySalaries($month: Int!, $year: Int!, $employeeId: Int) {
//     monthlySalaries(month: $month, year: $year, employeeId: $employeeId) {
//       salaryID
//       employeeID
//       employeeName
//       branchName
//       salaryMonth
//       salaryYear
//       basicSalary
//       totalAllowances
//       overtimePay
//       bonusAmount
//       deductionAbsence
//       deductionLate
//       deductionAdvance
//       deductionOther
//       grossSalary
//       totalDeductions
//       netSalary
//       status
//       notes
//       approvedAt
//       paidAt
//       createdAt
//     }
//   }
// `;

// // ─── Mutations ────────────────────────────────────────────────────────────────

// export const UPSERT_SALARY_STRUCTURE = gql`
//   mutation UpsertSalaryStructure(
//     $employeeId: Int!,
//     $basicSalary: Decimal!,
//     $housingAllowance: Decimal,
//     $transportAllowance: Decimal,
//     $mealAllowance: Decimal,
//     $otherAllowances: Decimal,
//     $effectiveDate: DateTime
//   ) {
//     upsertSalaryStructure(
//       employeeId: $employeeId,
//       basicSalary: $basicSalary,
//       housingAllowance: $housingAllowance,
//       transportAllowance: $transportAllowance,
//       mealAllowance: $mealAllowance,
//       otherAllowances: $otherAllowances,
//       effectiveDate: $effectiveDate
//     )
//   }
// `;

// export const GENERATE_MONTHLY_SALARY = gql`
//   mutation GenerateMonthlySalary($employeeId: Int!, $month: Int!, $year: Int!) {
//     generateMonthlySalary(employeeId: $employeeId, month: $month, year: $year)
//   }
// `;

// export const APPROVE_SALARY = gql`
//   mutation ApproveSalary($salaryId: Int!) {
//     approveSalary(salaryId: $salaryId)
//   }
// `;

// export const MARK_SALARY_PAID = gql`
//   mutation MarkSalaryPaid($salaryId: Int!) {
//     markSalaryPaid(salaryId: $salaryId)
//   }
// `;

// export const ADD_OVERTIME = gql`
//   mutation AddOvertime(
//     $employeeId: Int!,
//     $overtimeDate: DateTime!,
//     $hours: Decimal!,
//     $hourlyRate: Decimal!,
//     $approvedBy: Int,
//     $notes: String
//   ) {
//     addOvertime(
//       employeeId: $employeeId,
//       overtimeDate: $overtimeDate,
//       hours: $hours,
//       hourlyRate: $hourlyRate,
//       approvedBy: $approvedBy,
//       notes: $notes
//     )
//   }
// `;

// export const ADD_SALARY_ADVANCE = gql`
//   mutation AddSalaryAdvance(
//     $employeeId: Int!,
//     $amount: Decimal!,
//     $deductMonths: Int,
//     $notes: String
//   ) {
//     addSalaryAdvance(
//       employeeId: $employeeId,
//       amount: $amount,
//       deductMonths: $deductMonths,
//       notes: $notes
//     )
//   }
// `;
import { gql } from "@apollo/client";

export const GET_SALARY_STRUCTURE = gql`
  query GetSalaryStructure($employeeId: Int) {
    salaryStructure(employeeId: $employeeId) {
      salaryStructureID employeeID employeeName branchName
      basicSalary housingAllowance transportAllowance
      mealAllowance otherAllowances totalSalary effectiveDate
    }
  }
`;

export const GET_MONTHLY_SALARIES = gql`
  query GetMonthlySalaries($month: Int!, $year: Int!, $employeeId: Int) {
    monthlySalaries(month: $month, year: $year, employeeId: $employeeId) {
      salaryID employeeID employeeName branchName
      salaryMonth salaryYear basicSalary totalAllowances
      overtimePay bonusAmount deductionAbsence deductionLate
      deductionAdvance deductionOther grossSalary totalDeductions
      netSalary status notes approvedAt paidAt createdAt
    }
  }
`;

export const GET_OVERTIME_RECORDS = gql`
  query GetOvertimeRecords($employeeId: Int, $month: Int, $year: Int) {
    overtimeRecords(employeeId: $employeeId, month: $month, year: $year) {
      overtimeID employeeID employeeName branchName
      overtimeDate hours hourlyRate totalAmount approvedBy notes createdAt
    }
  }
`;

export const GET_SALARY_DEDUCTIONS = gql`
  query GetSalaryDeductions($salaryId: Int, $month: Int, $year: Int) {
    salaryDeductions(salaryId: $salaryId, month: $month, year: $year) {
      deductionID salaryID deductionType amount description createdAt
      employeeID employeeName branchName salaryMonth salaryYear
    }
  }
`;

export const GET_SALARY_ADVANCES = gql`
  query GetSalaryAdvances($employeeId: Int, $status: String) {
    salaryAdvances(employeeId: $employeeId, status: $status) {
      advanceID employeeID employeeName branchName
      amount requestDate deductMonths monthlyDeduction
      remainingAmount status notes approvedAt createdAt
    }
  }
`;

export const UPSERT_SALARY_STRUCTURE = gql`
  mutation UpsertSalaryStructure(
    $employeeId: Int!, $basicSalary: Decimal!,
    $housingAllowance: Decimal, $transportAllowance: Decimal,
    $mealAllowance: Decimal, $otherAllowances: Decimal, $effectiveDate: DateTime
  ) {
    upsertSalaryStructure(employeeId: $employeeId, basicSalary: $basicSalary,
      housingAllowance: $housingAllowance, transportAllowance: $transportAllowance,
      mealAllowance: $mealAllowance, otherAllowances: $otherAllowances,
      effectiveDate: $effectiveDate)
  }
`;

export const GENERATE_MONTHLY_SALARY = gql`
  mutation GenerateMonthlySalary($employeeId: Int!, $month: Int!, $year: Int!) {
    generateMonthlySalary(employeeId: $employeeId, month: $month, year: $year)
  }
`;

export const UPDATE_MONTHLY_SALARY = gql`
  mutation UpdateMonthlySalary(
    $salaryId: Int!, $overtimePay: Decimal, $bonusAmount: Decimal,
    $deductionAbsence: Decimal, $deductionLate: Decimal,
    $deductionAdvance: Decimal, $deductionOther: Decimal, $notes: String
  ) {
    updateMonthlySalary(salaryId: $salaryId, overtimePay: $overtimePay,
      bonusAmount: $bonusAmount, deductionAbsence: $deductionAbsence,
      deductionLate: $deductionLate, deductionAdvance: $deductionAdvance,
      deductionOther: $deductionOther, notes: $notes)
  }
`;

export const APPROVE_SALARY   = gql`mutation ApproveSalary($salaryId: Int!)   { approveSalary(salaryId: $salaryId) }`;
export const MARK_SALARY_PAID = gql`mutation MarkSalaryPaid($salaryId: Int!)  { markSalaryPaid(salaryId: $salaryId) }`;

export const ADD_OVERTIME     = gql`
  mutation AddOvertime($employeeId: Int!, $overtimeDate: DateTime!, $hours: Decimal!, $hourlyRate: Decimal!, $approvedBy: Int, $notes: String) {
    addOvertime(employeeId: $employeeId, overtimeDate: $overtimeDate, hours: $hours, hourlyRate: $hourlyRate, approvedBy: $approvedBy, notes: $notes)
  }
`;
export const DELETE_OVERTIME  = gql`mutation DeleteOvertime($overtimeId: Int!) { deleteOvertime(overtimeId: $overtimeId) }`;

export const ADD_DEDUCTION    = gql`
  mutation AddSalaryDeduction($salaryId: Int!, $deductionType: String!, $amount: Decimal!, $description: String) {
    addSalaryDeduction(salaryId: $salaryId, deductionType: $deductionType, amount: $amount, description: $description)
  }
`;
export const UPDATE_DEDUCTION = gql`
  mutation UpdateSalaryDeduction($deductionId: Int!, $deductionType: String, $amount: Decimal, $description: String) {
    updateSalaryDeduction(deductionId: $deductionId, deductionType: $deductionType, amount: $amount, description: $description)
  }
`;
export const DELETE_DEDUCTION = gql`mutation DeleteSalaryDeduction($deductionId: Int!) { deleteSalaryDeduction(deductionId: $deductionId) }`;

export const ADD_ADVANCE      = gql`
  mutation AddSalaryAdvance($employeeId: Int!, $amount: Decimal!, $deductMonths: Int, $notes: String) {
    addSalaryAdvance(employeeId: $employeeId, amount: $amount, deductMonths: $deductMonths, notes: $notes)
  }
`;
export const APPROVE_ADVANCE  = gql`mutation ApproveSalaryAdvance($advanceId: Int!) { approveSalaryAdvance(advanceId: $advanceId) }`;
export const REJECT_ADVANCE   = gql`mutation RejectSalaryAdvance($advanceId: Int!)  { rejectSalaryAdvance(advanceId: $advanceId) }`;
export const UPDATE_ADVANCE   = gql`
  mutation UpdateSalaryAdvance($advanceId: Int!, $amount: Decimal, $deductMonths: Int, $notes: String) {
    updateSalaryAdvance(advanceId: $advanceId, amount: $amount, deductMonths: $deductMonths, notes: $notes)
  }
`;
export const DELETE_ADVANCE   = gql`mutation DeleteSalaryAdvance($advanceId: Int!)  { deleteSalaryAdvance(advanceId: $advanceId) }`;
