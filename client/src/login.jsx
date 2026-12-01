import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./login.css";
import { getCsrfToken } from "./csrf.js";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";

export default function Login() {
    const [userEmail, setUserEmail] = useState("");
    const [userPasswword, setUserPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    // input change func
    function handleInputChange(identifier, value) {
        if (identifier === "email") {
            setUserEmail(value);
        } else {
            setUserPassword(value);
        }
    }

    // login form
    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");

        // if user does not put in an email or has wrong symbols, then error
        if (!userEmail.trim()) {
            setError("Email is required.");
            return;
        } else if (!userEmail.includes("@")) {
            setError("Please enter a valid email.");
            return;
        }

        // if user puts no password or less than 8 value, then error
        if (!userPasswword.trim()) {
            setError("Password is required.");
            return;
        } else if (userPasswword.length < 8) {
            setError("Password must be at least 8 characters.");
            return;
        }

        setLoading(true);

        // sends login info to backend
        try {
                
        const csrfToken = await getCsrfToken();

        const response = await fetch(
            `${API_URL}/user/login`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "X-CSRF-Token": csrfToken
                },
                credentials: "include",
                body: JSON.stringify({
                    email: userEmail,
                    password: userPasswword
                })
            }
        );

        const data = await response.json().catch(() => ({}));

        // check if success or not
        if (!response.ok) {
            setError(data?.message || "Login failed");
            return;
        }

        // temp store email
        localStorage.setItem("awaitingOtp", userEmail);

        // goes to verify login page
        navigate("/verify-login");

    } catch (error) {
        setError(
            error?.message || "Something went wrong."
        );
    } finally {
        setLoading(false);
    }
    };

    return (
        <div id="login">

            {error && (
                <div
                    style={{
                        background: "white",
                        padding: 10,
                        borderRadius: 6,
                        marginBottom: 12,
                        border: "1px solid pink",
                        color: "red",
                    }}
                >
                    {error}
                </div>
            )}

            <form onSubmit={handleLogin}>

                <div className="controls">

                    <p>
                        <label htmlFor="email">Email</label>
                        <input
                            id="email"
                            type="email"
                            value={userEmail}
                            onChange={(e) =>
                                handleInputChange(
                                    "email",
                                    e.target.value
                                )
                            }
                        />
                    </p>

                    <p>
                        <label htmlFor="password">Password</label>
                        <input
                            id="password"
                            type="password"
                            value={userPasswword}
                            onChange={(e) =>
                                handleInputChange(
                                    "password",
                                    e.target.value
                                )
                            }
                        />
                    </p>
                </div>
                <div className="actions">
                    <Link to="/registration" className="link"style={{ textAlign: "center" }}>
                        Need to Register?
                    </Link>
                    <button
                        className="button"
                        type="submit"
                        disabled={loading}
                    >
                        {loading ? "Signing in..." : "Sign In"}
                    </button>

                </div>

            </form>
        </div>
    );
}