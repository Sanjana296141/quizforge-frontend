import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const API_BASE_URL = "http://127.0.0.1:5000";

function StudentDashboard() {
    const navigate = useNavigate();
    const { logoutUser } = useAuth();
    const handleLogout = () => {
        logoutUser();
        navigate("/login", { replace: true });
    };
    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchDashboard();
    }, []);

    const fetchDashboard = async () => {
        try {
            setLoading(true);
            setError("");

            const token = localStorage.getItem("access_token");

            if (!token) {
                throw new Error("Authentication token not found.");
            }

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
                    data.message || "Failed to load dashboard."
                );
            }

            setDashboard(data);
        } catch (err) {
            console.error("Student dashboard error:", err);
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
                        Loading student dashboard...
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

    const student = dashboard?.student || {};
    const statistics = dashboard?.statistics || {};
    const performance = dashboard?.performance || {};

    const availableQuizzes =
        dashboard?.available_quizzes || [];

    const recentAttempts =
        dashboard?.recent_attempts || [];

    const leaderboard =
        dashboard?.leaderboard || [];

    return (
        <div className="min-h-screen bg-slate-100">

            {/* HEADER */}

            <header className="bg-white border-b border-slate-200">
                <div className="max-w-7xl mx-auto px-6 py-5">

                    <div className="flex items-center justify-between">

                        <div>
                            <p className="text-sm font-medium text-blue-600">
                                QuizForge
                            </p>

                            <h1 className="text-3xl font-bold text-slate-900 mt-1">
                                Student Dashboard
                            </h1>

                            <p className="text-slate-500 mt-1">
                                Welcome back, {student.name} 👋
                            </p>
                        </div>

                        <div className="flex items-center gap-3">

                        <button
                            onClick={fetchDashboard}
                            className="px-4 py-2.5 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition"
                        >
                            Refresh
                        </button>

                        <button
                            onClick={handleLogout}
                            className="px-4 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
                        >
                            Logout
                        </button>

                      </div>

                    </div>

                </div>
            </header>


            {/* MAIN */}

            <main className="max-w-7xl mx-auto px-6 py-8">

                {/* STUDENT INFO */}

                <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">

                    <div className="flex items-center justify-between">

                        <div>
                            <h2 className="text-xl font-semibold text-slate-900">
                                {student.name}
                            </h2>

                            <p className="text-slate-500 mt-1">
                                {student.email}
                            </p>
                        </div>

                        <span className="px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-700">
                            {student.status}
                        </span>

                    </div>

                </section>


                {/* STATISTICS */}

                <section className="mt-8">

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">

                        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
                            <p className="text-sm text-slate-500">
                                Available Quizzes
                            </p>

                            <p className="text-3xl font-bold text-slate-900 mt-2">
                                {statistics.available_quizzes ?? 0}
                            </p>
                        </div>


                        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
                            <p className="text-sm text-slate-500">
                                Total Attempts
                            </p>

                            <p className="text-3xl font-bold text-slate-900 mt-2">
                                {statistics.total_attempts ?? 0}
                            </p>
                        </div>


                        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
                            <p className="text-sm text-slate-500">
                                Average Score
                            </p>

                            <p className="text-3xl font-bold text-slate-900 mt-2">
                                {performance.average_percentage ?? 0}%
                            </p>
                        </div>


                        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
                            <p className="text-sm text-slate-500">
                                Best Score
                            </p>

                            <p className="text-3xl font-bold text-slate-900 mt-2">
                                {performance.best_percentage ?? 0}%
                            </p>
                        </div>

                    </div>

                </section>


                {/* AVAILABLE QUIZZES */}

                <section className="mt-10">

                    <div className="flex items-center justify-between mb-5">

                        <div>
                            <h2 className="text-xl font-semibold text-slate-900">
                                Available Quizzes
                            </h2>

                            <p className="text-sm text-slate-500 mt-1">
                                Choose a quiz and start your assessment.
                            </p>
                        </div>

                        <button
                            onClick={() =>
                                navigate("/student/quizzes")
                            }
                            className="text-sm font-medium text-blue-600 hover:text-blue-700"
                        >
                            View All
                        </button>

                    </div>


                    {availableQuizzes.length === 0 ? (

                        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
                            <div className="text-3xl">
                                📝
                            </div>

                            <p className="text-slate-600 mt-3">
                                No quizzes are currently available.
                            </p>
                        </div>

                    ) : (

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">

                            {availableQuizzes.map((quiz) => (

                                <div
                                    key={quiz.id}
                                    className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:shadow-md transition"
                                >

                                    <div className="flex items-start justify-between">

                                        <div className="text-2xl">
                                            📝
                                        </div>

                                        <span className="px-2.5 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                                            {quiz.status}
                                        </span>

                                    </div>


                                    <h3 className="text-lg font-semibold text-slate-900 mt-4">
                                        {quiz.title}
                                    </h3>

                                    <p className="text-sm text-slate-500 mt-2 line-clamp-2">
                                        {quiz.description}
                                    </p>


                                    <div className="grid grid-cols-2 gap-3 mt-5">

                                        <div className="bg-slate-50 rounded-lg p-3">
                                            <p className="text-xs text-slate-500">
                                                Difficulty
                                            </p>

                                            <p className="text-sm font-medium text-slate-800 mt-1">
                                                {quiz.difficulty}
                                            </p>
                                        </div>


                                        <div className="bg-slate-50 rounded-lg p-3">
                                            <p className="text-xs text-slate-500">
                                                Duration
                                            </p>

                                            <p className="text-sm font-medium text-slate-800 mt-1">
                                                {quiz.duration} min
                                            </p>
                                        </div>

                                    </div>


                                    <div className="mt-4 text-sm text-slate-500">
                                        Passing Score:{" "}
                                        <span className="font-medium text-slate-800">
                                            {quiz.passing_score}%
                                        </span>
                                    </div>


                                    <button
                                        onClick={() =>
                                            navigate(
                                                `/student/quizzes/${quiz.id}`
                                            )
                                        }
                                        className="w-full mt-5 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                                    >
                                        View Quiz
                                    </button>

                                </div>

                            ))}

                        </div>

                    )}

                </section>


                {/* RECENT ATTEMPTS */}

                <section className="mt-10">

                        <div className="flex items-center justify-between mb-5">

                            <div>
                                    <h2 className="text-xl font-semibold text-slate-900">
                                         Recent Attempts
                                    </h2>

                                     <p className="text-sm text-slate-500 mt-1">
                                        Your latest quiz activity.
                                     </p>
                             </div>

                                <button
                                     onClick={() =>
                                      navigate("/student/attempt-history")
                                         }
                                     className="text-sm font-medium text-blue-600 hover:text-blue-700"
                                        >
                                      View All →
                                </button>

                            </div>


                    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">

                        {recentAttempts.length === 0 ? (

                            <div className="p-8 text-center">

                                <div className="text-3xl">
                                    📊
                                </div>

                                <p className="text-slate-600 mt-3">
                                    You have not attempted any quiz yet.
                                </p>

                            </div>

                        ) : (

                            <div className="overflow-x-auto">

                                <table className="w-full">

                                    <thead className="bg-slate-50 border-b border-slate-200">

                                        <tr>

                                            <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">
                                                Quiz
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

                                        {recentAttempts.map(
                                            (attempt, index) => (

                                                <tr
                                                    key={
                                                        attempt.attempt_id ||
                                                        index
                                                    }
                                                    className="hover:bg-slate-50"
                                                >

                                                    <td className="px-6 py-4 text-sm font-medium text-slate-800">
                                                        {attempt.quiz?.title ||
                                                            "Quiz"}
                                                    </td>

                                                    <td className="px-6 py-4 text-sm text-slate-700">
                                                        {attempt.percentage ?? 0}%
                                                    </td>

                                                    <td className="px-6 py-4">

                                                        <span
                                                            className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${
                                                                attempt.passed
                                                                    ? "bg-green-100 text-green-700"
                                                                    : "bg-red-100 text-red-700"
                                                            }`}
                                                        >
                                                            {attempt.passed
                                                                ? "Passed"
                                                                : "Failed"}
                                                        </span>

                                                    </td>

                                                    <td className="px-6 py-4">

                                                        <button
                                                            onClick={() =>
                                                                navigate(
                                                                    `/student/results/${attempt.attempt_id}`
                                                                )
                                                            }
                                                            className="text-sm font-medium text-blue-600 hover:text-blue-700"
                                                        >
                                                            View Result
                                                        </button>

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


                {/* QUICK ACTIONS */}

                <section className="mt-10">

                    <h2 className="text-xl font-semibold text-slate-900">
                        Quick Actions
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mt-5">

                        <button
                            onClick={() =>
                                navigate("/student/quizzes")
                            }
                            className="bg-white border border-slate-200 rounded-xl p-5 text-left shadow-sm hover:shadow-md hover:border-blue-300 transition"
                        >
                            <div className="text-2xl">
                                📝
                            </div>

                            <h3 className="font-semibold text-slate-900 mt-3">
                                Browse Quizzes
                            </h3>

                            <p className="text-sm text-slate-500 mt-1">
                                Find and attempt available quizzes.
                            </p>
                        </button>


                        <button
                            onClick={() =>
                                navigate("/student/leaderboard")
                            }
                            className="bg-white border border-slate-200 rounded-xl p-5 text-left shadow-sm hover:shadow-md hover:border-blue-300 transition"
                        >
                            <div className="text-2xl">
                                🏆
                            </div>

                            <h3 className="font-semibold text-slate-900 mt-3">
                                Leaderboard
                            </h3>

                            <p className="text-sm text-slate-500 mt-1">
                                Check your ranking against other students.
                            </p>
                        </button>

                        

                    </div>

                </section>

            </main>

        </div>
    );
}

export default StudentDashboard;