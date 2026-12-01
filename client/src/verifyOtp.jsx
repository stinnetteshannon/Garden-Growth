import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getCsrfToken } from "./csrf.js";
import "./login.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";

//verifies email
export default function VerifyEmail() {
    const [otp, setOtp] = useState("");
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [resending, setResending] = useState(false);

    const navigate = useNavigate();

    const email = localStorage.getItem("verificationEmail") || "";

    // Verify the email OTP
    const handleVerifyEmail = async (e) => {
        e.preventDefault();
        setError("");
        setMessage("");

        // if no email found then error
        if (!email) {
            setError("No email found. Please register again.");
            return;
        }

        // if not valid code then error
        if (!/^\d{6}$/.test(otp)) {
            setError("Please enter a valid 6-digit OTP.");
            return;
        }

        try {
             const csrfToken = await getCsrfToken();

            // request verification from backend using POST
            const response = await fetch(
                `${API_URL}/user/verify-email`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "X-CSRF-Token": csrfToken
                    },
                    credentials: "include", // cookie
                    body: JSON.stringify({
                        email: email,
                        otp: otp
                    })
                }
            );

            // convert to javascript
            const data = await response.json();

            // if rejected then error
            if (!response.ok) {
                setError(
                    data.message || "Email verification failed"
                );
                return;
            }

            // if success then remove 
            localStorage.removeItem("verificationEmail");

            // navigates user to login page
            navigate("/login");

        } catch {
            setError("Something went wrong.");
        }
    };

    // Resend the email verification code
    const handleResend = async () => {
        setError("");
        setMessage("");

        if (!email) {
            setError("No email found. Please register again.");
            return;
        }

        setResending(true);

        try {
             const csrfToken = await getCsrfToken();

            // request OTP again
            const response = await fetch(
                "http://localhost:8080/user/resend-verification",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "X-CSRF-Token": csrfToken
                    },
                    credentials: "include",
                    body: JSON.stringify({
                        email: email
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setError(
                    data.message ||
                    "Failed to resend verification code."
                );
                return;
            }

            setMessage(
                "A new verification code was sent to your email."
            );

        } catch {
            setError(
                "Something went wrong. Please try again."
            );
        } finally {
            setResending(false);
        }
    };

    return (
        <div className="verify-page">
            <h1>Verify Your Email</h1>

            <p>Enter the 6-digit code sent to your email.</p>

            <p>Email: {email}</p>

            <form onSubmit={handleVerifyEmail}>

                <label>Enter OTP:</label>

                <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="Enter 6-digit OTP"
                />

                {error && <p>{error}</p>}

                {message && <p>{message}</p>}

                <button type="submit">
                    Verify Email
                </button>

            </form>

            <p>Didn't receive the code?</p>

            <button
                type="button"
                onClick={handleResend}
                disabled={resending}
            >
                {resending ? "Resending..." : "Resend Code"}
            </button>

            <br />

            <Link to="/registration">
                Back to Registration
            </Link>
        </div>
    );
}