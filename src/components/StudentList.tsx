import { useEffect, useState } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate } from "react-router-dom";
import { encryptData, decryptData } from "../utils/crypto";
import { FaEye, FaEyeSlash } from "react-icons/fa";

type User = {
    id: number;
    fullName: string;
    email: string;
    phone: string;
    dob: string;
    gender: string;
    address: string;
    course: string;
    password: string;
    role: "admin" | "user";
};

type FormValues = Omit<User, "id">;

const StudentList: React.FC = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [showModal, setShowModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [isAddMode, setIsAddMode] = useState(false);
    const [userToDelete, setUserToDelete] = useState<number | null>(null);
    const navigate = useNavigate();
    const [showPassword, setShowPassword] = useState(false);

    const { register, handleSubmit, reset, formState: { errors } } = useForm<FormValues>();

    useEffect(() => {
        fetch("http://localhost:5000/users")
            .then(res => res.json())
            .then(data => {
                const decryptedUsers = data.map((u: User) => ({
                    ...u,
                    fullName: u.fullName ? decryptData(u.fullName) : "",
                    phone: u.phone ? decryptData(u.phone) : "",
                    dob: u.dob ? decryptData(u.dob) : "",
                    gender: u.gender ? decryptData(u.gender) : "",
                    course: u.course ? decryptData(u.course) : "",
                    address: u.address ? decryptData(u.address) : "",
                    password: u.password ? decryptData(u.password) : "",
                }));

                const normalUsers = decryptedUsers.filter((u: { role: string; }) => u.role === "user");

                setUsers(normalUsers);
            })
            .catch(err => console.error(err));
    }, []);


    const handleEdit = (user: User) => {
        setEditingUser(user);
        setIsAddMode(false);
        reset(user);
        setShowModal(true);
    };

    const handleAdd = () => {
        setEditingUser(null);
        setIsAddMode(true);
        reset({
            fullName: "",
            email: "",
            phone: "",
            dob: "",
            gender: "",
            address: "",
            course: "",
            password: "",
            role: "user",
        });
        setShowModal(true);
    };

    const onSubmit: SubmitHandler<FormValues> = (data) => {
        const encryptPayload = {
            ...data,
            fullName: encryptData(data.fullName),
            phone: encryptData(data.phone),
            dob: encryptData(data.dob),
            gender: encryptData(data.gender),
            course: encryptData(data.course),
            address: encryptData(data.address),
            password: encryptData(data.password),
            email: data.email, // keep email plain
            role: "user",
        };

        if (isAddMode) {
            fetch("http://localhost:5000/users", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(encryptPayload),
            })
                .then(res => res.json())
                .then(newUser => {
                    const decryptedUser = {
                        ...newUser,
                        fullName: decryptData(newUser.fullName),
                        phone: decryptData(newUser.phone),
                        dob: decryptData(newUser.dob),
                        gender: decryptData(newUser.gender),
                        course: decryptData(newUser.course),
                        address: decryptData(newUser.address),
                        password: decryptData(newUser.password),
                    };
                    setUsers([...users, decryptedUser]);
                    toast.success("Student added successfully!");

                    if (newUser.role === "user") {
                        localStorage.setItem("loggedInUser", JSON.stringify(newUser));
                    }

                    setShowModal(false);
                })
                .catch(() => toast.error("Failed to add student"));
        } else if (editingUser) {
            const updatedUser = { ...editingUser, ...encryptPayload };

            fetch(`http://localhost:5000/users/${editingUser.id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(updatedUser),
            })
                .then(() => {
                    const decryptedUser = {
                        ...updatedUser,
                        fullName: decryptData(updatedUser.fullName),
                        phone: decryptData(updatedUser.phone),
                        dob: decryptData(updatedUser.dob),
                        gender: decryptData(updatedUser.gender),
                        course: decryptData(updatedUser.course),
                        address: decryptData(updatedUser.address),
                        password: decryptData(updatedUser.password),
                        role: updatedUser.role as "user" | "admin"
                    };
                    setUsers(prev => prev.map(u => u.id === editingUser.id ? decryptedUser : u));
                    toast.success("Student updated successfully!");
                    setShowModal(false);
                })
                .catch(() => toast.error("Failed to update student"));
        }
    };

    const handleDelete = (id: number) => {
        setUserToDelete(id);
        setShowDeleteModal(true);
    };

    const confirmDelete = () => {
        if (userToDelete === null) return;
        fetch(`http://localhost:5000/users/${userToDelete}`, { method: "DELETE" })
            .then(() => {
                setUsers(users.filter(u => u.id !== userToDelete));
                toast.success("Student deleted successfully!");
                setShowDeleteModal(false);
                setUserToDelete(null);
            })
            .catch(() => {
                toast.error("Failed to delete student");
                setShowDeleteModal(false);
                setUserToDelete(null);
            });
    };

    const handleLogout = () => {
        localStorage.removeItem("loggedInUser");
        navigate("/");
    };

    return (
        <div className="p-8 min-h-screen bg-gradient-to-br from-gray-100 to-gray-200">
            <div className="flex justify-between items-center mb-8 relative">
                <h2 className="absolute left-1/2 transform -translate-x-1/2 text-4xl font-extrabold text-gray-900">
                    Student Management
                </h2>
                <div className="flex gap-4 ml-auto">
                    <button
                        onClick={handleAdd}
                        className="bg-green-600 text-white px-6 py-2.5 cursor-pointer rounded-full hover:bg-green-700 transition-all duration-300 shadow-md hover:shadow-lg"
                    >
                        Add Student
                    </button>
                    <button
                        onClick={handleLogout}
                        className="bg-red-600 text-white px-6 py-2.5 cursor-pointer rounded-full hover:bg-red-700 transition-all duration-300 shadow-md hover:shadow-lg"
                    >
                        Logout
                    </button>
                </div>
            </div>

            <div className="overflow-x-auto bg-white rounded-xl shadow-lg border border-gray-200">
                <table className="w-full table-auto">
                    <thead className="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
                        <tr>
                            <th className="px-6 py-4 text-left text-sm font-semibold tracking-wider uppercase">Full Name</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold tracking-wider uppercase">Email</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold tracking-wider uppercase">Phone</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold tracking-wider uppercase">Course</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold tracking-wider uppercase">DOB</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold tracking-wider uppercase">Gender</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold tracking-wider uppercase">Address</th>
                            <th className="px-6 py-4 text-center text-sm font-semibold tracking-wider uppercase">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {users.map((u, index) => (
                            <tr
                                key={u.id}
                                className={`transition-colors duration-200 ${index % 2 === 0 ? 'bg-gray-50' : 'bg-white'} hover:bg-blue-50`}
                            >
                                <td className="px-6 py-4 text-gray-800 font-medium">{u.fullName}</td>
                                <td className="px-6 py-4 text-gray-600">{u.email}</td>
                                <td className="px-6 py-4 text-gray-600">{u.phone}</td>
                                <td className="px-6 py-4 text-gray-600">{u.course}</td>
                                <td className="px-6 py-4 text-gray-600">{u.dob}</td>
                                <td className="px-6 py-4 text-gray-600">{u.gender}</td>
                                <td className="px-6 py-4 text-gray-600">{u.address}</td>
                                <td className="px-6 py-4 flex justify-center gap-3">
                                    <button
                                        onClick={() => handleEdit(u)}
                                        className="bg-amber-500 text-white px-4 py-2 cursor-pointer rounded-lg hover:bg-amber-600 transition-all duration-200 shadow-sm hover:shadow focus:outline-none focus:ring-2 focus:ring-amber-500"
                                    >
                                        Edit
                                    </button>
                                    <button
                                        onClick={() => handleDelete(u.id)}
                                        className="bg-red-500 text-white px-4 py-2 cursor-pointer rounded-lg hover:bg-red-600 transition-all duration-200 shadow-sm hover:shadow focus:outline-none focus:ring-2 focus:ring-red-500"
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
                    <div className="bg-white rounded-2xl w-11/12 md:w-3/4 lg:w-1/2 p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
                        <h3 className="text-2xl font-bold mb-6 text-gray-900 text-center tracking-tight">
                            {isAddMode ? "Add Student" : "Edit Student Details"}
                        </h3>
                        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="text-sm font-semibold text-gray-700">Full Name</label>
                                <input {...register("fullName", { required: true })} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors" />
                                {errors.fullName && <span className="text-red-500 text-sm">Full Name is required</span>}
                            </div>

                            <div>
                                <label className="text-sm font-semibold text-gray-700">Email</label>
                                <input
                                    {...register("email", {
                                        required: "Email is required",
                                        pattern: {
                                            value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                                            message: "Enter a valid email address",
                                        },
                                    })}
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                                />
                                {errors.email && <span className="text-red-500 text-sm">{errors.email.message}</span>}
                            </div>

                            <div>
                                <label className="text-sm font-semibold text-gray-700">Phone</label>
                                <input
                                    {...register("phone", {
                                        required: "Phone number is required",
                                        pattern: {
                                            value: /^[0-9]{10}$/,
                                            message: "Enter a valid 10-digit phone number",
                                        },
                                    })}
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                                />
                                {errors.phone && <span className="text-red-500 text-sm">{errors.phone.message}</span>}
                            </div>

                            <div>
                                <label className="text-sm font-semibold text-gray-700">Date of Birth</label>
                                <input type="date" {...register("dob", { required: true })} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors" />
                                {errors.dob && <span className="text-red-500 text-sm">DOB is required</span>}
                            </div>

                            <div>
                                <label className="text-sm font-semibold text-gray-700">Gender</label>
                                <select {...register("gender", { required: true })} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors">
                                    <option value="">Select Gender</option>
                                    <option>Male</option>
                                    <option>Female</option>
                                    <option>Other</option>
                                </select>
                                {errors.gender && <span className="text-red-500 text-sm">Gender is required</span>}
                            </div>

                            <div>
                                <label className="text-sm font-semibold text-gray-700">Course Enrolled</label>
                                <input {...register("course", { required: true })} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors" />
                                {errors.course && <span className="text-red-500 text-sm">Course is required</span>}
                            </div>

                            <div className="md:col-span-2">
                                <label className="text-sm font-semibold text-gray-700">Address</label>
                                <textarea {...register("address", { required: true })} rows={4} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors" />
                                {errors.address && <span className="text-red-500 text-sm">Address is required</span>}
                            </div>

                            {isAddMode && (
                                <div className="">
                                    <label className="text-sm font-semibold text-gray-700">Password</label>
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
                                    {errors.password && <span className="text-red-500 text-sm">{errors.password.message}</span>}
                                </div>
                            )}


                            <div className="md:col-span-2 flex justify-end gap-4 mt-6">
                                <button type="button" onClick={() => setShowModal(false)} className="px-6 py-2.5 bg-gray-200 text-gray-700 rounded-full hover:bg-gray-300 transition-all duration-200 shadow-sm hover:shadow cursor-pointer">Cancel</button>
                                <button type="submit" className="px-6 py-2.5 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 transition-all duration-200 shadow-sm hover:shadow cursor-pointer">{isAddMode ? "Add Student" : "Save"}</button>
                            </div>
                        </form>
                    </div>
                </div >
            )}

            {showDeleteModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
                    <div className="bg-white rounded-2xl w-11/12 md:w-1/3 p-8 shadow-2xl">
                        <h3 className="text-xl font-bold mb-4 text-gray-900 text-center tracking-tight">Confirm Deletion</h3>
                        <p className="text-gray-600 mb-6 text-center">Are you sure you want to delete this student? This action cannot be undone.</p>
                        <div className="flex justify-end gap-4">
                            <button type="button" onClick={() => { setShowDeleteModal(false); setUserToDelete(null); }} className="px-6 py-2.5 bg-gray-200 text-gray-700 rounded-full hover:bg-gray-300 transition-all duration-200 shadow-sm hover:shadow cursor-pointer">Cancel</button>
                            <button type="button" onClick={confirmDelete} className="px-6 py-2.5 bg-red-600 text-white rounded-full hover:bg-red-700 transition-all duration-200 shadow-sm hover:shadow cursor-pointer">Delete</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default StudentList;
