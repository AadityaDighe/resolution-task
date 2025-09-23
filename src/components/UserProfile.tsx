import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    FaUser, FaEnvelope, FaPhone, FaBirthdayCake,
    FaVenusMars, FaMapMarkerAlt, FaBook, FaLock, FaEye, FaEyeSlash
} from "react-icons/fa";
import { toast } from "react-toastify";
import { encryptData, decryptData } from "../utils/crypto";

const UserProfile: React.FC = () => {
    const [user, setUser] = useState<any>(null);
    const [formData, setFormData] = useState<any>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const loggedInUser = localStorage.getItem("loggedInUser");
        if (loggedInUser) {
            const parsed = JSON.parse(loggedInUser);

            const decryptedUser = {
                ...parsed,
                fullName: parsed.fullName ? decryptData(parsed.fullName) : "",
                phone: parsed.phone ? decryptData(parsed.phone) : "",
                dob: parsed.dob ? decryptData(parsed.dob) : "",
                gender: parsed.gender ? decryptData(parsed.gender) : "",
                course: parsed.course ? decryptData(parsed.course) : "",
                address: parsed.address ? decryptData(parsed.address) : "",
                password: parsed.password ? decryptData(parsed.password) : "",
            };

            setUser(decryptedUser);
            setFormData(decryptedUser);
        } else {
            navigate("/");
        }
    }, [navigate]);

    if (!user || !formData) return null;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev: any) => ({ ...prev, [name]: value }));
    };

    const handleSave = async () => {
        try {
            const updatedUser = {
                ...formData,
                fullName: encryptData(formData.fullName),
                phone: encryptData(formData.phone),
                dob: encryptData(formData.dob),
                gender: encryptData(formData.gender),
                course: encryptData(formData.course),
                address: encryptData(formData.address),
                password: encryptData(formData.password),
                email: formData.email,
            };

            await fetch(`http://localhost:5000/users/${user.id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(updatedUser),
            });

            localStorage.setItem("loggedInUser", JSON.stringify(updatedUser));

            const decryptedUpdatedUser = {
                ...updatedUser,
                fullName: decryptData(updatedUser.fullName),
                phone: decryptData(updatedUser.phone),
                dob: decryptData(updatedUser.dob),
                gender: decryptData(updatedUser.gender),
                course: decryptData(updatedUser.course),
                address: decryptData(updatedUser.address),
                password: decryptData(updatedUser.password),
            };

            setUser(decryptedUpdatedUser);
            setFormData(decryptedUpdatedUser);
            setIsEditing(false);

            toast.success("✅ Profile updated successfully!", { position: "top-center" });
        } catch (error) {
            toast.error("⚠️ Failed to update profile!", { position: "top-center" });
            console.error(error);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-100 via-white to-purple-100 p-6">
            <div className="w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-gray-200 p-10">
                <div className="text-center mb-8">
                    <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center shadow-md">
                        <FaUser className="text-white text-4xl" />
                    </div>
                    <h2 className="text-3xl font-extrabold text-gray-800 mt-4">{user.fullName}</h2>
                    <p className="text-gray-500 text-sm">Student Profile</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {[
                        { label: "Email", name: "email", icon: <FaEnvelope className="text-indigo-600" /> },
                        { label: "Phone", name: "phone", icon: <FaPhone className="text-green-600" /> },
                        { label: "Date of Birth", name: "dob", icon: <FaBirthdayCake className="text-pink-500" /> },
                        { label: "Gender", name: "gender", icon: <FaVenusMars className="text-purple-600" /> },
                        { label: "Address", name: "address", icon: <FaMapMarkerAlt className="text-red-500" /> },
                        { label: "Course Enrolled", name: "course", icon: <FaBook className="text-blue-600" /> },
                        { label: "Password", name: "password", icon: <FaLock className="text-gray-700" /> },
                    ].map((field, idx) => (
                        <div
                            key={idx}
                            className={`flex items-center gap-3 p-4 bg-gray-50 rounded-lg shadow-sm relative ${field.name === "address" || field.name === "course" ? "md:col-span-2" : ""}`}
                        >
                            {field.icon}
                            {isEditing ? (
                                field.name === "password" ? (
                                    <div className="flex w-full items-center relative">
                                        <input
                                            type={showPassword ? "text" : "password"}
                                            name="password"
                                            value={formData.password || ""}
                                            onChange={handleChange}
                                            className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none pr-10"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-2 text-gray-600 hover:text-gray-900 cursor-pointer"
                                        >
                                            {showPassword ? <FaEyeSlash /> : <FaEye />}
                                        </button>
                                    </div>
                                ) : (
                                    <input
                                        type="text"
                                        name={field.name}
                                        value={formData[field.name] || ""}
                                        onChange={handleChange}
                                        className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                                    />
                                )
                            ) : (
                                <span className="text-gray-700 font-medium">
                                    {field.name === "password" ? "********" : user[field.name]}
                                </span>
                            )}
                        </div>
                    ))}
                </div>

                <div className="mt-10 flex justify-between">
                    {isEditing ? (
                        <>
                            <button
                                onClick={handleSave}
                                className="bg-green-600 text-white px-6 py-2 cursor-pointer rounded-lg shadow-lg hover:bg-green-700 transition"
                            >
                                Save
                            </button>
                            <button
                                onClick={() => {
                                    setFormData({
                                        ...user,
                                        password: decryptData(user.password),
                                    });
                                    setIsEditing(false);
                                }}
                                className="bg-gray-500 text-white px-6 py-2 cursor-pointer rounded-lg shadow-lg hover:bg-gray-600 transition"
                            >
                                Cancel
                            </button>
                        </>
                    ) : (
                        <>
                            <button
                                onClick={() => setIsEditing(true)}
                                className="bg-indigo-600 text-white px-6 py-2 cursor-pointer rounded-lg shadow-lg hover:bg-indigo-700 transition"
                            >
                                Edit Profile
                            </button>
                            <button
                                onClick={() => {
                                    localStorage.removeItem("loggedInUser");
                                    navigate("/");
                                }}
                                className="bg-red-600 text-white px-6 py-2 cursor-pointer rounded-lg shadow-lg hover:bg-red-700 transition"
                            >
                                Logout
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default UserProfile;
