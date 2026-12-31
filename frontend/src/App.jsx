
import React, { useState } from "react";
import axios from "axios";
import "./App.css";

const API = "https://jwt-student-app-32vf.onrender.com";

function App() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [token, setToken] = useState(localStorage.getItem("token") || "");
    const [students, setStudents] = useState([]);
    const [name, setName] = useState("");
    const [course, setCourse] = useState("");
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");
    const [duplicatePopup, setDuplicatePopup] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();

        try {
            const response = await axios.post(
                `${API}/api/login`,
                { username, password }
            );

            const receivedToken = response.data.token;

            localStorage.setItem("token", receivedToken);
            setToken(receivedToken);
            setMessage("Welcome! Login successful.");
            setMessageType("success");

            await fetchStudents(receivedToken);
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Login failed. Please check your connection."
            );
            setMessageType("error");
        }
    };

    const fetchStudents = async (jwtToken = token) => {
        try {
            const response = await axios.get(
                `${API}/api/students`,
                {
                    headers: {
                        Authorization: `Bearer ${jwtToken}`
                    }
                }
            );

            setStudents(response.data.students);
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to fetch students"
            );
            setMessageType("error");
        }
    };

    const addStudent = async (e) => {
        e.preventDefault();

        const cleanName = name.trim().replace(/\s+/g, " ");

        const duplicate = students.some(
            student =>
                student.name.trim().replace(/\s+/g, " ").toLowerCase() ===
                cleanName.toLowerCase()
        );

        if (duplicate) {
            setDuplicatePopup(true);
            return;
        }

        try {
            await axios.post(
                `${API}/api/students`,
                { name: cleanName, course: course.trim() },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setName("");
            setCourse("");
            setMessage("Student added successfully!");
            setMessageType("success");

            await fetchStudents();
        } catch (error) {
            if (error.response?.status === 409) {
                setDuplicatePopup(true);
            } else {
                setMessage(
                    error.response?.data?.message ||
                    "Unable to add student"
                );
                setMessageType("error");
            }
        }
    };

    const deleteStudent = async (id) => {
        if (!window.confirm("Are you sure you want to delete this student?")) {
            return;
        }

        try {
            await axios.delete(
                `${API}/api/students/${id}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setMessage("Student deleted successfully!");
            setMessageType("success");

            await fetchStudents();
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Delete failed"
            );
            setMessageType("error");
        }
    };

    const logout = () => {
        localStorage.removeItem("token");
        setToken("");
        setStudents([]);
        setUsername("");
        setPassword("");
        setMessage("Logged out successfully");
        setMessageType("success");
    };

    return (
        <div className="container">

            <div className="header">
                <div className="logo">S</div>
                <h1>Secure Student Management</h1>
                <p>Manage your student records securely and easily.</p>
            </div>

            {message && (
                <p className={`message ${messageType}`}>
                    {message}
                </p>
            )}

            {!token ? (

                <form onSubmit={handleLogin} className="login">

                    <h2>Welcome Back</h2>
                    <p>Login to access your student dashboard.</p>

                    <label>Username</label>
                    <input
                        type="text"
                        placeholder="Enter username"
                        value={username}
                        onChange={e => setUsername(e.target.value)}
                        required
                    />

                    <label>Password</label>
                    <input
                        type="password"
                        placeholder="Enter password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        required
                    />

                    <button type="submit">Login to Dashboard</button>

                </form>

            ) : (

                <div className="dashboard">

                    <div className="dashboard-header">
                        <div>
                            <h2>Student Dashboard</h2>
                            <p>JWT Authentication Successful!</p>
                        </div>

                        <button className="logout-btn" onClick={logout}>
                            Logout
                        </button>
                    </div>

                    <div className="stats">
                        <div className="stat-card">
                            <span>Total Students</span>
                            <h2>{students.length}</h2>
                        </div>

                        <div className="stat-card">
                            <span>System Status</span>
                            <h2 className="active">Active</h2>
                        </div>
                    </div>

                    <form onSubmit={addStudent} className="add-form">

                        <h3>＋ Add New Student</h3>

                        <label>Student Name</label>
                        <input
                            placeholder="Enter student name"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            required
                        />

                        <label>Course</label>
                        <input
                            placeholder="Enter course"
                            value={course}
                            onChange={e => setCourse(e.target.value)}
                            required
                        />

                        <button type="submit">Add Student</button>

                    </form>

                    <div className="list-header">
                        <h3>Student Records</h3>

                        <button
                            className="refresh-btn"
                            onClick={() => fetchStudents()}
                        >
                            ↻ Refresh
                        </button>
                    </div>

                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Student Name</th>
                                    <th>Course</th>
                                    <th>Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {students.length > 0 ? (
                                    students.map(student => (
                                        <tr key={student.id}>
                                            <td>{student.id}</td>
                                            <td>{student.name}</td>
                                            <td>{student.course}</td>
                                            <td>
                                                <button
                                                    className="delete-btn"
                                                    onClick={() =>
                                                        deleteStudent(student.id)
                                                    }
                                                >
                                                    Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="4" className="no-data">
                                            No students found. Add your first student!
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                </div>
            )}

            {duplicatePopup && (
                <div
                    className="popup-overlay"
                    onClick={() => setDuplicatePopup(false)}
                >
                    <div
                        className="duplicate-popup"
                        onClick={e => e.stopPropagation()}
                    >
                        <button
                            className="popup-close"
                            onClick={() => setDuplicatePopup(false)}
                        >
                            ×
                        </button>

                        <div className="warning-icon">!</div>

                        <h2>Student Already Exists!</h2>

                        <p>
                            This student name is already registered.
                            Please enter a different name.
                        </p>

                        <button
                            className="try-again-btn"
                            onClick={() => setDuplicatePopup(false)}
                        >
                            Try Again
                        </button>
                    </div>
                </div>
            )}

        </div>
    );
}

export default App;
