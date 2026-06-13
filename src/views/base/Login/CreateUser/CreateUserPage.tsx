// import React, { useState } from 'react';
// import { useMutation, useQuery, gql } from '@apollo/client';
 
// import { GET_ALL_BRANCHES } from '../../branch/branchQueries';

// // تأكد من وجود هذا الملف ويحتوي على GET_ALL_BRANCHES
 
// // تعريف الـ Interfaces
// interface Role {
//   RoleId: number;
//   name: string;
// }

// interface Branch {
//   branchID: number;
//   branchName: string;
// }

// interface RegistrationData {
//   roles: Role[];
// }

// const CREATE_USER = gql`
//   mutation CreateUser(
//     $username: String!
//     $password: String!
//     $email: String!
//     $fullName: String!
//     $roleId: Int
//     $employeeId: Int
//     $branchId: Int
//   ) {
//      createUser(
//       username: $username
//       password: $password
//       email: $email
//       fullName: $fullName
//       roleId: $roleId
//       employeeId: $employeeId
//       branchId: $branchId
//     ) {
//       userId
//       fullName
//     }
//   }
// `;

// const GET_REGISTRATION_DATA = gql`
//   query GetRegistrationData {
//     roles { 
//       RoleId 
//       name 
//     }
//   }
// `;

// const CreateUserPage = () => {
//   const [isSuperAdmin, setIsSuperAdmin] = useState(false);
//   const [formData, setFormData] = useState({
//     username: '', password: '', email: '', fullName: '',
//     RoleId: 0, employeeId: 0, branchId: 0
//   });

//   const { data: regData, loading: queryLoading, error: queryError } = useQuery<RegistrationData>(GET_REGISTRATION_DATA);
//   const { data: branchesData, loading: branchesLoading } = useQuery(GET_ALL_BRANCHES); // ✅ استخدم هذا لجلب الفروع
  
//   const [createUser, { loading: mutationLoading, error, data: resultData }] = useMutation(CREATE_USER);

// const handleSubmit = (e: React.FormEvent) => {
//   e.preventDefault();
  
//   createUser({ 
//     variables: { 
//       username: formData.username,
//       password: formData.password,
//       email: formData.email,
//       fullName: formData.fullName,
//       roleId: formData.RoleId || null,
//       employeeId: formData.employeeId || null,
//       branchId: isSuperAdmin ? null : (formData.branchId || null),
//     } 
//   });
// };

//   return (
//     <div className="container mt-4 pb-5">
//       <div className="card shadow border-0">
//         <div className="card-header bg-primary text-white py-3">
//           <h5 className="mb-0"><i className="fas fa-user-shield me-2"></i>إدارة مستخدمي النظام</h5>
//         </div>
//         <div className="card-body p-4">
//           <form onSubmit={handleSubmit} className="row g-3">
            
//             {/* خيار مدير النظام */}
//             <div className="col-12 mb-2">
//               <div className="form-check form-switch p-3 bg-light rounded border">
//                 <input 
//                   className="form-check-input ms-0 me-2" 
//                   type="checkbox" 
//                   id="superAdminSwitch"
//                   checked={isSuperAdmin}
//                   onChange={(e) => setIsSuperAdmin(e.target.checked)}
//                 />
//                 <label className="form-check-label fw-bold text-primary" htmlFor="superAdminSwitch">
//                   <i className="fas fa-star me-1"></i> مدير نظام (Super Admin - بدون فرع محدد)
//                 </label>
//               </div>
//             </div>

//             <div className="col-md-6">
//               <label className="form-label fw-bold">الاسم الكامل</label>
//               <input type="text" className="form-control" required placeholder="أدخل الاسم الرباعي"
//                 onChange={(e) => setFormData({...formData, fullName: e.target.value})} />
//             </div>

//             <div className="col-md-6">
//               <label className="form-label fw-bold">اسم المستخدم</label>
//               <div className="input-group">
//                 <span className="input-group-text"><i className="fas fa-at"></i></span>
//                 <input type="text" className="form-control" required placeholder="Username"
//                   onChange={(e) => setFormData({...formData, username: e.target.value})} />
//               </div>
//             </div>

//             <div className="col-md-6">
//               <label className="form-label fw-bold">البريد الإلكتروني</label>
//               <input type="email" className="form-control" required placeholder="email@clinic.com"
//                 onChange={(e) => setFormData({...formData, email: e.target.value})} />
//             </div>

//             <div className="col-md-6">
//               <label className="form-label fw-bold">كلمة المرور</label>
//               <input type="password" minLength={6} className="form-control" required 
//                 onChange={(e) => setFormData({...formData, password: e.target.value})} />
//             </div>

//             <div className="col-md-6">
//               <label className="form-label fw-bold">الدور الصلاحي</label>
//               <select 
//                 className="form-select" 
//                 required
//                 value={formData.RoleId || ""} 
//                 onChange={(e) => setFormData({...formData, RoleId: +e.target.value})}
//               >
//                 <option value="">{queryLoading ? "جاري تحميل الأدوار..." : "اختر الصلاحية..."}</option>
//                 {regData?.roles && regData.roles.map((role) => (
//                   <option key={role.RoleId} value={role.RoleId}>
//                     {role.name}
//                   </option>
//                 ))}
//               </select>
//               {queryError && <small className="text-danger">خطأ في تحميل الأدوار</small>}
//             </div>

//             <div className="col-md-6">
//               <label className="form-label fw-bold">الفرع التابع له</label>
//               <select 
//                 className={`form-select ${isSuperAdmin ? 'bg-light' : ''}`}
//                 disabled={isSuperAdmin}
//                 required={!isSuperAdmin}
//                 value={isSuperAdmin ? "" : (formData.branchId || "")}
//                 onChange={(e) => setFormData({...formData, branchId: +e.target.value})}
//               >
//                 <option value="">
//                   {isSuperAdmin ? "كل الفروع (مدير عام)" : (branchesLoading ? "جاري التحميل..." : "اختر الفرع...")}
//                 </option>
//                 {!isSuperAdmin && branchesData?.allBranchesList && branchesData.allBranchesList.map((b: Branch) => (
//                   <option key={b.branchID} value={b.branchID}>
//                     {b.branchName}
//                   </option>
//                 ))}
//               </select>
//             </div>

//             <div className="col-12 mt-4">
//               <hr />
//               {error && (
//                 <div className="alert alert-danger d-flex align-items-center">
//                   <i className="fas fa-exclamation-triangle me-2"></i>
//                   <div>{error.message}</div>
//                 </div>
//               )}
//               {resultData && (
//                 <div className="alert alert-success d-flex align-items-center">
//                   <i className="fas fa-check-circle me-2"></i>
//                   <div>تم إنشاء الحساب بنجاح للمستخدم: {resultData.createUser.fullName}</div>
//                 </div>
//               )}
//               <div className="text-end">
//                 <button type="submit" className="btn btn-primary px-5 py-2 fw-bold shadow-sm" 
//                   disabled={mutationLoading || queryLoading || branchesLoading}>
//                   {mutationLoading ? (
//                     <><span className="spinner-border spinner-border-sm me-2"></span>جاري الحفظ...</>
//                   ) : (
//                     <><i className="fas fa-save me-2"></i>حفظ وإضافة</>
//                   )}
//                 </button>
//               </div>
//             </div>
//           </form>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default CreateUserPage;
import React, { useState } from 'react';
import { useMutation, useQuery, gql } from '@apollo/client';
 
import { GET_ALL_BRANCHES } from '../../branch/branchQueries';
import { GET_EMPLOYEES } from '../../Employee/Employeequeries';
// استيراد الكويري والـ Fragment الخاصين بالموظفين (تأكد من تعديل المسار حسب مشروعك)
 
// تعريف الـ Interfaces
interface Role {
  RoleId: number;
  name: string;
}

interface Branch {
  branchID: number;
  branchName: string;
}

interface Employee {
  employeeID: number;
  fullName: string;
  isActive: boolean;
}

interface RegistrationData {
  roles: Role[];
}

interface EmployeesResponse {
  employees: {
    items: Employee[];
  };
}

const CREATE_USER = gql`
  mutation CreateUser(
    $username: String!
    $password: String!
    $email: String!
    $fullName: String!
    $roleId: Int
    $employeeId: Int
    $branchId: Int
  ) {
     createUser(
      username: $username
      password: $password
      email: $email
      fullName: $fullName
      roleId: $roleId
      employeeId: $employeeId
      branchId: $branchId
    ) {
      userId
      fullName
    }
  }
`;

const GET_REGISTRATION_DATA = gql`
  query GetRegistrationData {
    roles { 
      RoleId 
      name 
    }
  }
`;

const CreateUserPage = () => {
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [formData, setFormData] = useState({
    username: '', password: '', email: '', fullName: '',
    RoleId: 0, employeeId: 0, branchId: 0
  });

  const { data: regData, loading: queryLoading, error: queryError } = useQuery<RegistrationData>(GET_REGISTRATION_DATA);
  const { data: branchesData, loading: branchesLoading } = useQuery(GET_ALL_BRANCHES);
  
  // جلب لستة الموظفين النشطين فقط لربطهم بالحساب
  const { 
    data: employeesData, loading: employeesLoading, error: employeesError } = 
    useQuery<EmployeesResponse>(GET_EMPLOYEES, {

    variables: { filter: { isActive: true,page: 1,         // إجباري: الصفحة الأولى
      pageSize: 100 } } // فلتر لجلب الموظفين الشغالين فقط
  });
  
  const [createUser, { loading: mutationLoading, error, data: resultData }] = useMutation(CREATE_USER);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    createUser({ 
      variables: { 
        username: formData.username,
        password: formData.password,
        email: formData.email,
        fullName: formData.fullName,
        roleId: formData.RoleId || null,
        employeeId: formData.employeeId || null,
        branchId: isSuperAdmin ? null : (formData.branchId || null),
      } 
    });
  };

  return (
    <div className="container mt-4 pb-5">
      <div className="card shadow border-0">
        <div className="card-header bg-primary text-white py-3">
          <h5 className="mb-0"><i className="fas fa-user-shield me-2"></i>إدارة مستخدمي النظام</h5>
        </div>
        <div className="card-body p-4">
          <form onSubmit={handleSubmit} className="row g-3">
            
            {/* خيار مدير النظام */}
            <div className="col-12 mb-2">
              <div className="form-check form-switch p-3 bg-light rounded border">
                <input 
                  className="form-check-input ms-0 me-2" 
                  type="checkbox" 
                  id="superAdminSwitch"
                  checked={isSuperAdmin}
                  onChange={(e) => setIsSuperAdmin(e.target.checked)}
                />
                <label className="form-check-label fw-bold text-primary" htmlFor="superAdminSwitch">
                  <i className="fas fa-star me-1"></i> مدير نظام (Super Admin - بدون فرع محدد)
                </label>
              </div>
            </div>

            <div className="col-md-6">
              <label className="form-label fw-bold">الاسم الكامل</label>
              <input type="text" className="form-control" required placeholder="أدخل الاسم الرباعي"
                onChange={(e) => setFormData({...formData, fullName: e.target.value})} />
            </div>

            <div className="col-md-6">
              <label className="form-label fw-bold">اسم المستخدم</label>
              <div className="input-group">
                <span className="input-group-text"><i className="fas fa-at"></i></span>
                <input type="text" className="form-control" required placeholder="Username"
                  onChange={(e) => setFormData({...formData, username: e.target.value})} />
              </div>
            </div>

            <div className="col-md-6">
              <label className="form-label fw-bold">البريد الإلكتروني</label>
              <input type="email" className="form-control" required placeholder="email@clinic.com"
                onChange={(e) => setFormData({...formData, email: e.target.value})} />
            </div>

            <div className="col-md-6">
              <label className="form-label fw-bold">كلمة المرور</label>
              <input type="password" minLength={6} className="form-control" required 
                onChange={(e) => setFormData({...formData, password: e.target.value})} />
            </div>

            <div className="col-md-6">
              <label className="form-label fw-bold">الدور الصلاحي</label>
              <select 
                className="form-select" 
                required
                value={formData.RoleId || ""} 
                onChange={(e) => setFormData({...formData, RoleId: +e.target.value})}
              >
                <option value="">{queryLoading ? "جاري تحميل الأدوار..." : "اختر الصلاحية..."}</option>
                {regData?.roles && regData.roles.map((role) => (
                  <option key={role.RoleId} value={role.RoleId}>
                    {role.name}
                  </option>
                ))}
              </select>
              {queryError && <small className="text-danger">خطأ في تحميل الأدوار</small>}
            </div>

            <div className="col-md-6">
              <label className="form-label fw-bold">الفرع التابع له</label>
              <select 
                className={`form-select ${isSuperAdmin ? 'bg-light' : ''}`}
                disabled={isSuperAdmin}
                required={!isSuperAdmin}
                value={isSuperAdmin ? "" : (formData.branchId || "")}
                onChange={(e) => setFormData({...formData, branchId: +e.target.value})}
              >
                <option value="">
                  {isSuperAdmin ? "كل الفروع (مدير عام)" : (branchesLoading ? "جاري التحميل..." : "اختر الفرع...")}
                </option>
                {!isSuperAdmin && branchesData?.allBranchesList && branchesData.allBranchesList.map((b: Branch) => (
                  <option key={b.branchID} value={b.branchID}>
                    {b.branchName}
                  </option>
                ))}
              </select>
            </div>

            {/* الحقل الجديد: الـ Dropdown الخاص بربط الحساب بموظف محدد */}
            <div className="col-md-6">
              <label className="form-label fw-bold">ربط الحساب بموظف</label>
              <select 
                className="form-select" 
                value={formData.employeeId || ""} 
                onChange={(e) => setFormData({...formData, employeeId: +e.target.value})}
              >
                <option value="">
                  {employeesLoading ? "جاري تحميل الموظفين..." : "اختر الموظف (اختياري)..."}
                </option>
                {employeesData?.employees?.items && employeesData.employees.items.map((emp: Employee) => (
                  <option key={emp.employeeID} value={emp.employeeID}>
                    {emp.fullName}
                  </option>
                ))}
              </select>
              {employeesError && <small className="text-danger">خطأ في تحميل لستة الموظفين</small>}
            </div>

            <div className="col-12 mt-4">
              <hr />
              {error && (
                <div className="alert alert-danger d-flex align-items-center">
                  <i className="fas fa-exclamation-triangle me-2"></i>
                  <div>{error.message}</div>
                </div>
              )}
              {resultData && (
                <div className="alert alert-success d-flex align-items-center">
                  <i className="fas fa-check-circle me-2"></i>
                  <div>تم إنشاء الحساب بنجاح للمستخدم: {resultData.createUser.fullName}</div>
                </div>
              )}
              <div className="text-end">
                <button type="submit" className="btn btn-primary px-5 py-2 fw-bold shadow-sm" 
                  disabled={mutationLoading || queryLoading || branchesLoading || employeesLoading}>
                  {mutationLoading ? (
                    <><span className="spinner-border spinner-border-sm me-2"></span>جاري الحفظ...</>
                  ) : (
                    <><i className="fas fa-save me-2"></i>حفظ وإضافة</>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateUserPage;