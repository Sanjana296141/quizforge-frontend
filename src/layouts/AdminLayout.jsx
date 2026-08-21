import {
  BookOpen,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Users,
  ClipboardList,
} from "lucide-react";

import {
  NavLink,
  Outlet,
  useNavigate,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";

function AdminLayout() {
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
      path: "/admin/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Quizzes",
      path: "/admin/quizzes",
      icon: ClipboardList,
    },
    {
      name: "Questions",
      path: "/admin/questions",
      icon: BookOpen,
    },
    {
      name: "Categories",
      path: "/admin/categories",
      icon: FolderKanban,
    },
    {
      name: "Users",
      path: "/admin/users",
      icon: Users,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-100">

      {/* Header */}
      <header className="border-b border-slate-200 bg-slate-950">

        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">

          <button
            onClick={() =>
              navigate("/admin/dashboard")
            }
            className="text-xl font-bold text-white"
          >
            QuizForge
            <span className="ml-2 text-xs font-medium text-blue-400">
              ADMIN
            </span>
          </button>

          <div className="flex items-center gap-4">

            <div className="text-right">
              <p className="text-sm font-semibold text-white">
                {user?.name || "Administrator"}
              </p>

              <p className="text-xs text-slate-400">
                Administrator
              </p>
            </div>

            <button
              onClick={handleLogout}
              className="rounded-lg p-2 text-slate-400 transition hover:bg-red-500/10 hover:text-red-400"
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

      {/* Content */}
      <main className="mx-auto max-w-7xl px-6 py-8">

        <Outlet />

      </main>

    </div>
  );
}

export default AdminLayout;