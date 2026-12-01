// protected dashboard, used prof as example

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getCsrfToken } from "./csrf.js";
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";

export default function Dashboard() {
    const navigate = useNavigate();
    
    // logged in user's info
    const [user, setUser] = useState(null);

    // for garden 
    const [selectedGoal, setSelectedGoal] = useState(null);
    const flowers =  ["🌸", "🌼", "🪻", "🌺", "🌷", "🌻"];
    // tracks loading
    const [loading, setLoading] = useState(true);
    const [goals, setGoals] = useState([]); 

    // profile button
    const [showProfile, setShowProfile] = useState(false);
    // sends a GET request to backend to check user's info
    useEffect(() => {
        async function fetchUser() {
            try {
                const response = await fetch(
                    `${API_URL}/user/userProfile`,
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
                    `${API_URL}/goals`,
                    {
                        method: "GET", 
                        credentials: "include",
                    }
                );

                if (goalsResponse.ok) {
                    const goalsData = await goalsResponse.json(); 

                setGoals(goalsData.filter(goal => goal.status === "completed"));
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

            const csrfToken = await getCsrfToken();
            
            await fetch(
                `${API_URL}/user/logout`,
                {
                    method: "POST",
                    credentials: "include", // sends cookie
                    headers: {
                        "X-CSRF-Token": csrfToken
                    }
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
    <div className="dashboard">
        <div className="dashboard-container">

            <div className="dashboard-header">
                <h1>Welcome to The Garden</h1>

                <div className="dashboard-buttons">
                    <button type="button" onClick={handleLogout}>
                        Logout
                    </button>

                    <button
                        type="button"
                        onClick={() => setShowProfile(!showProfile)}
                    >
                        My Profile
                    </button>
                </div>
            </div>

            <div className={`dashboard-layout ${showProfile ? "" : "sidebar-only"}`}>

                {showProfile && (
                    <div className="user-card">
                        <h3>My Profile</h3>

                        <div className="user-info">
                            <strong>First Name</strong>
                            <span>{user.first_name}</span>

                            <strong>Last Name</strong>
                            <span>{user.last_name}</span>

                            <strong>Email</strong>
                            <span>{user.email}</span>
                        </div>

                        <button
                            type="button"
                            onClick={() => setShowProfile(false)}
                        >
                            Close Profile
                        </button>
                    </div>
                )}

                <aside className="goals-sidebar">
                    <h3>My Garden!</h3>

                     <div className="garden-grid">
                        {goals.length === 0 ? (
                            <p>No completed goals yet...</p>
                        ) : (
                            goals.map((goal) => {
                                const flowerIndex =
                                    Math.abs(Number(goal.goal_id) || 0) % flowers.length;

                                return (
                                    <button
                                        type="button"
                                        className="garden-flower"
                                        key={goal.goal_id}
                                        onClick={() => setSelectedGoal(goal)}
                                        aria-label={`View goal: ${goal.title || goal.goal_name}`}
                                    >
                                        <span className="flower-emoji">
                                            {flowers[flowerIndex]}
                                        </span>

                                        <span className="flower-label">
                                            {goal.title || goal.goal_name}
                                        </span>
                                    </button>
                                );
                            })
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={() => navigate("/goals")}
                    >
                        View All Goals
                    </button>
                </aside>
                    {selectedGoal && (
                <div className="goal-popup">
                    <div className="goal-popup-content">

                        <button
                            type="button"
                            onClick={() => setSelectedGoal(null)}
                        >
                            ✖ Close
                        </button>

                        <h2>
                            🌷 {selectedGoal.title || selectedGoal.goal_name}
                        </h2>

                        <p>
                            {selectedGoal.description || "no goal description..."}
                        </p>

                        <p>Status: {selectedGoal.status}</p>

                        {selectedGoal.target_date && (
                            <p>Target Date: {selectedGoal.target_date}</p>
                        )}

                    </div>
                </div>
            )}
            </div>
        </div>
    </div>
);
}