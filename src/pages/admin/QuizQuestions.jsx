import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

const API_BASE_URL = "http://127.0.0.1:5000";

function QuizQuestions() {
    const navigate = useNavigate();
    const { quizId } = useParams();

    // =========================================================
    // STATE
    // =========================================================

    const [questions, setQuestions] = useState([]);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [showForm, setShowForm] = useState(false);

    // =========================================================
    // QUESTION FORM
    // =========================================================

    const [formData, setFormData] = useState({
        question_text: "",
        marks: "1",
        explanation: "",
        difficulty: "medium",
    });

    // =========================================================
    // OPTIONS
    // =========================================================

    const [options, setOptions] = useState([
        {
            option_text: "",
            is_correct: false,
        },
        {
            option_text: "",
            is_correct: false,
        },
    ]);

    // =========================================================
    // EDIT STATE
    // =========================================================

    const [editingQuestionId, setEditingQuestionId] =
        useState(null);

    // =========================================================
    // GET TOKEN
    // =========================================================

    const getToken = () => {
        return localStorage.getItem("access_token");
    };

    // =========================================================
    // FETCH QUESTIONS
    // =========================================================

    const fetchQuestions = async () => {
        try {
            setLoading(true);
            setError("");

            const token = getToken();

            if (!token) {
                setError(
                    "Authentication token not found. Please login again."
                );
                return;
            }

            const response = await fetch(
                `${API_BASE_URL}/api/admin/quizzes/${quizId}/questions`,
                {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                }
            );

            const data = await response.json();

            console.log("Questions response:", data);

            if (response.status === 401) {
                localStorage.removeItem("access_token");
                navigate("/login");
                return;
            }

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    "Failed to load questions."
                );
            }

            setQuestions(data.questions || []);

        } catch (err) {
            console.error(
                "Fetch questions error:",
                err
            );

            setError(
                err.message ||
                "Failed to load questions."
            );

        } finally {
            setLoading(false);
        }
    };

    // =========================================================
    // LOAD QUESTIONS
    // =========================================================

    useEffect(() => {
        if (quizId) {
            fetchQuestions();
        }
    }, [quizId]);

    // =========================================================
    // HANDLE FORM CHANGE
    // =========================================================

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));

        setError("");
        setSuccess("");
    };

    // =========================================================
    // HANDLE OPTION TEXT CHANGE
    // =========================================================

    const handleOptionChange = (index, value) => {
        setOptions((prev) =>
            prev.map((option, optionIndex) =>
                optionIndex === index
                    ? {
                          ...option,
                          option_text: value,
                      }
                    : option
            )
        );

        setError("");
    };

    // =========================================================
    // SELECT CORRECT OPTION
    // =========================================================

    const handleCorrectOption = (index) => {
        setOptions((prev) =>
            prev.map((option, optionIndex) => ({
                ...option,
                is_correct: optionIndex === index,
            }))
        );

        setError("");
    };

    // =========================================================
    // ADD OPTION
    // =========================================================

    const addOption = () => {
        if (options.length >= 6) {
            setError(
                "Maximum 6 options are allowed."
            );
            return;
        }

        setOptions((prev) => [
            ...prev,
            {
                option_text: "",
                is_correct: false,
            },
        ]);
    };

    // =========================================================
    // REMOVE OPTION
    // =========================================================

    const removeOption = (index) => {
        if (options.length <= 2) {
            setError(
                "At least 2 options are required."
            );
            return;
        }

        const removedOption = options[index];

        const newOptions = options.filter(
            (_, optionIndex) =>
                optionIndex !== index
        );

        // If deleted option was correct,
        // automatically select first option.
        if (removedOption.is_correct) {
            newOptions[0].is_correct = true;
        }

        setOptions(newOptions);
        setError("");
    };

    // =========================================================
    // RESET FORM
    // =========================================================

    const resetForm = () => {
        setFormData({
            question_text: "",
            marks: "1",
            explanation: "",
            difficulty: "medium",
        });

        setOptions([
            {
                option_text: "",
                is_correct: false,
            },
            {
                option_text: "",
                is_correct: false,
            },
        ]);

        setEditingQuestionId(null);
        setShowForm(false);
    };

    // =========================================================
    // VALIDATE QUESTION
    // =========================================================

    const validateQuestion = () => {
        if (!formData.question_text.trim()) {
            return "Question text is required.";
        }

        if (
            !formData.marks ||
            Number(formData.marks) <= 0
        ) {
            return "Marks must be greater than 0.";
        }

        if (options.length < 2) {
            return "At least 2 options are required.";
        }

        if (options.length > 6) {
            return "Maximum 6 options are allowed.";
        }

        for (let i = 0; i < options.length; i++) {
            if (!options[i].option_text.trim()) {
                return `Option ${i + 1} cannot be empty.`;
            }
        }

        const correctOptions =
            options.filter(
                (option) =>
                    option.is_correct
            );

        if (correctOptions.length !== 1) {
            return "Exactly one option must be marked as correct.";
        }

        return null;
    };

    // =========================================================
    // CREATE QUESTION
    // =========================================================

    const handleCreateQuestion = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        const validationError =
            validateQuestion();

        if (validationError) {
            setError(validationError);
            return;
        }

        const token = getToken();

        if (!token) {
            setError(
                "Authentication token not found. Please login again."
            );
            return;
        }

        const requestBody = {
            question_text:
                formData.question_text.trim(),

            marks: Number(formData.marks),

            explanation:
                formData.explanation.trim() ||
                null,

            difficulty:
                formData.difficulty,

            options: options.map(
                (option) => ({
                    option_text:
                        option.option_text.trim(),

                    is_correct:
                        option.is_correct,
                })
            ),
        };

        console.log(
            "Creating question:",
            requestBody
        );

        try {
            setSubmitting(true);

            const response = await fetch(
                `${API_BASE_URL}/api/admin/quizzes/${quizId}/questions`,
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
                "Create question response:",
                data
            );

            if (response.status === 401) {
                localStorage.removeItem(
                    "access_token"
                );

                navigate("/login");
                return;
            }

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    "Failed to create question."
                );
            }

            setSuccess(
                "Question created successfully."
            );

            resetForm();

            await fetchQuestions();

        } catch (err) {
            console.error(
                "Create question error:",
                err
            );

            setError(
                err.message ||
                "Failed to create question."
            );

        } finally {
            setSubmitting(false);
        }
    };

    // =========================================================
    // START EDIT
    // =========================================================

    const startEdit = (question) => {
        setEditingQuestionId(
            question.id
        );

        setFormData({
            question_text:
                question.question_text || "",

            marks:
                String(
                    question.marks ?? 1
                ),

            explanation:
                question.explanation || "",

            difficulty:
                question.difficulty ||
                "medium",
        });

        setOptions(
            question.options?.map(
                (option) => ({
                    option_text:
                        option.option_text,

                    is_correct:
                        option.is_correct,
                })
            ) || []
        );

        setShowForm(true);
        setError("");
        setSuccess("");

        window.scrollTo({
            top: 0,
            behavior: "smooth",
        });
    };

    // =========================================================
    // UPDATE QUESTION
    // =========================================================

    const handleUpdateQuestion = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (!formData.question_text.trim()) {
            setError(
                "Question text is required."
            );
            return;
        }

        if (
            !formData.marks ||
            Number(formData.marks) <= 0
        ) {
            setError(
                "Marks must be greater than 0."
            );
            return;
        }

        const token = getToken();

        if (!token) {
            setError(
                "Authentication token not found. Please login again."
            );
            return;
        }

        const requestBody = {
            question_text:
                formData.question_text.trim(),

            marks:
                Number(formData.marks),

            explanation:
                formData.explanation.trim(),

            difficulty:
                formData.difficulty,
        };

        try {
            setSubmitting(true);

            const response = await fetch(
                `${API_BASE_URL}/api/admin/questions/${editingQuestionId}`,
                {
                    method: "PUT",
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
                "Update question response:",
                data
            );

            if (response.status === 401) {
                localStorage.removeItem(
                    "access_token"
                );

                navigate("/login");
                return;
            }

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    "Failed to update question."
                );
            }

            setSuccess(
                "Question updated successfully."
            );

            resetForm();

            await fetchQuestions();

        } catch (err) {
            console.error(
                "Update question error:",
                err
            );

            setError(
                err.message ||
                "Failed to update question."
            );

        } finally {
            setSubmitting(false);
        }
    };

    // =========================================================
    // DELETE QUESTION
    // =========================================================

    const handleDeleteQuestion = async (
        questionId
    ) => {
        const confirmed =
            window.confirm(
                "Are you sure you want to delete this question?"
            );

        if (!confirmed) {
            return;
        }

        const token = getToken();

        if (!token) {
            setError(
                "Authentication token not found. Please login again."
            );
            return;
        }

        try {
            setError("");
            setSuccess("");

            const response = await fetch(
                `${API_BASE_URL}/api/admin/questions/${questionId}`,
                {
                    method: "DELETE",

                    headers: {
                        Authorization:
                            `Bearer ${token}`,

                        "Content-Type":
                            "application/json",
                    },
                }
            );

            const data =
                await response.json();

            console.log(
                "Delete question response:",
                data
            );

            if (response.status === 401) {
                localStorage.removeItem(
                    "access_token"
                );

                navigate("/login");
                return;
            }

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    "Failed to delete question."
                );
            }

            setSuccess(
                "Question deleted successfully."
            );

            await fetchQuestions();

        } catch (err) {
            console.error(
                "Delete question error:",
                err
            );

            setError(
                err.message ||
                "Failed to delete question."
            );
        }
    };

    // =========================================================
    // LOADING
    // =========================================================

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-100 flex items-center justify-center">
                <div className="text-center">

                    <div className="h-10 w-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>

                    <p className="mt-4 text-slate-600">
                        Loading questions...
                    </p>

                </div>
            </div>
        );
    }

    // =========================================================
    // RENDER
    // =========================================================

    return (
        <div className="min-h-screen bg-slate-100">

            {/* =====================================================
                HEADER
            ====================================================== */}

            <header className="bg-white border-b border-slate-200">

                <div className="max-w-7xl mx-auto px-6 py-5">

                    <div className="flex items-center justify-between">

                        <div>

                            <p className="text-sm font-medium text-blue-600">
                                QuizForge Administration
                            </p>

                            <h1 className="text-3xl font-bold text-slate-900 mt-1">
                                Manage Questions
                            </h1>

                            <p className="text-slate-500 mt-1">
                                Add and manage questions for this quiz.
                            </p>

                        </div>

                        <div className="flex gap-3">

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

                </div>

            </header>


            {/* =====================================================
                MAIN
            ====================================================== */}

            <main className="max-w-5xl mx-auto px-6 py-8">

                {/* =================================================
                    MESSAGES
                ================================================== */}

                {error && (
                    <div className="mb-6 px-4 py-3 bg-red-50 border border-red-200 rounded-lg">

                        <p className="text-sm text-red-700">
                            {error}
                        </p>

                    </div>
                )}

                {success && (
                    <div className="mb-6 px-4 py-3 bg-green-50 border border-green-200 rounded-lg">

                        <p className="text-sm text-green-700">
                            {success}
                        </p>

                    </div>
                )}


                {/* =================================================
                    QUIZ INFORMATION
                ================================================== */}

                <div className="bg-white border border-slate-200 rounded-xl shadow-sm mb-6">

                    <div className="p-6">

                        <div className="flex items-center justify-between">

                            <div>

                                <h2 className="text-xl font-semibold text-slate-900">
                                    Quiz Questions
                                </h2>

                                <p className="text-slate-500 mt-1">
                                    Quiz ID:{" "}
                                    <span className="font-semibold text-slate-700">
                                        {quizId}
                                    </span>
                                </p>

                            </div>

                            <button
                                type="button"
                                onClick={() => {
                                    if (showForm) {
                                        resetForm();
                                    } else {
                                        setShowForm(true);
                                        setError("");
                                        setSuccess("");
                                    }
                                }}
                                className="px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                            >
                                {showForm
                                    ? "Cancel"
                                    : "+ Add Question"}
                            </button>

                        </div>

                    </div>

                </div>


                {/* =================================================
                    QUESTION FORM
                ================================================== */}

                {showForm && (
                    <div className="bg-white border border-slate-200 rounded-xl shadow-sm mb-6">

                        <div className="px-6 py-5 border-b border-slate-200">

                            <h2 className="text-xl font-semibold text-slate-900">
                                {editingQuestionId
                                    ? "Edit Question"
                                    : "Add New Question"}
                            </h2>

                            <p className="text-sm text-slate-500 mt-1">
                                Enter the question and its answer options.
                            </p>

                        </div>


                        <form
                            onSubmit={
                                editingQuestionId
                                    ? handleUpdateQuestion
                                    : handleCreateQuestion
                            }
                        >

                            <div className="p-6">

                                {/* QUESTION TEXT */}

                                <div className="mb-5">

                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        Question
                                    </label>

                                    <textarea
                                        name="question_text"
                                        value={
                                            formData.question_text
                                        }
                                        onChange={
                                            handleChange
                                        }
                                        rows="4"
                                        placeholder="Enter your question..."
                                        disabled={
                                            submitting
                                        }
                                        className="w-full px-4 py-3 border border-slate-300 rounded-lg outline-none resize-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-slate-100"
                                    />

                                </div>


                                {/* MARKS + DIFFICULTY */}

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">

                                    <div>

                                        <label className="block text-sm font-medium text-slate-700 mb-2">
                                            Marks
                                        </label>

                                        <input
                                            type="number"
                                            name="marks"
                                            value={
                                                formData.marks
                                            }
                                            onChange={
                                                handleChange
                                            }
                                            min="0.1"
                                            step="0.1"
                                            disabled={
                                                submitting
                                            }
                                            className="w-full px-4 py-3 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-slate-100"
                                        />

                                    </div>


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

                                </div>


                                {/* EXPLANATION */}

                                <div className="mb-6">

                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        Explanation
                                        <span className="text-slate-400 font-normal">
                                            {" "}
                                            (optional)
                                        </span>
                                    </label>

                                    <textarea
                                        name="explanation"
                                        value={
                                            formData.explanation
                                        }
                                        onChange={
                                            handleChange
                                        }
                                        rows="3"
                                        placeholder="Explain why the answer is correct..."
                                        disabled={
                                            submitting
                                        }
                                        className="w-full px-4 py-3 border border-slate-300 rounded-lg outline-none resize-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-slate-100"
                                    />

                                </div>


                                {/* OPTIONS */}

                                {!editingQuestionId && (
                                    <div>

                                        <div className="flex items-center justify-between mb-3">

                                            <div>

                                                <h3 className="font-semibold text-slate-900">
                                                    Answer Options
                                                </h3>

                                                <p className="text-sm text-slate-500 mt-1">
                                                    Select exactly one correct answer.
                                                </p>

                                            </div>

                                            <button
                                                type="button"
                                                onClick={
                                                    addOption
                                                }
                                                disabled={
                                                    submitting ||
                                                    options.length >= 6
                                                }
                                                className="px-4 py-2 border border-blue-300 text-blue-600 rounded-lg hover:bg-blue-50 transition disabled:opacity-50"
                                            >
                                                + Add Option
                                            </button>

                                        </div>


                                        <div className="space-y-3">

                                            {options.map(
                                                (
                                                    option,
                                                    index
                                                ) => (

                                                    <div
                                                        key={
                                                            index
                                                        }
                                                        className={`flex items-center gap-3 p-3 rounded-lg border ${
                                                            option.is_correct
                                                                ? "border-green-400 bg-green-50"
                                                                : "border-slate-200 bg-slate-50"
                                                        }`}
                                                    >

                                                        {/* CORRECT RADIO */}

                                                        <input
                                                            type="radio"
                                                            name="correct_option"
                                                            checked={
                                                                option.is_correct
                                                            }
                                                            onChange={() =>
                                                                handleCorrectOption(
                                                                    index
                                                                )
                                                            }
                                                            disabled={
                                                                submitting
                                                            }
                                                            className="h-4 w-4 text-green-600"
                                                        />


                                                        {/* OPTION LABEL */}

                                                        <span className="w-8 h-8 flex items-center justify-center rounded-full bg-white border border-slate-300 text-sm font-semibold text-slate-600">
                                                            {String.fromCharCode(
                                                                65 +
                                                                    index
                                                            )}
                                                        </span>


                                                        {/* OPTION INPUT */}

                                                        <input
                                                            type="text"
                                                            value={
                                                                option.option_text
                                                            }
                                                            onChange={(
                                                                e
                                                            ) =>
                                                                handleOptionChange(
                                                                    index,
                                                                    e
                                                                        .target
                                                                        .value
                                                                )
                                                            }
                                                            placeholder={`Option ${
                                                                index +
                                                                1
                                                            }`}
                                                            disabled={
                                                                submitting
                                                            }
                                                            className="flex-1 px-4 py-2.5 bg-white border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                                        />


                                                        {/* REMOVE */}

                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                removeOption(
                                                                    index
                                                                )
                                                            }
                                                            disabled={
                                                                submitting ||
                                                                options.length <=
                                                                    2
                                                            }
                                                            className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg disabled:opacity-40"
                                                        >
                                                            Remove
                                                        </button>

                                                    </div>

                                                )
                                            )}

                                        </div>

                                    </div>
                                )}


                                {/* EDIT INFO */}

                                {editingQuestionId && (
                                    <div className="rounded-lg bg-blue-50 border border-blue-200 px-4 py-3">

                                        <p className="text-sm text-blue-700">
                                            Answer options are not changed while editing. The current backend supports editing the question text, marks, explanation, and difficulty.
                                        </p>

                                    </div>
                                )}

                            </div>


                            {/* FORM FOOTER */}

                            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-3">

                                <button
                                    type="button"
                                    onClick={
                                        resetForm
                                    }
                                    disabled={
                                        submitting
                                    }
                                    className="px-5 py-2.5 border border-slate-300 bg-white text-slate-700 rounded-lg hover:bg-slate-100 transition disabled:opacity-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={
                                        submitting
                                    }
                                    className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:bg-blue-400 disabled:cursor-not-allowed"
                                >
                                    {submitting
                                        ? editingQuestionId
                                            ? "Updating..."
                                            : "Creating..."
                                        : editingQuestionId
                                            ? "Update Question"
                                            : "Create Question"}
                                </button>

                            </div>

                        </form>

                    </div>
                )}


                {/* =================================================
                    QUESTIONS LIST
                ================================================== */}

                <div className="bg-white border border-slate-200 rounded-xl shadow-sm">

                    <div className="px-6 py-5 border-b border-slate-200">

                        <div className="flex items-center justify-between">

                            <div>

                                <h2 className="text-xl font-semibold text-slate-900">
                                    Questions
                                </h2>

                                <p className="text-sm text-slate-500 mt-1">
                                    {questions.length}{" "}
                                    question
                                    {questions.length !==
                                    1
                                        ? "s"
                                        : ""}{" "}
                                    added
                                </p>

                            </div>

                            <button
                                type="button"
                                onClick={
                                    fetchQuestions
                                }
                                className="px-4 py-2 border border-slate-300 bg-white text-slate-700 rounded-lg hover:bg-slate-50 transition"
                            >
                                Refresh
                            </button>

                        </div>

                    </div>


                    {questions.length === 0 ? (

                        <div className="p-12 text-center">

                            <div className="text-4xl">
                                📝
                            </div>

                            <h3 className="text-lg font-semibold text-slate-800 mt-4">
                                No questions added yet
                            </h3>

                            <p className="text-slate-500 mt-2">
                                Add the first question to this quiz.
                            </p>

                            <button
                                type="button"
                                onClick={() =>
                                    setShowForm(
                                        true
                                    )
                                }
                                className="mt-5 px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                            >
                                + Add First Question
                            </button>

                        </div>

                    ) : (

                        <div className="divide-y divide-slate-200">

                            {questions.map(
                                (
                                    question,
                                    index
                                ) => (

                                    <div
                                        key={
                                            question.id
                                        }
                                        className="p-6"
                                    >

                                        {/* QUESTION HEADER */}

                                        <div className="flex items-start justify-between gap-5">

                                            <div className="flex gap-4">

                                                <div className="flex-shrink-0 w-9 h-9 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-semibold">
                                                    {index +
                                                        1}
                                                </div>

                                                <div>

                                                    <h3 className="font-semibold text-slate-900 text-lg">
                                                        {
                                                            question.question_text
                                                        }
                                                    </h3>

                                                    <div className="flex flex-wrap gap-2 mt-3">

                                                        <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-medium">
                                                            {
                                                                question.marks
                                                            }{" "}
                                                            mark
                                                            {Number(
                                                                question.marks
                                                            ) !==
                                                            1
                                                                ? "s"
                                                                : ""}
                                                        </span>

                                                        <span className="px-2.5 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-medium capitalize">
                                                            {
                                                                question.difficulty
                                                            }
                                                        </span>

                                                    </div>

                                                </div>

                                            </div>


                                            {/* ACTIONS */}

                                            <div className="flex gap-2 flex-shrink-0">

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        startEdit(
                                                            question
                                                        )
                                                    }
                                                    className="px-3 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition"
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleDeleteQuestion(
                                                            question.id
                                                        )
                                                    }
                                                    className="px-3 py-2 border border-red-200 text-red-600 rounded-lg hover:bg-red-50 transition"
                                                >
                                                    Delete
                                                </button>

                                            </div>

                                        </div>


                                        {/* OPTIONS */}

                                        <div className="mt-5 ml-13 grid grid-cols-1 md:grid-cols-2 gap-3">

                                            {question.options?.map(
                                                (
                                                    option,
                                                    optionIndex
                                                ) => (

                                                    <div
                                                        key={
                                                            option.id
                                                        }
                                                        className={`flex items-center gap-3 px-4 py-3 rounded-lg border ${
                                                            option.is_correct
                                                                ? "bg-green-50 border-green-300"
                                                                : "bg-slate-50 border-slate-200"
                                                        }`}
                                                    >

                                                        <span className="w-7 h-7 flex items-center justify-center rounded-full bg-white border border-slate-300 text-xs font-semibold text-slate-600">
                                                            {String.fromCharCode(
                                                                65 +
                                                                    optionIndex
                                                            )}
                                                        </span>

                                                        <span className="text-sm text-slate-700 flex-1">
                                                            {
                                                                option.option_text
                                                            }
                                                        </span>

                                                        {option.is_correct && (
                                                            <span className="text-xs font-semibold text-green-700">
                                                                Correct
                                                            </span>
                                                        )}

                                                    </div>

                                                )
                                            )}

                                        </div>


                                        {/* EXPLANATION */}

                                        {question.explanation && (
                                            <div className="mt-5 ml-13 px-4 py-3 bg-amber-50 border border-amber-200 rounded-lg">

                                                <p className="text-xs font-semibold text-amber-700 uppercase">
                                                    Explanation
                                                </p>

                                                <p className="text-sm text-amber-800 mt-1">
                                                    {
                                                        question.explanation
                                                    }
                                                </p>

                                            </div>
                                        )}

                                    </div>

                                )
                            )}

                        </div>

                    )}


                    {/* FOOTER */}

                    <div className="px-6 py-5 bg-slate-50 border-t border-slate-200 flex items-center justify-between">

                        <button
                            type="button"
                            onClick={() =>
                                navigate(
                                    `/admin/quizzes/${quizId}`
                                )
                            }
                            className="px-5 py-2.5 border border-slate-300 bg-white text-slate-700 rounded-lg hover:bg-slate-100 transition"
                        >
                            Back to Quiz Details
                        </button>

                        <span className="text-sm text-slate-500">
                            {questions.length}{" "}
                            question
                            {questions.length !==
                            1
                                ? "s"
                                : ""}{" "}
                            added
                        </span>

                    </div>

                </div>

            </main>

        </div>
    );
}

export default QuizQuestions;