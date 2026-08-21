import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const API_BASE_URL = "http://127.0.0.1:5000";

function StudentQuizzes() {
    const navigate = useNavigate();

    const [quizzes, setQuizzes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [difficulty, setDifficulty] = useState("all");
    const [category, setCategory] = useState("all");

    useEffect(() => {
        fetchQuizzes();
    }, []);

    const fetchQuizzes = async () => {
        try {
            setLoading(true);
            setError("");

            const token = localStorage.getItem("access_token");

            if (!token) {
                throw new Error("Authentication token not found.");
            }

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
                    data.message || "Failed to load quizzes."
                );
            }

            /*
             * Handle different possible API response structures.
             */

            const quizData =
                data?.data?.quizzes ||
                data?.quizzes ||
                data?.data ||
                [];

            setQuizzes(quizData);

        } catch (err) {
            console.error("Student quizzes error:", err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };


    /*
     * Get unique categories
     */

    const categories = [
        ...new Set(
            quizzes
                .map((quiz) => quiz.category)
                .filter(Boolean)
        ),
    ];


    /*
     * Filter quizzes
     */

    const filteredQuizzes = quizzes.filter((quiz) => {

        const searchText = search.toLowerCase();

        const matchesSearch =
            quiz.title
                ?.toLowerCase()
                .includes(searchText) ||
            quiz.description
                ?.toLowerCase()
                .includes(searchText) ||
            quiz.category
                ?.toLowerCase()
                .includes(searchText);

        const matchesDifficulty =
            difficulty === "all" ||
            quiz.difficulty?.toLowerCase() === difficulty;

        const matchesCategory =
            category === "all" ||
            quiz.category === category;

        return (
            matchesSearch &&
            matchesDifficulty &&
            matchesCategory
        );
    });


    /*
     * Loading
     */

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-100 flex items-center justify-center">

                <div className="text-center">

                    <div className="h-10 w-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>

                    <p className="mt-4 text-slate-600">
                        Loading available quizzes...
                    </p>

                </div>

            </div>
        );
    }


    /*
     * Error
     */

    if (error) {
        return (
            <div className="min-h-screen bg-slate-100 p-8">

                <div className="max-w-4xl mx-auto">

                    <div className="bg-white border border-red-200 rounded-xl p-6 shadow-sm">

                        <h2 className="text-xl font-semibold text-red-600">
                            Unable to load quizzes
                        </h2>

                        <p className="mt-2 text-slate-600">
                            {error}
                        </p>

                        <button
                            onClick={fetchQuizzes}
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
                                QuizForge
                            </p>

                            <h1 className="text-3xl font-bold text-slate-900 mt-1">
                                Available Quizzes
                            </h1>

                            <p className="text-slate-500 mt-1">
                                Find a quiz and test your knowledge.
                            </p>

                        </div>


                        <button
                            onClick={() =>
                                navigate("/student/dashboard")
                            }
                            className="px-4 py-2.5 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition"
                        >
                            Dashboard
                        </button>

                    </div>

                </div>

            </header>


            {/* MAIN */}

            <main className="max-w-7xl mx-auto px-6 py-8">


                {/* SEARCH + FILTERS */}

                <section className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">


                        {/* SEARCH */}

                        <div className="md:col-span-1">

                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Search
                            </label>

                            <input
                                type="text"
                                value={search}
                                onChange={(e) =>
                                    setSearch(e.target.value)
                                }
                                placeholder="Search quizzes..."
                                className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />

                        </div>


                        {/* DIFFICULTY */}

                        <div>

                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Difficulty
                            </label>

                            <select
                                value={difficulty}
                                onChange={(e) =>
                                    setDifficulty(e.target.value)
                                }
                                className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >

                                <option value="all">
                                    All Difficulties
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


                        {/* CATEGORY */}

                        <div>

                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Category
                            </label>

                            <select
                                value={category}
                                onChange={(e) =>
                                    setCategory(e.target.value)
                                }
                                className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >

                                <option value="all">
                                    All Categories
                                </option>

                                {categories.map((item) => (
                                    <option
                                        key={item}
                                        value={item}
                                    >
                                        {item}
                                    </option>
                                ))}

                            </select>

                        </div>

                    </div>

                </section>


                {/* RESULTS HEADER */}

                <section className="mt-8">

                    <div className="flex items-center justify-between mb-5">

                        <div>

                            <h2 className="text-xl font-semibold text-slate-900">
                                Quizzes
                            </h2>

                            <p className="text-sm text-slate-500 mt-1">
                                {filteredQuizzes.length} quiz
                                {filteredQuizzes.length !== 1
                                    ? "zes"
                                    : ""}{" "}
                                available
                            </p>

                        </div>

                    </div>


                    {/* QUIZ CARDS */}

                    {filteredQuizzes.length === 0 ? (

                        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">

                            <div className="text-4xl">
                                🔍
                            </div>

                            <h3 className="text-lg font-semibold text-slate-800 mt-4">
                                No quizzes found
                            </h3>

                            <p className="text-slate-500 mt-2">
                                Try changing your search or filters.
                            </p>

                        </div>

                    ) : (

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">

                            {filteredQuizzes.map((quiz) => (

                                <div
                                    key={quiz.id}
                                    className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:shadow-md hover:border-blue-300 transition"
                                >

                                    {/* TOP */}

                                    <div className="flex items-start justify-between">

                                        <div className="text-3xl">
                                            📝
                                        </div>

                                        <span className="px-2.5 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                                            Published
                                        </span>

                                    </div>


                                    {/* TITLE */}

                                    <h3 className="text-xl font-semibold text-slate-900 mt-4">
                                        {quiz.title}
                                    </h3>


                                    {/* DESCRIPTION */}

                                    <p className="text-sm text-slate-500 mt-2 line-clamp-2">
                                        {quiz.description ||
                                            "Test your knowledge with this quiz."}
                                    </p>


                                    {/* CATEGORY */}

                                    <div className="mt-4">

                                        <span className="inline-flex px-2.5 py-1 bg-blue-50 text-blue-700 rounded-md text-xs font-medium">
                                            {quiz.category ||
                                                "General"}
                                        </span>

                                    </div>


                                    {/* INFO */}

                                    <div className="grid grid-cols-2 gap-3 mt-5">

                                        <div className="bg-slate-50 rounded-lg p-3">

                                            <p className="text-xs text-slate-500">
                                                Difficulty
                                            </p>

                                            <p className="text-sm font-semibold text-slate-800 mt-1 capitalize">
                                                {quiz.difficulty}
                                            </p>

                                        </div>


                                        <div className="bg-slate-50 rounded-lg p-3">

                                            <p className="text-xs text-slate-500">
                                                Duration
                                            </p>

                                            <p className="text-sm font-semibold text-slate-800 mt-1">
                                                {quiz.duration} min
                                            </p>

                                        </div>

                                    </div>


                                    {/* EXTRA INFO */}

                                    <div className="mt-4 space-y-1 text-sm text-slate-500">

                                        <p>
                                            Passing Score:{" "}
                                            <span className="font-medium text-slate-800">
                                                {quiz.passing_score}%
                                            </span>
                                        </p>

                                        <p>
                                            Maximum Attempts:{" "}
                                            <span className="font-medium text-slate-800">
                                                {quiz.max_attempts}
                                            </span>
                                        </p>

                                    </div>


                                    {/* BUTTON */}

                                    <button
                                        onClick={() =>
                                            navigate(
                                                `/student/quizzes/${quiz.id}`
                                            )
                                        }
                                        className="w-full mt-5 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                                    >
                                        View Quiz Details
                                    </button>

                                </div>

                            ))}

                        </div>

                    )}

                </section>

            </main>

        </div>
    );
}

export default StudentQuizzes;