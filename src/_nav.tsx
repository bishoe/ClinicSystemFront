 
// import React from 'react'
// import CIcon from '@coreui/icons-react'
// import {
//   cilBell,
//   cilCalculator,
//   cilChartPie,
//   cilCursor,
//   cilDescription,
//   cilDrop,
//   cilExternalLink,
//   cilNotes,
//   cilPencil,
//   cilPuzzle,
//   cilSpeedometer,
//   cilStar,
// } from '@coreui/icons'
// import { CNavGroup, CNavItem, CNavTitle } from '@coreui/react'
// import UserManager from 'views/base/Login/UserManager'
// import RevenueReportPage from 'views/base/Reports/RevenueReportPage/RevenueReportPage'
 
// const _nav = [
//   // ── Dashboard ─────────────────────────────────────────────────────────────
//   {
//     component: CNavItem,
//     name: 'الصفحة الرئيسية',
//     to: '/dashboard',
//     icon: <CIcon icon={cilSpeedometer} customClassName="nav-icon" />,
//     badge: { color: 'info', text: '' },
//   },

//   // ── الموظفون ──────────────────────────────────────────────────────────────
//   {
//     component: CNavTitle,
//     name: 'الموظفون',
//   },
//   {
//     component: CNavGroup,
//     name: 'الموظفون',
//     icon: <CIcon icon={cilPuzzle} customClassName="nav-icon" />,
//     items: [
//       { component: CNavItem, name: 'LoginPage', to: '/base/LoginPage' },
//       { component: CNavItem, name: 'UserManager', to: '/base/UserManager' },

      
//       { component: CNavItem, name: 'CreateUserPage', to: '/base/CreateUserPage' },
//       { component: CNavItem, name: 'HasPermission', to: '/base/HasPermission' },
//       { component: CNavItem, name: 'RolesPage', to: '/base/RolesPage' },
//       { component: CNavItem, name: 'BranchesPage', to: '/base/BranchesPage' },
//       { component: CNavItem, name: 'PermissionsPage', to: '/base/PermissionsPage' },
//       { component: CNavItem, name: 'ClinicsPage', to: '/base/ClinicsPage' },
//       { component: CNavItem, name: 'AppointmentTypesPage', to: '/base/AppointmentTypesPage' },
//        { component: CNavItem, name: 'PatientsPage', to: '/base/PatientsPage' },
//        { component: CNavItem, name: 'DoctorsPage', to: '/base/DoctorsPage' },
//        { component: CNavItem, name: 'EmployeesPage', to: '/base/EmployeesPage' },
//        { component: CNavItem, name: 'AppointmentsPage', to: '/base/AppointmentsPage' },

//  { component: CNavItem, name: 'ShiftsPage', to: '/base/ShiftsPage' },
//   { component: CNavItem, name: 'ShiftSettingsPage', to: '/base/ShiftSettingsPage' },
//   { component: CNavItem, name: 'AttendancePage', to: '/base/AttendancePage' },
 
//         { component: CNavItem, name: 'VisitDetailsPage', to: '/base/VisitDetailsPage' },
 
// { component: CNavItem, name: 'MedicalRecordsPage', to: '/base/MedicalRecordsPage' },
// { component: CNavItem, name: 'VisitDetailsPage', to: '/base/VisitDetailsPage' },
// { component: CNavItem, name: 'TreatmentPlansPage', to: '/base/TreatmentPlansPage' },
//         { component: CNavItem, name: 'standard-plans', to: '/base/standard-plans' },
//        { component: CNavItem, name: 'PatientHistoryPage', to: '/base/PatientHistoryPage' },

//        { component: CNavItem, name: 'Invoicespage', to: '/base/Invoicespage' },
//         { component: CNavItem, name: 'ExpensesPage', to: '/base/ExpensesPage' },


//   { component: CNavItem, name: 'InventoryPage', to: '/base/InventoryPage' },

//            { component: CNavItem, name: 'InventoryDashboard', to: '/base/InventoryDashboard' },
//            { component: CNavItem, name: 'SuppliersPage', to: '/base/SuppliersPage' }, 
//            { component: CNavItem, name: 'ServicesPage', to: '/base/ServicesPage' }, 
          
//          { component: CNavItem, name: 'AccountStatementPage', to: '/base/AccountStatementPage' }, 
//          { component: CNavItem, name: 'RevenueReportPage', to: '/base/RevenueReportPage' }, 

//         { component: CNavItem, name: 'DebtReportPage', to: '/base/DebtReportPage' }, 
//         { component: CNavItem, name: 'ExpenseReport', to: '/base/ExpenseReport' }, 

//            { component: CNavItem, name: 'MostRequestedServices', to: '/base/MostRequestedServices' }, 

//       { component: CNavItem, name: 'NewPatientsReport', to: '/base/NewPatientsReport' }, 

//        { component: CNavItem, name: 'InactivePatientsReport', to: '/base/InactivePatientsReport' }, 

//             { component: CNavItem, name: 'DailyWeeklyAppointmentsReport', to: '/base/DailyWeeklyAppointmentsReport' }, 

//     { component: CNavItem, name: 'CancellationReport', to: '/base/CancellationReport' }, 

//     { component: CNavItem, name: 'DoctorUtilizationReport', to: '/base/DoctorUtilizationReport' }, 

//     { component: CNavItem, name: 'PatientProfilePage', to: '/base/PatientProfilePage' }, 

//           { component: CNavItem, name: 'TreatmentPlansReport', to: '/base/TreatmentPlansReport' }, 

//  { component: CNavItem, name: 'InBodyTrackingPage', to: '/base/InBodyTrackingPage' }, 
//  { component: CNavItem, name: 'MostPrescribedDrugs', to: '/base/MostPrescribedDrugs' }, 
//  { component: CNavItem, name: 'EmployeeAttendanceReport', to: '/base/EmployeeAttendanceReport' }, 

//  { component: CNavItem, name: 'EmployeeShiftsReport', to: '/base/EmployeeShiftsReport' }, 

//        { component: CNavItem, name: 'InventoryReportPage', to: '/base/InventoryReportPage' }, 

      
      
//       ],
//   },

//   // ── المنتجات والمخزون ──────────────────────────────────────────────────────
//   {
//     component: CNavTitle,
//     name: 'المنتجات والمخزون',
//   },
//   {
//     component: CNavGroup,
//     name: 'المنتجات والمخزون',
//     icon: <CIcon icon={cilPuzzle} customClassName="nav-icon" />,
//     items: [
//       { component: CNavItem, name: 'المنتجات', to: '/base/ProductManager' },
//       { component: CNavItem, name: 'اقسام المنتجات', to: '/base/CategoryManagment' },
//       { component: CNavItem, name: 'قائمة الطعام', to: '/base/MenuItemManager' },
//       { component: CNavItem, name: 'إدارة مكونات المنتجات', to: '/base/RecipeDashboard' },
//       { component: CNavItem, name: 'إدارة المخزون', to: '/base/InventoryPage' },
//       { component: CNavItem, name: 'طلبات إعادة المخزون', to: '/base/reorder-requests' },
//       { component: CNavItem, name:  'سجل الهالك', to: '/base/WasteLogsPage' },
// { component: CNavItem, name: 'مراقبة الهالك والسرقة', to: '/base/WasteFraudDashboard' },
// { component: CNavItem, name: 'Baselines',              to: '/base/WasteBaselinePage'   },
// { component: CNavItem, name: 'تحليل الموظفين - هالك', to: '/base/EmployeeWastePage'   },
      

//     ],
//   },


//   // ── التقارير ──────────────────────────────────────────────────────────────
//   {
//     component: CNavTitle,
//     name: 'التقارير',
//   },
//   {
//     component: CNavGroup,
//     name: 'التقارير',
//     icon: <CIcon icon={cilChartPie} customClassName="nav-icon" />,
//     items: [
//       { component: CNavItem, name: 'تقرير العملاء', to: '/base/CustomerReport' },
//        { component: CNavItem, name: 'تقرير الطلبات', to: '/base/OrdersReport' },
//       { component: CNavItem, name: 'تقرير الفواتير', to: '/base/BillsReport' },
//       { component: CNavItem, name: 'تقرير المنتجات', to: '/base/ProductsReport' },
//       { component: CNavItem, name: 'تقرير كميات المنتجات', to: '/base/ProductQtReports' },
//       { component: CNavItem, name: 'تقرير قائمة الطعام', to: '/base/MenuItemsReport' },
//       { component: CNavItem, name: 'تقرير الموردين', to: '/base/VendorReport' },
//       { component: CNavItem, name: 'تقرير المنتجات المستلمة', to: '/base/ReceivedProductsFromVendorsReport' },
//       { component: CNavItem, name: 'تقرير اذونات الدخول', to: '/base/GoodEntryPermitReport' },
//       { component: CNavItem, name: 'تقرير اذونات الخروج', to: '/base/GoodExitPermitReport' },
//       { component: CNavItem, name: 'تقرير المخزون', to: '/base/InventoryItemsReport' },
//       { component: CNavItem, name: 'تقرير تسليمات الكاش', to: '/base/CashRegisterDeliveriesReport' },
//       { component: CNavItem, name: 'تقرير ايصالات الخزينة', to: '/base/CashRegisterReceiptsReport' },

//      { component: CNavItem, name: 'تقرير الشيفتات', to: '/base/ShiftReport' },
//      { component: CNavItem, name: 'مقارنة المبيعات والتسليمات', to: '/base/SalesVsDeliveries' },

     
//       { component: CNavItem, name: 'تقرير الأحداث', to: '/base/EventReports' },
//       { component: CNavItem, name: 'تقرير العروض', to: '/base/OfferReports' },
//       { component: CNavItem, name: 'توقعات المبيعات', to: '/base/SalesForecastChart' },
//       { component: CNavItem, name: 'كشف الشذوذ', to: '/base/AnomalyDetectionDashboard' },
//     ],
//   },

//   // ── الإعدادات والصلاحيات ──────────────────────────────────────────────────
//   {
//     component: CNavTitle,
//     name: 'الإعدادات والصلاحيات',
//   },
//   {
//     component: CNavGroup,
//     name: 'الإعدادات والصلاحيات',
//     icon: <CIcon icon={cilStar} customClassName="nav-icon" />,
//     items: [
//       { component: CNavItem, name: 'ادارة الصلاحيات', to: '/base/ManageRole' },
//       { component: CNavItem, name: 'إدارة الأدوار والصلاحيات', to: '/base/RolePermissionManager' },
//       { component: CNavItem, name: 'ادارة المستخدمين', to: '/base/RegisterUser' },
//       { component: CNavItem, name: 'الطاولات', to: '/base/TableManager' },
//       { component: CNavItem, name: 'ادارة اغلاق الفروع', to: '/base/BranchStatusManager' },
//       { component: CNavItem, name: 'BranchSelector', to: '/base/BranchSelector' },
//       { component: CNavItem, name: 'تسجيل الدخول', to: '/base/Login' },
//     ],
//   },
// ]

// export default _nav

// // import React from 'react'

// // import CIcon from '@coreui/icons-react'
// // import {
// //   cilChartPie,
// //   cilPuzzle,
// //   cilSpeedometer,
// //   cilStar,
// //   cilPeople,
// //   cilMedicalCross,
// //   cilMoney,
// //   cilCalendar,
// //   cilDescription,
// //   cilSettings,
// // } from '@coreui/icons'
// // import { CNavGroup, CNavItem, CNavTitle } from '@coreui/react'

// // const _nav = [

// //   // ── الصفحة الرئيسية ───────────────────────────────────────────────────────
// //   {
// //     component: CNavItem,
// //     name: 'الصفحة الرئيسية',
// //     to: '/dashboard',
// //     icon: <CIcon icon={cilSpeedometer} customClassName="nav-icon" />,
// //     badge: { color: 'info', text: '' },
// //   },

// //   // ══════════════════════════════════════════════════════════════════════════
// //   // إدارة المستخدمين والصلاحيات
// //   // ══════════════════════════════════════════════════════════════════════════
// //   {
// //     component: CNavTitle,
// //     name: 'إدارة المستخدمين والصلاحيات',
// //   },
// //   {
// //     component: CNavGroup,
// //     name: 'المستخدمون',
// //     icon: <CIcon icon={cilPeople} customClassName="nav-icon" />,
// //     items: [
// //       { component: CNavItem, name: 'إدارة المستخدمين',       to: '/base/UserManager' },
// //       { component: CNavItem, name: 'إنشاء مستخدم جديد',      to: '/base/CreateUserPage' },
// //       { component: CNavItem, name: 'الأدوار',                 to: '/base/RolesPage' },
// //       { component: CNavItem, name: 'الصلاحيات',              to: '/base/PermissionsPage' },
// //       { component: CNavItem, name: 'إدارة الأدوار والصلاحيات', to: '/base/RolePermissionManager' },
// //       { component: CNavItem, name: 'التحقق من الصلاحية',     to: '/base/HasPermission' },
// //       { component: CNavItem, name: 'الفروع',                  to: '/base/BranchesPage' },
// //       { component: CNavItem, name: 'تسجيل الدخول',            to: '/base/LoginPage' },
// //     ],
// //   },

// //   // ══════════════════════════════════════════════════════════════════════════
// //   // إدارة العيادة
// //   // ══════════════════════════════════════════════════════════════════════════
// //   {
// //     component: CNavTitle,
// //     name: 'إدارة العيادة',
// //   },
// //   {
// //     component: CNavGroup,
// //     name: 'الأطباء والموظفون',
// //     icon: <CIcon icon={cilPeople} customClassName="nav-icon" />,
// //     items: [
// //       { component: CNavItem, name: 'الأطباء',    to: '/base/DoctorsPage' },
// //       { component: CNavItem, name: 'الموظفون',   to: '/base/EmployeesPage' },
// //       { component: CNavItem, name: 'العيادات',   to: '/base/ClinicsPage' },
// //     ],
// //   },
// //   {
// //     component: CNavGroup,
// //     name: 'المرضى',
// //     icon: <CIcon icon={cilMedicalCross} customClassName="nav-icon" />,
// //     items: [
// //       { component: CNavItem, name: 'المرضى',             to: '/base/PatientsPage' },
// //       { component: CNavItem, name: 'ملف المريض',          to: '/base/PatientProfilePage' },
// //        { component: CNavItem, name: 'تاريخ المريض',        to: '/base/PatientHistoryPage' },
// //       { component: CNavItem, name: 'تتبع قياسات الجسم',   to: '/base/InBodyTrackingPage' },
// //     ],
// //   },
// //   {
// //     component: CNavGroup,
// //     name: 'المواعيد',
// //     icon: <CIcon icon={cilCalendar} customClassName="nav-icon" />,
// //     items: [
// //       { component: CNavItem, name: 'المواعيد',         to: '/base/AppointmentsPage' },
// //       { component: CNavItem, name: 'أنواع المواعيد',    to: '/base/AppointmentTypesPage' },
// //     ],
// //   },
// //   {
// //     component: CNavGroup,
// //     name: 'خطط العلاج',
// //     icon: <CIcon icon={cilDescription} customClassName="nav-icon" />,
// //     items: [
// //        { component: CNavItem, name: 'الخطط النموذجية',        to: '/base/standard-plans' },
// //     ],
// //   },

// //   // ══════════════════════════════════════════════════════════════════════════
// //   // الموارد البشرية والحضور
// //   // ══════════════════════════════════════════════════════════════════════════
// //   {
// //     component: CNavTitle,
// //     name: 'الموارد البشرية',
// //   },
// //   {
// //     component: CNavGroup,
// //     name: 'الشيفتات والحضور',
// //     icon: <CIcon icon={cilSettings} customClassName="nav-icon" />,
// //     items: [
// //       { component: CNavItem, name: 'الشيفتات',           to: '/base/ShiftsPage' },
// //       { component: CNavItem, name: 'إعدادات الشيفتات',   to: '/base/ShiftSettingsPage' },
// //       { component: CNavItem, name: 'الحضور والانصراف',   to: '/base/AttendancePage' },
// //     ],
// //   },

// //   // ══════════════════════════════════════════════════════════════════════════
// //   // الخدمات والفواتير
// //   // ══════════════════════════════════════════════════════════════════════════
// //   {
// //     component: CNavTitle,
// //     name: 'الخدمات والفواتير',
// //   },
// //   {
// //     component: CNavGroup,
// //     name: 'الخدمات والمصروفات',
// //     icon: <CIcon icon={cilMoney} customClassName="nav-icon" />,
// //     items: [
// //       { component: CNavItem, name: 'الخدمات',    to: '/base/ServicesPage' },
// //       { component: CNavItem, name: 'الفواتير',   to: '/base/Invoicespage' },
// //       { component: CNavItem, name: 'المصروفات',  to: '/base/ExpensesPage' },
// //     ],
// //   },

// //   // ══════════════════════════════════════════════════════════════════════════
// //   // المخزون والموردون
// //   // ══════════════════════════════════════════════════════════════════════════
// //   {
// //     component: CNavTitle,
// //     name: 'المخزون والموردون',
// //   },
// //   {
// //     component: CNavGroup,
// //     name: 'المخزون',
// //     icon: <CIcon icon={cilPuzzle} customClassName="nav-icon" />,
// //     items: [
// //       { component: CNavItem, name: 'المخزون',              to: '/base/InventoryPage' },
// //       { component: CNavItem, name: 'لوحة المخزون',         to: '/base/InventoryDashboard' },
// //       { component: CNavItem, name: 'الموردون',              to: '/base/SuppliersPage' },
// //     ],
// //   },

// //   // ══════════════════════════════════════════════════════════════════════════
// //   // الحسابات
// //   // ══════════════════════════════════════════════════════════════════════════
// //   {
// //     component: CNavTitle,
// //     name: 'الحسابات',
// //   },
// //   {
// //     component: CNavGroup,
// //     name: 'كشوف الحساب',
// //     icon: <CIcon icon={cilChartPie} customClassName="nav-icon" />,
// //     items: [
// //       { component: CNavItem, name: 'كشف الحساب',   to: '/base/AccountStatementPage' },
// //     ],
// //   },

// //   // ══════════════════════════════════════════════════════════════════════════
// //   // التقارير
// //   // ══════════════════════════════════════════════════════════════════════════
// //   {
// //     component: CNavTitle,
// //     name: 'التقارير',
// //   },
// //   {
// //     component: CNavGroup,
// //     name: 'تقارير مالية',
// //     icon: <CIcon icon={cilChartPie} customClassName="nav-icon" />,
// //     items: [
// //       { component: CNavItem, name: 'تقرير الإيرادات',   to: '/base/RevenueReportPage' },
// //       { component: CNavItem, name: 'تقرير الديون',       to: '/base/DebtReportPage' },
// //       { component: CNavItem, name: 'تقرير المصروفات',    to: '/base/ExpenseReport' },
// //     ],
// //   },
// //   {
// //     component: CNavGroup,
// //     name: 'تقارير المرضى',
// //     icon: <CIcon icon={cilChartPie} customClassName="nav-icon" />,
// //     items: [
// //       { component: CNavItem, name: 'المرضى الجدد',           to: '/base/NewPatientsReport' },
// //       { component: CNavItem, name: 'المرضى غير النشطين',     to: '/base/InactivePatientsReport' },
// //       { component: CNavItem, name: 'ملف المريض',              to: '/base/PatientProfilePage' },
// //     ],
// //   },
// //   {
// //     component: CNavGroup,
// //     name: 'تقارير المواعيد والأطباء',
// //     icon: <CIcon icon={cilChartPie} customClassName="nav-icon" />,
// //     items: [
// //       { component: CNavItem, name: 'المواعيد اليومية والأسبوعية', to: '/base/DailyWeeklyAppointmentsReport' },
// //       { component: CNavItem, name: 'تقرير الإلغاءات',             to: '/base/CancellationReport' },
// //       { component: CNavItem, name: 'استخدام الأطباء',              to: '/base/DoctorUtilizationReport' },
// //     ],
// //   },
// //   {
// //     component: CNavGroup,
// //     name: 'تقارير الخدمات والعلاج',
// //     icon: <CIcon icon={cilChartPie} customClassName="nav-icon" />,
// //     items: [
// //       { component: CNavItem, name: 'الخدمات الأكثر طلباً',  to: '/base/MostRequestedServices' },
// //       { component: CNavItem, name: 'تقرير خطط العلاج',       to: '/base/TreatmentPlansReport' },
// //       { component: CNavItem, name: 'الأدوية الأكثر وصفاً',   to: '/base/MostPrescribedDrugs' },
// //     ],
// //   },
// //   {
// //     component: CNavGroup,
// //     name: 'تقارير الموظفين',
// //     icon: <CIcon icon={cilChartPie} customClassName="nav-icon" />,
// //     items: [
// //       { component: CNavItem, name: 'حضور الموظفين',    to: '/base/EmployeeAttendanceReport' },
// //       { component: CNavItem, name: 'شيفتات الموظفين',  to: '/base/EmployeeShiftsReport' },
// //     ],
// //   },
// //   {
// //     component: CNavGroup,
// //     name: 'تقارير المخزون',
// //     icon: <CIcon icon={cilChartPie} customClassName="nav-icon" />,
// //     items: [
// //       { component: CNavItem, name: 'تقرير المخزون', to: '/base/InventoryReportPage' },
// //     ],
// //   },

// //   // ══════════════════════════════════════════════════════════════════════════
// //   // المنتجات والمخزون (النظام القديم / المطعم)
// //   // ══════════════════════════════════════════════════════════════════════════
// //   {
// //     component: CNavTitle,
// //     name: 'المنتجات والمخزون',
// //   },


// //   // ══════════════════════════════════════════════════════════════════════════
// //   // تقارير المبيعات والعمليات
// //   // ══════════════════════════════════════════════════════════════════════════
// //   {
// //     component: CNavTitle,
// //     name: 'تقارير المبيعات والعمليات',
// //   },
 

// //   // ══════════════════════════════════════════════════════════════════════════
// //   // الإعدادات
// //   // ══════════════════════════════════════════════════════════════════════════
// //   {
// //     component: CNavTitle,
// //     name: 'الإعدادات',
// //   },
// //   {
// //     component: CNavGroup,
// //     name: 'الإعدادات والصلاحيات',
// //     icon: <CIcon icon={cilStar} customClassName="nav-icon" />,
// //     items: [
// //       { component: CNavItem, name: 'إدارة الصلاحيات',       to: '/base/ManageRole' },
// //       { component: CNavItem, name: 'إدارة المستخدمين',       to: '/base/RegisterUser' },
// //       { component: CNavItem, name: 'الطاولات',               to: '/base/TableManager' },
// //       { component: CNavItem, name: 'إدارة إغلاق الفروع',    to: '/base/BranchStatusManager' },
// //       { component: CNavItem, name: 'اختيار الفرع',           to: '/base/BranchSelector' },
// //       { component: CNavItem, name: 'تسجيل الدخول',           to: '/base/Login' },
// //     ],
// //   },
// // ]

// // export default _nav

import React from 'react'
import CIcon from '@coreui/icons-react'
import {
  cilChartPie,
  cilPuzzle,
  cilSpeedometer,
  cilStar,
  cilPeople,
  cilMedicalCross,
  cilCalendar,
  cilDescription,
  cilSettings,
  cilDollar,
  cilWarning,
} from '@coreui/icons'
import { CNavGroup, CNavItem, CNavTitle } from '@coreui/react'

const _nav = [

  // ════════════════════════════════════════════════
  //  الصفحة الرئيسية
  // ════════════════════════════════════════════════
  {
    component: CNavItem,
    name: 'الصفحة الرئيسية',
    to: '/dashboard',
    icon: <CIcon icon={cilSpeedometer} customClassName="nav-icon" />,
    badge: { color: 'info', text: '' },
  },

  // ════════════════════════════════════════════════
  //  ┌─────────────────────────────────────────┐
  //  │           نظام إدارة العيادة            │
  //  └─────────────────────────────────────────┘
  // ════════════════════════════════════════════════

  // ── المستخدمون والصلاحيات ──
  {
    component: CNavTitle,
    name: 'المستخدمون والصلاحيات',
  },
  {
    component: CNavGroup,
    name: 'المستخدمون والصلاحيات',
    icon: <CIcon icon={cilStar} customClassName="nav-icon" />,
    items: [
      { component: CNavItem, name: 'إدارة المستخدمين',          to: '/base/UserManager' },
      { component: CNavItem, name: 'إنشاء مستخدم جديد',         to: '/base/CreateUserPage' },
      { component: CNavItem, name: 'الأدوار',                    to: '/base/RolesPage' },
      { component: CNavItem, name: 'الصلاحيات',                 to: '/base/PermissionsPage' },
      { component: CNavItem, name: 'إدارة الأدوار والصلاحيات',  to: '/base/RolePermissionManager' },
      { component: CNavItem, name: 'التحقق من الصلاحية',        to: '/base/HasPermission' },
      { component: CNavItem, name: 'الفروع',                     to: '/base/BranchesPage' },
      { component: CNavItem, name: 'تسجيل الدخول',               to: '/base/LoginPage' },
    ],
  },

  // ── إدارة الكوادر الطبية ──
  {
    component: CNavTitle,
    name: 'الكوادر الطبية',
  },
  {
    component: CNavGroup,
    name: 'الأطباء والموظفون',
    icon: <CIcon icon={cilPeople} customClassName="nav-icon" />,
    items: [
      { component: CNavItem, name: 'الأطباء',          to: '/base/DoctorsPage' },
      { component: CNavItem, name: 'الموظفون',          to: '/base/EmployeesPage' },
      { component: CNavItem, name: 'العيادات',          to: '/base/ClinicsPage' },
    ],
  },
  {
    component: CNavGroup,
    name: 'الشيفتات والحضور',
    icon: <CIcon icon={cilCalendar} customClassName="nav-icon" />,
    items: [
      { component: CNavItem, name: 'الشيفتات',          to: '/base/ShiftsPage' },
      { component: CNavItem, name: 'إعدادات الشيفتات',  to: '/base/ShiftSettingsPage' },
      { component: CNavItem, name: 'الحضور والانصراف',  to: '/base/AttendancePage' },
    ],
  },

  // ── المرضى ──
  {
    component: CNavTitle,
    name: 'المرضى',
  },
  {
    component: CNavGroup,
    name: 'إدارة المرضى',
    icon: <CIcon icon={cilMedicalCross} customClassName="nav-icon" />,
    items: [
      { component: CNavItem, name: 'المرضى',               to: '/base/PatientsPage' },
      { component: CNavItem, name: 'ملف المريض',            to: '/base/PatientProfilePage' },
      { component: CNavItem, name: 'تاريخ المريض',          to: '/base/PatientHistoryPage' },
      { component: CNavItem, name: 'تتبع قياسات الجسم',    to: '/base/InBodyTrackingPage' },
    ],
  },
  {
    component: CNavGroup,
    name: 'المواعيد والزيارات',
    icon: <CIcon icon={cilCalendar} customClassName="nav-icon" />,
    items: [
      { component: CNavItem, name: 'المواعيد',              to: '/base/AppointmentsPage' },
      { component: CNavItem, name: 'أنواع المواعيد',        to: '/base/AppointmentTypesPage' },
     ],
  },
  {
    component: CNavGroup,
    name: 'خطط العلاج',
    icon: <CIcon icon={cilDescription} customClassName="nav-icon" />,
    items: [
       { component: CNavItem, name: 'الخطط العلاجيه',        to: '/base/standard-plans' },
    ],
  },

  // ── الخدمات والفواتير ──
  {
    component: CNavTitle,
    name: 'الخدمات والفواتير',
  },
  {
    component: CNavGroup,
    name: 'الخدمات والفواتير',
    icon: <CIcon icon={cilDollar} customClassName="nav-icon" />,
    items: [
      { component: CNavItem, name: 'الخدمات',              to: '/base/ServicesPage' },
      { component: CNavItem, name: 'الفواتير',              to: '/base/Invoicespage' },
      { component: CNavItem, name: 'المصروفات',             to: '/base/ExpensesPage' },
      { component: CNavItem, name: 'كشف الحساب',            to: '/base/AccountStatementPage' },
    ],
  },

  // ── مخزون العيادة ──
  {
    component: CNavTitle,
    name: 'مخزون العيادة',
  },
  {
    component: CNavGroup,
    name: 'المخزون والموردون',
    icon: <CIcon icon={cilPuzzle} customClassName="nav-icon" />,
    items: [
      { component: CNavItem, name: 'المخزون',               to: '/base/InventoryPage' },
      { component: CNavItem, name: 'لوحة المخزون',          to: '/base/InventoryDashboard' },
      { component: CNavItem, name: 'الموردون',               to: '/base/SuppliersPage' },
    ],
  },

  // ── تقارير العيادة ──
  {
    component: CNavTitle,
    name: 'تقارير العيادة',
  },
  {
    component: CNavGroup,
    name: 'التقارير المالية',
    icon: <CIcon icon={cilChartPie} customClassName="nav-icon" />,
    items: [
      { component: CNavItem, name: 'تقرير الإيرادات',       to: '/base/RevenueReportPage' },
      { component: CNavItem, name: 'تقرير الديون',           to: '/base/DebtReportPage' },
      { component: CNavItem, name: 'تقرير المصروفات',        to: '/base/ExpenseReport' },
    ],
  },
  {
    component: CNavGroup,
    name: 'تقارير المرضى والمواعيد',
    icon: <CIcon icon={cilChartPie} customClassName="nav-icon" />,
    items: [
      { component: CNavItem, name: 'المرضى الجدد',                    to: '/base/NewPatientsReport' },
      { component: CNavItem, name: 'المرضى غير النشطين',              to: '/base/InactivePatientsReport' },
      { component: CNavItem, name: 'المواعيد اليومية والأسبوعية',     to: '/base/DailyWeeklyAppointmentsReport' },
      { component: CNavItem, name: 'تقرير الإلغاءات',                 to: '/base/CancellationReport' },
      { component: CNavItem, name: 'استخدام الأطباء',                  to: '/base/DoctorUtilizationReport' },
    ],
  },
  {
    component: CNavGroup,
    name: 'تقارير الخدمات والعلاج',
    icon: <CIcon icon={cilChartPie} customClassName="nav-icon" />,
    items: [
      { component: CNavItem, name: 'الخدمات الأكثر طلباً',   to: '/base/MostRequestedServices' },
      { component: CNavItem, name: 'خطط العلاج',              to: '/base/TreatmentPlansReport' },
      { component: CNavItem, name: 'الأدوية الأكثر وصفاً',   to: '/base/MostPrescribedDrugs' },
      { component: CNavItem, name: 'تقرير المخزون',           to: '/base/InventoryReportPage' },
    ],
  },
  {
    component: CNavGroup,
    name: 'تقارير الموظفين',
    icon: <CIcon icon={cilChartPie} customClassName="nav-icon" />,
    items: [
      { component: CNavItem, name: 'حضور الموظفين',           to: '/base/EmployeeAttendanceReport' },
      { component: CNavItem, name: 'شيفتات الموظفين',         to: '/base/EmployeeShiftsReport' },
    ],
  },

  // ════════════════════════════════════════════════
  //  ┌─────────────────────────────────────────┐
  //  │        نظام المطعم والكافيه             │
  //  └─────────────────────────────────────────┘
  // ════════════════════════════════════════════════

  // ── المنتجات والمخزون ──
  {
    component: CNavTitle,
    name: 'المنتجات والمخزون',
  },
     {
    component: CNavGroup,
    name: 'إدارة المخزون',
    icon: <CIcon icon={cilPuzzle} customClassName="nav-icon" />,
    items: [
      { component: CNavItem, name: 'المخزون',                   to: '/base/InventoryPage' },
      { component: CNavItem, name: 'طلبات إعادة المخزون',       to: '/base/reorder-requests' },
    ],
  },
  {
    component: CNavGroup,
    name: 'الهالك والسرقة',
    icon: <CIcon icon={cilWarning} customClassName="nav-icon" />,
    items: [
      { component: CNavItem, name: 'سجل الهالك',                to: '/base/WasteLogsPage' },
      { component: CNavItem, name: 'مراقبة الهالك والسرقة',     to: '/base/WasteFraudDashboard' },
      { component: CNavItem, name: 'خطوط الأساس',               to: '/base/WasteBaselinePage' },
      { component: CNavItem, name: 'تحليل الموظفين - هالك',     to: '/base/EmployeeWastePage' },
    ],
  },

  // ── تقارير المطعم ──
  {
    component: CNavTitle,
    name: 'تقارير المطعم',
  },
  {
    component: CNavGroup,
    name: 'تقارير المبيعات والعمليات',
    icon: <CIcon icon={cilChartPie} customClassName="nav-icon" />,
    items: [
      { component: CNavItem, name: 'تقرير العملاء',                   to: '/base/CustomerReport' },
      { component: CNavItem, name: 'تقرير الطلبات',                   to: '/base/OrdersReport' },
      { component: CNavItem, name: 'تقرير الفواتير',                  to: '/base/BillsReport' },
      { component: CNavItem, name: 'تقرير الشيفتات',                  to: '/base/ShiftReport' },
      { component: CNavItem, name: 'مقارنة المبيعات والتسليمات',      to: '/base/SalesVsDeliveries' },
      { component: CNavItem, name: 'توقعات المبيعات',                 to: '/base/SalesForecastChart' },
      { component: CNavItem, name: 'كشف الشذوذ',                     to: '/base/AnomalyDetectionDashboard' },
    ],
  },
  {
    component: CNavGroup,
    name: 'تقارير المنتجات والمخزون',
    icon: <CIcon icon={cilChartPie} customClassName="nav-icon" />,
    items: [
      { component: CNavItem, name: 'تقرير المنتجات',                   to: '/base/ProductsReport' },
      { component: CNavItem, name: 'تقرير كميات المنتجات',             to: '/base/ProductQtReports' },
      { component: CNavItem, name: 'تقرير قائمة الطعام',              to: '/base/MenuItemsReport' },
      { component: CNavItem, name: 'تقرير المخزون',                   to: '/base/InventoryItemsReport' },
      { component: CNavItem, name: 'تقرير الموردين',                   to: '/base/VendorReport' },
      { component: CNavItem, name: 'المنتجات المستلمة من الموردين',    to: '/base/ReceivedProductsFromVendorsReport' },
    ],
  },
  {
    component: CNavGroup,
    name: 'تقارير الخزينة والأذونات',
    icon: <CIcon icon={cilChartPie} customClassName="nav-icon" />,
    items: [
      { component: CNavItem, name: 'تقرير تسليمات الكاش',             to: '/base/CashRegisterDeliveriesReport' },
      { component: CNavItem, name: 'تقرير إيصالات الخزينة',           to: '/base/CashRegisterReceiptsReport' },
      { component: CNavItem, name: 'تقرير أذونات الدخول',             to: '/base/GoodEntryPermitReport' },
      { component: CNavItem, name: 'تقرير أذونات الخروج',             to: '/base/GoodExitPermitReport' },
    ],
  },
  {
    component: CNavGroup,
    name: 'تقارير الأحداث والعروض',
    icon: <CIcon icon={cilChartPie} customClassName="nav-icon" />,
    items: [
      { component: CNavItem, name: 'تقرير الأحداث',                   to: '/base/EventReports' },
      { component: CNavItem, name: 'تقرير العروض',                    to: '/base/OfferReports' },
    ],
  },

  // ════════════════════════════════════════════════
  //  الإعدادات العامة
  // ════════════════════════════════════════════════
  {
    component: CNavTitle,
    name: 'الإعدادات العامة',
  },
  {
    component: CNavGroup,
    name: 'الإعدادات',
    icon: <CIcon icon={cilSettings} customClassName="nav-icon" />,
    items: [
      { component: CNavItem, name: 'إدارة الصلاحيات',       to: '/base/ManageRole' },
      { component: CNavItem, name: 'تسجيل مستخدم جديد',     to: '/base/RegisterUser' },
      { component: CNavItem, name: 'الطاولات',               to: '/base/TableManager' },
      { component: CNavItem, name: 'إدارة إغلاق الفروع',    to: '/base/BranchStatusManager' },
      { component: CNavItem, name: 'اختيار الفرع',           to: '/base/BranchSelector' },
      { component: CNavItem, name: 'تسجيل الدخول',           to: '/base/Login' },
    ],
  },
]

export default _nav