import React, { useState } from "react";
import { useQuery, useMutation } from "@apollo/client";
import { CREATE_USER, DELETE_USER, GET_USERS, UPDATE_USER } from "./Loginquery";
 
const UserManager = () => {
  const { data, loading, refetch } = useQuery(GET_USERS);
  const [createUser] = useMutation(CREATE_USER);
  const [updateUser] = useMutation(UPDATE_USER);
  const [deleteUser] = useMutation(DELETE_USER);

  const [search, setSearch] = useState("");
  const [form, setForm] = useState<any>({});
  const [editing, setEditing] = useState(false);

  const users = data?.getUsers || [];
 
  // 🔍 Search
  const filteredUsers = users.filter((u: any) =>
    u.username.toLowerCase().includes(search.toLowerCase())
  );
console.log("users:", users);
console.log("filteredUsers:", filteredUsers);
  // ➕ Create / Update
  const handleSubmit = async () => {
    if (editing) {
      await updateUser({ variables: form });
    } else {
      await createUser({ variables: form });
    }

    setForm({});
    setEditing(false);
    refetch();
  };

  // ✏️ Edit
  const handleEdit = (u: any) => {
    setForm(u);
    setEditing(true);
  };

  // 🗑 Delete
  const handleDelete = async (id: number) => {
    if (window.confirm("Delete user?")) {
      await deleteUser({ variables: { id } });
      refetch();
    }
  };

  return (
    <div className="container mt-4">
      <h3 className="mb-3">Users Management</h3>

      {/* 🔍 Search */}
      <input
        className="form-control mb-3"
        placeholder="Search..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {/* ➕ Form */}
      <div className="card p-3 mb-4">
        <h5>{editing ? "Update User" : "Create User"}</h5>

        <input
          className="form-control mb-2"
          placeholder="Username"
          value={form.username || ""}
          onChange={(e) =>
            setForm({ ...form, username: e.target.value })
          }
        />

        {!editing && (
          <input
            className="form-control mb-2"
            placeholder="Password"
            type="password"
            onChange={(e) =>
              setForm({ ...form, password: e.target.value })
            }
          />
        )}

        <input
          className="form-control mb-2"
          placeholder="Email"
          value={form.email || ""}
          onChange={(e) =>
            setForm({ ...form, email: e.target.value })
          }
        />

        <input
          className="form-control mb-2"
          placeholder="Full Name"
          value={form.fullName || ""}
          onChange={(e) =>
            setForm({ ...form, fullName: e.target.value })
          }
        />

        <button className="btn btn-success" onClick={handleSubmit}>
          <i className="fa fa-save me-2"></i>
          {editing ? "Update" : "Create"}
        </button>
      </div>

      {/* 📊 Table */}
      {loading ? (
        <p>Loading...</p>
      ) : (
        <table className="table table-bordered table-hover">
          <thead className="table-dark">
            <tr>
              <th>#</th>
              <th>Username</th>
              <th>Email</th>
              <th>Name</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredUsers.map((u: any, i: number) => (
              <tr key={u.id}>
                <td>{i + 1}</td>
                <td>{u.username}</td>
                <td>{u.email}</td>
                <td>{u.fullName}</td>
                <td>
                  <span
                    className={`badge ${
                      u.isActive ? "bg-success" : "bg-danger"
                    }`}
                  >
                    {u.isActive ? "Active" : "Inactive"}
                  </span>
                </td>

                <td>
                  <button
                    className="btn btn-sm btn-primary me-2"
                    onClick={() => handleEdit(u)}
                  >
                    <i className="fa fa-edit"></i>
                  </button>

                  <button
                    className="btn btn-sm btn-danger"
                    onClick={() => handleDelete(u.id)}
                  >
                    <i className="fa fa-trash"></i>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default UserManager;