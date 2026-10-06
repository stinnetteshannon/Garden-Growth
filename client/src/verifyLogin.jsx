import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./login.css";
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
            // sents one time code to backend using POST
            const response = await fetch(
                "http://localhost:8080/user/verify-2fa",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    credentials: "include", // cookie
                    body: JSON.stringify({
                        email,
                        otp: cleanedOtp,
                    }),
                }
            );

            // backend response convert to javascript
            const data = await response.json();

            // if backend rejects then error
            if (!response.ok) {
                setError(
                    data.message || "Invalid verification code"
                );
                return;
            }

            // remove temp email after success
            localStorage.removeItem("awaitingOtp");

            // send user to protected dash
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
            // request bakcend to generate OTp again
            const response = await fetch(
                "http://localhost:8080/user/resend-2fa",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    credentials: "include", // cookie
                    body: JSON.stringify({
                        email: email
                    })
                }
            );

            // convert to javascript
            const data = await response.json();

            // if request failed
            if (!response.ok) {
                setError(
                    data.message || "Failed to resend 2FA code."
                );
                return;
            }

            setMessage(
                "A new 2FA code was sent to your email."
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