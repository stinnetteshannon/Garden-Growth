import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function VerifyEmail() {
    const [otp, setOtp] = useState("");
    const [error, setError] = useState("");

    const navigate = useNavigate();

    const email = localStorage.getItem("verificationEmail") || "";

    const handleVerifyEmail = async (e) => {
        e.preventDefault();
        setError("");

        if (!email) {
            setError("No email found. Please register again.");
            return;
        }

        if (!/^\d{6}$/.test(otp)) {
            setError("Please enter a valid 6-digit OTP.");
            return;
        }

        try {
            const response = await fetch(
                "http://localhost:8080/user/verify-email",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        email: email,
                        otp: otp
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setError(data.message || "Email verification failed");
                return;
            }

            localStorage.removeItem("verificationEmail");

            navigate("/login");

        } catch {
            setError("Something went wrong.");
        }
    };

    return (
        <div>
            <h1>Verify Your Email</h1>

            <p>Email: {email}</p>

            <form onSubmit={handleVerifyEmail}>

                <label>Enter OTP:</label>

                <input
                    type="text"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="Enter 6-digit OTP"
                />

                {error && <p>{error}</p>}

                <button type="submit">
                    Verify Email
                </button>

            </form>

            <Link to="/registration">
                Back to Registration
            </Link>
        </div>
    );
}