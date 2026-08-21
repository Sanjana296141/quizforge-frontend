import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

const API_BASE_URL = "http://127.0.0.1:5000";

function CreateQuiz() {
    const navigate = useNavigate();

    // ---------------------------------------------------------
    // FORM STATE
    // ---------------------------------------------------------

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        category: "",
        difficulty: "",
        duration: "",
        passingScore: "",
    });

    // ---------------------------------------------------------
    // UI STATE
    // ---------------------------------------------------------

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [createdQuiz, setCreatedQuiz] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    // ---------------------------------------------------------
    // CATEGORY STATE
    // ---------------------------------------------------------

    const [categories, setCategories] = useState([]);
    const [loadingCategories, setLoadingCategories] = useState(true);

    // ---------------------------------------------------------
    // HANDLE INPUT CHANGE
    // ---------------------------------------------------------

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));

        // Clear previous messages while user edits form
        setError("");
        setSuccess("");
    };

    // ---------------------------------------------------------
    // FETCH CATEGORIES
    // ---------------------------------------------------------

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                setLoadingCategories(true);
                setError("");

                const token = localStorage.getItem("access_token");

                console.log(
                    "Access token exists:",
                    !!token
                );

                if (!token) {
                    setError(
                        "Admin authentication token not found. Please login again."
                    );

                    return;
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

                console.log(
                    "Categories response:",
                    data
                );

                // -------------------------------------------------
                // AUTH ERROR
                // -------------------------------------------------

                if (response.status === 401) {
                    setError(
                        "Authentication failed. Please login again."
                    );

                    localStorage.removeItem(
                        "access_token"
                    );

                    return;
                }

                // -------------------------------------------------
                // OTHER ERRORS
                // -------------------------------------------------

                if (!response.ok) {
                    throw new Error(
                        data.message ||
                        "Failed to load categories."
                    );
                }

                // -------------------------------------------------
                // SAVE ACTIVE CATEGORIES
                // -------------------------------------------------

                const activeCategories = (
                    data.categories || []
                ).filter(
                    (category) =>
                        category.status === "active"
                );

                setCategories(activeCategories);

                console.log(
                    "Active categories:",
                    activeCategories
                );

            } catch (err) {
                console.error(
                    "Fetch categories error:",
                    err
                );

                setError(
                    err.message ||
                    "Failed to load categories."
                );

            } finally {
                setLoadingCategories(false);
            }
        };

        fetchCategories();
    }, []);

    // ---------------------------------------------------------
    // HANDLE FORM SUBMIT
    // ---------------------------------------------------------

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Clear previous messages
        setError("");
        setSuccess("");
        setCreatedQuiz(null);

        // -----------------------------------------------------
        // FRONTEND VALIDATION
        // -----------------------------------------------------

        if (!formData.title.trim()) {
            setError(
                "Quiz title is required."
            );
            return;
        }

        if (!formData.category) {
            setError(
                "Please select a category."
            );
            return;
        }

        if (
            !Number.isInteger(
                Number(formData.category)
            )
        ) {
            setError(
                "Please select a valid category."
            );
            return;
        }

        if (!formData.difficulty) {
            setError(
                "Please select difficulty level."
            );
            return;
        }

        if (!formData.duration) {
            setError(
                "Duration is required."
            );
            return;
        }

        if (
            Number(formData.duration) <= 0
        ) {
            setError(
                "Duration must be greater than 0."
            );
            return;
        }

        if (formData.passingScore === "") {
            setError(
                "Passing score is required."
            );
            return;
        }

        if (
            Number(formData.passingScore) < 0 ||
            Number(formData.passingScore) > 100
        ) {
            setError(
                "Passing score must be between 0 and 100."
            );
            return;
        }

        // -----------------------------------------------------
        // GET ADMIN TOKEN
        // -----------------------------------------------------

        const token =
            localStorage.getItem(
                "access_token"
            );

        console.log(
            "Access token exists:",
            !!token
        );

        if (!token) {
            setError(
                "Admin authentication token not found. Please login again."
            );
            return;
        }

        // -----------------------------------------------------
        // PREPARE REQUEST BODY
        // -----------------------------------------------------

        const requestBody = {
            title: formData.title.trim(),

            description:
                formData.description.trim(),

            category_id:
                Number(formData.category),

            difficulty:
                formData.difficulty,

            duration:
                Number(formData.duration),

            passing_score:
                Number(formData.passingScore),

            max_attempts: 1,
        };

        console.log(
            "Creating quiz:",
            requestBody
        );

        // -----------------------------------------------------
        // START SUBMITTING
        // -----------------------------------------------------

        setSubmitting(true);

        try {
            // -------------------------------------------------
            // SEND REQUEST
            // -------------------------------------------------

            const response = await fetch(
                `${API_BASE_URL}/api/admin/quizzes`,
                {
                    method: "POST",

                    headers: {
                        Authorization:
                            `Bearer ${token}`,

                        "Content-Type":
                            "application/json",
                    },

                    body: JSON.stringify(
                        requestBody
                    ),
                }
            );

            const data =
                await response.json();

            console.log(
                "Create quiz response:",
                data
            );

            // -------------------------------------------------
            // AUTH ERROR
            // -------------------------------------------------

            if (
                response.status === 401
            ) {
                setError(
                    "Authentication failed. Please login again."
                );

                localStorage.removeItem(
                    "access_token"
                );

                return;
            }

            // -------------------------------------------------
            // OTHER BACKEND ERRORS
            // -------------------------------------------------

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    "Failed to create quiz."
                );
            }

            // -------------------------------------------------
            // SUCCESS
            // -------------------------------------------------

            console.log(
                "Quiz created successfully:",
                data.quiz
            );

            setSuccess(
                "Quiz created successfully."
            );

            setCreatedQuiz(
                data.quiz
            );

            // -------------------------------------------------
            // REDIRECT TO QUESTIONS PAGE
            // -------------------------------------------------

            if (data.quiz?.id) {
                navigate(
                    `/admin/quizzes/${data.quiz.id}/questions`
                );
            } else {
                navigate(
                    "/admin/quizzes"
                );
            }

        } catch (err) {
            console.error(
                "Create quiz error:",
                err
            );

            setError(
                err.message ||
                "Failed to create quiz."
            );

        } finally {
            setSubmitting(false);
        }
    };

    // ---------------------------------------------------------
    // RENDER
    // ---------------------------------------------------------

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
                                Create Quiz
                            </h1>

                            <p className="text-slate-500 mt-1">
                                Create a new quiz assessment.
                            </p>

                        </div>

                        <button
                            type="button"
                            onClick={() =>
                                navigate(
                                    "/admin/dashboard"
                                )
                            }
                            disabled={submitting}
                            className="px-4 py-2.5 border border-slate-300 bg-white text-slate-700 rounded-lg hover:bg-slate-50 transition disabled:opacity-50"
                        >
                            Dashboard
                        </button>

                    </div>

                </div>

            </header>

            {/* =================================================
                MAIN
            ================================================= */}

            <main className="max-w-5xl mx-auto px-6 py-8">

                <form
                    onSubmit={handleSubmit}
                    className="bg-white border border-slate-200 rounded-xl shadow-sm"
                >

                    {/* =================================================
                        FORM HEADER
                    ================================================= */}

                    <div className="px-8 py-6 border-b border-slate-200">

                        <h2 className="text-xl font-semibold text-slate-900">
                            Quiz Details
                        </h2>

                        <p className="text-sm text-slate-500 mt-1">
                            Enter the basic information for your quiz.
                        </p>

                    </div>

                    {/* =================================================
                        FORM BODY
                    ================================================= */}

                    <div className="p-8">

                        {/* ERROR */}

                        {error && (
                            <div className="mb-6 px-4 py-3 bg-red-50 border border-red-200 rounded-lg">

                                <p className="text-sm text-red-600">
                                    {error}
                                </p>

                            </div>
                        )}

                        {/* SUCCESS */}

                        {success && (
                            <div className="mb-6 px-4 py-4 bg-green-50 border border-green-200 rounded-lg">

                                <p className="text-sm font-medium text-green-700">
                                    {success}
                                </p>

                                {createdQuiz && (
                                    <div className="mt-2 text-sm text-green-700">

                                        <p>
                                            Quiz ID:{" "}
                                            <strong>
                                                {
                                                    createdQuiz.id
                                                }
                                            </strong>
                                        </p>

                                        <p>
                                            Status:{" "}
                                            <strong>
                                                {
                                                    createdQuiz.status
                                                }
                                            </strong>
                                        </p>

                                    </div>
                                )}

                            </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                            {/* =================================================
                                TITLE
                            ================================================= */}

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
                                        handleChange
                                    }
                                    placeholder="Enter quiz title"
                                    disabled={
                                        submitting
                                    }
                                    className="w-full px-4 py-3 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-slate-100"
                                />

                            </div>

                            {/* =================================================
                                DESCRIPTION
                            ================================================= */}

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
                                        handleChange
                                    }
                                    rows="4"
                                    placeholder="Describe the quiz..."
                                    disabled={
                                        submitting
                                    }
                                    className="w-full px-4 py-3 border border-slate-300 rounded-lg outline-none resize-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-slate-100"
                                />

                            </div>

                            {/* =================================================
                                CATEGORY
                            ================================================= */}

                            <div>

                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    Category
                                </label>

                                <select
                                    name="category"
                                    value={
                                        formData.category
                                    }
                                    onChange={
                                        handleChange
                                    }
                                    disabled={
                                        submitting ||
                                        loadingCategories
                                    }
                                    className="w-full px-4 py-3 border border-slate-300 rounded-lg outline-none bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-slate-100"
                                >

                                    <option value="">
                                        {loadingCategories
                                            ? "Loading categories..."
                                            : "Select category"}
                                    </option>

                                    {categories.map(
                                        (category) => (
                                            <option
                                                key={
                                                    category.id
                                                }
                                                value={
                                                    category.id
                                                }
                                            >
                                                {
                                                    category.name
                                                }
                                            </option>
                                        )
                                    )}

                                </select>

                                {!loadingCategories &&
                                    categories.length ===
                                        0 && (
                                        <p className="mt-2 text-sm text-red-500">
                                            No active categories found.
                                        </p>
                                    )}

                            </div>

                            {/* =================================================
                                DIFFICULTY
                            ================================================= */}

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
                                        handleChange
                                    }
                                    disabled={
                                        submitting
                                    }
                                    className="w-full px-4 py-3 border border-slate-300 rounded-lg outline-none bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-slate-100"
                                >

                                    <option value="">
                                        Select difficulty
                                    </option>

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

                            {/* =================================================
                                DURATION
                            ================================================= */}

                            <div>

                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    Duration (minutes)
                                </label>

                                <input
                                    type="number"
                                    name="duration"
                                    value={
                                        formData.duration
                                    }
                                    onChange={
                                        handleChange
                                    }
                                    min="1"
                                    placeholder="e.g. 30"
                                    disabled={
                                        submitting
                                    }
                                    className="w-full px-4 py-3 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-slate-100"
                                />

                            </div>

                            {/* =================================================
                                PASSING SCORE
                            ================================================= */}

                            <div>

                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    Passing Score (%)
                                </label>

                                <input
                                    type="number"
                                    name="passingScore"
                                    value={
                                        formData.passingScore
                                    }
                                    onChange={
                                        handleChange
                                    }
                                    min="0"
                                    max="100"
                                    placeholder="e.g. 40"
                                    disabled={
                                        submitting
                                    }
                                    className="w-full px-4 py-3 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-slate-100"
                                />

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
                            disabled={submitting}
                            className="px-5 py-2.5 border border-slate-300 bg-white text-slate-700 rounded-lg hover:bg-slate-100 transition disabled:opacity-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={
                                submitting ||
                                loadingCategories
                            }
                            className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:bg-blue-400 disabled:cursor-not-allowed"
                        >

                            {submitting
                                ? "Creating Quiz..."
                                : "Create Quiz"}

                        </button>

                    </div>

                </form>

            </main>

        </div>
    );
}

export default CreateQuiz;