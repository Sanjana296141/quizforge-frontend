import { useState } from "react";
import { useNavigate } from "react-router-dom";

const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL ||
    "http://127.0.0.1:5000";

function Register() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: "",
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] =
        useState(false);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // =====================================================
    // HANDLE INPUT CHANGE
    // =====================================================

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));

        // Remove old error while typing
        if (error) {
            setError("");
        }
    };

    // =====================================================
    // VALIDATION
    // =====================================================

    const validateForm = () => {
        const {
            name,
            email,
            phone,
            password,
            confirmPassword,
        } = formData;

        if (!name.trim()) {
            return "Please enter your full name.";
        }

        if (name.trim().length < 2) {
            return "Full name must contain at least 2 characters.";
        }

        if (!email.trim()) {
            return "Please enter your email address.";
        }

        const emailRegex =
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email)) {
            return "Please enter a valid email address.";
        }

        if (!phone.trim()) {
            return "Please enter your phone number.";
        }

        const phoneRegex = /^[0-9]{10}$/;

        if (!phoneRegex.test(phone)) {
            return "Phone number must contain exactly 10 digits.";
        }

        if (!password) {
            return "Please enter a password.";
        }

        if (password.length < 8) {
            return "Password must contain at least 8 characters.";
        }

        if (!confirmPassword) {
            return "Please confirm your password.";
        }

        if (password !== confirmPassword) {
            return "Passwords do not match.";
        }

        return null;
    };

    // =====================================================
    // REGISTER
    // =====================================================

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        const validationError = validateForm();

        if (validationError) {
            setError(validationError);
            return;
        }

        try {
            setLoading(true);

            const response = await fetch(
                `${API_BASE_URL}/api/auth/register`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        name: formData.name.trim(),
                        email: formData.email.trim(),
                        phone: formData.phone.trim(),
                        password: formData.password,
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    data.error ||
                    "Registration failed. Please try again."
                );
            }

            setSuccess(
                "Account created successfully! Redirecting to login..."
            );

            // Clear form
            setFormData({
                name: "",
                email: "",
                phone: "",
                password: "",
                confirmPassword: "",
            });

            // Redirect to login
            setTimeout(() => {
                navigate("/login", {
                    replace: true,
                    state: {
                        message:
                            "Registration successful. Please login.",
                    },
                });
            }, 1200);

        } catch (err) {
            console.error(
                "Registration error:",
                err
            );

            setError(
                err.message ||
                "Unable to create account."
            );

        } finally {
            setLoading(false);
        }
    };

    // =====================================================
    // PAGE
    // =====================================================

    return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4 py-10">

            <div className="w-full max-w-xl">

                {/* BRAND */}
                <div className="text-center mb-8">

                    <p className="text-sm font-semibold text-blue-600">
                        QuizForge
                    </p>

                    <h1 className="text-3xl font-bold text-white mt-2">
                        Create your account
                    </h1>

                    <p className="text-slate-500 mt-2">
                        Join QuizForge and start learning.
                    </p>

                </div>

                {/* CARD */}
                <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-8">

                    {/* ERROR */}
                    {error && (
                        <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3">

                            <p className="text-sm font-medium text-red-700">
                                {error}
                            </p>

                        </div>
                    )}

                    {/* SUCCESS */}
                    {success && (
                        <div className="mb-6 rounded-lg border border-green-200 bg-green-50 px-4 py-3">

                            <p className="text-sm font-medium text-green-700">
                                {success}
                            </p>

                        </div>
                    )}

                    <form
                        onSubmit={handleSubmit}
                        className="space-y-5"
                    >

                        {/* FULL NAME */}
                        <div>

                            <label
                                htmlFor="name"
                                className="block text-sm font-medium text-slate-700 mb-2"
                            >
                                Full Name
                            </label>

                            <input
                                id="name"
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="Enter your full name"
                                autoComplete="name"
                                disabled={loading}
                                className="w-full px-4 py-3 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                            />

                        </div>

                        {/* EMAIL */}
                        <div>

                            <label
                                htmlFor="email"
                                className="block text-sm font-medium text-slate-700 mb-2"
                            >
                                Email Address
                            </label>

                            <input
                                id="email"
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="Enter your email address"
                                autoComplete="email"
                                disabled={loading}
                                className="w-full px-4 py-3 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                            />

                        </div>

                        {/* PHONE */}
                        <div>

                            <label
                                htmlFor="phone"
                                className="block text-sm font-medium text-slate-700 mb-2"
                            >
                                Phone Number
                            </label>

                            <input
                                id="phone"
                                type="tel"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                placeholder="Enter 10-digit phone number"
                                autoComplete="tel"
                                maxLength="10"
                                disabled={loading}
                                className="w-full px-4 py-3 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                            />

                        </div>

                        {/* PASSWORD */}
                        <div>

                            <label
                                htmlFor="password"
                                className="block text-sm font-medium text-slate-700 mb-2"
                            >
                                Password
                            </label>

                            <div className="relative">

                                <input
                                    id="password"
                                    type={
                                        showPassword
                                            ? "text"
                                            : "password"
                                    }
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="Create a password"
                                    autoComplete="new-password"
                                    disabled={loading}
                                    className="w-full px-4 py-3 pr-20 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                                />

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowPassword(
                                            !showPassword
                                        )
                                    }
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-medium text-blue-600 hover:text-blue-700"
                                >
                                    {showPassword
                                        ? "Hide"
                                        : "Show"}
                                </button>

                            </div>

                            <p className="text-xs text-slate-500 mt-2">
                                Password must contain at least 8
                                characters.
                            </p>

                        </div>

                        {/* CONFIRM PASSWORD */}
                        <div>

                            <label
                                htmlFor="confirmPassword"
                                className="block text-sm font-medium text-slate-700 mb-2"
                            >
                                Confirm Password
                            </label>

                            <div className="relative">

                                <input
                                    id="confirmPassword"
                                    type={
                                        showConfirmPassword
                                            ? "text"
                                            : "password"
                                    }
                                    name="confirmPassword"
                                    value={
                                        formData.confirmPassword
                                    }
                                    onChange={handleChange}
                                    placeholder="Confirm your password"
                                    autoComplete="new-password"
                                    disabled={loading}
                                    className="w-full px-4 py-3 pr-20 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                                />

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowConfirmPassword(
                                            !showConfirmPassword
                                        )
                                    }
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-medium text-blue-600 hover:text-blue-700"
                                >
                                    {showConfirmPassword
                                        ? "Hide"
                                        : "Show"}
                                </button>

                            </div>

                        </div>

                        {/* REGISTER BUTTON */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3 px-4 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-200 transition disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                            {loading ? (
                                <span className="flex items-center justify-center gap-2">

                                    <span className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>

                                    Creating account...

                                </span>
                            ) : (
                                "Create Account"
                            )}
                        </button>

                    </form>

                    {/* LOGIN LINK */}
                    <div className="text-center mt-7 pt-6 border-t border-slate-100">

                        <p className="text-sm text-slate-500">

                            Already have an account?{" "}

                            <button
                                type="button"
                                onClick={() =>
                                    navigate("/login")
                                }
                                className="font-semibold text-blue-600 hover:text-blue-700"
                            >
                                Login
                            </button>

                        </p>

                    </div>

                </div>

                {/* FOOTER */}
                <p className="text-center text-xs text-slate-400 mt-6">
                    © {new Date().getFullYear()} QuizForge. All
                    rights reserved.
                </p>

            </div>

        </div>
    );
}

export default Register;