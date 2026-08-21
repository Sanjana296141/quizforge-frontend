import {
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";

import AdminDashboard from "../pages/admin/AdminDashboard";
import UserManagement from "../pages/admin/UserManagement";
import CreateQuiz from "../pages/admin/CreateQuiz";
import QuizDetail from "../pages/admin/QuizDetail";
import QuizQuestions from "../pages/admin/QuizQuestions";
import Categories from "../pages/admin/Categories";
import AdminLeaderboard from "../pages/admin/AdminLeaderboard";

import StudentDashboard from "../pages/student/StudentDashboard";
import StudentQuizzes from "../pages/student/StudentQuizzes";
import QuizAttempt from "../pages/student/QuizAttempt";
import StudentQuizDetails from "../pages/student/StudentQuizDetails";
import StudentQuizAttempt from "../pages/student/StudentQuizAttempt";
import StudentAttemptHistory from "../pages/student/StudentAttemptHistory";
import StudentResult from "../pages/student/QuizResult";
import ProtectedRoute from "./ProtectedRoute";
import StudentLeaderboard from "../pages/student/StudentLeaderboard";

import Unauthorized from "../pages/Unauthorized";


function AppRoutes() {

    return (

        <Routes>

            {/* =====================================================
                PUBLIC ROUTES
            ===================================================== */}

            <Route
                path="/login"
                element={<Login />}
            />

            <Route
                path="/register"
                element={<Register />}
            />


            {/* =====================================================
                STUDENT ROUTES
            ===================================================== */}

            <Route
                path="/student/dashboard"
                element={<StudentDashboard />}
            />

            <Route
                path="/student/quizzes"
                element={<StudentQuizzes />}
            />

            <Route
                path="/student/attempts/:attemptId"
                element={
                    <QuizAttempt />
                }
            />

            <Route
                path="/student/quizzes/:quizId"
                element={<StudentQuizDetails />}
            />

            <Route
                path="/student/quizzes/:quizId/attempt/:attemptId"
                element={<StudentQuizAttempt />}
            />

            <Route
                path="/student/attempts"
                element={
                    <StudentAttemptHistory />
                }
            />

            <Route
                path="/student/results/:attemptId"
                element={<StudentResult />}
            />

            <Route
                    path="/student/leaderboard"
                    element={
                        <ProtectedRoute allowedRoles={["student"]}>
                            <StudentLeaderboard />
                        </ProtectedRoute>
                    }
                />


            {/* =====================================================
                ADMIN ROUTES
            ===================================================== */}

            <Route
                path="/admin/dashboard"
                element={<AdminDashboard />}
            />

            <Route
                path="/admin/users"
                element={<UserManagement />}
            />

            {/* Create Quiz */}

            <Route
                path="/admin/quizzes/create"
                element={<CreateQuiz />}
            />

            {/* Quiz Detail */}

            <Route
                path="/admin/quizzes/:quizId"
                element={<QuizDetail />}
            />

            {/* Quiz Questions */}

            <Route
                path="/admin/quizzes/:quizId/questions"
                element={<QuizQuestions />}
            />

            <Route
                path="/admin/categories"
                element={<Categories />}
            />

            <Route
                path="/admin/leaderboard"
                element={<AdminLeaderboard />}
            />


            {/* =====================================================
                UNAUTHORIZED
            ===================================================== */}

            <Route
                path="/unauthorized"
                element={<Unauthorized />}
            />


            {/* =====================================================
                DEFAULT
            ===================================================== */}

            <Route
                path="/"
                element={
                    <Navigate
                        to="/login"
                        replace
                    />
                }
            />


            {/* =====================================================
                404
            ===================================================== */}

            <Route
                path="*"
                element={
                    <Navigate
                        to="/login"
                        replace
                    />
                }
            />

        </Routes>

    );
}

export default AppRoutes;