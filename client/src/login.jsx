import { useState } from "react"; 
import {link, useNavigate} from "react-router-dom";
import "./login.css"; 



export default function Login() {
    const [userEmail, setUserEmail] = useState(""); 
    const [userPasswword, setUserPassword] = useState("");


    const [errors, setErrors] = useState({});
    
    const navigate = useNavigate();



    return (
        <div>
            <h1>Welcome Back!</h1>
            <p>Sign in to your account here</p>

            <input
                type="email"
                placeholder="Enter Your Email"
                value={userEmail}
                onChange={(e) => setUserEmail(e.target.value)}
            />
            <input
                type="password"
                placeholder="Enter Your Password"
                value={userPasswword}
                onChange={(e) => setUserPassword(e.target.value)}
            />
        </div>
    );
}

