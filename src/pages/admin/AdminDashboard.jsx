import { useNavigate } from "react-router-dom";

import { useEffect, useState } from "react";

const API_BASE_URL = "http://127.0.0.1:5000";

function AdminDashboard() {
    const navigate = useNavigate();
    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [quizId, setQuizId] = useState("");

    useEffect(() => {
        fetchDashboard();
    }, []);

    const fetchDashboard = async () => {
        try {
            setLoading(true);
            setError("");

            const token = localStorage.getItem("access_token");

            if (!token) {
                throw new Error("Admin authentication token not found.");
            }

            const response = await fetch(
                `${API_BASE_URL}/api/admin/dashboard`,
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
                    data.message || "Failed to load dashboard."
                );
            }

            setDashboard(data);
        } catch (err) {
            console.error("Dashboard error:", err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-100 flex items-center justify-center">
                <div className="text-center">
                    <div className="h-10 w-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>

                    <p className="mt-4 text-slate-600">
                        Loading admin dashboard...
                    </p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-slate-100 p-8">
                <div className="max-w-4xl mx-auto">
                    <div className="bg-white border border-red-200 rounded-xl p-6 shadow-sm">
                        <h2 className="text-xl font-semibold text-red-600">
                            Unable to load dashboard
                        </h2>

                        <p className="mt-2 text-slate-600">
                            {error}
                        </p>

                        <button
                            onClick={fetchDashboard}
                            className="mt-5 px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                        >
                            Try Again
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    /*
     * Backend response can either return statistics directly
     * or inside a `data` object.
     */
    const stats = dashboard?.data || dashboard || {};

    const users = stats.users || {};
    const quizzes = stats.quizzes || {};
    const attempts = stats.attempts || {};
    const performance = stats.performance || {};
    const categories = stats.categories || [];

    const totalStudents =
        users.total_students ?? 0;

    const activeStudents =
        users.active_students ?? 0;

    const inactiveStudents =
        users.inactive_students ?? 0;

    const totalAdmins =
        users.total_admins ?? 0;

    const totalQuizzes =
        quizzes.total ?? 0;

    const publishedQuizzes =
        quizzes.published ?? 0;

    const draftQuizzes =
        quizzes.draft ?? 0;

    const archivedQuizzes =
        quizzes.archived ?? 0;

    const totalAttempts =
        attempts.total ?? 0;

    const completedAttempts =
        attempts.completed ?? 0;

    const expiredAttempts =
        attempts.expired ?? 0;

    const inProgressAttempts =
        attempts.in_progress ?? 0;

    const averagePercentage =
        performance.average_percentage ?? 0;

    const passRate =
        performance.pass_rate ?? 0;

    const totalCategories =
        categories.length;

    const recentAttempts =
        stats.recent_attempts ?? [];

    const statCards = [
    {
        title: "Total Students",
        value: totalStudents,
        icon: "👨‍🎓",
        description: `${activeStudents} active · ${inactiveStudents} inactive`,
    },
    {
        title: "Total Quizzes",
        value: totalQuizzes,
        icon: "📝",
        description: `${draftQuizzes} drafts · ${archivedQuizzes} archived`,
    },
    {
        title: "Published Quizzes",
        value: publishedQuizzes,
        icon: "🚀",
        description: "Live quizzes",
    },
    {
        title: "Total Attempts",
        value: totalAttempts,
        icon: "📊",
        description: `${completedAttempts} completed · ${inProgressAttempts} in progress`,
    },
    {
        title: "Categories",
        value: totalCategories,
        icon: "📚",
        description: "Quiz categories",
    },
    {
        title: "Average Score",
        value: `${averagePercentage}%`,
        icon: "📈",
        description: `${passRate}% overall pass rate`,
    },
   ];  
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
                                Admin Dashboard
                            </h1>

                            <p className="text-slate-500 mt-1">
                                Monitor and manage your quiz platform.
                            </p>
                        </div>

                        <button
                            onClick={fetchDashboard}
                            className="px-4 py-2.5 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition"
                        >
                            Refresh
                        </button>

                    </div>

                </div>
            </header>


            {/* ================================================= */}
            {/* MAIN CONTENT */}
            {/* ================================================= */}

            <main className="max-w-7xl mx-auto px-6 py-8">

                {/* STATISTICS */}

                <section>

                    <div className="flex items-center justify-between mb-5">

                        <div>
                            <h2 className="text-xl font-semibold text-slate-900">
                                Platform Overview
                            </h2>

                            <p className="text-sm text-slate-500 mt-1">
                                Key statistics for QuizForge.
                            </p>
                        </div>

                    </div>


                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">

                        {statCards.map((card) => (

                            <div
                                key={card.title}
                                className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition"
                            >

                                <div className="flex items-start justify-between">

                                    <div>

                                        <p className="text-sm font-medium text-slate-500">
                                            {card.title}
                                        </p>

                                        <p className="text-3xl font-bold text-slate-900 mt-2">
                                            {card.value}
                                        </p>

                                        <p className="text-xs text-slate-400 mt-2">
                                            {card.description}
                                        </p>

                                    </div>

                                    <div className="text-2xl">
                                        {card.icon}
                                    </div>

                                </div>

                            </div>

                        ))}

                    </div>

                </section>


                {/* ================================================= */}
                {/* QUICK ACTIONS */}
                {/* ================================================= */}

                <section className="mt-10">

                    <h2 className="text-xl font-semibold text-slate-900">
                        Quick Actions
                    </h2>

                    <p className="text-sm text-slate-500 mt-1">
                        Common administration tasks.
                    </p>


                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mt-5">
                        <button
                           onClick={() => navigate("/admin/quizzes/create")}
                           className="w-full text-left bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md hover:border-blue-300 transition cursor-pointer"
                        >
                           <div className="text-2xl">
                                📝
                           </div>

                          <h3 className="font-semibold text-slate-900 mt-3">
                             Create Quiz
                          </h3>

                          <p className="text-sm text-slate-500 mt-1">
                             Create a new assessment.
                          </p>
                          </button>

                          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md transition">

                                <div className="text-2xl">
                                    🔎
                                </div>

                                <h3 className="font-semibold text-slate-900 mt-3">
                                    View Quiz Details
                                </h3>

                                <p className="text-sm text-slate-500 mt-1">
                                    Open and manage a specific quiz.
                                </p>

                                <div className="mt-4">

                                    <input
                                        type="number"
                                        min="1"
                                        value={quizId}
                                        onChange={(e) =>
                                            setQuizId(e.target.value)
                                        }
                                        placeholder="Enter Quiz ID"
                                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />

                                    <button
                                        type="button"
                                        disabled={!quizId}
                                        onClick={() =>
                                            navigate(
                                                `/admin/quizzes/${quizId}`
                                            )
                                        }
                                        className="w-full mt-3 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        View Quiz
                                    </button>

                                </div>

                            </div>

                        <button
                           onClick={() => navigate("/admin/users")}
                           className="w-full text-left bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md hover:border-blue-300 transition"
                        >
                           <div className="text-2xl">
                                  👥
                           </div>

                          <h3 className="font-semibold text-slate-900 mt-3">
                              Manage Students
                         </h3>

                         <p className="text-sm text-slate-500 mt-1">
                              View and manage student accounts.
                          </p>
                        </button>

                        <button
                            onClick={() => navigate("/admin/categories")}
                            className="w-full text-left bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md hover:border-blue-300 transition cursor-pointer"
                        >
                            <div className="text-2xl">
                                📚
                            </div>

                            <h3 className="font-semibold text-slate-900 mt-3">
                                Categories
                            </h3>

                            <p className="text-sm text-slate-500 mt-1">
                                Organize quiz categories.
                            </p>
                        </button>


                        <button
                            onClick={() => navigate("/admin/leaderboard")}
                            className="w-full text-left bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md hover:border-blue-300 transition cursor-pointer"
                        >
                            <div className="text-2xl">
                                🏆
                            </div>

                            <h3 className="font-semibold text-slate-900 mt-3">
                                Leaderboard
                            </h3>

                            <p className="text-sm text-slate-500 mt-1">
                                Monitor quiz rankings.
                            </p>
                        </button>

                    </div>

                </section>


                {/* ================================================= */}
                {/* RECENT ATTEMPTS */}
                {/* ================================================= */}

                <section className="mt-10">

                    <div className="flex items-center justify-between mb-5">

                        <div>
                            <h2 className="text-xl font-semibold text-slate-900">
                                Recent Quiz Attempts
                            </h2>

                            <p className="text-sm text-slate-500 mt-1">
                                Latest student activity.
                            </p>
                        </div>

                    </div>


                    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">

                        {recentAttempts.length === 0 ? (

                            <div className="p-8 text-center">

                                <div className="text-3xl">
                                    📋
                                </div>

                                <p className="text-slate-600 mt-3">
                                    No recent attempts found.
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
                                                Quiz
                                            </th>

                                            <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">
                                                Score
                                            </th>

                                            <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">
                                                Status
                                            </th>

                                        </tr>

                                    </thead>


                                    <tbody className="divide-y divide-slate-100">

                                        {recentAttempts.map(
                                            (attempt, index) => (

                                                <tr
                                                    key={
                                                        attempt.id ||
                                                        attempt.attempt_id ||
                                                        index
                                                    }
                                                    className="hover:bg-slate-50"
                                                >

                                                    <td className="px-6 py-4 text-sm text-slate-700">
                                                        {attempt.student_name ||
                                                            attempt.user_name ||
                                                            "Student"}
                                                    </td>

                                                    <td className="px-6 py-4 text-sm text-slate-700">
                                                        {attempt.quiz_title ||
                                                            "Quiz"}
                                                    </td>

                                                    <td className="px-6 py-4 text-sm font-medium text-slate-900">
                                                        {attempt.score ??
                                                            0}
                                                    </td>

                                                    <td className="px-6 py-4">

                                                        <span className="inline-flex px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                                                            {attempt.status ||
                                                                "completed"}
                                                        </span>

                                                    </td>

                                                </tr>

                                            )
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

export default AdminDashboard;