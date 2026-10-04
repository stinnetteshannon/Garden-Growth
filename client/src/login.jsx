import { useState } from "react"; 
import {Link, useNavigate} from "react-router-dom";
import "./login.css"; 



export default function Login() {
    const [userEmail, setUserEmail] = useState(""); 
    const [userPasswword, setUserPassword] = useState("");


    const [errors, setErrors] = useState({});
    
    const navigate = useNavigate();

    const userLogin = (e) => {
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

        <button type="submit">Sign In</button>

        </form>
    </div>
    );
}

