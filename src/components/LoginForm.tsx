import { useForm, type SubmitHandler } from "react-hook-form";
import { toast } from "react-toastify";
import { Link, useNavigate } from "react-router-dom";
import { decryptData } from "../utils/crypto";
import { useState } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";

type LoginFormData = {
    email: string;
    password: string;
};

const LoginForm: React.FC = () => {
    const {
        register,
        handleSubmit,
        formState: { errors },
        reset,
    } = useForm<LoginFormData>();

    const [showPassword, setShowPassword] = useState(false);

    const navigate = useNavigate();

    const onSubmit: SubmitHandler<LoginFormData> = async (data) => {
        const { email, password } = data;

        if (email === "admin@gmail.com" && password === "admin@123") {
            toast.success("✅ Welcome Admin!", { position: "top-center" });
            navigate("/student-list");
            return;
        }

        try {
            const response = await fetch("http://localhost:5000/users");
            const users = await response.json();

            const user = users.find(
                (u: any) => u.email === email && decryptData(u.password) === password
            );

            if (user) {
                toast.success("✅ Logged in successfully!", { position: "top-center" });
                localStorage.setItem("loggedInUser", JSON.stringify(user));
                navigate("/profile");
            } else {
                toast.error("❌ Invalid credentials!", { position: "top-center" });
            }
        } catch (err) {
            toast.error("⚠️ Server error. Please try again.", { position: "top-center" });
            console.error(err);
        }

        reset();
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-gray-50">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-lg border border-gray-200 p-8">
                <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">
                    Login
                </h2>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">
                            Email
                        </label>
                        <input
                            type="email"
                            {...register("email", {
                                required: "Email is required",
                                pattern: {
                                    value: /^\S+@\S+$/i,
                                    message: "Invalid email address",
                                },
                            })}
                            placeholder="Enter Email"
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition"
                        />
                        {errors.email && (
                            <p className="text-red-500 text-xs mt-1">
                                {errors.email.message}
                            </p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">
                            Password
                        </label>
                        <div className="relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                {...register("password", {
                                    required: "Password is required",
                                    minLength: {
                                        value: 6,
                                        message: "Password must be at least 6 characters",
                                    },
                                })}
                                placeholder="Enter your password"
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition pr-10"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-900 cursor-pointer"
                            >
                                {showPassword ? <FaEyeSlash /> : <FaEye />}
                            </button>
                        </div>
                        {errors.password && (
                            <p className="text-red-500 text-xs mt-1">
                                {errors.password.message}
                            </p>
                        )}
                    </div>

                    <button
                        type="submit"
                        className="w-full bg-indigo-600 cursor-pointer text-white py-3 rounded-lg font-medium hover:bg-indigo-700 transition shadow-md"
                    >
                        Login
                    </button>
                </form>

                <p className="text-center text-sm text-gray-600 mt-6">
                    Don’t have an account?{" "}
                    <Link
                        to="/register"
                        className="text-indigo-600 hover:text-indigo-800 font-medium"
                    >
                        Register
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default LoginForm;
