import { useState } from "react";


function Registration() {
    // fields for form
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState(""); 
    const [confirmPassword, setConfirmPassword] = useState("");

    // handle submission backend 
    const onSubmit = (e) => {
        e.preventDefault();

        if(password !== confirmPassword) {
            alert("Password do not match.")
        }

        console.log("Registration Info", {
            name, 
            email, 
            password
        });
        
        }

    return (
        <div className="registration">
         <div className="registration-form">
                <form onSubmit={onSubmit}>
                 <h1>Start your Journey Here!</h1>
                 <p>Welcome to the registration page</p>


                     <input
                       type="text"
                       placeholder="Enter your name"
                       value={name}
                       onChange={(e) => setName(e.target.value)}
                     />

                     <input type="email" placeholder="Enter your email"  value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />

                     <input 
                         type ="password"
                         placeholder = "Create your password"
                         value={password}
                         onChange={(e) => setPassword(e.target.value)}
                         minLength={8}
                    />

                     <input 
                         type ="password"
                         placeholder = "Confirm your password"
                         value={confirmPassword}
                         onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                    
            <button type="submit"> submit </button>
            </form>
            </div>
        </div>
    );
}

export default Registration; 