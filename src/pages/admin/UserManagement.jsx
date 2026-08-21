import { useEffect, useState } from "react";

const API_BASE_URL = "http://127.0.0.1:5000";

function UserManagement() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [updatingId, setUpdatingId] = useState(null);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    // =====================================================
    // FETCH STUDENTS
    // =====================================================

    const fetchUsers = async () => {
        try {
            setLoading(true);
            setError("");

            const token = localStorage.getItem("access_token");

            if (!token) {
                throw new Error("Authentication token not found.");
            }

            const response = await fetch(
                `${API_BASE_URL}/api/admin/users?role=student`,
                {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Failed to load students."
                );
            }

            const userList =
                data.users ||
                data.data?.users ||
                data.data ||
                [];

            setUsers(
                Array.isArray(userList)
                    ? userList
                    : []
            );

        } catch (err) {
            console.error("Users loading error:", err);
            setError(err.message || "Something went wrong.");
        } finally {
            setLoading(false);
        }
    };

    // =====================================================
    // INITIAL LOAD
    // =====================================================

    useEffect(() => {
        fetchUsers();
    }, []);

    // =====================================================
    // ACTIVATE / DEACTIVATE USER
    // =====================================================

    const updateUserStatus = async (user) => {
        try {
            setUpdatingId(user.id);
            setError("");

            const token = localStorage.getItem("access_token");

            if (!token) {
                throw new Error("Authentication token not found.");
            }

            // Backend status is a STRING:
            // "active" or "inactive"

            const newStatus =
                user.status === "active"
                    ? "inactive"
                    : "active";

            const response = await fetch(
                `${API_BASE_URL}/api/admin/users/${user.id}/status`,
                {
                    method: "PATCH",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        status: newStatus,
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    "Failed to update user status."
                );
            }

            // Update UI immediately
            setUsers((currentUsers) =>
                currentUsers.map((currentUser) =>
                    currentUser.id === user.id
                        ? {
                              ...currentUser,
                              status: newStatus,
                          }
                        : currentUser
                )
            );

        } catch (err) {
            console.error(
                "Status update error:",
                err
            );

            setError(
                err.message ||
                "Failed to update user status."
            );

        } finally {
            setUpdatingId(null);
        }
    };

    // =====================================================
    // FILTER USERS
    // =====================================================

    const filteredUsers = users.filter((user) => {
        const searchValue =
            search.trim().toLowerCase();

        const name =
            String(
                user.name || ""
            ).toLowerCase();

        const email =
            String(
                user.email || ""
            ).toLowerCase();

        const matchesSearch =
            !searchValue ||
            name.includes(searchValue) ||
            email.includes(searchValue);

        const matchesStatus =
            statusFilter === "all" ||
            user.status === statusFilter;

        return (
            matchesSearch &&
            matchesStatus
        );
    });

    // =====================================================
    // COUNTS
    // =====================================================

    const totalStudents = users.length;

    const activeStudents = users.filter(
        (user) =>
            user.status === "active"
    ).length;

    const inactiveStudents = users.filter(
        (user) =>
            user.status === "inactive"
    ).length;

    // =====================================================
    // LOADING
    // =====================================================

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-100 flex items-center justify-center">
                <div className="text-center">
                    <div className="h-10 w-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>

                    <p className="mt-4 text-slate-600">
                        Loading students...
                    </p>
                </div>
            </div>
        );
    }

    // =====================================================
    // ERROR
    // =====================================================

    if (error && users.length === 0) {
        return (
            <div className="min-h-screen bg-slate-100 p-8">
                <div className="max-w-6xl mx-auto">
                    <div className="bg-white border border-red-200 rounded-xl p-6 shadow-sm">
                        <h2 className="text-xl font-semibold text-red-600">
                            Unable to load students
                        </h2>

                        <p className="mt-2 text-slate-600">
                            {error}
                        </p>

                        <button
                            onClick={fetchUsers}
                            className="mt-5 px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                        >
                            Try Again
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // =====================================================
    // MAIN UI
    // =====================================================

    return (
        <div className="min-h-screen bg-slate-100">

            {/* ================================================= */}
            {/* HEADER */}
            {/* ================================================= */}

            <header className="bg-white border-b border-slate-200">
                <div className="max-w-7xl mx-auto px-6 py-5">

                    <div className="flex items-center justify-between">

                        <div>
                            <p className="text-sm font-medium text-blue-600">
                                QuizForge Administration
                            </p>

                            <h1 className="text-3xl font-bold text-slate-900 mt-1">
                                Manage Students
                            </h1>

                            <p className="text-slate-500 mt-1">
                                View and manage registered student accounts.
                            </p>
                        </div>

                        <button
                            onClick={fetchUsers}
                            className="px-4 py-2.5 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition"
                        >
                            Refresh
                        </button>

                    </div>

                </div>
            </header>

            {/* ================================================= */}
            {/* CONTENT */}
            {/* ================================================= */}

            <main className="max-w-7xl mx-auto px-6 py-8">

                {/* ================================================= */}
                {/* ERROR MESSAGE */}
                {/* ================================================= */}

                {error && (
                    <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-5 py-4 rounded-xl">
                        {error}

                        <button
                            onClick={() => setError("")}
                            className="ml-4 underline"
                        >
                            Close
                        </button>
                    </div>
                )}

                {/* ================================================= */}
                {/* SEARCH + FILTER */}
                {/* ================================================= */}

                <section className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                        {/* SEARCH */}

                        <div className="md:col-span-2">

                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Search students
                            </label>

                            <input
                                type="text"
                                value={search}
                                onChange={(e) =>
                                    setSearch(e.target.value)
                                }
                                placeholder="Search by name or email..."
                                className="w-full px-4 py-2.5 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />

                        </div>

                        {/* STATUS FILTER */}

                        <div>

                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Status
                            </label>

                            <select
                                value={statusFilter}
                                onChange={(e) =>
                                    setStatusFilter(
                                        e.target.value
                                    )
                                }
                                className="w-full px-4 py-2.5 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            >
                                <option value="all">
                                    All Students
                                </option>

                                <option value="active">
                                    Active
                                </option>

                                <option value="inactive">
                                    Inactive
                                </option>
                            </select>

                        </div>

                    </div>

                </section>

                {/* ================================================= */}
                {/* SUMMARY */}
                {/* ================================================= */}

                <section className="grid grid-cols-1 sm:grid-cols-3 gap-5 mt-6">

                    {/* TOTAL */}

                    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">

                        <p className="text-sm text-slate-500">
                            Total Students
                        </p>

                        <p className="text-3xl font-bold text-slate-900 mt-2">
                            {totalStudents}
                        </p>

                    </div>

                    {/* ACTIVE */}

                    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">

                        <p className="text-sm text-slate-500">
                            Active Students
                        </p>

                        <p className="text-3xl font-bold text-green-600 mt-2">
                            {activeStudents}
                        </p>

                    </div>

                    {/* INACTIVE */}

                    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">

                        <p className="text-sm text-slate-500">
                            Inactive Students
                        </p>

                        <p className="text-3xl font-bold text-red-600 mt-2">
                            {inactiveStudents}
                        </p>

                    </div>

                </section>

                {/* ================================================= */}
                {/* USERS TABLE */}
                {/* ================================================= */}

                <section className="mt-8">

                    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">

                        <div className="px-6 py-5 border-b border-slate-200">

                            <h2 className="text-xl font-semibold text-slate-900">
                                Student Accounts
                            </h2>

                            <p className="text-sm text-slate-500 mt-1">
                                Manage account access for registered students.
                            </p>

                        </div>

                        {filteredUsers.length === 0 ? (

                            <div className="p-12 text-center">

                                <div className="text-4xl">
                                    👥
                                </div>

                                <h3 className="text-lg font-semibold text-slate-900 mt-4">
                                    No students found
                                </h3>

                                <p className="text-slate-500 mt-1">
                                    Try changing your search or filter.
                                </p>

                            </div>

                        ) : (

                            <div className="overflow-x-auto">

                                <table className="w-full">

                                    <thead className="bg-slate-50 border-b border-slate-200">

                                        <tr>

                                            <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">
                                                Student
                                            </th>

                                            <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">
                                                Email
                                            </th>

                                            <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">
                                                Status
                                            </th>

                                            <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">
                                                Joined
                                            </th>

                                            <th className="text-right px-6 py-4 text-xs font-semibold text-slate-500 uppercase">
                                                Action
                                            </th>

                                        </tr>

                                    </thead>

                                    <tbody className="divide-y divide-slate-100">

                                        {filteredUsers.map(
                                            (user) => {

                                                const isActive =
                                                    user.status === "active";

                                                const isUpdating =
                                                    updatingId === user.id;

                                                return (
                                                    <tr
                                                        key={user.id}
                                                        className="hover:bg-slate-50 transition"
                                                    >

                                                        {/* STUDENT */}

                                                        <td className="px-6 py-4">

                                                            <div className="flex items-center gap-3">

                                                                <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-semibold">

                                                                    {(
                                                                        user.name ||
                                                                        "S"
                                                                    )
                                                                        .charAt(0)
                                                                        .toUpperCase()}

                                                                </div>

                                                                <div>

                                                                    <p className="font-medium text-slate-900">
                                                                        {user.name || "Unnamed Student"}
                                                                    </p>

                                                                    <p className="text-xs text-slate-400">
                                                                        ID: {user.id}
                                                                    </p>

                                                                </div>

                                                            </div>

                                                        </td>

                                                        {/* EMAIL */}

                                                        <td className="px-6 py-4 text-sm text-slate-600">
                                                            {user.email || "N/A"}
                                                        </td>

                                                        {/* STATUS */}

                                                        <td className="px-6 py-4">

                                                            <span
                                                                className={
                                                                    `inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium ${
                                                                        isActive
                                                                            ? "bg-green-100 text-green-700"
                                                                            : "bg-red-100 text-red-700"
                                                                    }`
                                                                }
                                                            >

                                                                <span
                                                                    className={
                                                                        `h-2 w-2 rounded-full ${
                                                                            isActive
                                                                                ? "bg-green-500"
                                                                                : "bg-red-500"
                                                                        }`
                                                                    }
                                                                ></span>

                                                                {isActive
                                                                    ? "Active"
                                                                    : "Inactive"}

                                                            </span>

                                                        </td>

                                                        {/* JOINED */}

                                                        <td className="px-6 py-4 text-sm text-slate-500">

                                                            {user.created_at
                                                                ? new Date(
                                                                      user.created_at
                                                                  ).toLocaleDateString()
                                                                : "N/A"}

                                                        </td>

                                                        {/* ACTION */}

                                                        <td className="px-6 py-4 text-right">

                                                            <button
                                                                onClick={() =>
                                                                    updateUserStatus(
                                                                        user
                                                                    )
                                                                }
                                                                disabled={isUpdating}
                                                                className={
                                                                    `px-4 py-2 rounded-lg font-medium transition ${
                                                                        isActive
                                                                            ? "bg-red-50 text-red-600 hover:bg-red-100"
                                                                            : "bg-green-50 text-green-600 hover:bg-green-100"
                                                                    } ${
                                                                        isUpdating
                                                                            ? "opacity-50 cursor-not-allowed"
                                                                            : ""
                                                                    }`
                                                                }
                                                            >

                                                                {isUpdating
                                                                    ? "Updating..."
                                                                    : isActive
                                                                        ? "Deactivate"
                                                                        : "Activate"}

                                                            </button>

                                                        </td>

                                                    </tr>
                                                );
                                            }
                                        )}

                                    </tbody>

                                </table>

                            </div>

                        )}

                    </div>

                </section>

            </main>

        </div>
    );
}

export default UserManagement;