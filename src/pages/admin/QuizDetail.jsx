import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

const API_BASE_URL = "http://127.0.0.1:5000";

function QuizDetail() {
    const navigate = useNavigate();
    const { quizId } = useParams();

    const [quiz, setQuiz] = useState(null);

    const [loading, setLoading] = useState(true);

    const [actionLoading, setActionLoading] = useState(false);

    const [error, setError] = useState("");

    const [message, setMessage] = useState("");

    // Edit state
    const [editing, setEditing] = useState(false);

    const [saving, setSaving] = useState(false);

    // Delete state
    const [deleting, setDeleting] = useState(false);

    // Edit form
    const [formData, setFormData] = useState({
        title: "",
        description: "",
        category_id: "",
        difficulty: "easy",
        duration: "",
        passing_score: "",
        max_attempts: "",
    });

    // =========================================================
    // FETCH QUIZ
    // =========================================================

    const fetchQuiz = async () => {
        try {
            setLoading(true);
            setError("");

            const token = localStorage.getItem("access_token");

            if (!token) {
                setError(
                    "Authentication token not found. Please login again."
                );
                return;
            }

            const response = await fetch(
                `${API_BASE_URL}/api/admin/quizzes/${quizId}`,
                {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                }
            );

            const data = await response.json();

            if (response.status === 401) {
                localStorage.removeItem("access_token");
                localStorage.removeItem("user");

                setError(
                    "Authentication failed. Please login again."
                );

                return;
            }

            if (!response.ok) {
                throw new Error(
                    data.message ||
                        "Failed to load quiz details."
                );
            }

            if (!data.quiz) {
                throw new Error(
                    "Quiz details were not returned by server."
                );
            }

            setQuiz(data.quiz);

            // Fill edit form
            setFormData({
                title: data.quiz.title || "",
                description: data.quiz.description || "",

                category_id:
                    data.quiz.category_id ||
                    data.quiz.category?.id ||
                    "",

                difficulty:
                    data.quiz.difficulty || "easy",

                duration:
                    data.quiz.duration || "",

                passing_score:
                    data.quiz.passing_score ?? "",

                max_attempts:
                    data.quiz.max_attempts ?? "",
            });
        } catch (err) {
            console.error(
                "Fetch quiz detail error:",
                err
            );

            setError(
                err.message ||
                    "Failed to load quiz details."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (quizId) {
            fetchQuiz();
        }
    }, [quizId]);

    // =========================================================
    // FORM INPUT CHANGE
    // =========================================================

    const handleInputChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };
        // =========================================================
    // UPDATE QUIZ
    // =========================================================

    const handleUpdateQuiz = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");
            setMessage("");

            const token = localStorage.getItem("access_token");

            if (!token) {
                throw new Error(
                    "Authentication token not found. Please login again."
                );
            }

            // Basic validation
            if (!formData.title.trim()) {
                throw new Error(
                    "Quiz title is required."
                );
            }

            if (!formData.category_id) {
                throw new Error(
                    "Category is required."
                );
            }

            if (!formData.duration) {
                throw new Error(
                    "Duration is required."
                );
            }

            if (!formData.passing_score) {
                throw new Error(
                    "Passing score is required."
                );
            }

            if (!formData.max_attempts) {
                throw new Error(
                    "Maximum attempts is required."
                );
            }

            const response = await fetch(
                `${API_BASE_URL}/api/admin/quizzes/${quizId}`,
                {
                    method: "PUT",

                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },

                    body: JSON.stringify({
                        title: formData.title.trim(),

                        description:
                            formData.description.trim(),

                        category_id:
                            Number(formData.category_id),

                        difficulty:
                            formData.difficulty,

                        duration:
                            Number(formData.duration),

                        passing_score:
                            Number(formData.passing_score),

                        max_attempts:
                            Number(formData.max_attempts),
                    }),
                }
            );

            const data = await response.json();

            if (response.status === 401) {
                localStorage.removeItem("access_token");
                localStorage.removeItem("user");

                throw new Error(
                    "Authentication failed. Please login again."
                );
            }

            if (!response.ok) {
                throw new Error(
                    data.message ||
                        "Failed to update quiz."
                );
            }

            setMessage(
                data.message ||
                    "Quiz updated successfully."
            );

            setEditing(false);

            // Reload latest quiz data
            await fetchQuiz();

        } catch (err) {
            console.error(
                "Update quiz error:",
                err
            );

            setError(
                err.message ||
                    "Failed to update quiz."
            );
        } finally {
            setSaving(false);
        }
    };

    // =========================================================
    // CANCEL EDIT
    // =========================================================

    const handleCancelEdit = () => {
        if (!quiz) {
            return;
        }

        setFormData({
            title: quiz.title || "",

            description:
                quiz.description || "",

            category_id:
                quiz.category_id ||
                quiz.category?.id ||
                "",

            difficulty:
                quiz.difficulty || "easy",

            duration:
                quiz.duration || "",

            passing_score:
                quiz.passing_score ?? "",

            max_attempts:
                quiz.max_attempts ?? "",
        });

        setEditing(false);

        setError("");
    };
        // =========================================================
    // DELETE QUIZ
    // =========================================================

    const handleDeleteQuiz = async () => {
        if (!quiz) {
            return;
        }

        const confirmed = window.confirm(
            `Are you sure you want to delete "${quiz.title}"?\n\n` +
            "This will permanently delete the quiz and its questions."
        );

        if (!confirmed) {
            return;
        }

        try {
            setDeleting(true);
            setError("");
            setMessage("");

            const token =
                localStorage.getItem("access_token");

            if (!token) {
                throw new Error(
                    "Authentication token not found. Please login again."
                );
            }

            const response = await fetch(
                `${API_BASE_URL}/api/admin/quizzes/${quizId}`,
                {
                    method: "DELETE",

                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const data = await response.json();

            if (response.status === 401) {
                localStorage.removeItem("access_token");
                localStorage.removeItem("user");

                throw new Error(
                    "Authentication failed. Please login again."
                );
            }

            if (!response.ok) {
                throw new Error(
                    data.message ||
                        "Failed to delete quiz."
                );
            }

            navigate("/admin/dashboard");

        } catch (err) {
            console.error(
                "Delete quiz error:",
                err
            );

            setError(
                err.message ||
                    "Failed to delete quiz."
            );
        } finally {
            setDeleting(false);
        }
    };
        // =========================================================
    // UPDATE QUIZ STATUS
    // =========================================================

    const updateQuizStatus = async (newStatus) => {
        try {
            setActionLoading(true);
            setError("");
            setMessage("");

            const token =
                localStorage.getItem("access_token");

            if (!token) {
                throw new Error(
                    "Authentication token not found."
                );
            }

            const response = await fetch(
                `${API_BASE_URL}/api/admin/quizzes/${quizId}/status`,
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
                        "Failed to update quiz status."
                );
            }

            setMessage(
                data.message ||
                    "Quiz status updated successfully."
            );

            await fetchQuiz();

        } catch (err) {
            console.error(
                "Update quiz status error:",
                err
            );

            setError(
                err.message ||
                    "Failed to update quiz status."
            );
        } finally {
            setActionLoading(false);
        }
    };

    // =========================================================
    // STATUS STYLES
    // =========================================================

    const statusStyles = {
        draft:
            "bg-yellow-100 text-yellow-700",

        published:
            "bg-green-100 text-green-700",

        archived:
            "bg-slate-200 text-slate-700",
    };
        // =========================================================
    // LOADING
    // =========================================================

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-100 flex items-center justify-center">

                <div className="text-center">

                    <div className="h-10 w-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>

                    <p className="text-lg font-semibold text-slate-700 mt-4">
                        Loading quiz...
                    </p>

                    <p className="text-sm text-slate-500 mt-2">
                        Please wait.
                    </p>

                </div>

            </div>
        );
    }

    // =========================================================
    // ERROR
    // =========================================================

    if (error && !quiz) {
        return (
            <div className="min-h-screen bg-slate-100">

                <header className="bg-white border-b border-slate-200">

                    <div className="max-w-7xl mx-auto px-6 py-5">

                        <div className="flex items-center justify-between">

                            <div>

                                <p className="text-sm font-medium text-blue-600">
                                    QuizForge Administration
                                </p>

                                <h1 className="text-3xl font-bold text-slate-900 mt-1">
                                    Quiz Details
                                </h1>

                            </div>

                            <button
                                type="button"
                                onClick={() =>
                                    navigate(
                                        "/admin/dashboard"
                                    )
                                }
                                className="px-4 py-2.5 border border-slate-300 bg-white text-slate-700 rounded-lg hover:bg-slate-50 transition"
                            >
                                Dashboard
                            </button>

                        </div>

                    </div>

                </header>

                <main className="max-w-4xl mx-auto px-6 py-8">

                    <div className="bg-white border border-red-200 rounded-xl p-8 shadow-sm">

                        <h2 className="text-xl font-semibold text-red-700">
                            Unable to load quiz
                        </h2>

                        <p className="text-red-600 mt-3">
                            {error}
                        </p>

                        <div className="mt-6 flex gap-3">

                            <button
                                type="button"
                                onClick={fetchQuiz}
                                className="px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                            >
                                Try Again
                            </button>

                            <button
                                type="button"
                                onClick={() =>
                                    navigate(
                                        "/admin/dashboard"
                                    )
                                }
                                className="px-5 py-2.5 bg-slate-800 text-white rounded-lg hover:bg-slate-900 transition"
                            >
                                Back to Dashboard
                            </button>

                        </div>

                    </div>

                </main>

            </div>
        );
    }

    // =========================================================
    // QUIZ NOT FOUND
    // =========================================================

    if (!quiz) {
        return (
            <div className="min-h-screen bg-slate-100 flex items-center justify-center">

                <div className="bg-white border border-slate-200 rounded-xl p-8 shadow-sm">

                    <h2 className="text-xl font-semibold text-slate-900">
                        Quiz not found
                    </h2>

                    <button
                        type="button"
                        onClick={() =>
                            navigate(
                                "/admin/dashboard"
                            )
                        }
                        className="mt-5 px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                    >
                        Back to Dashboard
                    </button>

                </div>

            </div>
        );
    }
    // =========================================================
    // MAIN PAGE
    // =========================================================

    return (
        <div className="min-h-screen bg-slate-100">

            {/* HEADER */}

            <header className="bg-white border-b border-slate-200">

                <div className="max-w-7xl mx-auto px-6 py-5">

                    <div className="flex items-center justify-between">

                        <div>

                            <p className="text-sm font-medium text-blue-600">
                                QuizForge Administration
                            </p>

                            <h1 className="text-3xl font-bold text-slate-900 mt-1">
                                Quiz Details
                            </h1>

                            <p className="text-slate-500 mt-1">
                                View and manage quiz information.
                            </p>

                        </div>

                        <button
                            type="button"
                            onClick={() =>
                                navigate(
                                    "/admin/dashboard"
                                )
                            }
                            className="px-4 py-2.5 border border-slate-300 bg-white text-slate-700 rounded-lg hover:bg-slate-50 transition"
                        >
                            Dashboard
                        </button>

                    </div>

                </div>

            </header>

            {/* MAIN */}

            <main className="max-w-5xl mx-auto px-6 py-8">

                {/* SUCCESS MESSAGE */}

                {message && (
                    <div className="mb-5 bg-green-50 border border-green-200 text-green-700 rounded-lg px-5 py-3">
                        {message}
                    </div>
                )}

                {/* ERROR MESSAGE */}

                {error && quiz && (
                    <div className="mb-5 bg-red-50 border border-red-200 text-red-700 rounded-lg px-5 py-3">
                        {error}
                    </div>
                )}

                <div className="bg-white border border-slate-200 rounded-xl shadow-sm">                    
                    {/* =================================================
                        QUIZ HEADER
                    ================================================= */}

                    <div className="px-8 py-6 border-b border-slate-200">

                        <div className="flex items-start justify-between gap-6">

                            <div>

                                <h2 className="text-2xl font-bold text-slate-900">
                                    {quiz.title}
                                </h2>

                                <p className="text-slate-500 mt-2">
                                    {quiz.description ||
                                        "No description provided."}
                                </p>

                            </div>

                            <div className="flex items-center gap-3">

                                <span
                                    className={`px-3 py-1 rounded-full text-sm font-medium ${
                                        statusStyles[
                                            quiz.status
                                        ] ||
                                        "bg-slate-100 text-slate-600"
                                    }`}
                                >
                                    {quiz.status || "draft"}
                                </span>

                                {/* EDIT */}

                                <button
                                    type="button"
                                    onClick={() => {
                                        setEditing(true);
                                        setError("");
                                        setMessage("");
                                    }}
                                    disabled={
                                        quiz.status ===
                                        "archived"
                                    }
                                    className="px-4 py-2 border border-blue-300 bg-white text-blue-600 rounded-lg hover:bg-blue-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Edit Quiz
                                </button>

                                {/* DELETE */}

                                <button
                                    type="button"
                                    onClick={
                                        handleDeleteQuiz
                                    }
                                    disabled={deleting}
                                    className="px-4 py-2 border border-red-300 bg-white text-red-600 rounded-lg hover:bg-red-50 transition disabled:opacity-50"
                                >
                                    {deleting
                                        ? "Deleting..."
                                        : "Delete Quiz"}
                                </button>

                            </div>

                        </div>

                    </div>                   
                     {/* =================================================
                        EDIT QUIZ FORM
                    ================================================= */}

                    {editing && (
                        <div className="p-8 border-b border-slate-200 bg-slate-50">

                            <div className="mb-6">

                                <h3 className="text-xl font-bold text-slate-900">
                                    Edit Quiz
                                </h3>

                                <p className="text-sm text-slate-500 mt-1">
                                    Update the quiz information below.
                                </p>

                            </div>

                            <form
                                onSubmit={
                                    handleUpdateQuiz
                                }
                            >

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                                    {/* TITLE */}

                                    <div className="md:col-span-2">

                                        <label className="block text-sm font-medium text-slate-700 mb-2">
                                            Quiz Title
                                        </label>

                                        <input
                                            type="text"
                                            name="title"
                                            value={
                                                formData.title
                                            }
                                            onChange={
                                                handleInputChange
                                            }
                                            className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            placeholder="Enter quiz title"
                                        />

                                    </div>

                                    {/* DESCRIPTION */}

                                    <div className="md:col-span-2">

                                        <label className="block text-sm font-medium text-slate-700 mb-2">
                                            Description
                                        </label>

                                        <textarea
                                            name="description"
                                            value={
                                                formData.description
                                            }
                                            onChange={
                                                handleInputChange
                                            }
                                            rows="4"
                                            className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                                            placeholder="Enter quiz description"
                                        />

                                    </div>

                                    {/* CATEGORY */}

                                    <div>

                                        <label className="block text-sm font-medium text-slate-700 mb-2">
                                            Category ID
                                        </label>

                                        <input
                                            type="number"
                                            name="category_id"
                                            value={
                                                formData.category_id
                                            }
                                            onChange={
                                                handleInputChange
                                            }
                                            className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />

                                    </div>

                                    {/* DIFFICULTY */}

                                    <div>

                                        <label className="block text-sm font-medium text-slate-700 mb-2">
                                            Difficulty
                                        </label>

                                        <select
                                            name="difficulty"
                                            value={
                                                formData.difficulty
                                            }
                                            onChange={
                                                handleInputChange
                                            }
                                            className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        >

                                            <option value="easy">
                                                Easy
                                            </option>

                                            <option value="medium">
                                                Medium
                                            </option>

                                            <option value="hard">
                                                Hard
                                            </option>

                                        </select>

                                    </div>

                                    {/* DURATION */}

                                    <div>

                                        <label className="block text-sm font-medium text-slate-700 mb-2">
                                            Duration (minutes)
                                        </label>

                                        <input
                                            type="number"
                                            name="duration"
                                            min="1"
                                            value={
                                                formData.duration
                                            }
                                            onChange={
                                                handleInputChange
                                            }
                                            className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />

                                    </div>

                                    {/* PASSING SCORE */}

                                    <div>

                                        <label className="block text-sm font-medium text-slate-700 mb-2">
                                            Passing Score (%)
                                        </label>

                                        <input
                                            type="number"
                                            name="passing_score"
                                            min="0"
                                            max="100"
                                            value={
                                                formData.passing_score
                                            }
                                            onChange={
                                                handleInputChange
                                            }
                                            className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />

                                    </div>

                                    {/* MAX ATTEMPTS */}

                                    <div>

                                        <label className="block text-sm font-medium text-slate-700 mb-2">
                                            Maximum Attempts
                                        </label>

                                        <input
                                            type="number"
                                            name="max_attempts"
                                            min="1"
                                            value={
                                                formData.max_attempts
                                            }
                                            onChange={
                                                handleInputChange
                                            }
                                            className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />

                                    </div>

                                </div>

                                {/* FORM BUTTONS */}

                                <div className="flex gap-3 mt-7">

                                    <button
                                        type="submit"
                                        disabled={saving}
                                        className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
                                    >
                                        {saving
                                            ? "Saving..."
                                            : "Save Changes"}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={
                                            handleCancelEdit
                                        }
                                        disabled={saving}
                                        className="px-6 py-2.5 border border-slate-300 bg-white text-slate-700 rounded-lg hover:bg-slate-100 transition"
                                    >
                                        Cancel
                                    </button>

                                </div>

                            </form>

                        </div>
                    )}                    
                    {/* =================================================
                        QUIZ DETAILS
                    ================================================= */}

                    <div className="p-8">

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                            {/* QUIZ ID */}

                            <div className="border border-slate-200 rounded-lg p-5">

                                <p className="text-sm text-slate-500">
                                    Quiz ID
                                </p>

                                <p className="text-lg font-semibold text-slate-900 mt-1">
                                    {quiz.id}
                                </p>

                            </div>

                            {/* CATEGORY */}

                            <div className="border border-slate-200 rounded-lg p-5">

                                <p className="text-sm text-slate-500">
                                    Category
                                </p>

                                <p className="text-lg font-semibold text-slate-900 mt-1">
                                    {typeof quiz.category ===
                                    "string"
                                        ? quiz.category
                                        : quiz.category?.name ||
                                          quiz.category_name ||
                                          "N/A"}
                                </p>

                            </div>

                            {/* DIFFICULTY */}

                            <div className="border border-slate-200 rounded-lg p-5">

                                <p className="text-sm text-slate-500">
                                    Difficulty
                                </p>

                                <p className="text-lg font-semibold text-slate-900 mt-1 capitalize">
                                    {quiz.difficulty ||
                                        "N/A"}
                                </p>

                            </div>

                            {/* DURATION */}

                            <div className="border border-slate-200 rounded-lg p-5">

                                <p className="text-sm text-slate-500">
                                    Duration
                                </p>

                                <p className="text-lg font-semibold text-slate-900 mt-1">
                                    {quiz.duration
                                        ? `${quiz.duration} minutes`
                                        : "N/A"}
                                </p>

                            </div>

                            {/* PASSING SCORE */}

                            <div className="border border-slate-200 rounded-lg p-5">

                                <p className="text-sm text-slate-500">
                                    Passing Score
                                </p>

                                <p className="text-lg font-semibold text-slate-900 mt-1">

                                    {quiz.passing_score ??
                                        "N/A"}

                                    {quiz.passing_score !==
                                        undefined &&
                                    quiz.passing_score !==
                                        null
                                        ? "%"
                                        : ""}

                                </p>

                            </div>

                            {/* MAX ATTEMPTS */}

                            <div className="border border-slate-200 rounded-lg p-5">

                                <p className="text-sm text-slate-500">
                                    Maximum Attempts
                                </p>

                                <p className="text-lg font-semibold text-slate-900 mt-1">
                                    {quiz.max_attempts ??
                                        "N/A"}
                                </p>

                            </div>

                        </div>                        
                        {/* =================================================
                            QUESTION MANAGEMENT
                        ================================================= */}

                        <div className="mt-8 border border-blue-100 bg-blue-50 rounded-xl p-6">

                            <div className="flex items-center justify-between gap-5">

                                <div>

                                    <h3 className="text-lg font-semibold text-slate-900">
                                        Questions
                                    </h3>

                                    <p className="text-sm text-slate-600 mt-1">
                                        Add, edit and manage questions
                                        for this quiz.
                                    </p>

                                </div>

                                <button
                                    type="button"
                                    onClick={() =>
                                        navigate(
                                            `/admin/quizzes/${quiz.id}/questions`
                                        )
                                    }
                                    className="px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                                >
                                    Manage Questions
                                </button>

                            </div>

                        </div>                        
                        {/* =================================================
                            QUIZ STATUS
                        ================================================= */}

                        <div className="mt-8 border border-slate-200 rounded-xl p-6">

                            <h3 className="text-lg font-semibold text-slate-900">
                                Quiz Status
                            </h3>

                            <p className="text-sm text-slate-500 mt-1">
                                Control whether this quiz is
                                available to students.
                            </p>

                            <div className="flex flex-wrap gap-3 mt-5">

                                {/* PUBLISH */}

                                {quiz.status !==
                                    "published" && (
                                    <button
                                        type="button"
                                        disabled={
                                            actionLoading
                                        }
                                        onClick={() =>
                                            updateQuizStatus(
                                                "published"
                                            )
                                        }
                                        className="px-5 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:opacity-50"
                                    >
                                        {actionLoading
                                            ? "Updating..."
                                            : "Publish Quiz"}
                                    </button>
                                )}

                                {/* DRAFT */}

                                {quiz.status !==
                                    "draft" && (
                                    <button
                                        type="button"
                                        disabled={
                                            actionLoading
                                        }
                                        onClick={() =>
                                            updateQuizStatus(
                                                "draft"
                                            )
                                        }
                                        className="px-5 py-2.5 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition disabled:opacity-50"
                                    >
                                        Move to Draft
                                    </button>
                                )}

                                {/* ARCHIVE */}

                                {quiz.status !==
                                    "archived" && (
                                    <button
                                        type="button"
                                        disabled={
                                            actionLoading
                                        }
                                        onClick={() =>
                                            updateQuizStatus(
                                                "archived"
                                            )
                                        }
                                        className="px-5 py-2.5 bg-slate-700 text-white rounded-lg hover:bg-slate-800 transition disabled:opacity-50"
                                    >
                                        Archive Quiz
                                    </button>
                                )}

                            </div>

                        </div>

                    </div>                    
              
                   {/* =================================================
                        FOOTER
                    ================================================= */}

                    <div className="px-8 py-5 bg-slate-50 border-t border-slate-200 flex items-center justify-between">

                        <button
                            type="button"
                            onClick={() =>
                                navigate(
                                    "/admin/dashboard"
                                )
                            }
                            className="px-5 py-2.5 border border-slate-300 bg-white text-slate-700 rounded-lg hover:bg-slate-100 transition"
                        >
                            Back to Dashboard
                        </button>

                        

                    </div>

                </div>

            </main>

        </div>
    );
}

export default QuizDetail;
                    