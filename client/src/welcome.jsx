//homepage 
//dashboard of the site

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function Welcome() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchUser() {
            try {
                const response = await fetch(
                    "http://localhost:8080/user/userprofile",
                    {
                        method: "GET",
                        credentials: "include",
                    }
                );

                if (response.ok) {
                    const data = await response.json();
                    setUser(data.data);
                }
            } catch (error) {
                console.error("Authorize check failure:", error);
            } finally {
                setLoading(false);
            }
        }

        fetchUser();
    }, []);

    async function handleLogout() {
        try {
            await fetch(
                "http://localhost:8080/user/logout",
                {
                    method: "POST",
                    credentials: "include",
                }
            );

            setUser(null);

        } catch (error) {
            console.error("Logout failed:", error);
        }
    }

    if (loading) {
        return <p>Loading please wait...</p>;
    }

    // if user isnt logged in go to landing page
    if (!user) {
        return (
            <div className="welcome">

                <h1>Welcome to Garden Growth!</h1>

                <p>
                    Diving into Mental Health isn't Always Fun; so Make it!
                </p>

                <p>New to the garden?</p>

                <button onClick={() => navigate("/registration")}>
                    Create Your Profile!
                </button>

                <p>Already have an account?</p>

                <button onClick={() => navigate("/login")}>
                    Sign In
                </button>

            </div>
        );
    }

    // if user logged in display different
    return (
        <div className="welcome">

            <h1>Welcome back, {user.first_name}!</h1>

            <p>
                Diving into Mental Health isn't Always Fun; so Make it!
            </p>

            <p>Email: {user.email}</p>

            <button onClick={handleLogout}>
                Logout
            </button>

        </div>
    );
}

export default Welcome;