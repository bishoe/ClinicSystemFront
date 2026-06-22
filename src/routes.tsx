 
import React from 'react'
   
 import UserManager from './views/base/Login/UserManager'
import CreateUserPage from './views/base/Login/CreateUser/CreateUserPage'
import HasPermission from './views/base/Login/HasPermission/HasPermission'
 import BranchesPage from './views/base/branch/BranchesPage'
import RolesPage from './views/base/Login/Roles/RolesManagement'
import PermissionsPage from './views/base/Permissions/Permissionspage'   
 import { Permissions } from './views/base/Login/auth/permissions'
 import { LoginPage } from './views/base/Login/Login'
import ClinicsPage from './views/base/clinic/ClinicsPage'
import AppointmentTypesPage from './views/base/appointmentType/AppointmentTypesPage'
import PatientsPage from './views/base/patient/PatientsPage'
import DoctorsPage from './views/base/Doctor/DoctorsPage'
import EmployeesPage from './views/base/Employee/Employeespage'
import AppointmentsPage from './views/base/appointment/AppointmentsPage'
import ShiftsPage from './views/base/Shifts/ShiftsPage'
import ShiftSettingsPage from './views/base/Shifts/ShiftSettingsPage'
import AttendancePage from './views/base/ATTENDANCE/AttendancePage'
import MedicalRecordsPage from './views/base/medicalRecords/MedicalRecordsPage'
  
import TreatmentPlans from './views/treatmentPlans/TreatmentPlans'
 import MedicalAttachmentsPage from './views/base/VisitDetails/MedicalAttachments/MedicalAttachmentsPage'
import TreatmentPlansPage from './views/base/VisitDetails/TreatmentPlansPage/TreatmentPlansPage'
import PatientRecordsDashboard from './views/base/PatientVisit/PatientRecordsDashboard'
import CreatePatientVisit from './views/base/PatientVisit/CreatePatientVisit'
import StandardTreatmentPlans from './views/base/PatientVisit/StandardTreatmentPlans'
import PatientHistoryPage from './views/base/PatientVisit/Patienthistory/Patienthistorypage'
import Invoicespage from './views/base/Bill/Invoicespage'
import ExpensesPage from './views/base/Bill/Expense/Expensespage'
import InventoryPage from './views/base/Inventory/InventoryPage'
import InventoryDashboard from './views/base/Inventory/InventoryDashboard'
import SuppliersPage from './views/base/Suppliers/SuppliersPage'
import ServicesPage from './views/base/Services/Servicespage'
import AccountStatementPage from './views/base/Reports/AccountStatementPage'
import RevenueReportPage from './views/base/Reports/RevenueReportPage/RevenueReportPage'
import DebtReportPage from './views/base/Reports/Debtreportpage'
import ExpenseReport from './views/base/Reports/ExpenseReport/ExpenseReport'
import MostRequestedServices from './views/base/Reports/TopServices/MostRequestedServices'
import NewPatientsReport from './views/base/Reports/NewPatients/NewPatientsReport'
import InactivePatientsReport from './views/base/Reports/InactivePatients/InactivePatientsReport'
import DailyWeeklyAppointmentsReport from './views/base/Reports/AppointmentsReport/DailyWeeklyAppointmentsReport'
import CancellationReport from './views/base/Reports/CancellationReport/CancellationReport'
import DoctorUtilizationReport from './views/base/Reports/DoctorUtilization/DoctorUtilizationReport'
import PatientProfilePage from './views/base/Reports/Patientprofile/Patientprofilepage'
import TreatmentPlansReport from './views/base/Reports/treatmentPlanReport/TreatmentPlansReport'
import InBodyTrackingPage from './views/base/Reports/InBodyTracking/InBodyTrackingPage'
import MostPrescribedDrugs from './views/base/Reports/MostPrescribedDrugs/MostPrescribedDrugs'
import EmployeeAttendanceReport from './views/base/Reports/EmployeeAttendanceReport/EmployeeAttendanceReport'
import EmployeeShiftsReport from './views/base/Reports/EmployeeShiftsReport/EmployeeShiftsReport'
import InventoryReportPage from './views/base/Reports/INVENTORYREPORT/InventoryReportPage'
 
// #region Lazy-loaded components;
const Dashboard = React.lazy(() => import('./views/dashboard/Dashboard'))
const Colors = React.lazy(() => import('./views/theme/colors/Colors'))
const Accordion = React.lazy(() => import('./views/base/accordion/Accordion'))
const Breadcrumbs = React.lazy(() => import('./views/base/breadcrumbs/Breadcrumbs'))
const Cards = React.lazy(() => import('./views/base/cards/Cards'))
const Carousels = React.lazy(() => import('./views/base/carousels/Carousels'))
const Collapses = React.lazy(() => import('./views/base/collapses/Collapses'))
 const Navs = React.lazy(() => import('./views/base/navs/Navs'))
const Paginations = React.lazy(() => import('./views/base/paginations/Paginations'))
// const Placeholders = React.lazy(() => import('./views/base/placeholders/Placeholders'))
const Popovers = React.lazy(() => import('./views/base/popovers/Popovers'))
const Progress = React.lazy(() => import('./views/base/progress/Progress'))
const Spinners = React.lazy(() => import('./views/base/spinners/Spinners'))
const Tabs = React.lazy(() => import('./views/base/tabs/Tabs'))
const Tooltips = React.lazy(() => import('./views/base/tooltips/Tooltips'))
const Buttons = React.lazy(() => import('./views/buttons/buttons/Buttons'))
const ButtonGroups = React.lazy(() => import('./views/buttons/button-groups/ButtonGroups'))
const Dropdowns = React.lazy(() => import('./views/buttons/dropdowns/Dropdowns'))
const ChecksRadios = React.lazy(() => import('./views/forms/checks-radios/ChecksRadios'))
const FloatingLabels = React.lazy(() => import('./views/forms/floating-labels/FloatingLabels'))
// const FormControl = React.lazy(() => import('./views/forms/form-control/FormControl'))
// const InputGroup = React.lazy(() => import('./views/forms/input-group/InputGroup'))
const Layout = React.lazy(() => import('./views/forms/layout/Layout'))
const Range = React.lazy(() => import('./views/forms/range/Range'))
const Select = React.lazy(() => import('./views/forms/select/Select'))
const Validation = React.lazy(() => import('./views/forms/validation/Validation'))

const Charts = React.lazy(() => import('./views/charts/Charts'))

// Icons

// Notifications
const Alerts = React.lazy(() => import('./views/notifications/alerts/Alerts'))
const Badges = React.lazy(() => import('./views/notifications/badges/Badges'))
const Modals = React.lazy(() => import('./views/notifications/modals/Modals'))
const Toasts = React.lazy(() => import('./views/notifications/toasts/Toasts'))
//#endregion
const Widgets = React.lazy(() => import('./views/widgets/Widgets'))
interface RouteItem {
  path: string;
  name?: string;
  exact?: boolean;
  element?: React.ElementType;
  permission?: string;
}

// const routes: RouteItem[] = [
//   { path: '/', exact: true, name: 'Home' },
//   { path: '/dashboard', name: 'Dashboard', element: Dashboard },

 
//   // ── No-permission pages ───────────────────────────────────────────────────
//   { path: '/base/LoginPage', name: 'تسجيل الدخول', element: LoginPage },
//  { path: '/base/patient-records', name: 'Patient Records', element: PatientRecordsDashboard },
// { path: '/base/create-visit', name: 'Create Visit', element: CreatePatientVisit },
// { path: '/patient-records/create-visit', name: 'Create Visit', element: CreatePatientVisit },

// { path: '/base/InventoryPage', name: 'InventoryPage', element: InventoryPage },
// { path: '/base/InventoryDashboard', name: 'InventoryDashboard', element: InventoryDashboard },
// { path: '/base/SuppliersPage', name: 'SuppliersPage', element: SuppliersPage },
// { path: '/base/AccountStatementPage', name: 'AccountStatementPage', element: AccountStatementPage },
// { path: '/base/RevenueReportPage', name: 'RevenueReportPage', element: RevenueReportPage },


// { path: '/base/DebtReportPage', name: 'DebtReportPage', element: DebtReportPage },

// { path: '/base/ExpenseReport', name: 'ExpenseReport', element: ExpenseReport },
// { path: '/base/MostRequestedServices', name: 'MostRequestedServices', element: MostRequestedServices },
// { path: '/base/InventoryReportPage', name: 'InventoryReportPage', element: InventoryReportPage },


 
// { path: '/base/NewPatientsReport', name: 'NewPatientsReport', element: NewPatientsReport },

// { path: '/base/InactivePatientsReport', name: 'InactivePatientsReport', element: InactivePatientsReport },

// { path: '/base/DailyWeeklyAppointmentsReport', name: 'DailyWeeklyAppointmentsReport', element: DailyWeeklyAppointmentsReport },

// { path: '/base/CancellationReport', name: 'CancellationReport', element: CancellationReport },

// { path: '/base/DoctorUtilizationReport', name: 'DoctorUtilizationReport', element: DoctorUtilizationReport },

// { path: '/base/PatientProfilePage', name: 'PatientProfilePage', element: PatientProfilePage },

// { path: '/base/TreatmentPlansReport', name: 'TreatmentPlansReport', element: TreatmentPlansReport },

// { path: '/base/InBodyTrackingPage', name: 'InBodyTrackingPage', element: InBodyTrackingPage },

// { path: '/base/MostPrescribedDrugs', name: 'MostPrescribedDrugs', element: MostPrescribedDrugs },

// { path: '/base/EmployeeAttendanceReport', name: 'EmployeeAttendanceReport', element: EmployeeAttendanceReport },

// { path: '/base/EmployeeShiftsReport', name: 'EmployeeShiftsReport', element: EmployeeShiftsReport },





// { path: '/base/PatientHistoryPage', name: 'PatientHistoryPage', element: PatientHistoryPage },
 
// { path: '/base/standard-plans', name: 'Standard Plans', element: StandardTreatmentPlans },
//   { 
//   path: '/base/UserManager', 
//   element: UserManager,
//   permission: Permissions.Users.View 
// },
// { 
//   path: '/base/CreateUserPage', 
//   element: CreateUserPage,
//   permission: Permissions.Users.Create 
// },
// { 
//   path: '/base/RolesPage', 
//   element: RolesPage,
//   permission: Permissions.Roles.View        // ← أضف
// },
// { 
//   path: '/base/PermissionsPage', 
//   element: PermissionsPage,
//   permission: Permissions.Roles.View        // ← أضف
// },
// { 
//   path: '/base/BranchesPage', 
//   element: BranchesPage,
//   permission: Permissions.Branches.View     // ← محتاج تضيف في DB
// },
// { 
//   path: '/base/ClinicsPage', 
//   element: ClinicsPage,
//   permission: Permissions.Clinics.View      // ← محتاج تضيف في DB
// },
// { 
//   path: '/base/AppointmentTypesPage', 
//   element: AppointmentTypesPage,
//   permission: Permissions.Appointments.View 
// },
// { 
//   path: '/base/PatientsPage', 
//   element: PatientsPage,
//   permission: Permissions.Patients.View 
// },
// { 
//   path: '/base/DoctorsPage', 
//   element: DoctorsPage,
//   // permission: Permissions.Patients.View 
// },
// { 
//   path: '/base/EmployeesPage', 
//   element: EmployeesPage,
//     permission: Permissions.Employees.View,
 
 
//  },
// { 
//   path: '/base/AppointmentsPage', 
//   element: AppointmentsPage,
//   permission: Permissions.Patients.View 
// },
// { 
//   path: '/base/ShiftsPage', 
//     element: ShiftsPage,
// permission: Permissions.Shifts.View
//  },

// { path: '/base/Invoicespage', element: Invoicespage },
 
//  { path: '/base/ExpensesPage', element: ExpensesPage },



// { path: '/base/ShiftSettingsPage', element: ShiftSettingsPage },
// { path: '/base/AttendancePage', element: AttendancePage },
// { path: '/base/MedicalRecordsPage', element: MedicalRecordsPage },

// { path: '/base/TreatmentPlans', element: TreatmentPlans },
 
// { path: '/base/MedicalAttachmentsPage', element: MedicalAttachmentsPage },
// { path: '/base/TreatmentPlansPage', element: TreatmentPlansPage },
//  { path: '/base/ServicesPage', element: ServicesPage },

  
  const routes: RouteItem[] = [
  { path: '/', exact: true, name: 'Home' },
  { path: '/dashboard', name: 'Dashboard', element: Dashboard },

  // ── Pages with Permissions ────────────────────────────────────────────────
  { path: '/base/LoginPage', name: 'تسجيل الدخول', element: LoginPage },
  { 
    path: '/base/patient-records', 
    name: 'Patient Records', 
    element: PatientRecordsDashboard,
    permission: Permissions.PatientRecords.View 
  },
  { 
    path: '/base/create-visit', 
    name: 'Create Visit', 
    element: CreatePatientVisit,
    permission: Permissions.PatientVisits.View 
  },
  { 
    path: '/patient-records/create-visit', 
    name: 'Create Visit', 
    element: CreatePatientVisit,
    permission: Permissions.PatientVisits.View 
  },
  { 
    path: '/base/InventoryPage', 
    name: 'InventoryPage', 
    element: InventoryPage,
    permission: Permissions.Inventory.View 
  },
  { 
    path: '/base/InventoryDashboard', 
    name: 'InventoryDashboard', 
    element: InventoryDashboard,
    permission: Permissions.InventoryDashboard.View 
  },
  { 
    path: '/base/SuppliersPage', 
    name: 'SuppliersPage', 
    element: SuppliersPage,
    permission: Permissions.Suppliers.View 
  },
  { 
    path: '/base/AccountStatementPage', 
    name: 'AccountStatementPage', 
    element: AccountStatementPage,
    permission: Permissions.AccountStatements.View 
  },
  { 
    path: '/base/RevenueReportPage', 
    name: 'RevenueReportPage', 
    element: RevenueReportPage,
    permission: Permissions.RevenueReports.View 
  },
  { 
    path: '/base/DebtReportPage', 
    name: 'DebtReportPage', 
    element: DebtReportPage,
    permission: Permissions.DebtReports.View 
  },
  { 
    path: '/base/ExpenseReport', 
    name: 'ExpenseReport', 
    element: ExpenseReport,
    permission: Permissions.ExpenseReports.View 
  },
  { 
    path: '/base/MostRequestedServices', 
    name: 'MostRequestedServices', 
    element: MostRequestedServices,
    permission: Permissions.MostRequestedServicesReports.View 
  },
  { 
    path: '/base/InventoryReportPage', 
    name: 'InventoryReportPage', 
    element: InventoryReportPage,
  },
  { 
    path: '/base/NewPatientsReport', 
    name: 'NewPatientsReport', 
    element: NewPatientsReport,
    permission: Permissions.NewPatientsReports.View 
  },
  { 
    path: '/base/InactivePatientsReport', 
    name: 'InactivePatientsReport', 
    element: InactivePatientsReport,
    permission: Permissions.InactivePatientsReports.View 
  },
  { 
    path: '/base/DailyWeeklyAppointmentsReport', 
    name: 'DailyWeeklyAppointmentsReport', 
    element: DailyWeeklyAppointmentsReport,
    permission: Permissions.AppointmentReports.View 
  },
  { 
    path: '/base/CancellationReport', 
    name: 'CancellationReport', 
    element: CancellationReport,
    permission: Permissions.CancellationReports.View 
  },
  { 
    path: '/base/DoctorUtilizationReport', 
    name: 'DoctorUtilizationReport', 
    element: DoctorUtilizationReport,
    permission: Permissions.DoctorUtilizationReports.View 
  },
  { 
    path: '/base/PatientProfilePage', 
    name: 'PatientProfilePage', 
    element: PatientProfilePage,
    permission: Permissions.PatientProfiles.View 
  },
  { 
    path: '/base/TreatmentPlansReport', 
    name: 'TreatmentPlansReport', 
    element: TreatmentPlansReport,
    permission: Permissions.TreatmentPlanReports.View 
  },
  { 
    path: '/base/InBodyTrackingPage', 
    name: 'InBodyTrackingPage', 
    element: InBodyTrackingPage,
    permission: Permissions.InBodyTracking.View 
  },
  { 
    path: '/base/MostPrescribedDrugs', 
    name: 'MostPrescribedDrugs', 
    element: MostPrescribedDrugs,
    permission: Permissions.MostPrescribedDrugsReports.View 
  },
  { 
    path: '/base/EmployeeAttendanceReport', 
    name: 'EmployeeAttendanceReport', 
    element: EmployeeAttendanceReport,
    permission: Permissions.EmployeeAttendanceReports.View 
  },
  { 
    path: '/base/EmployeeShiftsReport', 
    name: 'EmployeeShiftsReport', 
    element: EmployeeShiftsReport,
    permission: Permissions.EmployeeShiftsReports.View 
  },
  { 
    path: '/base/PatientHistoryPage', 
    name: 'PatientHistoryPage', 
    element: PatientHistoryPage,
    permission: Permissions.PatientHistory.View 
  },
  { 
    path: '/base/standard-plans', 
    name: 'Standard Plans', 
    element: StandardTreatmentPlans,
    permission: Permissions.StandardTreatmentPlans.View 
  },
  { 
    path: '/base/UserManager', 
    element: UserManager,
    permission: Permissions.Users.View 
  },
  { 
    path: '/base/CreateUserPage', 
    element: CreateUserPage,
    permission: Permissions.Users.Create 
  },
  { 
    path: '/base/RolesPage', 
    element: RolesPage,
    permission: Permissions.Roles.View 
  },
  { 
    path: '/base/PermissionsPage', 
    element: PermissionsPage,
    permission: Permissions.Roles.View 
  },
  { 
    path: '/base/BranchesPage', 
    element: BranchesPage,
    permission: Permissions.Branches.View 
  },
  { 
    path: '/base/ClinicsPage', 
    element: ClinicsPage,
    permission: Permissions.Clinics.View 
  },
  { 
    path: '/base/AppointmentTypesPage', 
    element: AppointmentTypesPage,
    permission: Permissions.Appointments.View 
  },
  { 
    path: '/base/PatientsPage', 
    element: PatientsPage,
    permission: Permissions.Patients.View 
  },
  { 
    path: '/base/DoctorsPage', 
    element: DoctorsPage,
    permission: Permissions.Doctors.View 
  },
  { 
    path: '/base/EmployeesPage', 
    element: EmployeesPage,
    permission: Permissions.Employees.View 
  },
  { 
    path: '/base/AppointmentsPage', 
    element: AppointmentsPage,
    permission: Permissions.Appointments.View 
  },
  { 
    path: '/base/ShiftsPage', 
    element: ShiftsPage,
    permission: Permissions.Shifts.View 
  },
  { 
    path: '/base/Invoicespage', 
    element: Invoicespage,
    permission: Permissions.Invoices.View 
  },
  { 
    path: '/base/ExpensesPage', 
    element: ExpensesPage,
    permission: Permissions.Expenses.View 
  },
  { 
    path: '/base/ShiftSettingsPage', 
    element: ShiftSettingsPage,
    permission: Permissions.ShiftSettings.View 
  },
  { 
    path: '/base/AttendancePage', 
    element: AttendancePage,
    permission: Permissions.Attendance.View 
  },
  { 
    path: '/base/MedicalRecordsPage', 
    element: MedicalRecordsPage,
    permission: Permissions.MedicalRecords.View 
  },
  { 
    path: '/base/TreatmentPlans', 
    element: TreatmentPlans,
    permission: Permissions.TreatmentPlans.View 
  },
  { 
    path: '/base/MedicalAttachmentsPage', 
    element: MedicalAttachmentsPage,
    permission: Permissions.MedicalAttachments.View 
  },
  { 
    path: '/base/TreatmentPlansPage', 
    element: TreatmentPlansPage,
    permission: Permissions.TreatmentPlans.View 
  },
  { 
    path: '/base/ServicesPage', 
    element: ServicesPage,
    permission: Permissions.Services.View 
  },
  

  // ── Theme / UI ────────────────────────────────────────────────────────────
  { path: '/theme', name: 'Theme', element: Colors, exact: true },
  { path: '/theme/colors', name: 'Colors', element: Colors },
  { path: '/base', name: 'Base', element: Cards, exact: true },
   { path: '/base/navs', name: 'Navs', element: Navs },
  { path: '/base/paginations', name: 'Paginations', element: Paginations },
  { path: '/base/popovers', name: 'Popovers', element: Popovers },
  { path: '/base/progress', name: 'Progress', element: Progress },
  { path: '/base/tabs', name: 'Tabs', element: Tabs },
  { path: '/buttons', name: 'Buttons', element: Buttons, exact: true },
  { path: '/buttons/dropdowns', name: 'Dropdowns', element: Dropdowns },
  { path: '/buttons/button-groups', name: 'Button Groups', element: ButtonGroups },
  { path: '/charts', name: 'Charts', element: Charts },
  // { path: '/forms', name: 'Forms', element: FormControl, exact: true },
  // { path: '/forms/form-control', name: 'Form Control', element: FormControl },
  { path: '/forms/select', name: 'Select', element: Select },
  { path: '/forms/checks-radios', name: 'Checks & Radios', element: ChecksRadios },
  { path: '/forms/range', name: 'Range', element: Range },
  // { path: '/forms/input-group', name: 'Input Group', element: InputGroup },
  { path: '/forms/floating-labels', name: 'Floating Labels', element: FloatingLabels },
  { path: '/forms/layout', name: 'Layout', element: Layout },
  { path: '/forms/validation', name: 'Validation', element: Validation },
  { path: '/notifications', name: 'Notifications', element: Alerts, exact: true },
  { path: '/notifications/alerts', name: 'Alerts', element: Alerts },
  { path: '/notifications/badges', name: 'Badges', element: Badges },
  { path: '/notifications/modals', name: 'Modals', element: Modals },
  { path: '/notifications/toasts', name: 'Toasts', element: Toasts },
  { path: '/widgets', name: 'Widgets', element: Widgets },
]

export default routes