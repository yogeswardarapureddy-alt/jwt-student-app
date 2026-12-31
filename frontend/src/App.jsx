
import React, { useState } from "react";
import axios from "axios";
import "./App.css";

const API = "https://jwt-student-app-32vf.onrender.com";

function App() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [token, setToken] = useState(
        localStorage.getItem("token") || ""
    );
    const [students, setStudents] = useState([]);
    const [name, setName] = useState("");
    const [course, setCourse] = useState("");
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");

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

        const duplicate = students.some(
            student =>
                student.name.trim().toLowerCase() ===
                name.trim().toLowerCase()
        );

        if (duplicate) {
            alert("Student name already exists! Please enter a different name.");
            return;
        }

        try {
            await axios.post(
                `${API}/api/students`,
                { name: name.trim(), course },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            alert("Student added successfully!");

            setName("");
            setCourse("");

            setMessage("Student added successfully!");
            setMessageType("success");

            await fetchStudents();

        } catch (error) {
            if (error.response?.status === 409) {
                alert("Duplicate student name! Please enter another name.");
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

            <h1>Secure Student Management</h1>

            {message && (
                <p className={`message ${messageType}`}>
                    {message}
                </p>
            )}

            {!token ? (

                <form onSubmit={handleLogin} className="login">

                    <h2>User Login</h2>

                    <input
                        type="text"
                        placeholder="Username"
                        value={username}
                        onChange={e => setUsername(e.target.value)}
                        required
                    />

                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        required
                    />

                    <button type="submit">Login</button>

                </form>

            ) : (

                <div>

                    <h2>Student Dashboard</h2>

                    <p>JWT Authentication Successful!</p>

                    <button onClick={logout}>Logout</button>

                    <button onClick={() => fetchStudents()}>
                        Get Students
                    </button>

                    <form onSubmit={addStudent} className="add-form">

                        <h3>Add New Student</h3>

                        <input
                            placeholder="Student Name"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            required
                        />

                        <input
                            placeholder="Course"
                            value={course}
                            onChange={e => setCourse(e.target.value)}
                            required
                        />

                        <button type="submit">
                            Add Student
                        </button>

                    </form>

                    <h3>Student List</h3>

                    <table>

                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Course</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>

                            {students.map(student => (

                                <tr key={student.id}>

                                    <td>{student.id}</td>
                                    <td>{student.name}</td>
                                    <td>{student.course}</td>

                                    <td>
                                        <button
                                            onClick={() =>
                                                deleteStudent(student.id)
                                            }
                                        >
                                            Delete
                                        </button>
                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

            )}

        </div>
    );
}

export default App;
