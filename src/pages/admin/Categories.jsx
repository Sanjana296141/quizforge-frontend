import { useEffect, useState } from "react";

const API_BASE_URL = "http://127.0.0.1:5000";

function Categories() {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [showModal, setShowModal] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);

    const [name, setName] = useState("");
    const [description, setDescription] = useState("");

    const [saving, setSaving] = useState(false);

    const [viewingCategory, setViewingCategory] = useState(null);
    const [categoryQuizzes, setCategoryQuizzes] = useState([]);
    const [loadingQuizzes, setLoadingQuizzes] = useState(false);

    useEffect(() => {
        fetchCategories();
    }, []);

    // =====================================================
    // FETCH CATEGORIES
    // =====================================================

    const fetchCategories = async () => {
        try {
            setLoading(true);
            setError("");

            const token = localStorage.getItem("access_token");

            if (!token) {
                throw new Error("Admin authentication token not found.");
            }

            const response = await fetch(
                `${API_BASE_URL}/api/admin/categories`,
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
                    data.message || "Failed to load categories."
                );
            }

            setCategories(data.categories || []);
        } catch (err) {
            console.error("Category fetch error:", err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // =====================================================
    // OPEN CREATE MODAL
    // =====================================================

    const openCreateModal = () => {
        setEditingCategory(null);
        setName("");
        setDescription("");
        setShowModal(true);
    };

    // =====================================================
    // OPEN EDIT MODAL
    // =====================================================

    const openEditModal = (category) => {
        setEditingCategory(category);
        setName(category.name || "");
        setDescription(category.description || "");
        setShowModal(true);
    };

    // =====================================================
    // CLOSE MODAL
    // =====================================================

    const closeModal = () => {
        if (saving) return;

        setShowModal(false);
        setEditingCategory(null);
        setName("");
        setDescription("");
    };

    // =====================================================
    // CREATE / UPDATE CATEGORY
    // =====================================================

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!name.trim()) {
            alert("Category name is required.");
            return;
        }

        try {
            setSaving(true);

            const token = localStorage.getItem("access_token");

            if (!token) {
                throw new Error("Admin authentication token not found.");
            }

            const url = editingCategory
                ? `${API_BASE_URL}/api/admin/categories/${editingCategory.id}`
                : `${API_BASE_URL}/api/admin/categories`;

            const response = await fetch(url, {
                method: editingCategory ? "PUT" : "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    name: name.trim(),
                    description: description.trim() || null,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message ||
                        `Failed to ${
                            editingCategory ? "update" : "create"
                        } category.`
                );
            }

            closeModal();
            await fetchCategories();

        } catch (err) {
            console.error("Category save error:", err);
            alert(err.message);
        } finally {
            setSaving(false);
        }
    };

    // =====================================================
    // DELETE CATEGORY
    // =====================================================

    const handleDelete = async (category) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${category.name}"?`
        );

        if (!confirmed) return;

        try {
            const token = localStorage.getItem("access_token");

            if (!token) {
                throw new Error("Admin authentication token not found.");
            }

            const response = await fetch(
                `${API_BASE_URL}/api/admin/categories/${category.id}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Failed to delete category."
                );
            }

            await fetchCategories();

        } catch (err) {
            console.error("Category delete error:", err);
            alert(err.message);
        }
    };

    // =====================================================
    // TOGGLE STATUS
    // =====================================================

    const toggleStatus = async (category) => {
        const newStatus =
            category.status === "active"
                ? "inactive"
                : "active";

        try {
            const token = localStorage.getItem("access_token");

            if (!token) {
                throw new Error("Admin authentication token not found.");
            }

            const response = await fetch(
                `${API_BASE_URL}/api/admin/categories/${category.id}/status`,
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
                    data.message || "Failed to update category status."
                );
            }

            await fetchCategories();

        } catch (err) {
            console.error("Category status error:", err);
            alert(err.message);
        }
    };

    // =====================================================
    // VIEW QUIZZES
    // =====================================================

    const viewQuizzes = async (category) => {
        try {
            setViewingCategory(category);
            setCategoryQuizzes([]);
            setLoadingQuizzes(true);

            const token = localStorage.getItem("access_token");

            if (!token) {
                throw new Error("Admin authentication token not found.");
            }

            const response = await fetch(
                `${API_BASE_URL}/api/admin/categories/${category.id}/quizzes`,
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
                    data.message || "Failed to load quizzes."
                );
            }

            setCategoryQuizzes(data.quizzes || []);

        } catch (err) {
            console.error("Category quizzes error:", err);
            alert(err.message);
            setViewingCategory(null);
        } finally {
            setLoadingQuizzes(false);
        }
    };

    // =====================================================
    // LOADING
    // =====================================================

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-100 flex items-center justify-center">
                <div className="text-center">
                    <div className="h-10 w-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>

                    <p className="mt-4 text-slate-600">
                        Loading categories...
                    </p>
                </div>
            </div>
        );
    }

    // =====================================================
    // ERROR
    // =====================================================

    if (error) {
        return (
            <div className="min-h-screen bg-slate-100 p-8">
                <div className="max-w-5xl mx-auto">
                    <div className="bg-white border border-red-200 rounded-xl p-6 shadow-sm">
                        <h2 className="text-xl font-semibold text-red-600">
                            Unable to load categories
                        </h2>

                        <p className="mt-2 text-slate-600">
                            {error}
                        </p>

                        <button
                            onClick={fetchCategories}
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

            {/* =================================================
                HEADER
            ================================================= */}

            <header className="bg-white border-b border-slate-200">
                <div className="max-w-7xl mx-auto px-6 py-5">

                    <div className="flex items-center justify-between">

                        <div>
                            <p className="text-sm font-medium text-blue-600">
                                QuizForge Administration
                            </p>

                            <h1 className="text-3xl font-bold text-slate-900 mt-1">
                                Categories
                            </h1>

                            <p className="text-slate-500 mt-1">
                                Create and manage quiz categories.
                            </p>
                        </div>

                        <button
                            onClick={openCreateModal}
                            className="px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
                        >
                            + Create Category
                        </button>

                    </div>

                </div>
            </header>


            {/* =================================================
                MAIN
            ================================================= */}

            <main className="max-w-7xl mx-auto px-6 py-8">

                {/* Summary */}

                <div className="mb-6">
                    <p className="text-sm text-slate-500">
                        {categories.length}{" "}
                        {categories.length === 1
                            ? "category"
                            : "categories"}{" "}
                        available
                    </p>
                </div>


                {/* =================================================
                    EMPTY STATE
                ================================================= */}

                {categories.length === 0 ? (

                    <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-12 text-center">

                        <div className="text-5xl">
                            📚
                        </div>

                        <h2 className="text-xl font-semibold text-slate-900 mt-4">
                            No categories yet
                        </h2>

                        <p className="text-slate-500 mt-2">
                            Create your first quiz category to get started.
                        </p>

                        <button
                            onClick={openCreateModal}
                            className="mt-5 px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                        >
                            Create Category
                        </button>

                    </div>

                ) : (

                    /* =================================================
                       CATEGORY GRID
                    ================================================= */

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">

                        {categories.map((category) => (

                            <div
                                key={category.id}
                                className="bg-white border border-slate-200 rounded-xl shadow-sm hover:shadow-md transition p-6"
                            >

                                {/* Top */}

                                <div className="flex items-start justify-between">

                                    <div className="flex items-center gap-3">

                                        <div className="h-11 w-11 rounded-lg bg-blue-50 flex items-center justify-center text-xl">
                                            📚
                                        </div>

                                        <div>
                                            <h3 className="font-semibold text-slate-900">
                                                {category.name}
                                            </h3>

                                            <span
                                                className={`inline-flex mt-1 px-2.5 py-1 rounded-full text-xs font-medium ${
                                                    category.status ===
                                                    "active"
                                                        ? "bg-green-100 text-green-700"
                                                        : "bg-slate-100 text-slate-600"
                                                }`}
                                            >
                                                {category.status}
                                            </span>
                                        </div>

                                    </div>

                                </div>


                                {/* Description */}

                                <p className="text-sm text-slate-500 mt-5 min-h-[40px]">
                                    {category.description ||
                                        "No description provided."}
                                </p>


                                {/* Actions */}

                                <div className="mt-6 flex flex-wrap gap-2">

                                    <button
                                        onClick={() =>
                                            viewQuizzes(category)
                                        }
                                        className="px-3 py-2 text-sm font-medium bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition"
                                    >
                                        View Quizzes
                                    </button>

                                    <button
                                        onClick={() =>
                                            openEditModal(category)
                                        }
                                        className="px-3 py-2 text-sm font-medium bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition"
                                    >
                                        Edit
                                    </button>

                                    <button
                                        onClick={() =>
                                            toggleStatus(category)
                                        }
                                        className="px-3 py-2 text-sm font-medium bg-amber-50 text-amber-700 rounded-lg hover:bg-amber-100 transition"
                                    >
                                        {category.status === "active"
                                            ? "Deactivate"
                                            : "Activate"}
                                    </button>

                                    <button
                                        onClick={() =>
                                            handleDelete(category)
                                        }
                                        className="px-3 py-2 text-sm font-medium bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition"
                                    >
                                        Delete
                                    </button>

                                </div>

                            </div>

                        ))}

                    </div>

                )}

            </main>


            {/* =================================================
                CREATE / EDIT MODAL
            ================================================= */}

            {showModal && (

                <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">

                    <div className="bg-white rounded-xl shadow-xl w-full max-w-lg">

                        {/* Modal Header */}

                        <div className="px-6 py-5 border-b border-slate-200">

                            <h2 className="text-xl font-semibold text-slate-900">
                                {editingCategory
                                    ? "Edit Category"
                                    : "Create Category"}
                            </h2>

                            <p className="text-sm text-slate-500 mt-1">
                                {editingCategory
                                    ? "Update category information."
                                    : "Add a new quiz category."}
                            </p>

                        </div>


                        {/* Form */}

                        <form
                            onSubmit={handleSubmit}
                            className="p-6"
                        >

                            {/* Name */}

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    Category Name
                                </label>

                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) =>
                                        setName(e.target.value)
                                    }
                                    placeholder="e.g. JavaScript"
                                    maxLength={100}
                                    className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>


                            {/* Description */}

                            <div className="mt-5">

                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    Description
                                </label>

                                <textarea
                                    value={description}
                                    onChange={(e) =>
                                        setDescription(e.target.value)
                                    }
                                    placeholder="Describe this category..."
                                    rows={4}
                                    className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                                />

                            </div>


                            {/* Buttons */}

                            <div className="flex justify-end gap-3 mt-6">

                                <button
                                    type="button"
                                    onClick={closeModal}
                                    disabled={saving}
                                    className="px-4 py-2.5 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition disabled:opacity-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingCategory
                                        ? "Update Category"
                                        : "Create Category"}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}


            {/* =================================================
                VIEW QUIZZES MODAL
            ================================================= */}

            {viewingCategory && (

                <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">

                    <div className="bg-white rounded-xl shadow-xl w-full max-w-3xl max-h-[85vh] overflow-hidden">

                        {/* Header */}

                        <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between">

                            <div>
                                <h2 className="text-xl font-semibold text-slate-900">
                                    {viewingCategory.name}
                                </h2>

                                <p className="text-sm text-slate-500 mt-1">
                                    Quizzes under this category
                                </p>
                            </div>

                            <button
                                onClick={() =>
                                    setViewingCategory(null)
                                }
                                className="text-slate-400 hover:text-slate-700 text-xl"
                            >
                                ✕
                            </button>

                        </div>


                        {/* Body */}

                        <div className="p-6 overflow-y-auto max-h-[65vh]">

                            {loadingQuizzes ? (

                                <div className="py-10 text-center">

                                    <div className="h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>

                                    <p className="mt-3 text-slate-500">
                                        Loading quizzes...
                                    </p>

                                </div>

                            ) : categoryQuizzes.length === 0 ? (

                                <div className="py-10 text-center">

                                    <div className="text-4xl">
                                        📝
                                    </div>

                                    <p className="text-slate-600 mt-3">
                                        No quizzes found in this category.
                                    </p>

                                </div>

                            ) : (

                                <div className="space-y-3">

                                    {categoryQuizzes.map((quiz) => (

                                        <div
                                            key={quiz.id}
                                            className="border border-slate-200 rounded-lg p-4 hover:bg-slate-50 transition"
                                        >

                                            <div className="flex items-start justify-between">

                                                <div>
                                                    <h3 className="font-semibold text-slate-900">
                                                        {quiz.title}
                                                    </h3>

                                                    <p className="text-sm text-slate-500 mt-1">
                                                        {quiz.description ||
                                                            "No description"}
                                                    </p>
                                                </div>

                                                <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-600">
                                                    {quiz.status}
                                                </span>

                                            </div>

                                            <div className="flex flex-wrap gap-4 mt-3 text-xs text-slate-500">

                                                <span>
                                                    Difficulty:{" "}
                                                    <strong>
                                                        {quiz.difficulty}
                                                    </strong>
                                                </span>

                                                <span>
                                                    Duration:{" "}
                                                    <strong>
                                                        {quiz.duration} min
                                                    </strong>
                                                </span>

                                                <span>
                                                    Passing:{" "}
                                                    <strong>
                                                        {quiz.passing_score}%
                                                    </strong>
                                                </span>

                                            </div>

                                        </div>

                                    ))}

                                </div>

                            )}

                        </div>

                    </div>

                </div>

            )}

        </div>
    );
}

export default Categories;