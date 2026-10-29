// protected dashboard, used prof as example

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
    const navigate = useNavigate();
    
    // logged in user's info
    const [user, setUser] = useState(null);

    // tracks loading
    const [loading, setLoading] = useState(true);

    const [goals, setGoals] = useState([]); 
    const [goalsLoading, setGoalsLoading] = useState(true);

    // sends a GET request to backend to check user's info
    useEffect(() => {
        async function fetchUser() {
            try {
                const response = await fetch(
                    "http://localhost:8080/user/userProfile",
                    {
                        method: "GET",
                        credentials: "include", // sends cookie
                    }
                );
    // if not successful, sends user back to login
                if (!response.ok) {
                    navigate("/login", { replace: true });
                    return;
                }

                const data = await response.json();
        
                // stores verified authenticated user's information in react state
                setUser(data.data);

                const goalsResponse = await fetch(
                    "http://localhost:8080/goals", 
                    {
                        method: "GET", 
                        credentials: "include",
                    }
                );

                if (goalsResponse.ok) {
                    const goalsData = await goalsResponse.json(); 

                    setGoals(
                        goalsData.filter(
                            (goal) => goal.status === "in_progress"
                        )
                    );
                }

            } catch (error) {
                console.error("Auth check failed:", error);

                navigate("/login", { replace: true });

            } finally {
                setLoading(false);
            }
        }

        fetchUser();
    }, [navigate]);

    // sends a POST request to backend to end session
    async function handleLogout() {
        try {
            await fetch(
                "http://localhost:8080/user/logout",
                {
                    method: "POST",
                    credentials: "include", // sends cookie
                }
            );
            // sends user back to welcome page 
            navigate("/", { replace: true });

        } catch (error) {
            console.error("Logout failed:", error);
        }
    }

    if (loading) {
        return <p>Loading...</p>;
    }
    // if no user then null
    if (!user) {
        return null;
    }

    return (
        <div className = "dashboard">
        <div style={{ maxWidth: 900, margin: "40px auto", padding: 20 }}>
            <div
                style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                }}
            >
                <h2>Welcome to The Garden</h2>
<div>
                <button
                    onClick={handleLogout}
                    style={{
                        padding: "10px 14px",
                        cursor: "pointer",
                    }}
                >
                    Logout
                </button>
            </div>
</div>
            <div
                style={{
                    padding: 16,
                    border: "1px solid #ddd",
                    borderRadius: 10,
                }}
            >
                <h3>Logged-in User Info</h3>

                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns: "180px 1fr",
                        rowGap: 10,
                    }}
                >
                    <strong>First Name</strong>
                    <span>{user.first_name}</span>

                    <strong>Last Name</strong>
                    <span>{user.last_name}</span>

                    <strong>Email</strong>
                    <span>{user.email}</span>
                </div>

         <aside className="goals-sidebar">
              <h3>My Garden</h3>

              {goalsLoading ? (
                    <p>Loading goals...</p>
                 ) : goals.length === 0 ? (
                    <p>No in-progress goals yet.</p>
              ) : (
                   goals.map((goal) => (
            <div className="sidebar-goal" key={goal.goal_id}>
                <h4>{goal.goal_name}</h4>
                <span>In Progress</span>
                <button
                    type="button"
                    onClick={() => navigate("/goals")}
                >
                    View Goal
                </button>
            </div>
        ))
    )}

                <button
                   type="button"
                    onClick={() => navigate("/goals")}
              >
                  View All Goals
               </button>
            </aside>
            </div>
        </div>
        </div>
    );
}