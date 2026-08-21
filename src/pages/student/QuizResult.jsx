import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

const API_BASE_URL = "http://127.0.0.1:5000";

function QuizResult() {
    const navigate = useNavigate();
    const { attemptId } = useParams();

    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchResult();
    }, [attemptId]);

    const fetchResult = async () => {
        try {
            setLoading(true);
            setError("");

            const token = localStorage.getItem("access_token");

            if (!token) {
                throw new Error(
                    "Authentication token not found."
                );
            }

            if (!attemptId) {
                throw new Error(
                    "Attempt ID is missing."
                );
            }

            const response = await fetch(
                `${API_BASE_URL}/api/student/attempts/${attemptId}`,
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
                    data.message ||
                    "Failed to load quiz result."
                );
            }

            /*
             * Backend response:
             *
             * {
             *   data: {
             *      attempt: {...}
             *   }
             * }
             */

            setResult(
                data?.data?.attempt || null
            );

        } catch (err) {
            console.error(
                "Quiz result error:",
                err
            );

            setError(
                err.message ||
                "Unable to load quiz result."
            );

        } finally {
            setLoading(false);
        }
    };

    // =====================================================
    // LOADING
    // =====================================================

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-100 flex items-center justify-center">
                <div className="text-center">

                    <div className="h-10 w-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto">
                    </div>

                    <p className="mt-4 text-slate-600">
                        Loading quiz result...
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

                <div className="max-w-4xl mx-auto">

                    <div className="bg-white border border-red-200 rounded-xl p-8 shadow-sm">

                        <h2 className="text-xl font-semibold text-red-600">
                            Unable to load result
                        </h2>

                        <p className="mt-2 text-slate-600">
                            {error}
                        </p>

                        <div className="flex gap-3 mt-6">

                            <button
                                onClick={fetchResult}
                                className="px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                            >
                                Try Again
                            </button>

                            <button
                                onClick={() =>
                                    navigate(
                                        "/student/attempt-history"
                                    )
                                }
                                className="px-5 py-2.5 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition"
                            >
                                Back to History
                            </button>

                        </div>

                    </div>

                </div>

            </div>
        );
    }

    // =====================================================
    // NO RESULT
    // =====================================================

    if (!result) {
        return (
            <div className="min-h-screen bg-slate-100 flex items-center justify-center">

                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-8 text-center">

                    <div className="text-4xl">
                        📊
                    </div>

                    <h2 className="text-xl font-semibold text-slate-900 mt-4">
                        Result not found
                    </h2>

                    <p className="text-slate-500 mt-2">
                        We could not find this quiz attempt.
                    </p>

                    <button
                        onClick={() =>
                            navigate(
                                "/student/attempt-history"
                            )
                        }
                        className="mt-6 px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                    >
                        Back to Attempt History
                    </button>

                </div>

            </div>
        );
    }

    // =====================================================
    // RESULT DATA
    // =====================================================

    const percentage =
        Number(result.percentage) || 0;

    const score =
        Number(result.score) || 0;

    const correctAnswers =
        Number(result.correct_answers) || 0;

    const incorrectAnswers =
        Number(result.incorrect_answers) || 0;

    const unanswered =
        Number(result.unanswered) || 0;

    const passingScore =
        Number(result.passing_score) || 0;

    const passed =
        percentage >= passingScore;

    // =====================================================
    // FORMAT TIME
    // =====================================================

    const formatTime = (seconds) => {

        const totalSeconds =
            Number(seconds) || 0;

        const minutes =
            Math.floor(
                totalSeconds / 60
            );

        const remainingSeconds =
            totalSeconds % 60;

        return `${minutes} min ${remainingSeconds} sec`;
    };

    // =====================================================
    // FORMAT DATE
    // =====================================================

    const formatDate = (date) => {

        if (!date) {
            return "—";
        }

        return new Date(date).toLocaleString(
            "en-IN",
            {
                day: "2-digit",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
            }
        );
    };

    // =====================================================
    // UI
    // =====================================================

    return (
        <div className="min-h-screen bg-slate-100">

            {/* =================================================
                HEADER
            ================================================= */}

            <header className="bg-white border-b border-slate-200">

                <div className="max-w-6xl mx-auto px-6 py-5">

                    <div className="flex items-center justify-between">

                        <div>

                            <p className="text-sm font-medium text-blue-600">
                                QuizForge
                            </p>

                            <h1 className="text-3xl font-bold text-slate-900 mt-1">
                                Quiz Result
                            </h1>

                        </div>

                        <button
                            onClick={() =>
                                navigate(
                                    "/student/attempt-history"
                                )
                            }
                            className="px-4 py-2.5 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition"
                        >
                            Back to History
                        </button>

                    </div>

                </div>

            </header>


            {/* =================================================
                MAIN
            ================================================= */}

            <main className="max-w-6xl mx-auto px-6 py-10">

                {/* =================================================
                    RESULT CARD
                ================================================= */}

                <section className="bg-white border border-slate-200 rounded-2xl shadow-sm p-8">

                    {/* RESULT STATUS */}

                    <div className="text-center">

                        <div className="text-6xl">
                            {passed ? "🎉" : "📚"}
                        </div>

                        <h2 className="text-3xl font-bold text-slate-900 mt-4">
                            {passed
                                ? "Congratulations!"
                                : "Keep Practicing!"}
                        </h2>

                        <p className="text-slate-500 mt-2">
                            {passed
                                ? "You passed this quiz."
                                : "You did not pass this quiz."}
                        </p>

                        <h3 className="text-xl font-semibold text-slate-800 mt-4">
                            {result.quiz_title}
                        </h3>

                    </div>


                    {/* =================================================
                        SCORE CARDS
                    ================================================= */}

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-10">

                        {/* SCORE */}

                        <div className="bg-slate-50 rounded-xl p-6 text-center">

                            <p className="text-sm text-slate-500">
                                Score
                            </p>

                            <p className="text-4xl font-bold text-slate-900 mt-2">
                                {score}
                            </p>

                            <p className="text-sm text-slate-500 mt-1">
                                marks
                            </p>

                        </div>


                        {/* PERCENTAGE */}

                        <div className="bg-slate-50 rounded-xl p-6 text-center">

                            <p className="text-sm text-slate-500">
                                Percentage
                            </p>

                            <p className="text-4xl font-bold text-blue-600 mt-2">
                                {percentage}%
                            </p>

                        </div>


                        {/* PASSING SCORE */}

                        <div className="bg-slate-50 rounded-xl p-6 text-center">

                            <p className="text-sm text-slate-500">
                                Passing Score
                            </p>

                            <p className="text-4xl font-bold text-slate-900 mt-2">
                                {passingScore}%
                            </p>

                        </div>

                    </div>


                    {/* =================================================
                        ANSWER STATISTICS
                    ================================================= */}

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-5">

                        {/* CORRECT */}

                        <div className="bg-green-50 border border-green-200 rounded-xl p-6 text-center">

                            <p className="text-sm font-medium text-green-700">
                                Correct
                            </p>

                            <p className="text-3xl font-bold text-green-700 mt-2">
                                {correctAnswers}
                            </p>

                        </div>


                        {/* INCORRECT */}

                        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">

                            <p className="text-sm font-medium text-red-700">
                                Incorrect
                            </p>

                            <p className="text-3xl font-bold text-red-700 mt-2">
                                {incorrectAnswers}
                            </p>

                        </div>


                        {/* UNANSWERED */}

                        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6 text-center">

                            <p className="text-sm font-medium text-yellow-700">
                                Unanswered
                            </p>

                            <p className="text-3xl font-bold text-yellow-700 mt-2">
                                {unanswered}
                            </p>

                        </div>

                    </div>


                    {/* =================================================
                        TIME
                    ================================================= */}

                    <div className="bg-slate-50 rounded-xl p-6 text-center mt-5">

                        <p className="text-sm text-slate-500">
                            Time Taken
                        </p>

                        <p className="text-2xl font-semibold text-slate-900 mt-2">
                            {formatTime(
                                result.time_taken
                            )}
                        </p>

                    </div>


                    {/* =================================================
                        ATTEMPT INFORMATION
                    ================================================= */}

                    <div className="border-t border-slate-200 mt-8 pt-8">

                        <h3 className="text-lg font-semibold text-slate-900">
                            Attempt Information
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-5">

                            <div>

                                <p className="text-sm text-slate-500">
                                    Attempt ID
                                </p>

                                <p className="font-medium text-slate-900 mt-1">
                                    #{result.id}
                                </p>

                            </div>


                            <div>

                                <p className="text-sm text-slate-500">
                                    Status
                                </p>

                                <span
                                    className={`inline-flex mt-1 px-3 py-1 rounded-full text-xs font-medium ${
                                        result.status === "completed"
                                            ? "bg-green-100 text-green-700"
                                            : "bg-yellow-100 text-yellow-700"
                                    }`}
                                >
                                    {result.status}
                                </span>

                            </div>


                            <div>

                                <p className="text-sm text-slate-500">
                                    Started At
                                </p>

                                <p className="font-medium text-slate-900 mt-1">
                                    {formatDate(
                                        result.started_at
                                    )}
                                </p>

                            </div>


                            <div>

                                <p className="text-sm text-slate-500">
                                    Completed At
                                </p>

                                <p className="font-medium text-slate-900 mt-1">
                                    {formatDate(
                                        result.completed_at
                                    )}
                                </p>

                            </div>

                        </div>

                    </div>


                    {/* =================================================
                        ACTION BUTTONS
                    ================================================= */}

                    <div className="flex flex-col sm:flex-row justify-center gap-4 mt-10">

                        <button
                            onClick={() =>
                                navigate(
                                    "/student/dashboard"
                                )
                            }
                            className="px-6 py-3 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition"
                        >
                            Dashboard
                        </button>

                        <button
                            onClick={() =>
                                navigate(
                                    "/student/quizzes"
                                )
                            }
                            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                        >
                            Browse Quizzes
                        </button>

                    </div>

                </section>

            </main>

        </div>
    );
}

export default QuizResult;