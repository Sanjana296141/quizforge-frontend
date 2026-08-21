import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const API_BASE_URL = "http://127.0.0.1:5000";

function AdminLeaderboard() {
    const navigate = useNavigate();

    const [leaderboard, setLeaderboard] = useState([]);
    const [pagination, setPagination] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchLeaderboard = async () => {
        try {
            setLoading(true);
            setError("");

            const token = localStorage.getItem("access_token");

            if (!token) {
                throw new Error(
                    "Admin authentication token not found."
                );
            }

            const response = await fetch(
                `${API_BASE_URL}/api/student/leaderboard?page=1&per_page=100`,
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

            const result = data.data || {};

            setLeaderboard(result.leaderboard || []);
            setPagination(result.pagination || null);

        } catch (err) {
            console.error(
                "Leaderboard error:",
                err
            );

            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLeaderboard();
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-100 flex items-center justify-center">
                <div className="text-center">

                    <div className="h-10 w-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>

                    <p className="mt-4 text-slate-600">
                        Loading leaderboard...
                    </p>

                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-slate-100 p-8">

                <div className="max-w-6xl mx-auto">

                    <div className="bg-white border border-red-200 rounded-xl p-6 shadow-sm">

                        <h2 className="text-xl font-semibold text-red-600">
                            Unable to load leaderboard
                        </h2>

                        <p className="mt-2 text-slate-600">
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
                                Leaderboard
                            </h1>

                            <p className="text-slate-500 mt-1">
                                Monitor student quiz rankings and performance.
                            </p>

                        </div>

                        <div className="flex gap-3">

                            <button
                                onClick={() =>
                                    navigate("/admin/dashboard")
                                }
                                className="px-4 py-2.5 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition"
                            >
                                Back
                            </button>

                            <button
                                onClick={fetchLeaderboard}
                                className="px-4 py-2.5 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition"
                            >
                                Refresh
                            </button>

                        </div>

                    </div>

                </div>

            </header>


            {/* MAIN */}

            <main className="max-w-7xl mx-auto px-6 py-8">

                {/* SUMMARY */}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">

                    <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">

                        <p className="text-sm font-medium text-slate-500">
                            Total Students
                        </p>

                        <p className="text-3xl font-bold text-slate-900 mt-2">
                            {pagination?.total || 0}
                        </p>

                        <p className="text-xs text-slate-400 mt-2">
                            Students with completed attempts
                        </p>

                    </div>


                    <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">

                        <p className="text-sm font-medium text-slate-500">
                            Ranked Students
                        </p>

                        <p className="text-3xl font-bold text-slate-900 mt-2">
                            {leaderboard.length}
                        </p>

                        <p className="text-xs text-slate-400 mt-2">
                            Students currently displayed
                        </p>

                    </div>


                    <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">

                        <p className="text-sm font-medium text-slate-500">
                            Ranking Type
                        </p>

                        <p className="text-xl font-bold text-slate-900 mt-3">
                            Overall
                        </p>

                        <p className="text-xs text-slate-400 mt-2">
                            Based on average percentage
                        </p>

                    </div>

                </div>


                {/* LEADERBOARD */}

                <section className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">

                    <div className="px-6 py-5 border-b border-slate-200">

                        <h2 className="text-xl font-semibold text-slate-900">
                            Overall Rankings
                        </h2>

                        <p className="text-sm text-slate-500 mt-1">
                            Students ranked by average quiz performance.
                        </p>

                    </div>


                    {leaderboard.length === 0 ? (

                        <div className="p-12 text-center">

                            <div className="text-4xl">
                                🏆
                            </div>

                            <p className="text-slate-600 mt-4">
                                No leaderboard data available yet.
                            </p>

                            <p className="text-sm text-slate-400 mt-1">
                                Students need to complete quizzes before rankings appear.
                            </p>

                        </div>

                    ) : (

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
                                            Attempts
                                        </th>

                                        <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">
                                            Total Score
                                        </th>

                                        <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">
                                            Average %
                                        </th>

                                        <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">
                                            Best %
                                        </th>

                                    </tr>

                                </thead>


                                <tbody className="divide-y divide-slate-100">

                                    {leaderboard.map(
                                        (student) => (

                                            <tr
                                                key={student.user_id}
                                                className="hover:bg-slate-50 transition"
                                            >

                                                <td className="px-6 py-4">

                                                    <div className="flex items-center gap-2">

                                                        {student.rank === 1 && (
                                                            <span className="text-xl">
                                                                🥇
                                                            </span>
                                                        )}

                                                        {student.rank === 2 && (
                                                            <span className="text-xl">
                                                                🥈
                                                            </span>
                                                        )}

                                                        {student.rank === 3 && (
                                                            <span className="text-xl">
                                                                🥉
                                                            </span>
                                                        )}

                                                        <span className="font-semibold text-slate-900">
                                                            #{student.rank}
                                                        </span>

                                                    </div>

                                                </td>


                                                <td className="px-6 py-4">

                                                    <div className="font-medium text-slate-900">
                                                        {student.student_name}
                                                    </div>

                                                    <div className="text-xs text-slate-400 mt-1">
                                                        User ID: {student.user_id}
                                                    </div>

                                                </td>


                                                <td className="px-6 py-4 text-sm text-slate-700">
                                                    {student.total_attempts}
                                                </td>


                                                <td className="px-6 py-4 text-sm font-medium text-slate-900">
                                                    {student.total_score}
                                                </td>


                                                <td className="px-6 py-4">

                                                    <span className="inline-flex px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700">
                                                        {student.average_percentage}%
                                                    </span>

                                                </td>


                                                <td className="px-6 py-4">

                                                    <span className="inline-flex px-2.5 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                                                        {student.best_percentage}%
                                                    </span>

                                                </td>

                                            </tr>

                                        )
                                    )}

                                </tbody>

                            </table>

                        </div>

                    )}

                </section>

            </main>

        </div>
    );
}

export default AdminLeaderboard;