 
import React from 'react'
import CIcon from '@coreui/icons-react'
import {
  cilBell,
  cilCalculator,
  cilChartPie,
  cilCursor,
  cilDescription,
  cilDrop,
  cilExternalLink,
  cilNotes,
  cilPencil,
  cilPuzzle,
  cilSpeedometer,
  cilStar,
} from '@coreui/icons'
import { CNavGroup, CNavItem, CNavTitle } from '@coreui/react'
import UserManager from 'views/base/Login/UserManager'
import RevenueReportPage from 'views/base/Reports/RevenueReportPage/RevenueReportPage'
 
const _nav = [
  // ── Dashboard ─────────────────────────────────────────────────────────────
  {
    component: CNavItem,
    name: 'الصفحة الرئيسية',
    to: '/dashboard',
    icon: <CIcon icon={cilSpeedometer} customClassName="nav-icon" />,
    badge: { color: 'info', text: '' },
  },

  // ── الموظفون ──────────────────────────────────────────────────────────────
  {
    component: CNavTitle,
    name: 'الموظفون',
  },
  {
    component: CNavGroup,
    name: 'الموظفون',
    icon: <CIcon icon={cilPuzzle} customClassName="nav-icon" />,
    items: [
      { component: CNavItem, name: 'LoginPage', to: '/base/LoginPage' },
      { component: CNavItem, name: 'UserManager', to: '/base/UserManager' },

      
      { component: CNavItem, name: 'CreateUserPage', to: '/base/CreateUserPage' },
      { component: CNavItem, name: 'HasPermission', to: '/base/HasPermission' },
      { component: CNavItem, name: 'RolesPage', to: '/base/RolesPage' },
      { component: CNavItem, name: 'BranchesPage', to: '/base/BranchesPage' },
      { component: CNavItem, name: 'PermissionsPage', to: '/base/PermissionsPage' },
      { component: CNavItem, name: 'ClinicsPage', to: '/base/ClinicsPage' },
      { component: CNavItem, name: 'AppointmentTypesPage', to: '/base/AppointmentTypesPage' },
       { component: CNavItem, name: 'PatientsPage', to: '/base/PatientsPage' },
       { component: CNavItem, name: 'DoctorsPage', to: '/base/DoctorsPage' },
       { component: CNavItem, name: 'EmployeesPage', to: '/base/EmployeesPage' },
       { component: CNavItem, name: 'AppointmentsPage', to: '/base/AppointmentsPage' },

 { component: CNavItem, name: 'ShiftsPage', to: '/base/ShiftsPage' },
  { component: CNavItem, name: 'ShiftSettingsPage', to: '/base/ShiftSettingsPage' },
  { component: CNavItem, name: 'AttendancePage', to: '/base/AttendancePage' },
 
        { component: CNavItem, name: 'VisitDetailsPage', to: '/base/VisitDetailsPage' },
 
{ component: CNavItem, name: 'MedicalRecordsPage', to: '/base/MedicalRecordsPage' },
{ component: CNavItem, name: 'VisitDetailsPage', to: '/base/VisitDetailsPage' },
{ component: CNavItem, name: 'TreatmentPlansPage', to: '/base/TreatmentPlansPage' },
        { component: CNavItem, name: 'standard-plans', to: '/base/standard-plans' },
       { component: CNavItem, name: 'PatientHistoryPage', to: '/base/PatientHistoryPage' },

       { component: CNavItem, name: 'Invoicespage', to: '/base/Invoicespage' },
        { component: CNavItem, name: 'ExpensesPage', to: '/base/ExpensesPage' },


  { component: CNavItem, name: 'InventoryPage', to: '/base/InventoryPage' },

           { component: CNavItem, name: 'InventoryDashboard', to: '/base/InventoryDashboard' },
           { component: CNavItem, name: 'SuppliersPage', to: '/base/SuppliersPage' }, 
           { component: CNavItem, name: 'ServicesPage', to: '/base/ServicesPage' }, 
          
         { component: CNavItem, name: 'AccountStatementPage', to: '/base/AccountStatementPage' }, 
         { component: CNavItem, name: 'RevenueReportPage', to: '/base/RevenueReportPage' }, 

        { component: CNavItem, name: 'DebtReportPage', to: '/base/DebtReportPage' }, 
        { component: CNavItem, name: 'ExpenseReport', to: '/base/ExpenseReport' }, 

           { component: CNavItem, name: 'MostRequestedServices', to: '/base/MostRequestedServices' }, 

      { component: CNavItem, name: 'NewPatientsReport', to: '/base/NewPatientsReport' }, 

       { component: CNavItem, name: 'InactivePatientsReport', to: '/base/InactivePatientsReport' }, 

            { component: CNavItem, name: 'DailyWeeklyAppointmentsReport', to: '/base/DailyWeeklyAppointmentsReport' }, 

    { component: CNavItem, name: 'CancellationReport', to: '/base/CancellationReport' }, 

    { component: CNavItem, name: 'DoctorUtilizationReport', to: '/base/DoctorUtilizationReport' }, 

    { component: CNavItem, name: 'PatientProfilePage', to: '/base/PatientProfilePage' }, 

          { component: CNavItem, name: 'TreatmentPlansReport', to: '/base/TreatmentPlansReport' }, 

 { component: CNavItem, name: 'InBodyTrackingPage', to: '/base/InBodyTrackingPage' }, 
 { component: CNavItem, name: 'MostPrescribedDrugs', to: '/base/MostPrescribedDrugs' }, 
 { component: CNavItem, name: 'EmployeeAttendanceReport', to: '/base/EmployeeAttendanceReport' }, 

 { component: CNavItem, name: 'EmployeeShiftsReport', to: '/base/EmployeeShiftsReport' }, 

       { component: CNavItem, name: 'InventoryReportPage', to: '/base/InventoryReportPage' }, 

      
      
      ],
  },

  // ── المنتجات والمخزون ──────────────────────────────────────────────────────
  {
    component: CNavTitle,
    name: 'المنتجات والمخزون',
  },
  {
    component: CNavGroup,
    name: 'المنتجات والمخزون',
    icon: <CIcon icon={cilPuzzle} customClassName="nav-icon" />,
    items: [
      { component: CNavItem, name: 'المنتجات', to: '/base/ProductManager' },
      { component: CNavItem, name: 'اقسام المنتجات', to: '/base/CategoryManagment' },
      { component: CNavItem, name: 'قائمة الطعام', to: '/base/MenuItemManager' },
      { component: CNavItem, name: 'إدارة مكونات المنتجات', to: '/base/RecipeDashboard' },
      { component: CNavItem, name: 'إدارة المخزون', to: '/base/InventoryPage' },
      { component: CNavItem, name: 'طلبات إعادة المخزون', to: '/base/reorder-requests' },
      { component: CNavItem, name:  'سجل الهالك', to: '/base/WasteLogsPage' },
{ component: CNavItem, name: 'مراقبة الهالك والسرقة', to: '/base/WasteFraudDashboard' },
{ component: CNavItem, name: 'Baselines',              to: '/base/WasteBaselinePage'   },
{ component: CNavItem, name: 'تحليل الموظفين - هالك', to: '/base/EmployeeWastePage'   },
      

    ],
  },


  // ── التقارير ──────────────────────────────────────────────────────────────
  {
    component: CNavTitle,
    name: 'التقارير',
  },
  {
    component: CNavGroup,
    name: 'التقارير',
    icon: <CIcon icon={cilChartPie} customClassName="nav-icon" />,
    items: [
      { component: CNavItem, name: 'تقرير العملاء', to: '/base/CustomerReport' },
       { component: CNavItem, name: 'تقرير الطلبات', to: '/base/OrdersReport' },
      { component: CNavItem, name: 'تقرير الفواتير', to: '/base/BillsReport' },
      { component: CNavItem, name: 'تقرير المنتجات', to: '/base/ProductsReport' },
      { component: CNavItem, name: 'تقرير كميات المنتجات', to: '/base/ProductQtReports' },
      { component: CNavItem, name: 'تقرير قائمة الطعام', to: '/base/MenuItemsReport' },
      { component: CNavItem, name: 'تقرير الموردين', to: '/base/VendorReport' },
      { component: CNavItem, name: 'تقرير المنتجات المستلمة', to: '/base/ReceivedProductsFromVendorsReport' },
      { component: CNavItem, name: 'تقرير اذونات الدخول', to: '/base/GoodEntryPermitReport' },
      { component: CNavItem, name: 'تقرير اذونات الخروج', to: '/base/GoodExitPermitReport' },
      { component: CNavItem, name: 'تقرير المخزون', to: '/base/InventoryItemsReport' },
      { component: CNavItem, name: 'تقرير تسليمات الكاش', to: '/base/CashRegisterDeliveriesReport' },
      { component: CNavItem, name: 'تقرير ايصالات الخزينة', to: '/base/CashRegisterReceiptsReport' },

     { component: CNavItem, name: 'تقرير الشيفتات', to: '/base/ShiftReport' },
     { component: CNavItem, name: 'مقارنة المبيعات والتسليمات', to: '/base/SalesVsDeliveries' },

     
      { component: CNavItem, name: 'تقرير الأحداث', to: '/base/EventReports' },
      { component: CNavItem, name: 'تقرير العروض', to: '/base/OfferReports' },
      { component: CNavItem, name: 'توقعات المبيعات', to: '/base/SalesForecastChart' },
      { component: CNavItem, name: 'كشف الشذوذ', to: '/base/AnomalyDetectionDashboard' },
    ],
  },

  // ── الإعدادات والصلاحيات ──────────────────────────────────────────────────
  {
    component: CNavTitle,
    name: 'الإعدادات والصلاحيات',
  },
  {
    component: CNavGroup,
    name: 'الإعدادات والصلاحيات',
    icon: <CIcon icon={cilStar} customClassName="nav-icon" />,
    items: [
      { component: CNavItem, name: 'ادارة الصلاحيات', to: '/base/ManageRole' },
      { component: CNavItem, name: 'إدارة الأدوار والصلاحيات', to: '/base/RolePermissionManager' },
      { component: CNavItem, name: 'ادارة المستخدمين', to: '/base/RegisterUser' },
      { component: CNavItem, name: 'الطاولات', to: '/base/TableManager' },
      { component: CNavItem, name: 'ادارة اغلاق الفروع', to: '/base/BranchStatusManager' },
      { component: CNavItem, name: 'BranchSelector', to: '/base/BranchSelector' },
      { component: CNavItem, name: 'تسجيل الدخول', to: '/base/Login' },
    ],
  },
]

export default _nav