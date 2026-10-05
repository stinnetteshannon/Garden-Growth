import { useState } from "react"; 
import {Link, useNavigate} from "react-router-dom";
import "./login.css"; 



export default function Login() {
    const [userEmail, setUserEmail] = useState(""); 
    const [userPasswword, setUserPassword] = useState("");


    const [errors, setErrors] = useState({});
    
    const navigate = useNavigate();

    const userLogin = async (e) => {
        e.preventDefault(); 

        const error = {};

    if (!userEmail.trim()) {
        error.email = "Email is required";
    } else if (!userEmail.includes("@")) {
        error.email = "Please enter a valid email";
    }

    if (!userPasswword.trim()) {
        error.password = "Password is required";
    } else if (userPasswword.length < 8) {
        error.password = "Password must be at least 8 characters";
    }

    setErrors(error);

    if (Object.keys(error).length > 0) {
        return;
    }

    // backend 
    try {
        const response = await fetch("http://localhost:8080/user/login",{
            method: "POST", 
            headers: {
                "Content-Type": "application/json"
            }, 
            body: JSON.stringify({
                email: userEmail, 
                password: userPasswword
            })
        });

        const data = await response.json(); 

        if (!response.ok) {
            setErrors({
                form: data.message || "Login failed"
            });
            return;
        }

        localStorage.setItem("awaitingOtp", userEmail);

        navigate("/verify-login"); 

    }catch { 
        setErrors({
            form: "An error occurred. Please try again."
     });
    }
};

    return (
        <div>
    <h1>Welcome Back!</h1>
    <p>Sign in to your account here</p>

    <form onSubmit={userLogin}>

        <input
            type="email"
            placeholder="Enter Your Email"
            value={userEmail}
            onChange={(e) => setUserEmail(e.target.value)}
        />

        {errors.email && <p>{errors.email}</p>}

        <input
            type="password"
            placeholder="Enter Your Password"
            value={userPasswword}
            onChange={(e) => setUserPassword(e.target.value)}
        />

        {errors.password && <p>{errors.password}</p>}
        {errors.form && <p>{errors.form}</p>}

        <button type="submit">Sign In</button>

        </form>
    </div>
    );
}

