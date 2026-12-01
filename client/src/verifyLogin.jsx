import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./login.css";
import { getCsrfToken } from "./csrf.js";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";
// two factor verification
export default function VerifyLogin() {
    const [otp, setOtp] = useState("");
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [resending, setResending] = useState(false);


    const navigate = useNavigate();

    // temp store 2FA email
    const email = localStorage.getItem("awaitingOtp") || "";

    const handleVerifyLogin = async (e) => {
        e.preventDefault();
        setError("");
        setMessage("");

        // if no email
        if (!email) {
            setError("No email found. Please log in again.");
            return;
        }

        const cleanedOtp = otp.trim();

        // 6 digit code only
        if (!/^\d{6}$/.test(cleanedOtp)) {
            setError("Please enter a valid 6-digit code.");
            return;
        }

        try {
            const csrfToken = await getCsrfToken();

            // Send verification code to backend
            const response = await fetch(
                `${API_URL}/user/verify-2fa`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "X-CSRF-Token": csrfToken
                    },
                    credentials: "include",
                    body: JSON.stringify({
                        email,
                        otp: cleanedOtp,
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setError(data.message || "Invalid verification code");
                return;
            }

            localStorage.removeItem("awaitingOtp");
            navigate("/dashboard");

        } catch {
            setError("Something went wrong. Please try again.");
        }
    };

    // handles resending verficiation email
    const handleResend = async () => {
        setError("");
        setMessage("");

        if (!email) {
            setError("No email found. Please log in again.");
            return;
        }

        setResending(true);

        try {
            const csrfToken = await getCsrfToken();

            // Request backend to generate OTP again
            const response = await fetch(
                `${API_URL}/user/resend-2fa`,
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
                setError(data.message || "Failed to resend 2FA code.");
                return;
            }

            setMessage("A new 2FA code was sent to your email.");

        } catch {
            setError("Something went wrong. Please try again.");
        } finally {
            setResending(false);
        }
    };

    return (
        <div className = "verify-page">
            <h1>Verify Your Login</h1>

            <p>Enter the 6-digit code sent to your email.</p>

            <p>Email: {email}</p>

            <form onSubmit={handleVerifyLogin}>

                <label>Enter 2FA Code:</label>

                <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="Enter 6-digit code"
                />

                {error && <p>{error}</p>}

                {message && <p>{message}</p>}

                <button type="submit">
                    Verify Login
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
        </div>
    );
}