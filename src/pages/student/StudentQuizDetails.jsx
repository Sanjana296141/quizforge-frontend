import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

const API_BASE_URL = "http://127.0.0.1:5000";

function StudentQuizDetails() {
    const navigate = useNavigate();
    const { quizId } = useParams();

    const [quiz, setQuiz] = useState(null);
    const [loading, setLoading] = useState(true);
    const [starting, setStarting] = useState(false);
    const [error, setError] = useState("");

    // =========================================================
    // FETCH QUIZ DETAILS
    // =========================================================

    useEffect(() => {
        fetchQuizDetails();
    }, [quizId]);

    const fetchQuizDetails = async () => {
        try {
            setLoading(true);
            setError("");

            const token = localStorage.getItem("access_token");

            if (!token) {
                throw new Error("Authentication token not found.");
            }

            /*
             * Student quiz list endpoint already gives us
             * quiz details.
             *
             * We fetch the available quizzes and find the
             * requested quiz by ID.
             */

            const response = await fetch(
                `${API_BASE_URL}/api/student/quizzes`,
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
                    data.message || "Failed to load quiz details."
                );
            }

            const quizData =
                data?.data?.quizzes ||
                data?.quizzes ||
                data?.data ||
                [];

            const selectedQuiz = quizData.find(
                (item) => Number(item.id) === Number(quizId)
            );

            if (!selectedQuiz) {
                throw new Error("Quiz not found or no longer available.");
            }

            setQuiz(selectedQuiz);

        } catch (err) {
            console.error("Quiz details error:", err);
            setError(err.message || "Unable to load quiz.");
        } finally {
            setLoading(false);
        }
    };

    // =========================================================
    // START QUIZ
    // =========================================================

    const handleStartQuiz = async () => {
        try {
            setStarting(true);
            setError("");

            const token = localStorage.getItem("access_token");

            if (!token) {
                throw new Error("Authentication token not found.");
            }

            const response = await fetch(
                `${API_BASE_URL}/api/student/attempts`,
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        quiz_id: Number(quizId),
                    }),
                }
            );

            const data = await response.json();

            console.log("Start attempt response:", data);

            /*
             * Your backend response:
             *
             * {
             *   success: true,
             *   data: {
             *      attempt: {
             *          id: 1,
             *          quiz_id: 4,
             *          ...
             *      }
             *   }
             * }
             */

            if (!response.ok) {

                /*
                 * If an active attempt already exists,
                 * backend returns 409 and gives us its ID.
                 *
                 * We can continue that attempt instead
                 * of creating another one.
                 */

                if (
                    response.status === 409 &&
                    data?.errors?.attempt?.id
                ) {
                    const existingAttemptId =
                        data.errors.attempt.id;

                    navigate(
                        `/student/quizzes/${quizId}/attempt/${existingAttemptId}`
                    );

                    return;
                }

                throw new Error(
                    data.message ||
                    "Unable to start quiz."
                );
            }

            const attempt =
                data?.data?.attempt ||
                data?.attempt;

            if (!attempt?.id) {
                throw new Error(
                    "Attempt was created but attempt ID was not returned."
                );
            }

            /*
             * Navigate to quiz attempt page.
             */

            navigate(
                `/student/quizzes/${quizId}/attempt/${attempt.id}`
            );

        } catch (err) {
            console.error("Start quiz error:", err);

            setError(
                err.message ||
                "Unable to start quiz."
            );
        } finally {
            setStarting(false);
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
                        Loading quiz details...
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
            <div className="min-h-screen bg-slate-100 p-8">

                <div className="max-w-3xl mx-auto">

                    <div className="bg-white border border-red-200 rounded-xl p-6 shadow-sm">

                        <h2 className="text-xl font-semibold text-red-600">
                            Unable to load quiz
                        </h2>

                        <p className="mt-2 text-slate-600">
                            {error}
                        </p>

                        <div className="flex gap-3 mt-5">

                            <button
                                onClick={fetchQuizDetails}
                                className="px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                            >
                                Try Again
                            </button>

                            <button
                                onClick={() =>
                                    navigate("/student/quizzes")
                                }
                                className="px-5 py-2.5 bg-slate-200 text-slate-800 rounded-lg hover:bg-slate-300 transition"
                            >
                                Back to Quizzes
                            </button>

                        </div>

                    </div>

                </div>

            </div>
        );
    }

    // =========================================================
    // MAIN
    // =========================================================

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
                                QuizForge
                            </p>

                            <h1 className="text-3xl font-bold text-slate-900 mt-1">
                                Quiz Details
                            </h1>

                            <p className="text-slate-500 mt-1">
                                Review the quiz information before starting.
                            </p>

                        </div>

                        <button
                            onClick={() =>
                                navigate("/student/quizzes")
                            }
                            className="px-4 py-2.5 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition"
                        >
                            Back to Quizzes
                        </button>

                    </div>

                </div>

            </header>

            {/* =================================================
                MAIN CONTENT
            ================================================= */}

            <main className="max-w-5xl mx-auto px-6 py-8">

                {/* QUIZ CARD */}

                <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">

                    {/* TOP SECTION */}

                    <div className="p-8 border-b border-slate-200">

                        <div className="flex items-start justify-between gap-6">

                            <div>

                                <div className="flex items-center gap-3">

                                    <div className="h-14 w-14 rounded-xl bg-blue-50 flex items-center justify-center text-3xl">
                                        📝
                                    </div>

                                    <div>

                                        <p className="text-sm font-medium text-blue-600">
                                            {quiz?.category || "General"}
                                        </p>

                                        <h2 className="text-3xl font-bold text-slate-900">
                                            {quiz?.title}
                                        </h2>

                                    </div>

                                </div>

                                <p className="text-slate-600 mt-6 leading-relaxed">
                                    {quiz?.description ||
                                        "Test your knowledge with this quiz."}
                                </p>

                            </div>

                            <span className="shrink-0 px-3 py-1.5 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                                Published
                            </span>

                        </div>

                    </div>

                    {/* =================================================
                        QUIZ INFORMATION
                    ================================================= */}

                    <div className="p-8">

                        <h3 className="text-lg font-semibold text-slate-900 mb-5">
                            Quiz Information
                        </h3>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

                            {/* Difficulty */}

                            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">

                                <p className="text-sm text-slate-500">
                                    Difficulty
                                </p>

                                <p className="text-lg font-semibold text-slate-900 mt-1 capitalize">
                                    {quiz?.difficulty || "Medium"}
                                </p>

                            </div>

                            {/* Duration */}

                            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">

                                <p className="text-sm text-slate-500">
                                    Duration
                                </p>

                                <p className="text-lg font-semibold text-slate-900 mt-1">
                                    {quiz?.duration || 0} min
                                </p>

                            </div>

                            {/* Passing Score */}

                            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">

                                <p className="text-sm text-slate-500">
                                    Passing Score
                                </p>

                                <p className="text-lg font-semibold text-slate-900 mt-1">
                                    {quiz?.passing_score || 0}%
                                </p>

                            </div>

                            {/* Maximum Attempts */}

                            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">

                                <p className="text-sm text-slate-500">
                                    Max Attempts
                                </p>

                                <p className="text-lg font-semibold text-slate-900 mt-1">
                                    {quiz?.max_attempts || 0}
                                </p>

                            </div>

                        </div>

                    </div>

                    {/* =================================================
                        INSTRUCTIONS
                    ================================================= */}

                    <div className="px-8 pb-8">

                        <div className="bg-blue-50 border border-blue-100 rounded-xl p-6">

                            <h3 className="text-lg font-semibold text-blue-900">
                                Before you start
                            </h3>

                            <ul className="mt-4 space-y-3 text-sm text-blue-900">

                                <li className="flex gap-3">
                                    <span>✓</span>
                                    <span>
                                        The timer starts immediately after you start the quiz.
                                    </span>
                                </li>

                                <li className="flex gap-3">
                                    <span>✓</span>
                                    <span>
                                        You can move between questions using Previous and Next.
                                    </span>
                                </li>

                                <li className="flex gap-3">
                                    <span>✓</span>
                                    <span>
                                        You can review answered and unanswered questions before submitting.
                                    </span>
                                </li>

                                <li className="flex gap-3">
                                    <span>✓</span>
                                    <span>
                                        Your answers are submitted for evaluation when you submit the quiz.
                                    </span>
                                </li>

                                <li className="flex gap-3">
                                    <span>✓</span>
                                    <span>
                                        The quiz will automatically expire when the allowed time is over.
                                    </span>
                                </li>

                            </ul>

                        </div>

                    </div>

                    {/* =================================================
                        ERROR FROM START QUIZ
                    ================================================= */}

                    {error && quiz && (

                        <div className="mx-8 mb-6 bg-red-50 border border-red-200 rounded-xl p-4">

                            <p className="text-sm font-medium text-red-700">
                                {error}
                            </p>

                        </div>

                    )}

                    {/* =================================================
                        ACTIONS
                    ================================================= */}

                    <div className="px-8 py-6 bg-slate-50 border-t border-slate-200">

                        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">

                            <div>

                                <p className="text-sm text-slate-500">
                                    Ready to test your knowledge?
                                </p>

                                <p className="text-sm font-medium text-slate-800 mt-1">
                                    Make sure you have enough time to complete the quiz.
                                </p>

                            </div>

                            <button
                                onClick={handleStartQuiz}
                                disabled={starting}
                                className={`w-full sm:w-auto px-7 py-3 rounded-lg text-white font-medium transition ${
                                    starting
                                        ? "bg-blue-400 cursor-not-allowed"
                                        : "bg-blue-600 hover:bg-blue-700"
                                }`}
                            >

                                {starting ? (
                                    <span className="flex items-center gap-2">

                                        <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>

                                        Starting...

                                    </span>
                                ) : (
                                    "Start Quiz"
                                )}

                            </button>

                        </div>

                    </div>

                </div>

            </main>

        </div>
    );
}

export default StudentQuizDetails;