import { useState, useRef } from "react";
import ReCAPTCHA from "react-google-recaptcha";
import Field from "./field.jsx";
import { useNavigate } from "react-router-dom";
import { getCsrfToken } from "./csrf.js";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";

export default function Registration() {
    // stores all info into form
    const [form, setForm] = useState({
        firstName: "",
        lastName: "",
        email: "",
        password: "",
        confirmPassword: "",
    });

    const [errors, setErrors] = useState({});

    const navigate = useNavigate();

    const [captchaToken, setCaptchaToken] = useState(null);
    const captchaRef = useRef(null);

    function updateField(field, value) {
        setForm((prev) => ({  ...prev, [field]: value }));
    }

    // validation errors
    function validate() {
        const e = {};

        // if first name was not entered then error
        if (!form.firstName.trim())e.firstName = "First name is required";
        // if last name was not entered, then error
        if (!form.lastName.trim())  e.lastName = "Last name is required";

        // if email was not entered or wrong symbol then error
        if (!form.email.trim()){ e.email = "Email is required";
         }else if (!form.email.includes("@")) { e.email = "Please enter valid email";
         }

         // if no password was entered or less than 8 value then error
        if (!form.password.trim()) { e.password = "Password is required";
        } else if (form.password.length < 8) { e.password = "Password must be at least 8 characters";
        }

        // if confirmed password not entered or passwords do not match then error
        if (!form.confirmPassword.trim()) {e.confirmPassword = "Please confirm your password";
         } else if (form.password !== form.confirmPassword){ e.confirmPassword = "Passwords do not match";
         }
        return e;
    }


    const handleSubmit = async (e) => {
        e.preventDefault();

        const v = validate();
        setErrors(v);

        // if any validation errors then return
        if (Object.keys(v).length > 0) {
            return;
        }

        if (!captchaToken) {
            setErrors({
                form: "Please complete the reCAPTCHA verification.",
            });
            return;
            }

        try {
            // token 
            const csrfToken = await getCsrfToken();
            // send registration info to backend using POST
            const response = await fetch(
                `${API_URL}/user/users`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "X-CSRF-Token": csrfToken,
                    },
                    credentials: "include", // cookie
                    body: JSON.stringify({
                        first_name: form.firstName,
                        last_name: form.lastName,
                        email: form.email,
                        password: form.password,
                        recaptchaToken: captchaToken,
                    }),
                }
            );

            // convert response to javascript
            const data = await response.json().catch(() => ({}));

            // if unsuccessful backend then error
            if (!response.ok) {
                setErrors({ form: data.message || data.error ||"Registration failed",
                });
                return;
            }

            // temp save email verification
            localStorage.setItem(
                "verificationEmail",
                form.email
            );

            /// send user to email verification page
            navigate("/verify-email");

        } catch {
            setErrors({
                form: "An error occurred during registration",
            });
        }
    };

    return (
        <form
            className="registration-form"
            onSubmit={handleSubmit}
        >
            <h1>Start your Journey Here!</h1>

            <p>Welcome to the registration page</p>

            <Field
                name="First Name"
                error={errors.firstName}
            >
                <input
                    id="firstName"
                    type="text"
                    placeholder="Enter your first name"
                    value={form.firstName}
                    onChange={(e) =>
                        updateField(
                            "firstName",
                            e.target.value
                        )
                    }
                />
            </Field>

            <Field
                name="Last Name"
                error={errors.lastName}
            >
                <input
                    id="lastName"
                    type="text"
                    placeholder="Enter your last name"
                    value={form.lastName}
                    onChange={(e) =>
                        updateField(
                            "lastName",
                            e.target.value
                        )
                    }
                />
            </Field>

            <Field
                name="Email"
                error={errors.email}
            >
                <input
                    id="email"
                    type="text"
                    placeholder="Enter your email"
                    value={form.email}
                    onChange={(e) =>
                        updateField(
                            "email",
                            e.target.value
                        )
                    }
                />
            </Field>

            <Field
                name="Password"
                error={errors.password}
            >
                <input
                    id="password"
                    type="password"
                    placeholder="Create your password"
                    value={form.password}
                    onChange={(e) =>
                        updateField(
                            "password",
                            e.target.value
                        )
                    }
                />
            </Field>

            <Field
                name="Confirm Password"
                error={errors.confirmPassword}
            >
                <input
                    id="confirmPassword"
                    type="password"
                    placeholder="Confirm your password"
                    value={form.confirmPassword}
                    onChange={(e) =>
                        updateField(
                            "confirmPassword",
                            e.target.value
                        )
                    }
                />
            </Field>

            {errors.form && (
                <p className="error">{errors.form}</p>
            )}

            <ReCAPTCHA
                ref={captchaRef}
                sitekey={import.meta.env.VITE_RECAPTCHA_SITE_KEY}
                onChange={(token) => setCaptchaToken(token)}
                onExpired={() => setCaptchaToken(null)}
            />
            <button type="submit">
                Sign Up
            </button>
        </form>
    );
}