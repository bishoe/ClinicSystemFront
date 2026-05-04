// /* eslint-disable @typescript-eslint/no-unused-vars */
// import React, { useEffect, useState } from 'react';
// import { useQuery, useMutation, useLazyQuery } from '@apollo/client';
// import {
//   GET_ALL_RESERVATIONS,
//   GET_RESERVATION_BY_ID,
//   CREATE_RESERVATION,
//   UPDATE_RESERVATION,
//   DELETE_RESERVATION,
// } from './reservationsQuery';
// import 'bootstrap/dist/css/bootstrap.min.css';
// import { reservations } from './reservations';
 
// import { GET_ALL_RESERVATIONS_STATUSES } from './ReservationsStatuses/RESERVATIONSQuery';
// import { GET_ALL_TABLES } from '../Tables copy/TableQueries';
// import { GET_ALL_CUSTOMERS } from '../Customers/customerQueries';
// import { Customer } from '../Customers/Customer';
 



// const ReservationsManager: React.FC = () => {
//   // eslint-disable-next-line @typescript-eslint/no-unused-vars
//   // const { loading, error,
//   //    // eslint-disable-next-line @typescript-eslint/no-unused-vars
//   //    data, refetch } = useQuery(GET_ALL_RESERVATIONS);

//     //  const {data: reservationsData,loading: reservationsLoading,error: reservationsError,} = useQuery<{ allReservations: reservations[] }>(GET_ALL_RESERVATIONS);

     
//   const [getReservationById] = useLazyQuery(GET_RESERVATION_BY_ID);
//   const [createReservation] = useMutation(CREATE_RESERVATION);
//   const [updateReservation] = useMutation(UPDATE_RESERVATION);
//   const [deleteReservation] = useMutation(DELETE_RESERVATION);
//   const [formState, setFormState] = useState<Partial<reservations>>({ statusID: 0 });
//   const [tableID, setTableID] = useState<number>(0);
//   const [statusID, setstatusID] = useState<number>(0);

//   const { loading, error, data, refetch } = useQuery(GET_ALL_RESERVATIONS);
// const { data: reservationsData, loading: reservationsLoading, error: reservationsError } = useQuery<{ allReservations: reservations[] }>(GET_ALL_RESERVATIONS);

  
//   // eslint-disable-next-line @typescript-eslint/no-unused-vars
//   // retrieve tables 
//   const { data: tablesData, loading: tablesLoading } = useQuery(GET_ALL_TABLES);
//   // eslint-disable-next-line @typescript-eslint/no-unused-vars
//   const { data: rESERVATIONSData, loading: RESERVATIONSLoading } = useQuery(GET_ALL_RESERVATIONS_STATUSES);


//      // Query customersData
//   const { data: customersData  } = useQuery(   GET_ALL_CUSTOMERS   );


//  const [formStateCustomer,setformStateCustomer]= useState<Partial<Customer>>({});
 
 
 

    
//     if (reservationsLoading) return <p>Loading...</p>;
//     if (reservationsError) return <p>Error: {reservationsError.message}</p>;

//   // Utility Method for Creating a Reservation
//     // const handleCreateReservation = async (  ) => {
//     //   const {customerID,reservationDate,statusID,tableID}= formState;
//     //   const formattedDate = new Date(reservationDate).toISOString(); // Convert to ISO 8601 format

//     //   if (!customerID || !reservationDate || !statusID || !tableID) {
//     //     alert("يرجى ملء جميع الحقول قبل الإرسال.");
//     //     return;
//     //   }
      
//     //   try {
//     //     const storedUser = localStorage.getItem("user"); 
    
//     //     const userId = storedUser ? JSON.parse(storedUser).userID : null; 
            
//     //         if (!userId) {
//     //           console.error("Error: No user ID found in localStorage.");
//     //           return;
//     //         }
        
//     //     const response = await createReservation({
//     //       variables: { customerID, reservationDate:formattedDate, statusID, tableID,createdBy:userId },
//     //     });
//     //     refetch();
//     //     setFormState({});
    

//     //     return response.data.addReservation;
//     //   } catch (err) {
//     //     console.error('Error creating reservation:', err);
//     //     throw err;
//     //   }
//     // };
//     const handleCreateReservation = async () => {
//       const { customerID, reservationDate, statusID, tableID } = formState;
    
//       if (!customerID || !reservationDate || !statusID || !tableID) {
//         alert("يرجى ملء جميع الحقول قبل الإرسال.");
//         return;
//       }
    
//       const formattedDate = new Date(reservationDate).toISOString(); // تحويل التاريخ لصيغة ISO
    
//       try {
//         const storedUser = localStorage.getItem("user");
//         const userId = storedUser ? JSON.parse(storedUser).userID : null;
    
//         if (!userId) {
//           console.error("Error: No user ID found in localStorage.");
//           return;
//         }
    
//         console.log("🚀 Sending reservation with:", { customerID, reservationDate: formattedDate, statusID, tableID, createdBy: userId });
    
//         const response = await createReservation({
//           variables: { customerId: customerID, reservationDate: formattedDate, statusID, tableId: tableID, createdBy: userId },
//         });
    
//         refetch();
//         setFormState({}); // تفريغ النموذج بعد الإضافة
//         return response.data.addReservation;
//       } catch (err) {
//         console.error("Error creating reservation:", err);
//         alert("حدث خطأ أثناء إنشاء الحجز.");
//       }
//     };
    
//   const handleUpdate = async () => {
//     const storedUser = localStorage.getItem("user"); 
    
// const userId = storedUser ? JSON.parse(storedUser).userID : null; 
    
//     if (!userId) {
//       console.error("Error: No user ID found in localStorage.");
//       return;
//     }

//     if (formState.reservationID) {
//       // const { reservationID, customerID, tableID, reservationDate, statusID } = formState;
//       await updateReservation({
//         variables: { 
//           reservationId: formState.reservationID,
//           customerId:formState.customerID,
//           tableId : formState.tableID,
//           reservationDate:formState.reservationDate,
//           statusID:formState.statusID,
//           updatedBy:userId
//           },
//         });
//         refetch();
//       }
//     };
  

//   // eslint-disable-next-line @typescript-eslint/no-unused-vars
//   const handleDelete = async (ReservationID: number) => {
//     await deleteReservation({ variables: { id: ReservationID } });
//     refetch();
//   };

//   const handleSelectById = async (reservationId: number) => {
//     try {
//       const response = await getReservationById({ variables: { reservationId } });
  
//       // التحقق من وجود البيانات
//       if (!response.data || !response.data.reservationById) {
//         console.error("No data found in response", response);
//         alert("لم يتم العثور على بيانات الحجز.");
//         return;
//       }
  
//       // تحديث الحالة بالبيانات المسترجعة
//       setFormState(response.data.reservationById);
//     } catch (error) {
//       console.error("Error fetching reservation by ID:", error);
//       alert("حدث خطأ أثناء جلب بيانات الحجز.");
//     }
//   };
  



//   return (
//     <div className="container mt-5">
//       <div className="card shadow p-4">
//         <h2 className="text-center mb-4">Reservations Manager</h2>
//         <form className="mb-4">
          

//         <div className="mb-3">
//   <label htmlFor="customerId" className="form-label">Customer</label>
 
//   <select
//   className="form-control"
//   value={formState.customerID || ''}
//   onChange={(e) => {
//     const selectedCustomerID = parseInt(e.target.value);
//     console.log("🔍 Selected Customer ID:", selectedCustomerID); // التحقق من القيم المختارة
//     setFormState({ ...formState, customerID: selectedCustomerID });
//   }}
// >
//   <option value="" disabled>اختر العميل</option>
//   {customersData?.allCustomers.map((customer: any) => (
//     <option key={customer.customerID} value={customer.customerID}>
//       {customer.name}
//     </option>
//   ))}
// </select>



// </div>

//       <div className="form-group">
//             <label>Table:</label>
//             <select
//               className="form-select"
//               value={formState.tableID ||''}
//               onChange={(e) => setFormState({...formState,tableID:parseInt(e.target.value)})}
//             >
//               <option value="" disabled>Select Table</option>
//               {tablesData?.allTables.map((table: any) => (
//                 <option key={table.tableID} value={table.tableID}>
//                   Table {table.tableNumber}
//                 </option>
//               ))}
//             </select>
//           </div>
            
//           <div className="mb-3">
//   <label htmlFor="reservationDate" className="form-label"> Reservation Date </label>
//   <input
//     type="date"
//     id="reservationDate"
//     className="form-control"
//     value={
//       formState.reservationDate
//         ? new Date(formState.reservationDate).toISOString().split('T')[0] // Convert to yyyy-MM-dd format
//         : ""
//     }
//     onChange={(e) =>
//       setFormState({ 
//         ...formState, 
//         reservationDate: e.target.value // Store the raw date string in yyyy-MM-dd format
//       })
//     }
//   />
 
//           </div>
          
//           <div className="form-group">
//             <label>Reservations Statuses:</label>
//             <select
//               className="form-select"
//               value={formState.statusID ||0}
//               onChange={(e) => setFormState({...formState,statusID:parseInt(e.target.value)})}
//             >
//               <option value={0}>Select status</option>
//               {rESERVATIONSData?.allReservationsStatuses.map((reservationsStatuses: any) => (
//                 <option key={reservationsStatuses.statusID} value={reservationsStatuses.statusID}>
//                     {reservationsStatuses.statusName}
//                 </option>
//               ))}
//             </select>
//           </div>
//           <div className="d-flex justify-content-between">
//           <button
//   type="button"
//   className="btn btn-primary"
//   onClick={ handleCreateReservation}
// >
//   Add Reservation
// </button>
//             <button
//               type="button"
//               className="btn btn-success"
//               onClick={handleUpdate}
//             >
//               Update Reservation
//             </button>
//           </div>
//         </form>

//         <h3 className="text-center mb-3">Reservations</h3>
//         <ul className="list-group">
//         {reservationsData?.allReservations?.map((reservation, index) => (
//   <li key={`${reservation.reservationID}-${index}`} className="list-group-item d-flex justify-content-between align-items-center">

//         <span>
//           <strong>ID:</strong> {reservation.reservationID} -{' '}
//           <strong>Customer name:</strong> {reservation.name} -{' '}
//           <strong>tableNumber:</strong> {reservation.tableNumber} -{' '}
//           <strong>Date:</strong> {reservation.reservationDate ? new Date(reservation.reservationDate).toLocaleDateString() : 'N/A'} -{' '}
//            <strong>Status:</strong> {reservation.statusName}

//         </span>
//         <div>
//           <button
//             type="button"
//             className="btn btn-sm btn-info me-2"
//             onClick={() => reservation.reservationID !== undefined && handleSelectById(reservation.reservationID)}
//           >
//             Select
//           </button>
//           <button
//             type="button"
//             className="btn btn-sm btn-danger"
//             onClick={() => reservation.reservationID !== undefined && handleDelete(reservation.reservationID)}
//           >
//             Delete
//           </button>
//         </div>
//       </li>
//     ))}
//   </ul>

//       </div>
//     </div>
//   );
// };

// export default ReservationsManager;
/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useEffect, useState } from 'react';
import { useQuery, useMutation, useLazyQuery } from '@apollo/client';
import {
  GET_ALL_RESERVATIONS,
  GET_RESERVATION_BY_ID,
  CREATE_RESERVATION,
  UPDATE_RESERVATION,
  DELETE_RESERVATION,
} from './reservationsQuery';
import 'bootstrap/dist/css/bootstrap.min.css';
import { reservations } from './reservations';
import { GET_ALL_RESERVATIONS_STATUSES } from './ReservationsStatuses/RESERVATIONSQuery';
import { GET_ALL_TABLES } from '../Tables copy/TableQueries';
import { GET_ALL_CUSTOMERS } from '../Customers/customerQueries';
import { Customer } from '../Customers/Customer';
import { useHasPermission } from '../permissions/stores/useHasPermission'; // ✅

const ReservationsManager: React.FC = () => {
  // ✅ صلاحيات الحجوزات
  const canView   = useHasPermission("view_reservations");
  const canCreate = useHasPermission("create_reservations");
  const canUpdate = useHasPermission("update_reservations");
  const canDelete = useHasPermission("delete_reservations");

  const [getReservationById] = useLazyQuery(GET_RESERVATION_BY_ID);
  const [createReservation] = useMutation(CREATE_RESERVATION);
  const [updateReservation] = useMutation(UPDATE_RESERVATION);
  const [deleteReservation] = useMutation(DELETE_RESERVATION);
  const [formState, setFormState] = useState<Partial<reservations>>({ statusID: 0 });
  const [tableID, setTableID] = useState<number>(0);
  const [statusID, setstatusID] = useState<number>(0);

  const { loading, error, data, refetch } = useQuery(GET_ALL_RESERVATIONS);
  const { data: reservationsData, loading: reservationsLoading, error: reservationsError } = useQuery<{ allReservations: reservations[] }>(GET_ALL_RESERVATIONS);

  const { data: tablesData, loading: tablesLoading } = useQuery(GET_ALL_TABLES);
  const { data: rESERVATIONSData, loading: RESERVATIONSLoading } = useQuery(GET_ALL_RESERVATIONS_STATUSES);
  const { data: customersData } = useQuery(GET_ALL_CUSTOMERS);

  const [formStateCustomer, setformStateCustomer] = useState<Partial<Customer>>({});

  if (reservationsLoading) return <p>Loading...</p>;
  if (reservationsError) return <p>Error: {reservationsError.message}</p>;

  // ✅ لو مش عنده view_reservations
  if (!canView) return (
    <div className="container mt-5 text-center text-danger" dir="rtl">
      <i className="fas fa-ban me-2"></i> ليس لديك صلاحية لعرض الحجوزات.
    </div>
  );

  const handleCreateReservation = async () => {
    const { customerID, reservationDate, statusID, tableID } = formState;
    if (!customerID || !reservationDate || !statusID || !tableID) {
      alert("يرجى ملء جميع الحقول قبل الإرسال.");
      return;
    }
    const formattedDate = new Date(reservationDate).toISOString();
    try {
      const storedUser = localStorage.getItem("user");
      const userId = storedUser ? JSON.parse(storedUser).userID : null;
      if (!userId) { console.error("Error: No user ID found in localStorage."); return; }
      const response = await createReservation({
        variables: { customerId: customerID, reservationDate: formattedDate, statusID, tableId: tableID, createdBy: userId },
      });
      refetch();
      setFormState({});
      return response.data.addReservation;
    } catch (err) {
      console.error("Error creating reservation:", err);
      alert("حدث خطأ أثناء إنشاء الحجز.");
    }
  };

  const handleUpdate = async () => {
    const storedUser = localStorage.getItem("user");
    const userId = storedUser ? JSON.parse(storedUser).userID : null;
    if (!userId) { console.error("Error: No user ID found in localStorage."); return; }
    if (formState.reservationID) {
      await updateReservation({
        variables: {
          reservationId: formState.reservationID,
          customerId: formState.customerID,
          tableId: formState.tableID,
          reservationDate: formState.reservationDate,
          statusID: formState.statusID,
          updatedBy: userId
        },
      });
      refetch();
    }
  };

  const handleDelete = async (ReservationID: number) => {
    await deleteReservation({ variables: { id: ReservationID } });
    refetch();
  };

  const handleSelectById = async (reservationId: number) => {
    try {
      const response = await getReservationById({ variables: { reservationId } });
      if (!response.data || !response.data.reservationById) {
        alert("لم يتم العثور على بيانات الحجز.");
        return;
      }
      setFormState(response.data.reservationById);
    } catch (error) {
      console.error("Error fetching reservation by ID:", error);
      alert("حدث خطأ أثناء جلب بيانات الحجز.");
    }
  };

  return (
    <div className="container mt-5">
      <div className="card shadow p-4">
        <h2 className="text-center mb-4">Reservations Manager</h2>

        {/* ✅ فورم بس لو عنده create أو update */}
        {(canCreate || canUpdate) && (
          <form className="mb-4">
            <div className="mb-3">
              <label htmlFor="customerId" className="form-label">Customer</label>
              <select
                className="form-control"
                value={formState.customerID || ''}
                onChange={(e) => setFormState({ ...formState, customerID: parseInt(e.target.value) })}
              >
                <option value="" disabled>اختر العميل</option>
                {customersData?.allCustomers.map((customer: any) => (
                  <option key={customer.customerID} value={customer.customerID}>
                    {customer.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Table:</label>
              <select
                className="form-select"
                value={formState.tableID || ''}
                onChange={(e) => setFormState({ ...formState, tableID: parseInt(e.target.value) })}
              >
                <option value="" disabled>Select Table</option>
                {tablesData?.allTables.map((table: any) => (
                  <option key={table.tableID} value={table.tableID}>
                    Table {table.tableNumber}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-3">
              <label htmlFor="reservationDate" className="form-label">Reservation Date</label>
              <input
                type="date"
                id="reservationDate"
                className="form-control"
                value={
                  formState.reservationDate
                    ? new Date(formState.reservationDate).toISOString().split('T')[0]
                    : ""
                }
                onChange={(e) => setFormState({ ...formState, reservationDate: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>Reservations Statuses:</label>
              <select
                className="form-select"
                value={formState.statusID || 0}
                onChange={(e) => setFormState({ ...formState, statusID: parseInt(e.target.value) })}
              >
                <option value={0}>Select status</option>
                {rESERVATIONSData?.allReservationsStatuses.map((reservationsStatuses: any) => (
                  <option key={reservationsStatuses.statusID} value={reservationsStatuses.statusID}>
                    {reservationsStatuses.statusName}
                  </option>
                ))}
              </select>
            </div>

            <div className="d-flex justify-content-between mt-3">
              {/* ✅ زر الإضافة بس لو عنده create */}
              {canCreate && (
                <button type="button" className="btn btn-primary" onClick={handleCreateReservation}>
                  Add Reservation
                </button>
              )}
              {/* ✅ زر التحديث بس لو عنده update */}
              {canUpdate && (
                <button type="button" className="btn btn-success" onClick={handleUpdate}>
                  Update Reservation
                </button>
              )}
            </div>
          </form>
        )}

        <h3 className="text-center mb-3">Reservations</h3>
        <ul className="list-group">
          {reservationsData?.allReservations?.map((reservation, index) => (
            <li key={`${reservation.reservationID}-${index}`} className="list-group-item d-flex justify-content-between align-items-center">
              <span>
                <strong>ID:</strong> {reservation.reservationID} -{' '}
                <strong>Customer name:</strong> {reservation.name} -{' '}
                <strong>tableNumber:</strong> {reservation.tableNumber} -{' '}
                <strong>Date:</strong> {reservation.reservationDate ? new Date(reservation.reservationDate).toLocaleDateString() : 'N/A'} -{' '}
                <strong>Status:</strong> {reservation.statusName}
              </span>
              <div>
                {/* ✅ زر Select بس لو عنده update */}
                {canUpdate && (
                  <button
                    type="button"
                    className="btn btn-sm btn-info me-2"
                    onClick={() => reservation.reservationID !== undefined && handleSelectById(reservation.reservationID)}
                  >
                    Select
                  </button>
                )}
                {/* ✅ زر Delete بس لو عنده delete */}
                {canDelete && (
                  <button
                    type="button"
                    className="btn btn-sm btn-danger"
                    onClick={() => reservation.reservationID !== undefined && handleDelete(reservation.reservationID)}
                  >
                    Delete
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>

      </div>
    </div>
  );
};

export default ReservationsManager;