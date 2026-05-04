import React, { useState } from "react";
import { useQuery, useMutation } from "@apollo/client";
import {
  GET_ALL_RESERVATIONS_STATUSES,
  CREATE_RESERVATIONS_STATUSES,
  UPDATE_RESERVATIONS_STATUSES,
  DELETE_RESERVATIONS_STATUSES,
} from "./RESERVATIONSQuery";
import { ReservationStatus } from "./ReservationStatus";
import { parseJwt } from "../../../../views/base/Login/utils/jwt";
import withReactContent from "sweetalert2-react-content";
import Swal from "sweetalert2";


const MySwal = withReactContent(Swal);
const ReservationsStatusesManager: React.FC = () => {
  const { data, loading, error } = useQuery<{ allReservationsStatuses: ReservationStatus[] }>(
    GET_ALL_RESERVATIONS_STATUSES
  );

  const [createStatus] = useMutation(CREATE_RESERVATIONS_STATUSES, {
    update(cache, { data: { createReservationsStatuses } }) {
      if (!createReservationsStatuses) return;
      cache.modify({
        fields: {
          allReservationsStatuses(existingStatuses = []) {
            return [...existingStatuses, createReservationsStatuses];
          },
        },
      });
    },
  });

  const [updateStatus] = useMutation(UPDATE_RESERVATIONS_STATUSES);
  const [deleteStatus] = useMutation(DELETE_RESERVATIONS_STATUSES, {
    update(cache, { data: { deleteReservationsStatuses } }) {
      if (!deleteReservationsStatuses) return;
      cache.modify({
        fields: {
          allReservationsStatuses(existingStatuses = [], { readField }) {
            return existingStatuses.filter(
              (status: any) => readField("statusID", status) !== deleteReservationsStatuses.statusID
            );
          },
        },
      });
    },
  });

  const [statusName, setStatusName] = useState("");
  const [editingStatus, setEditingStatus] = useState<ReservationStatus | null>(null);
// دالة لقراءة الـ Cookie
const getCookie = (name: string): string | null => {
  const cookies = document.cookie
    .split(";")
    .reduce((acc: any, cookie) => {
      const [key, value] = cookie.split("=").map((c) => c.trim());
      acc[key] = decodeURIComponent(value);
      return acc;
    }, {});
  return cookies[name] || null;
};



// دالة مساعدة للحصول على userID من الـ JWT
const getCurrentUserId = (): number | null => {
  const token = getCookie("access_token");
  if (!token) {
    console.error("No access token found in cookies.");
    return null;
  }

  const decoded = parseJwt(token);
    const userId = decoded?.userId ? parseInt(decoded.userId) : null;

  if (!userId || isNaN(userId)) {
    console.error("Invalid or missing userID in JWT:", decoded);
    return null;
  }

  return userId;
};
  // const handleCreate = async () => {
  //   if (!statusName.trim()) return;

  //   const storedUser = localStorage.getItem("user");
  //   const userId = storedUser ? JSON.parse(storedUser).userID : null;

  //   if (!userId) {
  //     console.error("Error: No user ID found in localStorage.");
  //     return;
  //   }

  //   await createStatus({ variables: { statusName, createdBy: userId } });
  //   setStatusName("");
  // };

  // const handleUpdate = async () => {
  //   if (!editingStatus || !statusName.trim()) return;

  //   const storedUser = localStorage.getItem("user");
  //   const userId = storedUser ? JSON.parse(storedUser).userID : null;

  //   if (!userId) {
  //     console.error("Error: No user ID found in localStorage.");
  //     return;
  //   }

  //   await updateStatus({
  //     variables: { statusID: editingStatus.statusID, statusName, updatedBy: userId },
  //   });

  //   setEditingStatus(null);
  //   setStatusName("");
  // };
const handleCreate = async () => {
  if (!statusName.trim()) {
    alert("اسم الحالة مطلوب.");
    return;
  }

  const userId = getCurrentUserId();
  if (!userId) {
    console.error("Error: No user ID found in JWT.");
    alert("الرجاء تسجيل الدخول لإنشاء الحالة.");
    return;
  }

  try {
    await createStatus({
      variables: {
        statusName: statusName.trim(),
        createdBy: userId,
      },
    });

    alert("تم إنشاء الحالة بنجاح!");
         MySwal.fire({
        icon: 'success',
        title: 'تم الإنشاء!',
        text: 'تم إنشاء الحالة بنجاح!',
      });
    setStatusName("");

  } catch (err: any) {
    console.error("خطأ في إنشاء الحالة:", err);
    alert(`فشل في إنشاء الحالة: ${err.message || "خطأ غير معروف"}`);
  }
};
const handleUpdate = async () => {
  if (!editingStatus || !statusName.trim()) {
    alert("اسم الحالة مطلوب.");
    return;
  }

  const userId = getCurrentUserId();
  if (!userId) {
    console.error("Error: No user ID found in JWT.");
    alert("الرجاء تسجيل الدخول لتحديث الحالة.");
    return;
  }

  try {
    await updateStatus({
      variables: {
        statusID: editingStatus.statusID,
        statusName: statusName.trim(),
        updatedBy: userId,
      },
    });

    //alert("تم تحديث الحالة بنجاح!");
     MySwal.fire({
        icon: 'success',
        title: 'تم الإنشاء!',
        text: 'تم تحديث الحالة بنجاح!!',
      });
    setEditingStatus(null);
    setStatusName("");
   } catch (err: any) {
    console.error("خطأ في تحديث الحالة:", err);
    alert(`فشل في تحديث الحالة: ${err.message || "خطأ غير معروف"}`);
  }
};
  const handleDelete = async (statusID: number) => {
    await deleteStatus({ variables: { statusID } });
  };

  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error: {error.message}</p>;

  const uniqueStatuses = data?.allReservationsStatuses
    ? Array.from(new Map(data.allReservationsStatuses.map((s) => [s.statusID, s])).values())
    : [];

  return (
    <div className="container mt-5">
      <h1 className="text-center mb-4">Reservations Statuses</h1>

      <div className="mb-4">
        <input
          type="text"
          placeholder="Enter status name"
          value={statusName}
          onChange={(e) => setStatusName(e.target.value)}
          className="form-control mb-2"
        />
        {editingStatus ? (
          <button onClick={handleUpdate} className="btn btn-primary w-100">
            Update
          </button>
        ) : (
          <button onClick={handleCreate} className="btn btn-success w-100">
            Create
          </button>
        )}
      </div>

      <table className="table table-striped">
        <thead className="thead-dark">
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {uniqueStatuses.map((status) => (
            <tr key={status.statusID}>
              <td>{status.statusID}</td>
              <td>{status.statusName}</td>
              <td>
                <button
                  onClick={() => {
                    setEditingStatus(status);
                    setStatusName(status.statusName);
                  }}
                  className="btn btn-warning btn-sm mr-2"
                >
                  Edit
                </button>
                <button onClick={() => handleDelete(status.statusID)} className="btn btn-danger btn-sm">
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ReservationsStatusesManager;
