import { Outlet } from "react-router-dom";

function AuthLayout() {
  return (
    <div className="min-h-screen bg-slate-950">
      <div className="flex min-h-screen items-center justify-center px-4">
        <div className="w-full max-w-md">
          
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold text-white">
              QuizForge
            </h1>

            <p className="mt-2 text-sm text-slate-400">
              Online Quiz Management & Assessment Platform
            </p>
          </div>

          <Outlet />

        </div>
      </div>
    </div>
  );
}

export default AuthLayout;