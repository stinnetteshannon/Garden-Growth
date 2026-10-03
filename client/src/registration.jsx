import { useState } from "react";
import Field from "./Field"; 
import { useNavigate } from "react-router-dom";


export default function Registration() {
    // fields for form
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState(""); 
    const [confirmPassword, setConfirmPassword] = useState("");

    const [errors, setErrors] = useState({});
    
    const navigate = useNavigate();

    // validations
    function validateForm() {
        const e = {};
    if (!firstName.trim())
        e.firstName = "First name is required";
    if (!lastName.trim())
        e.lastName = "Last name is required";
    if (!email.trim()){
        e.email = "Email is required";
    } else if (!email.includes("@")) {
        e.email = "Please enter valid email";
    }
    if (!password.trim())
        e.password = "Password is required";
    if (password.length < 8) 
        e.password = "Password must be at least 8 characters"; 
    if (password !== confirmPassword)
        e.confirmPassword ="Passwords do not match";
    return e;

}

    // handle submission backend 
    const onSubmit = async (e) => {
        e.preventDefault();
        const v = validateForm();
        setErrors(v); 

        if (Object.keys(v).length > 0) {
            return;
        }

        try {
            const response = await fetch("http://localhost:8080/user/users", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    first_name: firstName,
                    last_name: lastName,
                    email: email,
                    password: password
                })
            });

            const data = await response.json();

            if (!response.ok) {
                setErrors({
                    form: data.message || data.error || "Registration failed"
                });
                return;

            }

            localStorage.setItem("verificationEmail", email);
            navigate("/verify-email");
        } catch{
                setErrors({
                    form: "An error occurred during registration"
                });
            }
        }

    
    return (
        <div className="registration-form">
                <form onSubmit={onSubmit}>
                 <h1>Start your Journey Here!</h1>
                 <p>Welcome to the registration page</p>

                <Field name = "First Name" error={errors.firstName}>
                     <input
                       type="text"
                       placeholder="Enter your first name"
                       value={firstName}
                       onChange={(e) => setFirstName(e.target.value)}
                     />
                </Field>

                <Field name = "Last Name" error={errors.lastName}>
                     <input
                       type="text"
                       placeholder="Enter your last name"
                       value={lastName}
                       onChange={(e) => setLastName(e.target.value)}
                     />
                </Field>

                <Field name = "Email" error={errors.email}>
                     <input type="text" placeholder="Enter your email"  value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        />
                </Field>

                <Field name = "Password" error={errors.password}>
                     <input 
                         type ="password"
                         placeholder = "Create your password"
                         value={password}
                         onChange={(e) => setPassword(e.target.value)}
                    />
                </Field>

                <Field name = "Confirm Password" error={errors.confirmPassword}>
                     <input 
                         type ="password"
                         placeholder = "Confirm your password"
                         value={confirmPassword}
                         onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                </Field>

            {errors.form && <p className="error">{errors.form}</p>}
            <button type="submit"> submit </button>
            </form>
        </div>
    );
}

