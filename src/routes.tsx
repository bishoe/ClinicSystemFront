 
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

const Widgets = React.lazy(() => import('./views/widgets/Widgets'))
interface RouteItem {
  path: string;
  name?: string;
  exact?: boolean;
  element?: React.ElementType;
  permission?: string;
}

const routes: RouteItem[] = [
  { path: '/', exact: true, name: 'Home' },
  { path: '/dashboard', name: 'Dashboard', element: Dashboard },

  // ── Reports ──────────────────────────────────────────────────────────────
   

  


  // ── No-permission pages ───────────────────────────────────────────────────
  { path: '/base/LoginPage', name: 'تسجيل الدخول', element: LoginPage },
 { path: '/base/patient-records', name: 'Patient Records', element: PatientRecordsDashboard },
{ path: '/base/create-visit', name: 'Create Visit', element: CreatePatientVisit },
{ path: '/patient-records/create-visit', name: 'Create Visit', element: CreatePatientVisit },

{ path: '/base/standard-plans', name: 'Standard Plans', element: StandardTreatmentPlans },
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
  permission: Permissions.Roles.View        // ← أضف
},
{ 
  path: '/base/PermissionsPage', 
  element: PermissionsPage,
  permission: Permissions.Roles.View        // ← أضف
},
{ 
  path: '/base/BranchesPage', 
  element: BranchesPage,
  permission: Permissions.Branches.View     // ← محتاج تضيف في DB
},
{ 
  path: '/base/ClinicsPage', 
  element: ClinicsPage,
  permission: Permissions.Clinics.View      // ← محتاج تضيف في DB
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
  // permission: Permissions.Patients.View 
},
{ 
  path: '/base/EmployeesPage', 
  element: EmployeesPage,
  // permission: Permissions.Patients.View 
},
{ 
  path: '/base/AppointmentsPage', 
  element: AppointmentsPage,
  // permission: Permissions.Patients.View 
},
{ 
  path: '/base/ShiftsPage', 
    element: ShiftsPage,

 },


 


{ path: '/base/ShiftSettingsPage', element: ShiftSettingsPage },
{ path: '/base/AttendancePage', element: AttendancePage },
{ path: '/base/MedicalRecordsPage', element: MedicalRecordsPage },

{ path: '/base/TreatmentPlans', element: TreatmentPlans },
 
{ path: '/base/MedicalAttachmentsPage', element: MedicalAttachmentsPage },
{ path: '/base/TreatmentPlansPage', element: TreatmentPlansPage },
 
  
  
  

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