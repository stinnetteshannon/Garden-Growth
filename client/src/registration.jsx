import { useState } from "react";
import Field from "./Field"; 


export default function Registration() {
    // fields for form
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState(""); 
    const [confirmPassword, setConfirmPassword] = useState("");

    const [errors, setErrors] = useState({});

        console.log("Registration Info", {
            firstName,
            lastName, 
            email, 
            password
        });
        

    // insert validations here 
    function validateForm() {
        const e = {};
    if (!firstName.trim())
        e.firstName = "First name is required";
    if (!lastName.trim())
        e.lastName = "Last name is required";
    if (!email.trim())
        e.email = "Email is required";
    if (!email.includes("@"))
        e.email = "Please enter valid email";
    if (!password.trim())
        e.password = "Password is required";
    if (password.length < 8) 
        e.password = "Password must be at least 8 characters"; 
    if (password !== confirmPassword)
        e.confirmPassword ="Passwords do not match";
    return e;

}

    // handle submission backend 
    const onSubmit = (e) => {
        e.preventDefault();
        const v = validateForm(); 
        setErrors(v); 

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

            <button type="submit"> submit </button>
            </form>
        </div>
    );
}

