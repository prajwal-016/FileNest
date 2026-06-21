import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import API from "../api/axiosConfig";
import { CustomSelect } from "../components/CustomSelect";
import { ConfirmModal } from "../components/ConfirmModal";

function AdminUsers({ setToken }) {
  const [users, setUsers] = useState([]);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("EMPLOYEE");
  const [quotaLimitMB, setQuotaLimitMB] = useState(100);

  const [editingUserId, setEditingUserId] = useState(null);
  const [editFullName, setEditFullName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editRole, setEditRole] = useState("EMPLOYEE");
  const [editQuotaLimitMB, setEditQuotaLimitMB] = useState("");

  const [userSearch, setUserSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    title: "",
    message: "",
    onConfirm: () => {},
    type: "danger",
  });

  const getUsers = async () => {
    try {
      const response = await API.get("/admin/users");
      setUsers(response.data);
      console.log("Admin Users:", response.data);
    } catch (error) {
      console.log(error);
      setMessage("Failed to load users ❌");
      setMessageType("danger");
    }
  };

  const createUser = async (e) => {
    e.preventDefault();

    if (!fullName.trim() || !email.trim() || !password.trim()) {
      setMessage("All fields are required ⚠️");
      setMessageType("warning");
      return;
    }

    try {
      await API.post("/admin/users", {
        fullName,
        email,
        password,
        role,
        quotaLimitMB: Number(quotaLimitMB) || 100,
      });

      setMessage("User created successfully ✅");
      setMessageType("success");

      setFullName("");
      setEmail("");
      setPassword("");
      setRole("EMPLOYEE");
      setQuotaLimitMB(100);

      getUsers();
    } catch (error) {
      console.log(error);
      setMessage(error.response?.data?.message || "User creation failed ❌");
      setMessageType("danger");
    }
  };

  const activateUser = async (userId) => {
    try {
      await API.patch(`/admin/users/${userId}/activate`);

      setMessage("User activated successfully ✅");
      setMessageType("success");

      getUsers();
    } catch (error) {
      console.log(error);
      setMessage("Failed to activate user ❌");
      setMessageType("danger");
    }
  };

  const deactivateUser = (userId) => {
    setConfirmState({
      isOpen: true,
      title: "Deactivate User",
      message: "Are you sure you want to deactivate this user?",
      type: "danger",
      onConfirm: async () => {
        setConfirmState((prev) => ({ ...prev, isOpen: false }));
        try {
          await API.patch(`/admin/users/${userId}/deactivate`);

          setMessage("User deactivated successfully ✅");
          setMessageType("success");

          getUsers();
        } catch (error) {
          console.log("Deactivate Error:", error.response?.data || error);
          console.log("Status:", error.response?.status);

          setMessage(
            error.response?.data?.message ||
              error.response?.data ||
              "Failed to deactivate user ❌",
          );

          setMessageType("danger");
        }
      },
    });
  };
  const startEdit = (user) => {
    setEditingUserId(user.id);
    setEditFullName(user.fullName);
    setEditEmail(user.email);
    setEditRole(user.roles?.[0] || "EMPLOYEE");
    setEditQuotaLimitMB(user.quotaLimitMB !== undefined ? user.quotaLimitMB : 100);
  };
  const cancelEdit = () => {
    setEditingUserId(null);
    setEditFullName("");
    setEditEmail("");
    setEditRole("EMPLOYEE");
    setEditQuotaLimitMB("");
  };
  const updateUser = async (userId) => {
    if (!editFullName.trim() || !editEmail.trim()) {
      setMessage("Name and email are required ⚠️");
      setMessageType("warning");
      return;
    }

    try {
      await API.put(`/admin/users/${userId}`, {
        fullName: editFullName,
        email: editEmail,
        role: editRole,
        quotaLimitMB: Number(editQuotaLimitMB) || 100,
      });

      setMessage("User updated successfully ✅");
      setMessageType("success");

      cancelEdit();
      getUsers();
    } catch (error) {
      console.log("Update User Error:", error.response?.data || error);

      setMessage(
        error.response?.data?.message ||
          error.response?.data ||
          "User update failed ❌",
      );

      setMessageType("danger");
    }
  };
  useEffect(() => {
    getUsers();
  }, []);
  const filteredUsers = users.filter((user) => {
    const name = (user.fullName || "").toLowerCase();
    const emailValue = (user.email || "").toLowerCase();

    const matchesSearch =
      name.includes(userSearch.toLowerCase()) ||
      emailValue.includes(userSearch.toLowerCase());

    const matchesRole =
      roleFilter === "ALL" ||
      user.roles?.includes(roleFilter) ||
      user.role === roleFilter;

    const matchesStatus =
      statusFilter === "ALL" ||
      (statusFilter === "ACTIVE" && user.active === true) ||
      (statusFilter === "INACTIVE" && user.active === false);

    return matchesSearch && matchesRole && matchesStatus;
  });
  return (
    <>
      <Navbar setToken={setToken} />

      <div className="container mt-5">
        <div className="text-start mb-4">
          <span className="font-serif-subtitle d-block mb-1">Administrative credentials and permissions</span>
          <h2 className="gradient-text-earth font-heading mb-2">Admin User Management 👥</h2>
          <p className="text-muted m-0">Create and manage FileNest users.</p>
        </div>

        {message && (
          <div className={`alert alert-${messageType} mt-3`}>{message}</div>
        )}

        <form onSubmit={createUser} className="card p-4 shadow-sm mt-3" style={{ zIndex: 3 }}>
          <h5 className="mb-3 d-flex align-items-center">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-success me-2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="16" y1="11" x2="22" y2="11"/></svg>
            Create New User
          </h5>

          <div className="row g-3">
            <div className="col-md-2">
              <input
                type="text"
                className="form-control"
                placeholder="Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>

            <div className="col-md-2">
              <input
                type="email"
                className="form-control"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="col-md-2">
              <input
                type="password"
                className="form-control"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <div className="col-md-2">
              <CustomSelect
                value={role}
                onChange={(val) => setRole(val)}
                options={[
                  { label: "ADMIN", value: "ADMIN" },
                  { label: "MANAGER", value: "MANAGER" },
                  { label: "EMPLOYEE", value: "EMPLOYEE" },
                  { label: "VIEWER", value: "VIEWER" },
                ]}
                className="w-100"
              />
            </div>

            <div className="col-md-2">
              <input
                type="number"
                className="form-control"
                placeholder="Quota (MB)"
                value={quotaLimitMB}
                onChange={(e) => setQuotaLimitMB(e.target.value)}
                min="1"
              />
            </div>

            <div className="col-md-2">
              <button className="btn btn-primary w-100" type="submit">
                Create
              </button>
            </div>
          </div>
        </form>

        <div className="card p-4 shadow-sm mt-4" style={{ zIndex: 2 }}>
          <div className="row g-3 align-items-center">
            <div className="col-md-6">
              <div className="input-group">
                <span className="input-group-text bg-white border-end-0 text-success">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                </span>
                <input
                  type="text"
                  className="form-control border-start-0"
                  placeholder="Search by name or email..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="col-md-3">
              <div className="d-flex align-items-center">
                <span className="text-muted me-2" style={{ whiteSpace: "nowrap", fontSize: "0.9rem" }}>Role:</span>
                <CustomSelect
                  value={roleFilter}
                  onChange={(val) => setRoleFilter(val)}
                  options={[
                    { label: "All Roles", value: "ALL" },
                    { label: "ADMIN", value: "ADMIN" },
                    { label: "MANAGER", value: "MANAGER" },
                    { label: "EMPLOYEE", value: "EMPLOYEE" },
                    { label: "VIEWER", value: "VIEWER" },
                  ]}
                  className="w-100"
                />
              </div>
            </div>

            <div className="col-md-3">
              <div className="d-flex align-items-center">
                <span className="text-muted me-2" style={{ whiteSpace: "nowrap", fontSize: "0.9rem" }}>Status:</span>
                <CustomSelect
                  value={statusFilter}
                  onChange={(val) => setStatusFilter(val)}
                  options={[
                    { label: "All Users", value: "ALL" },
                    { label: "Active Users", value: "ACTIVE" },
                    { label: "Inactive Users", value: "INACTIVE" },
                  ]}
                  className="w-100"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="table-responsive mt-4 mb-5" style={{ zIndex: 1 }}>
          <table className="table table-bordered table-hover">
            <thead className="table-secondary">
              <tr>
                <th>ID</th>
                <th>Full Name</th>
                <th>Email</th>
                <th>Roles</th>
                <th>Quota</th>
                <th>Status</th>
                <th>Created At</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.id}>
                  <td>{user.id}</td>

                  <td className="fw-semibold text-dark">
                    {editingUserId === user.id ? (
                      <input
                        type="text"
                        className="form-control"
                        value={editFullName}
                        onChange={(e) => setEditFullName(e.target.value)}
                      />
                    ) : (
                      user.fullName
                    )}
                  </td>

                  <td>
                    {editingUserId === user.id ? (
                      <input
                        type="email"
                        className="form-control"
                        value={editEmail}
                        onChange={(e) => setEditEmail(e.target.value)}
                      />
                    ) : (
                      user.email
                    )}
                  </td>

                  <td>
                    {editingUserId === user.id ? (
                       <CustomSelect
                         value={editRole}
                         onChange={(val) => setEditRole(val)}
                         options={[
                           { label: "ADMIN", value: "ADMIN" },
                           { label: "MANAGER", value: "MANAGER" },
                           { label: "EMPLOYEE", value: "EMPLOYEE" },
                           { label: "VIEWER", value: "VIEWER" },
                         ]}
                         className="w-100"
                       />
                    ) : (
                      <span className="badge bg-light text-secondary border border-light-subtle rounded-pill px-3 py-1">
                        {user.roles?.join(", ")}
                      </span>
                    )}
                  </td>

                  <td>
                    {editingUserId === user.id ? (
                      <input
                        type="number"
                        className="form-control form-control-sm"
                        value={editQuotaLimitMB}
                        onChange={(e) => setEditQuotaLimitMB(e.target.value)}
                        min="1"
                        style={{ width: "90px" }}
                      />
                    ) : (
                      <span className="fw-semibold text-dark">
                        {user.quotaLimitMB !== undefined ? `${user.quotaLimitMB} MB` : "100.0 MB"}
                      </span>
                    )}
                  </td>

                  <td>
                    {user.active ? (
                      <span className="badge bg-success-subtle text-success border border-success-subtle rounded-pill px-3 py-1">Active</span>
                    ) : (
                      <span className="badge bg-danger-subtle text-danger border border-danger-subtle rounded-pill px-3 py-1">Inactive</span>
                    )}
                  </td>

                  <td>{user.createdAt}</td>

                  <td>
                    {editingUserId === user.id ? (
                      <div className="d-flex gap-1">
                        <button
                          className="btn btn-sm btn-success d-flex align-items-center"
                          onClick={() => updateUser(user.id)}
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="me-1"><polyline points="20 6 9 17 4 12"/></svg>
                          Save
                        </button>

                        <button
                          className="btn btn-sm btn-secondary d-flex align-items-center"
                          onClick={cancelEdit}
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="d-flex gap-1">
                        <button
                          className="btn btn-sm btn-warning d-flex align-items-center"
                          onClick={() => startEdit(user)}
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="me-1"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4z"/></svg>
                          Edit
                        </button>

                        {user.active ? (
                          <button
                            className="btn btn-sm btn-danger d-flex align-items-center"
                            onClick={() => deactivateUser(user.id)}
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="me-1"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>
                            Deactivate
                          </button>
                        ) : (
                          <button
                            className="btn btn-sm btn-success d-flex align-items-center"
                            onClick={() => activateUser(user.id)}
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="me-1"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>
                            Activate
                          </button>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <ConfirmModal
        {...confirmState}
        onCancel={() => setConfirmState((prev) => ({ ...prev, isOpen: false }))}
      />
    </>
  );
}

export default AdminUsers;
