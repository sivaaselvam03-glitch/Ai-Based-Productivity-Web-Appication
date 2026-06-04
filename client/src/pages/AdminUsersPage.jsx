import { Search, Trash2, Users } from "lucide-react";
import { useEffect, useState } from "react";
import {
  deleteAdminUser,
  getAdminUsers,
  updateAdminUserRole
} from "../api/userApi.js";
import { Alert } from "../components/Alert.jsx";

export function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    pages: 1,
    total: 0,
    limit: 10
  });
  const [filters, setFilters] = useState({
    search: "",
    role: "",
    page: 1
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function loadUsers(nextFilters = filters) {
    setLoading(true);
    setError("");

    try {
      const data = await getAdminUsers({
        ...nextFilters,
        role: nextFilters.role || undefined
      });
      setUsers(data.users);
      setPagination(data.pagination);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUsers(filters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.page]);

  function handleSearchSubmit(event) {
    event.preventDefault();
    const nextFilters = { ...filters, page: 1 };
    setFilters(nextFilters);
    loadUsers(nextFilters);
  }

  async function handleRoleChange(id, role) {
    setError("");

    try {
      const data = await updateAdminUserRole(id, role);
      setUsers((current) =>
        current.map((user) => (user.id === id ? data.user : user))
      );
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this user account?")) {
      return;
    }

    setError("");

    try {
      await deleteAdminUser(id);
      await loadUsers(filters);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <div className="mx-auto max-w-6xl">
      <section className="rounded-lg border border-neutral-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-teal-700">
              Admin
            </p>
            <h1 className="mt-2 text-3xl font-semibold">User directory</h1>
            <p className="mt-2 text-sm text-neutral-500">
              Search, paginate, update roles, and remove accounts.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-lg border border-neutral-200 px-3 py-2 text-sm font-semibold text-neutral-600">
            <Users className="h-4 w-4" />
            {pagination.total} users
          </div>
        </div>

        <form
          onSubmit={handleSearchSubmit}
          className="mt-5 grid gap-3 lg:grid-cols-[1fr_160px_auto]"
        >
          <label className="flex h-11 items-center gap-2 rounded-lg border border-neutral-300 px-3">
            <Search className="h-4 w-4 text-neutral-400" />
            <input
              value={filters.search}
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  search: event.target.value
                }))
              }
              placeholder="Search name, email, or phone"
              className="min-w-0 flex-1 border-0 bg-transparent text-sm outline-none"
            />
          </label>
          <select
            value={filters.role}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                role: event.target.value
              }))
            }
            className="h-11 rounded-lg border border-neutral-300 bg-white px-3 text-sm"
          >
            <option value="">All roles</option>
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
          <button
            type="submit"
            className="h-11 rounded-lg bg-teal-600 px-5 text-sm font-semibold text-white"
          >
            Search
          </button>
        </form>
      </section>

      <section className="mt-5 rounded-lg border border-neutral-200 bg-white shadow-sm">
        <div className="p-4">
          <Alert type="error">{error}</Alert>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-y border-neutral-200 bg-neutral-50 text-xs uppercase tracking-[0.08em] text-neutral-500">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Verified</th>
                <th className="px-4 py-3">Created</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-4 py-8 text-center text-neutral-500">
                    Loading users...
                  </td>
                </tr>
              ) : users.length ? (
                users.map((user) => (
                  <tr key={user.id} className="border-b border-neutral-100">
                    <td className="px-4 py-3">
                      <p className="font-semibold">{user.fullName}</p>
                      <p className="text-neutral-500">{user.email}</p>
                    </td>
                    <td className="px-4 py-3 text-neutral-600">
                      {user.phoneNumber}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={user.role}
                        onChange={(event) =>
                          handleRoleChange(user.id, event.target.value)
                        }
                        className="h-9 rounded-lg border border-neutral-300 bg-white px-2 text-sm"
                      >
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-semibold ${
                          user.isEmailVerified
                            ? "bg-teal-50 text-teal-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {user.isEmailVerified ? "Verified" : "Pending"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-neutral-600">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleDelete(user.id)}
                        className="inline-flex h-9 items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 text-xs font-semibold text-rose-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-4 py-8 text-center text-neutral-500">
                    No users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-200 p-4 text-sm">
          <p className="text-neutral-500">
            Page {pagination.page} of {pagination.pages}
          </p>
          <div className="flex gap-2">
            <button
              disabled={pagination.page <= 1}
              onClick={() =>
                setFilters((current) => ({
                  ...current,
                  page: current.page - 1
                }))
              }
              className="h-9 rounded-lg border border-neutral-200 px-3 font-semibold text-neutral-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Previous
            </button>
            <button
              disabled={pagination.page >= pagination.pages}
              onClick={() =>
                setFilters((current) => ({
                  ...current,
                  page: current.page + 1
                }))
              }
              className="h-9 rounded-lg border border-neutral-200 px-3 font-semibold text-neutral-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
