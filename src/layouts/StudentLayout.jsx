import {
  BookOpen,
  LayoutDashboard,
  LogOut,
  Trophy,
  User,
} from "lucide-react";

import {
  NavLink,
  Outlet,
  useNavigate,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";

function StudentLayout() {
  const navigate = useNavigate();

  const {
    user,
    logoutUser,
  } = useAuth();

  const handleLogout = () => {
    logoutUser();

    navigate(
      "/login",
      { replace: true }
    );
  };

  const navItems = [
    {
      name: "Dashboard",
      path: "/student/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Quizzes",
      path: "/student/quizzes",
      icon: BookOpen,
    },
    {
      name: "Results",
      path: "/student/results",
      icon: Trophy,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-100">

      {/* Navbar */}
      <header className="border-b border-slate-200 bg-white">

        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">

          <button
            onClick={() =>
              navigate("/student/dashboard")
            }
            className="text-xl font-bold text-blue-600"
          >
            QuizForge
          </button>

          <div className="flex items-center gap-4">

            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-slate-800">
                {user?.name || "Student"}
              </p>

              <p className="text-xs text-slate-500">
                Student
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-blue-600">
              <User size={20} />
            </div>

            <button
              onClick={handleLogout}
              className="rounded-lg p-2 text-slate-500 transition hover:bg-red-50 hover:text-red-600"
              title="Logout"
            >
              <LogOut size={20} />
            </button>

          </div>

        </div>

      </header>

      {/* Navigation */}
      <nav className="border-b border-slate-200 bg-white">

        <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-6">

          {navItems.map((item) => {

            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition ${
                    isActive
                      ? "border-blue-600 text-blue-600"
                      : "border-transparent text-slate-500 hover:text-slate-800"
                  }`
                }
              >
                <Icon size={18} />

                {item.name}
              </NavLink>
            );
          })}

        </div>

      </nav>

      {/* Page Content */}
      <main className="mx-auto max-w-7xl px-6 py-8">

        <Outlet />

      </main>

    </div>
  );
}

export default StudentLayout;