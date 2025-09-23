import { useForm, type SubmitHandler } from "react-hook-form";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";
import "react-toastify/dist/ReactToastify.css";
import { encryptData } from "../utils/crypto";
import { useState } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";

type FormData = {
    fullName: string;
    email: string;
    phone: string;
    dob: string;
    gender: string;
    address: string;
    course: string;
    password: string;
};

const StudentForm: React.FC = () => {
    const {
        register,
        handleSubmit,
        formState: { errors },
        reset,
    } = useForm<FormData>();

    const [showPassword, setShowPassword] = useState(false);

    const onSubmit: SubmitHandler<FormData> = async (data) => {
        try {
            const encryptedUser = {
                ...data,
                password: encryptData(data.password),
                phone: encryptData(data.phone),
                address: encryptData(data.address),
                fullName: encryptData(data.fullName),
                dob: encryptData(data.dob),
                gender: encryptData(data.gender),
                course: encryptData(data.course),
            }

            const user = {
                ...encryptedUser,
                role: "user"
            };

            const response = await fetch("http://localhost:5000/users", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(user),
            });

            if (!response.ok) throw new Error("Failed to register");

            toast.success("🎉 Registration Successful!", {
                position: "top-center",
                autoClose: 3000,
            });
            reset();
        } catch (error) {
            toast.error("❌ Registration Failed!", {
                position: "top-center",
                autoClose: 3000,
            });
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-gray-50">
            <div className="w-full max-w-3xl bg-white rounded-2xl shadow-lg border border-gray-200 p-8">

                <h2 className="text-3xl font-bold text-center text-gray-800 mb-8">
                    Student Registration
                </h2>

                <form
                    onSubmit={handleSubmit(onSubmit)}
                    className="grid grid-cols-1 md:grid-cols-2 gap-6"
                >
                    <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">
                            Full Name
                        </label>
                        <input
                            type="text"
                            {...register("fullName", { required: "Full name is required" })}
                            placeholder="Enter Name"
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition"
                        />
                        {errors.fullName && (
                            <p className="text-red-500 text-xs mt-1">
                                {errors.fullName.message}
                            </p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">
                            Email
                        </label>
                        <input
                            type="email"
                            {...register("email", {
                                required: "Email is required",
                                pattern: { value: /^\S+@\S+$/i, message: "Invalid email" },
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
                            Phone
                        </label>
                        <input
                            type="tel"
                            {...register("phone", {
                                required: "Phone number is required",
                                pattern: {
                                    value: /^[0-9]{10}$/,
                                    message: "Enter a valid 10-digit phone number",
                                },
                            })}
                            placeholder="Enter Phone Number"
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition"
                        />
                        {errors.phone && (
                            <p className="text-red-500 text-xs mt-1">
                                {errors.phone.message}
                            </p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">
                            Date of Birth
                        </label>
                        <input
                            type="date"
                            {...register("dob", { required: "Date of birth is required" })}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition"
                        />
                        {errors.dob && (
                            <p className="text-red-500 text-xs mt-1">{errors.dob.message}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">
                            Gender
                        </label>
                        <select
                            {...register("gender", { required: "Please select gender" })}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition"
                        >
                            <option value="">Choose...</option>
                            <option>Male</option>
                            <option>Female</option>
                            <option>Other</option>
                        </select>
                        {errors.gender && (
                            <p className="text-red-500 text-xs mt-1">
                                {errors.gender.message}
                            </p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">
                            Course Enrolled
                        </label>
                        <input
                            type="text"
                            {...register("course", { required: "Course is required" })}
                            placeholder="Enter Course"
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition"
                        />
                        {errors.course && (
                            <p className="text-red-500 text-xs mt-1">
                                {errors.course.message}
                            </p>
                        )}
                    </div>

                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-600 mb-1">
                            Address
                        </label>
                        <textarea
                            {...register("address", { required: "Address is required" })}
                            placeholder="Your full address"
                            rows={3}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition"
                        />
                        {errors.address && (
                            <p className="text-red-500 text-xs mt-1">
                                {errors.address.message}
                            </p>
                        )}
                    </div>

                    <div className="md:col-span-2">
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
                                placeholder="Enter password"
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

                    <div className="md:col-span-2 flex justify-center mt-4">
                        <button
                            type="submit"
                            className="bg-indigo-600 cursor-pointer text-white px-8 py-3 rounded-lg font-medium hover:bg-indigo-700 transition shadow-md"
                        >
                            Register Now
                        </button>
                    </div>
                </form>

                <p className="text-center text-sm text-gray-600 mt-6">
                    Already a member?{" "}
                    <Link
                        to="/"
                        className="text-indigo-600 hover:text-indigo-800 font-medium"
                    >
                        Sign In
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default StudentForm;