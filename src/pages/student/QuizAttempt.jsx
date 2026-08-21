import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

const API_BASE_URL = "http://127.0.0.1:5000";

function QuizAttempt() {
    const { attemptId } = useParams();
    const navigate = useNavigate();

    const [attempt, setAttempt] = useState(null);
    const [questions, setQuestions] = useState([]);

    const [currentQuestion, setCurrentQuestion] = useState(0);

    const [answers, setAnswers] = useState({});

    const [remainingSeconds, setRemainingSeconds] = useState(null);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    const [showSubmitModal, setShowSubmitModal] = useState(false);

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

            setAttempt(attemptData);
            setQuestions(questionData);

            setRemainingSeconds(
                attemptData?.remaining_seconds ?? 0
            );

        } catch (err) {
            console.error(
                "Quiz attempt error:",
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
        if (
            remainingSeconds === null ||
            remainingSeconds <= 0 ||
            submitting
        ) {
            return;
        }

        const timer = setInterval(() => {
            setRemainingSeconds((previous) => {

                if (previous <= 1) {
                    clearInterval(timer);

                    handleAutoSubmit();

                    return 0;
                }

                return previous - 1;
            });
        }, 1000);

        return () => clearInterval(timer);

    }, [remainingSeconds, submitting]);

    // =====================================================
    // FORMAT TIMER
    // =====================================================

    const formattedTime = useMemo(() => {

        if (
            remainingSeconds === null ||
            remainingSeconds < 0
        ) {
            return "00:00";
        }

        const minutes = Math.floor(
            remainingSeconds / 60
        );

        const seconds =
            remainingSeconds % 60;

        return `${String(minutes).padStart(2, "0")}:${String(
            seconds
        ).padStart(2, "0")}`;

    }, [remainingSeconds]);

    // =====================================================
    // CURRENT QUESTION
    // =====================================================

    const question =
        questions[currentQuestion];

    // =====================================================
    // SELECT ANSWER
    // =====================================================

    const handleAnswerSelect = (
        questionId,
        optionId
    ) => {

        setAnswers((previous) => ({
            ...previous,
            [questionId]: optionId,
        }));
    };

    // =====================================================
    // NEXT QUESTION
    // =====================================================

    const handleNext = () => {

        if (
            currentQuestion <
            questions.length - 1
        ) {
            setCurrentQuestion(
                currentQuestion + 1
            );

            window.scrollTo({
                top: 0,
                behavior: "smooth",
            });
        }
    };

    // =====================================================
    // PREVIOUS QUESTION
    // =====================================================

    const handlePrevious = () => {

        if (currentQuestion > 0) {

            setCurrentQuestion(
                currentQuestion - 1
            );

            window.scrollTo({
                top: 0,
                behavior: "smooth",
            });
        }
    };

    // =====================================================
    // DIRECT QUESTION NAVIGATION
    // =====================================================

    const handleQuestionNavigation = (
        index
    ) => {

        setCurrentQuestion(index);

        window.scrollTo({
            top: 0,
            behavior: "smooth",
        });
    };

    // =====================================================
    // BUILD SUBMISSION DATA
    // =====================================================

    const buildSubmittedAnswers = () => {

        return questions.map((question) => ({
            question_id: question.id,
            selected_option_id:
                answers[question.id] ?? null,
        }));
    };

    // =====================================================
    // SUBMIT QUIZ
    // =====================================================

    const handleSubmit = async (
        autoSubmit = false
    ) => {

        if (submitting) {
            return;
        }

        try {

            setSubmitting(true);

            const token =
                localStorage.getItem(
                    "access_token"
                );

            if (!token) {
                throw new Error(
                    "Authentication token not found."
                );
            }

            const submittedAnswers =
                buildSubmittedAnswers();

            const response = await fetch(
                `${API_BASE_URL}/api/student/attempts/${attemptId}/submit`,
                {
                    method: "POST",

                    headers: {
                        Authorization:
                            `Bearer ${token}`,

                        "Content-Type":
                            "application/json",
                    },

                    body: JSON.stringify({
                        answers:
                            submittedAnswers,
                    }),
                }
            );

            const data =
                await response.json();

            if (!response.ok) {

                throw new Error(
                    data.message ||
                    "Unable to submit quiz."
                );
            }

            // ------------------------------------------------
            // Store result temporarily
            // ------------------------------------------------

            const result =
                data?.data?.result;

            sessionStorage.setItem(
                "quiz_result",
                JSON.stringify(result)
            );

            sessionStorage.setItem(
                "quiz_attempt_id",
                attemptId
            );

            // ------------------------------------------------
            // Go to result page
            // ------------------------------------------------

            navigate(
                `/student/attempts/${attemptId}/result`,
                {
                    replace: true,
                }
            );

        } catch (err) {

            console.error(
                "Submit quiz error:",
                err
            );

            setError(err.message);

            setSubmitting(false);
        }
    };

    // =====================================================
    // AUTO SUBMIT
    // =====================================================

    const handleAutoSubmit = () => {

        if (submitting) {
            return;
        }

        handleSubmit(true);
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
                        Loading quiz...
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
            <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6">

                <div className="max-w-lg w-full bg-white border border-red-200 rounded-xl p-6 shadow-sm">

                    <h2 className="text-xl font-semibold text-red-600">
                        Unable to load quiz
                    </h2>

                    <p className="mt-2 text-slate-600">
                        {error}
                    </p>

                    <button
                        onClick={() =>
                            navigate(
                                "/student/quizzes"
                            )
                        }
                        className="mt-5 px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                        Back to Quizzes
                    </button>

                </div>

            </div>
        );
    }

    // =====================================================
    // NO QUESTIONS
    // =====================================================

    if (!question) {

        return (
            <div className="min-h-screen bg-slate-100 flex items-center justify-center">

                <div className="text-center">

                    <h2 className="text-xl font-semibold text-slate-800">
                        No questions available
                    </h2>

                </div>

            </div>
        );
    }

    // =====================================================
    // COUNTS
    // =====================================================

    const answeredCount =
        Object.keys(answers).length;

    const unansweredCount =
        questions.length -
        answeredCount;

    // =====================================================
    // UI
    // =====================================================

    return (
        <div className="min-h-screen bg-slate-100">

            {/* =================================================
                HEADER
            ================================================= */}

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

                        {/* TIMER */}

                        <div
                            className={`px-4 py-2 rounded-lg border ${
                                remainingSeconds <= 60
                                    ? "bg-red-50 border-red-200 text-red-600"
                                    : "bg-blue-50 border-blue-200 text-blue-700"
                            }`}
                        >

                            <p className="text-xs font-medium">
                                Time Remaining
                            </p>

                            <p className="text-xl font-bold font-mono">
                                {formattedTime}
                            </p>

                        </div>

                    </div>

                </div>

            </header>

            {/* =================================================
                MAIN
            ================================================= */}

            <main className="max-w-7xl mx-auto px-6 py-8">

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">

                    {/* =================================================
                        QUESTION AREA
                    ================================================= */}

                    <section className="lg:col-span-3">

                        {/* QUESTION HEADER */}

                        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">

                            <div className="flex items-center justify-between mb-6">

                                <div>

                                    <p className="text-sm text-slate-500">
                                        Question
                                    </p>

                                    <h2 className="text-lg font-semibold text-slate-900">
                                        Question{" "}
                                        {currentQuestion + 1}{" "}
                                        of{" "}
                                        {questions.length}
                                    </h2>

                                </div>

                                <span className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-sm">
                                    {question.marks}{" "}
                                    {question.marks === 1
                                        ? "Mark"
                                        : "Marks"}
                                </span>

                            </div>

                            {/* QUESTION */}

                            <h3 className="text-xl font-semibold text-slate-900 leading-relaxed">
                                {question.question_text}
                            </h3>

                            {/* OPTIONS */}

                            <div className="mt-8 space-y-3">

                                {question.options.map(
                                    (option) => {

                                        const isSelected =
                                            answers[
                                                question.id
                                            ] ===
                                            option.id;

                                        return (
                                            <button
                                                key={
                                                    option.id
                                                }
                                                type="button"
                                                onClick={() =>
                                                    handleAnswerSelect(
                                                        question.id,
                                                        option.id
                                                    )
                                                }
                                                className={`w-full text-left p-4 border rounded-xl transition flex items-center gap-4 ${
                                                    isSelected
                                                        ? "border-blue-600 bg-blue-50 ring-2 ring-blue-100"
                                                        : "border-slate-200 bg-white hover:border-blue-300 hover:bg-slate-50"
                                                }`}
                                            >

                                                <span
                                                    className={`h-5 w-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                                                        isSelected
                                                            ? "border-blue-600"
                                                            : "border-slate-300"
                                                    }`}
                                                >

                                                    {isSelected && (
                                                        <span className="h-2.5 w-2.5 bg-blue-600 rounded-full">
                                                        </span>
                                                    )}

                                                </span>

                                                <span className="text-slate-800">
                                                    {
                                                        option.option_text
                                                    }
                                                </span>

                                            </button>
                                        );
                                    }
                                )}

                            </div>

                            {/* NAVIGATION */}

                            <div className="flex items-center justify-between mt-8 pt-6 border-t border-slate-200">

                                <button
                                    onClick={
                                        handlePrevious
                                    }
                                    disabled={
                                        currentQuestion ===
                                        0
                                    }
                                    className="px-5 py-2.5 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                    ← Previous
                                </button>

                                {currentQuestion <
                                questions.length - 1 ? (
                                    <button
                                        onClick={
                                            handleNext
                                        }
                                        className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                                    >
                                        Next →
                                    </button>
                                ) : (
                                    <button
                                        onClick={() =>
                                            setShowSubmitModal(
                                                true
                                            )
                                        }
                                        disabled={
                                            submitting
                                        }
                                        className="px-6 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                                    >
                                        Submit Quiz
                                    </button>
                                )}

                            </div>

                        </div>

                    </section>

                    {/* =================================================
                        QUESTION NAVIGATOR
                    ================================================= */}

                    <aside className="lg:col-span-1">

                        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm lg:sticky lg:top-24">

                            <h3 className="font-semibold text-slate-900">
                                Questions
                            </h3>

                            <div className="flex items-center gap-3 mt-4 text-xs text-slate-500">

                                <div className="flex items-center gap-1">
                                    <span className="h-3 w-3 bg-blue-600 rounded">
                                    </span>
                                    Answered
                                </div>

                                <div className="flex items-center gap-1">
                                    <span className="h-3 w-3 bg-slate-200 rounded">
                                    </span>
                                    Unanswered
                                </div>

                            </div>

                            <div className="grid grid-cols-5 gap-2 mt-5">

                                {questions.map(
                                    (item, index) => {

                                        const isAnswered =
                                            answers[
                                                item.id
                                            ] !==
                                            undefined;

                                        const isCurrent =
                                            currentQuestion ===
                                            index;

                                        return (
                                            <button
                                                key={
                                                    item.id
                                                }
                                                onClick={() =>
                                                    handleQuestionNavigation(
                                                        index
                                                    )
                                                }
                                                className={`h-10 rounded-lg text-sm font-semibold transition ${
                                                    isCurrent
                                                        ? "ring-2 ring-blue-600"
                                                        : ""
                                                } ${
                                                    isAnswered
                                                        ? "bg-blue-600 text-white"
                                                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                                }`}
                                            >
                                                {index + 1}
                                            </button>
                                        );
                                    }
                                )}

                            </div>

                            {/* SUMMARY */}

                            <div className="mt-6 pt-5 border-t border-slate-200 space-y-2 text-sm">

                                <div className="flex justify-between">
                                    <span className="text-slate-500">
                                        Total
                                    </span>

                                    <span className="font-semibold">
                                        {questions.length}
                                    </span>
                                </div>

                                <div className="flex justify-between">
                                    <span className="text-slate-500">
                                        Answered
                                    </span>

                                    <span className="font-semibold text-blue-600">
                                        {answeredCount}
                                    </span>
                                </div>

                                <div className="flex justify-between">
                                    <span className="text-slate-500">
                                        Unanswered
                                    </span>

                                    <span className="font-semibold text-slate-600">
                                        {unansweredCount}
                                    </span>
                                </div>

                            </div>

                            {/* SUBMIT */}

                            <button
                                onClick={() =>
                                    setShowSubmitModal(
                                        true
                                    )
                                }
                                className="w-full mt-6 px-4 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700"
                            >
                                Submit Quiz
                            </button>

                        </div>

                    </aside>

                </div>

            </main>

            {/* =================================================
                SUBMIT MODAL
            ================================================= */}

            {showSubmitModal && (

                <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-6 z-50">

                    <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">

                        <h2 className="text-xl font-bold text-slate-900">
                            Submit Quiz?
                        </h2>

                        <p className="mt-3 text-slate-600">
                            You have answered{" "}
                            <strong>
                                {answeredCount}
                            </strong>{" "}
                            out of{" "}
                            <strong>
                                {questions.length}
                            </strong>{" "}
                            questions.
                        </p>

                        {unansweredCount > 0 && (

                            <p className="mt-2 text-amber-600 text-sm">
                                {unansweredCount} question
                                {unansweredCount !== 1
                                    ? "s are"
                                    : " is"}{" "}
                                unanswered.
                            </p>

                        )}

                        <div className="flex gap-3 mt-6">

                            <button
                                onClick={() =>
                                    setShowSubmitModal(
                                        false
                                    )
                                }
                                disabled={
                                    submitting
                                }
                                className="flex-1 px-4 py-2.5 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
                            >
                                Continue Quiz
                            </button>

                            <button
                                onClick={() =>
                                    handleSubmit(false)
                                }
                                disabled={
                                    submitting
                                }
                                className="flex-1 px-4 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                            >
                                {submitting
                                    ? "Submitting..."
                                    : "Submit Quiz"}
                            </button>

                        </div>

                    </div>

                </div>

            )}

        </div>
    );
}

export default QuizAttempt;