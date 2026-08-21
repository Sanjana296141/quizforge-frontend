import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const API_BASE_URL = "http://127.0.0.1:5000";

function StudentAttemptHistory() {
    const navigate = useNavigate();
    const { token, isAuthenticated } = useAuth();
    const [attempts, setAttempts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (isAuthenticated && token) {
            fetchAttempts();
        }
    }, [isAuthenticated, token]);

    // =====================================================
    // FETCH ATTEMPT HISTORY
    // =====================================================

    const fetchAttempts = async () => {
        try {
            setLoading(true);
            setError("");

             if (!isAuthenticated || !token) {
                setError("You are not authenticated. Please login again.");
                return;
            }

            const response = await fetch(
                `${API_BASE_URL}/api/student/attempts`,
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
                    "Failed to load attempt history."
                );
            }

            setAttempts(
                data?.data?.attempts || []
            );

        } catch (err) {
            console.error(
                "Attempt history error:",
                err
            );

            setError(
                err.message ||
                "Unable to load attempt history."
            );

        } finally {
            setLoading(false);
        }
    };

    // =====================================================
    // FORMAT DATE
    // =====================================================

    const formatDate = (date) => {
        if (!date) {
            return "—";
        }

        return new Date(date).toLocaleDateString(
            "en-IN",
            {
                day: "2-digit",
                month: "short",
                year: "numeric",
            }
        );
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
                        Loading attempt history...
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

                <div className="max-w-6xl mx-auto">

                    <div className="bg-white border border-red-200 rounded-xl p-6 shadow-sm">

                        <h2 className="text-xl font-semibold text-red-600">
                            Unable to load attempt history
                        </h2>

                        <p className="text-slate-600 mt-2">
                            {error}
                        </p>

                        <button
                            onClick={fetchAttempts}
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
    // PAGE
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
                                Quiz Attempt History
                            </h1>

                            <p className="text-slate-500 mt-1">
                                View your previous quiz attempts
                                and results.
                            </p>

                        </div>

                        <button
                            onClick={() =>
                                navigate(
                                    "/student/dashboard"
                                )
                            }
                            className="px-4 py-2.5 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition"
                        >
                            Dashboard
                        </button>

                    </div>

                </div>

            </header>


            {/* =================================================
                MAIN
            ================================================= */}

            <main className="max-w-6xl mx-auto px-6 py-8">

                {/* SUMMARY */}

                <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm mb-6">

                    <div className="flex items-center justify-between">

                        <div>

                            <h2 className="text-lg font-semibold text-slate-900">
                                Your Attempts
                            </h2>

                            <p className="text-sm text-slate-500 mt-1">
                                Total attempts:{" "}
                                <span className="font-medium text-slate-800">
                                    {attempts.length}
                                </span>
                            </p>

                        </div>

                        <button
                            onClick={fetchAttempts}
                            className="px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
                        >
                            Refresh
                        </button>

                    </div>

                </div>


                {/* =================================================
                    NO ATTEMPTS
                ================================================= */}

                {attempts.length === 0 ? (

                    <div className="bg-white border border-slate-200 rounded-xl p-10 text-center shadow-sm">

                        <div className="text-5xl">
                            📊
                        </div>

                        <h2 className="text-xl font-semibold text-slate-900 mt-4">
                            No Attempts Yet
                        </h2>

                        <p className="text-slate-500 mt-2">
                            You have not attempted any quiz yet.
                        </p>

                        <button
                            onClick={() =>
                                navigate(
                                    "/student/quizzes"
                                )
                            }
                            className="mt-6 px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                        >
                            Browse Quizzes
                        </button>

                    </div>

                ) : (

                    /* =================================================
                       ATTEMPT TABLE
                    ================================================= */

                    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">

                        <div className="overflow-x-auto">

                            <table className="w-full">

                                <thead className="bg-slate-50 border-b border-slate-200">

                                    <tr>

                                        <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">
                                            Quiz
                                        </th>

                                        <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">
                                            Date
                                        </th>

                                        <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">
                                            Score
                                        </th>

                                        <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">
                                            Status
                                        </th>

                                        <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">
                                            Action
                                        </th>

                                    </tr>

                                </thead>


                                <tbody className="divide-y divide-slate-100">

                                    {attempts.map((attempt) => (

                                        <tr
                                            key={attempt.id}
                                            className="hover:bg-slate-50 transition"
                                        >

                                            {/* QUIZ */}

                                            <td className="px-6 py-5">

                                                <p className="font-medium text-slate-900">
                                                    {attempt.quiz_title ||
                                                        "Quiz"}
                                                </p>

                                                {attempt.quiz_category && (
                                                    <p className="text-xs text-slate-500 mt-1">
                                                        {attempt.quiz_category}
                                                    </p>
                                                )}

                                            </td>


                                            {/* DATE */}

                                            <td className="px-6 py-5 text-sm text-slate-600">

                                                {formatDate(
                                                    attempt.completed_at ||
                                                    attempt.started_at
                                                )}

                                            </td>


                                            {/* SCORE */}

                                            <td className="px-6 py-5">

                                                <p className="font-semibold text-slate-900">
                                                    {attempt.percentage ?? 0}%
                                                </p>

                                                <p className="text-xs text-slate-500 mt-1">
                                                    {attempt.score ?? 0} marks
                                                </p>

                                            </td>


                                            {/* STATUS */}

                                            <td className="px-6 py-5">

                                                <span
                                                    className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${
                                                        attempt.result_status ===
                                                        "passed"
                                                            ? "bg-green-100 text-green-700"
                                                            : attempt.status ===
                                                              "in_progress"
                                                            ? "bg-yellow-100 text-yellow-700"
                                                            : "bg-red-100 text-red-700"
                                                    }`}
                                                >

                                                    {attempt.status ===
                                                    "in_progress"
                                                        ? "In Progress"
                                                        : attempt.result_status ===
                                                          "passed"
                                                        ? "Passed"
                                                        : "Failed"}

                                                </span>

                                            </td>


                                            {/* ACTION */}

                                            <td className="px-6 py-5">

                                                <button
                                                    onClick={() =>
                                                        navigate(
                                                            `/student/results/${attempt.id}`
                                                        )
                                                    }
                                                    className="text-sm font-medium text-blue-600 hover:text-blue-700"
                                                >
                                                    View Result →
                                                </button>

                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>

                    </div>

                )}

            </main>

        </div>
    );
}

export default StudentAttemptHistory;