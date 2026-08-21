import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const API_BASE_URL = "http://127.0.0.1:5000";

function StudentLeaderboard() {
    const navigate = useNavigate();

    const [leaderboard, setLeaderboard] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchLeaderboard();
    }, []);

    // =====================================================
    // FETCH LEADERBOARD
    // =====================================================

    const fetchLeaderboard = async () => {
        try {
            setLoading(true);
            setError("");

            const token =
                localStorage.getItem("access_token");

            if (!token) {
                throw new Error(
                    "Authentication token not found."
                );
            }

            /*
             * We are using the existing
             * Student Dashboard API because
             * it already returns leaderboard data.
             */

            const response = await fetch(
                `${API_BASE_URL}/api/student/dashboard`,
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
                    "Failed to load leaderboard."
                );
            }

            setLeaderboard(
                data?.data?.leaderboard || []
            );

        } catch (err) {
            console.error(
                "Leaderboard error:",
                err
            );

            setError(
                err.message ||
                "Unable to load leaderboard."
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
                        Loading leaderboard...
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
                            Unable to load leaderboard
                        </h2>

                        <p className="text-slate-600 mt-2">
                            {error}
                        </p>

                        <button
                            onClick={fetchLeaderboard}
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
                                Leaderboard
                            </h1>

                            <p className="text-slate-500 mt-1">
                                Check your ranking against other students.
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

                {/* HEADER CARD */}

                <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm mb-6">

                    <div className="flex items-center justify-between">

                        <div>

                            <h2 className="text-lg font-semibold text-slate-900">
                                Top Students
                            </h2>

                            <p className="text-sm text-slate-500 mt-1">
                                Students ranked by their quiz performance.
                            </p>

                        </div>

                        <button
                            onClick={fetchLeaderboard}
                            className="px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
                        >
                            Refresh
                        </button>

                    </div>

                </div>


                {/* =================================================
                    EMPTY LEADERBOARD
                ================================================= */}

                {leaderboard.length === 0 ? (

                    <div className="bg-white border border-slate-200 rounded-xl p-10 text-center shadow-sm">

                        <div className="text-5xl">
                            🏆
                        </div>

                        <h2 className="text-xl font-semibold text-slate-900 mt-4">
                            No Leaderboard Data
                        </h2>

                        <p className="text-slate-500 mt-2">
                            There is not enough quiz data to display
                            the leaderboard yet.
                        </p>

                    </div>

                ) : (

                    /* =================================================
                       LEADERBOARD TABLE
                    ================================================= */

                    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">

                        <div className="overflow-x-auto">

                            <table className="w-full">

                                <thead className="bg-slate-50 border-b border-slate-200">

                                    <tr>

                                        <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">
                                            Rank
                                        </th>

                                        <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">
                                            Student
                                        </th>

                                        <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">
                                            Score
                                        </th>

                                        <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">
                                            Percentage
                                        </th>

                                    </tr>

                                </thead>


                                <tbody className="divide-y divide-slate-100">

                                    {leaderboard.map(
                                        (student, index) => {

                                            const rank =
                                                student.rank ||
                                                index + 1;

                                            return (

                                                <tr
                                                    key={
                                                        student.id ||
                                                        student.user_id ||
                                                        index
                                                    }
                                                    className="hover:bg-slate-50 transition"
                                                >

                                                    {/* RANK */}

                                                    <td className="px-6 py-5">

                                                        <div className="flex items-center gap-3">

                                                            <span className="text-xl">

                                                                {rank === 1
                                                                    ? "🥇"
                                                                    : rank === 2
                                                                    ? "🥈"
                                                                    : rank === 3
                                                                    ? "🥉"
                                                                    : `#${rank}`}

                                                            </span>

                                                        </div>

                                                    </td>


                                                    {/* STUDENT */}

                                                    <td className="px-6 py-5">

                                                        <p className="font-medium text-slate-900">
                                                            {student.name ||
                                                                student.student_name ||
                                                                student.username ||
                                                                "Student"}
                                                        </p>

                                                    </td>


                                                    {/* SCORE */}

                                                    <td className="px-6 py-5">

                                                        <p className="font-semibold text-slate-900">
                                                            {student.score ??
                                                                0}
                                                        </p>

                                                    </td>


                                                    {/* PERCENTAGE */}

                                                    <td className="px-6 py-5">

                                                        <span className="font-semibold text-blue-600">
                                                            {student.percentage ??
                                                                student.average_percentage ??
                                                                0}
                                                            %
                                                        </span>

                                                    </td>

                                                </tr>

                                            );
                                        }
                                    )}

                                </tbody>

                            </table>

                        </div>

                    </div>

                )}

            </main>

        </div>
    );
}

export default StudentLeaderboard;