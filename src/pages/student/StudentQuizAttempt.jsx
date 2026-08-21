import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

const API_BASE_URL = "http://127.0.0.1:5000";

function StudentQuizAttempt() {
    const navigate = useNavigate();
    const { attemptId } = useParams();

    const [attempt, setAttempt] = useState(null);
    const [questions, setQuestions] = useState([]);

    const [currentQuestion, setCurrentQuestion] = useState(0);

    const [answers, setAnswers] = useState({});

    const [remainingSeconds, setRemainingSeconds] = useState(0);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    const [result, setResult] = useState(null);

    // =====================================================
    // FETCH ATTEMPT QUESTIONS
    // =====================================================

    useEffect(() => {
        fetchAttemptQuestions();
    }, [attemptId]);

    const fetchAttemptQuestions = async () => {
        try {
            setLoading(true);
            setError("");

            const token = localStorage.getItem("access_token");

            if (!token) {
                throw new Error("Authentication token not found.");
            }

            const response = await fetch(
                `${API_BASE_URL}/api/student/attempts/${attemptId}/questions`,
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
                    data.message || "Unable to load quiz."
                );
            }

            const attemptData = data?.data?.attempt;
            const questionData = data?.data?.questions || [];

            if (!attemptData) {
                throw new Error("Attempt information not found.");
            }

            setAttempt(attemptData);
            setQuestions(questionData);

            setRemainingSeconds(
                attemptData.remaining_seconds || 0
            );

        } catch (err) {
            console.error(
                "Student quiz attempt error:",
                err
            );

            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // =====================================================
    // TIMER
    // =====================================================

    useEffect(() => {
        if (loading || !attempt) {
            return;
        }

        if (result) {
            return;
        }

        if (remainingSeconds <= 0) {
            submitQuiz(true);
            return;
        }

        const timer = setInterval(() => {
            setRemainingSeconds((previous) => {
                if (previous <= 1) {
                    clearInterval(timer);
                    return 0;
                }

                return previous - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [
        loading,
        attempt,
        remainingSeconds,
        result
    ]);

    // =====================================================
    // FORMAT TIMER
    // =====================================================

    const formatTime = (seconds) => {
        const minutes = Math.floor(seconds / 60);

        const remaining = seconds % 60;

        return `${String(minutes).padStart(2, "0")}:${String(
            remaining
        ).padStart(2, "0")}`;
    };

    // =====================================================
    // SELECT ANSWER
    // =====================================================

    const handleAnswerSelect = (questionId, optionId) => {
        setAnswers((previous) => ({
            ...previous,
            [questionId]: optionId,
        }));
    };

    // =====================================================
    // CHECK ANSWERED
    // =====================================================

    const isQuestionAnswered = (questionId) => {
        return (
            answers[questionId] !== undefined &&
            answers[questionId] !== null
        );
    };

    // =====================================================
    // NEXT QUESTION
    // =====================================================

    const goToNextQuestion = () => {
        if (currentQuestion < questions.length - 1) {
            setCurrentQuestion(
                (previous) => previous + 1
            );
        }
    };

    // =====================================================
    // PREVIOUS QUESTION
    // =====================================================

    const goToPreviousQuestion = () => {
        if (currentQuestion > 0) {
            setCurrentQuestion(
                (previous) => previous - 1
            );
        }
    };

    // =====================================================
    // DIRECT QUESTION NAVIGATION
    // =====================================================

    const goToQuestion = (index) => {
        setCurrentQuestion(index);
    };

    // =====================================================
    // SUBMIT QUIZ
    // =====================================================

    const submitQuiz = async (autoSubmit = false) => {
        if (submitting || result) {
            return;
        }

        if (!autoSubmit) {
            const confirmed = window.confirm(
                "Are you sure you want to submit the quiz?"
            );

            if (!confirmed) {
                return;
            }
        }

        try {
            setSubmitting(true);
            setError("");

            const token =
                localStorage.getItem("access_token");

            if (!token) {
                throw new Error(
                    "Authentication token not found."
                );
            }

            const submittedAnswers = questions.map(
                (question) => ({
                    question_id: question.id,
                    selected_option_id:
                        answers[question.id] ?? null,
                })
            );

            const response = await fetch(
                `${API_BASE_URL}/api/student/attempts/${attemptId}/submit`,
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        answers: submittedAnswers,
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message ||
                        "Unable to submit quiz."
                );
            }

            const resultData =
                data?.data?.result;

            setResult(resultData);

        } catch (err) {
            console.error(
                "Submit quiz error:",
                err
            );

            setError(err.message);

        } finally {
            setSubmitting(false);
        }
    };

    // =====================================================
    // LOADING
    // =====================================================

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-100 flex items-center justify-center">
                <div className="text-center">
                    <div className="h-10 w-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>

                    <p className="mt-4 text-slate-600">
                        Loading quiz...
                    </p>
                </div>
            </div>
        );
    }

    // =====================================================
    // ERROR
    // =====================================================

    if (error && !result) {
        return (
            <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6">
                <div className="bg-white border border-red-200 rounded-xl shadow-sm p-8 max-w-lg w-full text-center">

                    <div className="text-5xl">
                        ⚠️
                    </div>

                    <h2 className="text-xl font-semibold text-red-600 mt-4">
                        Unable to load quiz
                    </h2>

                    <p className="text-slate-600 mt-2">
                        {error}
                    </p>

                    <div className="flex gap-3 justify-center mt-6">

                        <button
                            onClick={() =>
                                navigate(
                                    "/student/quizzes"
                                )
                            }
                            className="px-5 py-2.5 bg-slate-200 text-slate-800 rounded-lg hover:bg-slate-300 transition"
                        >
                            Back to Quizzes
                        </button>

                        <button
                            onClick={
                                fetchAttemptQuestions
                            }
                            className="px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                        >
                            Try Again
                        </button>

                    </div>
                </div>
            </div>
        );
    }

    // =====================================================
    // RESULT SCREEN
    // =====================================================

    if (result) {
        return (
            <div className="min-h-screen bg-slate-100">

                <header className="bg-white border-b border-slate-200">
                    <div className="max-w-5xl mx-auto px-6 py-5">

                        <p className="text-sm font-medium text-blue-600">
                            QuizForge
                        </p>

                        <h1 className="text-3xl font-bold text-slate-900 mt-1">
                            Quiz Result
                        </h1>

                    </div>
                </header>

                <main className="max-w-5xl mx-auto px-6 py-10">

                    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-8">

                        <div className="text-center">

                            <div className="text-6xl">
                                {result.passed
                                    ? "🎉"
                                    : "📊"}
                            </div>

                            <h2 className="text-3xl font-bold text-slate-900 mt-4">
                                {result.passed
                                    ? "Congratulations!"
                                    : "Quiz Completed"}
                            </h2>

                            <p className="text-slate-500 mt-2">
                                {result.passed
                                    ? "You passed this quiz."
                                    : "Keep practicing and try again."}
                            </p>

                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">

                            <div className="bg-slate-50 rounded-xl p-5 text-center">
                                <p className="text-sm text-slate-500">
                                    Score
                                </p>

                                <p className="text-3xl font-bold text-slate-900 mt-1">
                                    {result.score}
                                </p>

                                <p className="text-xs text-slate-500">
                                    out of {result.total_marks}
                                </p>
                            </div>

                            <div className="bg-slate-50 rounded-xl p-5 text-center">
                                <p className="text-sm text-slate-500">
                                    Percentage
                                </p>

                                <p className="text-3xl font-bold text-blue-600 mt-1">
                                    {result.percentage}%
                                </p>
                            </div>

                            <div className="bg-slate-50 rounded-xl p-5 text-center">
                                <p className="text-sm text-slate-500">
                                    Passing Score
                                </p>

                                <p className="text-3xl font-bold text-slate-900 mt-1">
                                    {result.passing_score}%
                                </p>
                            </div>

                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">

                            <div className="border border-green-200 bg-green-50 rounded-xl p-5 text-center">
                                <p className="text-sm text-green-700">
                                    Correct
                                </p>

                                <p className="text-2xl font-bold text-green-700 mt-1">
                                    {result.correct_answers}
                                </p>
                            </div>

                            <div className="border border-red-200 bg-red-50 rounded-xl p-5 text-center">
                                <p className="text-sm text-red-700">
                                    Incorrect
                                </p>

                                <p className="text-2xl font-bold text-red-700 mt-1">
                                    {result.incorrect_answers}
                                </p>
                            </div>

                            <div className="border border-yellow-200 bg-yellow-50 rounded-xl p-5 text-center">
                                <p className="text-sm text-yellow-700">
                                    Unanswered
                                </p>

                                <p className="text-2xl font-bold text-yellow-700 mt-1">
                                    {result.unanswered}
                                </p>
                            </div>

                        </div>

                        <div className="mt-6 p-4 bg-slate-50 rounded-xl text-center">

                            <p className="text-sm text-slate-500">
                                Time Taken
                            </p>

                            <p className="text-lg font-semibold text-slate-800 mt-1">
                                {Math.floor(
                                    result.time_taken / 60
                                )}{" "}
                                min{" "}
                                {result.time_taken % 60} sec
                            </p>

                        </div>

                        <div className="flex flex-col sm:flex-row gap-3 justify-center mt-8">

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

                    </div>

                </main>
            </div>
        );
    }

    // =====================================================
    // NO QUESTIONS
    // =====================================================

    if (questions.length === 0) {
        return (
            <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6">
                <div className="bg-white rounded-xl p-8 text-center shadow-sm">

                    <div className="text-5xl">
                        📭
                    </div>

                    <h2 className="text-xl font-semibold text-slate-900 mt-4">
                        No questions available
                    </h2>

                    <button
                        onClick={() =>
                            navigate(
                                "/student/quizzes"
                            )
                        }
                        className="mt-6 px-5 py-2.5 bg-blue-600 text-white rounded-lg"
                    >
                        Back to Quizzes
                    </button>

                </div>
            </div>
        );
    }

    // =====================================================
    // CURRENT QUESTION
    // =====================================================

    const question =
        questions[currentQuestion];

    const selectedOption =
        answers[question.id];

    const answeredCount =
        questions.filter((item) =>
            isQuestionAnswered(item.id)
        ).length;

    const unansweredCount =
        questions.length - answeredCount;

    // =====================================================
    // MAIN QUIZ INTERFACE
    // =====================================================

    return (
        <div className="min-h-screen bg-slate-100">

            {/* HEADER */}

            <header className="bg-white border-b border-slate-200 sticky top-0 z-30">

                <div className="max-w-7xl mx-auto px-6 py-4">

                    <div className="flex items-center justify-between gap-4">

                        <div>

                            <p className="text-sm font-medium text-blue-600">
                                QuizForge
                            </p>

                            <h1 className="text-xl md:text-2xl font-bold text-slate-900">
                                {attempt?.quiz_title}
                            </h1>

                        </div>

                        <div
                            className={`px-4 py-2 rounded-lg font-bold text-lg ${
                                remainingSeconds <= 60
                                    ? "bg-red-100 text-red-700"
                                    : "bg-blue-100 text-blue-700"
                            }`}
                        >
                            ⏱{" "}
                            {formatTime(
                                remainingSeconds
                            )}
                        </div>

                    </div>

                </div>

            </header>

            {/* MAIN */}

            <main className="max-w-7xl mx-auto px-6 py-8">

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">

                    {/* QUESTION PANEL */}

                    <section className="lg:col-span-3">

                        <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6">

                            {/* QUESTION HEADER */}

                            <div className="flex items-center justify-between">

                                <div>

                                    <p className="text-sm text-slate-500">
                                        Question{" "}
                                        {currentQuestion + 1}{" "}
                                        of{" "}
                                        {questions.length}
                                    </p>

                                    <div className="w-full bg-slate-200 rounded-full h-2 mt-3 max-w-md">

                                        <div
                                            className="bg-blue-600 h-2 rounded-full transition-all"
                                            style={{
                                                width: `${
                                                    ((currentQuestion + 1) /
                                                        questions.length) *
                                                    100
                                                }%`,
                                            }}
                                        ></div>

                                    </div>

                                </div>

                                <span className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-xs font-medium capitalize">
                                    {question.difficulty}
                                </span>

                            </div>

                            {/* QUESTION */}

                            <div className="mt-8">

                                <h2 className="text-xl md:text-2xl font-semibold text-slate-900 leading-relaxed">
                                    {question.question_text}
                                </h2>

                                <p className="text-sm text-slate-500 mt-2">
                                    Marks:{" "}
                                    {question.marks}
                                </p>

                            </div>

                            {/* OPTIONS */}

                            <div className="mt-8 space-y-3">

                                {question.options.map(
                                    (option, index) => {

                                        const selected =
                                            selectedOption ===
                                            option.id;

                                        return (
                                            <button
                                                key={option.id}
                                                onClick={() =>
                                                    handleAnswerSelect(
                                                        question.id,
                                                        option.id
                                                    )
                                                }
                                                className={`w-full text-left p-4 rounded-xl border-2 transition ${
                                                    selected
                                                        ? "border-blue-600 bg-blue-50"
                                                        : "border-slate-200 bg-white hover:border-blue-300 hover:bg-slate-50"
                                                }`}
                                            >

                                                <div className="flex items-center gap-4">

                                                    <div
                                                        className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm ${
                                                            selected
                                                                ? "bg-blue-600 text-white"
                                                                : "bg-slate-100 text-slate-600"
                                                        }`}
                                                    >
                                                        {String.fromCharCode(
                                                            65 + index
                                                        )}
                                                    </div>

                                                    <span
                                                        className={`text-base ${
                                                            selected
                                                                ? "text-blue-900 font-medium"
                                                                : "text-slate-800"
                                                        }`}
                                                    >
                                                        {
                                                            option.option_text
                                                        }
                                                    </span>

                                                </div>

                                            </button>
                                        );
                                    }
                                )}

                            </div>

                            {/* NAVIGATION */}

                            <div className="flex items-center justify-between mt-8 pt-6 border-t border-slate-200">

                                <button
                                    onClick={
                                        goToPreviousQuestion
                                    }
                                    disabled={
                                        currentQuestion ===
                                        0
                                    }
                                    className="px-5 py-2.5 bg-slate-200 text-slate-800 rounded-lg hover:bg-slate-300 transition disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                    ← Previous
                                </button>

                                {currentQuestion <
                                questions.length - 1 ? (
                                    <button
                                        onClick={
                                            goToNextQuestion
                                        }
                                        className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                                    >
                                        Next →
                                    </button>
                                ) : (
                                    <button
                                        onClick={() =>
                                            submitQuiz(false)
                                        }
                                        disabled={submitting}
                                        className="px-6 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:opacity-50"
                                    >
                                        {submitting
                                            ? "Submitting..."
                                            : "Submit Quiz"}
                                    </button>
                                )}

                            </div>

                        </div>

                    </section>

                    {/* QUESTION NAVIGATION SIDEBAR */}

                    <aside>

                        <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-5 sticky top-24">

                            <h3 className="font-semibold text-slate-900">
                                Questions
                            </h3>

                            <div className="flex gap-4 mt-3 text-xs text-slate-500">

                                <span>
                                    Answered:{" "}
                                    <strong className="text-green-600">
                                        {answeredCount}
                                    </strong>
                                </span>

                                <span>
                                    Unanswered:{" "}
                                    <strong className="text-slate-700">
                                        {unansweredCount}
                                    </strong>
                                </span>

                            </div>

                            <div className="grid grid-cols-5 gap-2 mt-5">

                                {questions.map(
                                    (item, index) => {

                                        const answered =
                                            isQuestionAnswered(
                                                item.id
                                            );

                                        const current =
                                            currentQuestion ===
                                            index;

                                        return (
                                            <button
                                                key={item.id}
                                                onClick={() =>
                                                    goToQuestion(
                                                        index
                                                    )
                                                }
                                                className={`h-10 rounded-lg text-sm font-semibold transition ${
                                                    current
                                                        ? "bg-blue-600 text-white ring-2 ring-blue-300"
                                                        : answered
                                                        ? "bg-green-100 text-green-700 border border-green-300"
                                                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                                }`}
                                            >
                                                {index + 1}
                                            </button>
                                        );
                                    }
                                )}

                            </div>

                            {/* LEGEND */}

                            <div className="mt-6 space-y-2 text-xs text-slate-500">

                                <div className="flex items-center gap-2">
                                    <span className="w-3 h-3 rounded bg-blue-600"></span>
                                    Current
                                </div>

                                <div className="flex items-center gap-2">
                                    <span className="w-3 h-3 rounded bg-green-100 border border-green-300"></span>
                                    Answered
                                </div>

                                <div className="flex items-center gap-2">
                                    <span className="w-3 h-3 rounded bg-slate-100"></span>
                                    Unanswered
                                </div>

                            </div>

                            {/* SUBMIT */}

                            <button
                                onClick={() =>
                                    submitQuiz(false)
                                }
                                disabled={submitting}
                                className="w-full mt-6 px-4 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition disabled:opacity-50"
                            >
                                {submitting
                                    ? "Submitting..."
                                    : "Submit Quiz"}
                            </button>

                        </div>

                    </aside>

                </div>

            </main>

        </div>
    );
}

export default StudentQuizAttempt;