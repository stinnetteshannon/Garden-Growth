
 // goals page where all goals are displayed for the user 
// able to click on specific goals 
// create button for goals 
// edit button for existing goals 
// delete goals button
// completed goals button and history for when tracking is enabled

import { useEffect, useState } from "react";
import { getCsrfToken } from "./csrf.js";
import "./goals.css";

function Goals() {
    const [goals, setGoals] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    // creating goal variables
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [goalDate, setTargetDate] = useState("");
    // editing and viewing goals variables
    const [editingId, setEditingId] = useState(null);
    const [selectedGoal, setSelectedGoal] = useState(null);
    // tracking 
    const [history, setHistory] = useState([]);
    const [updateDate, setUpdateDate] = useState("");
    const [comment, setComment] = useState("");
    const [historyLoading, setHistoryLoading] = useState(false);

    // searching 
    const [searchGoal, setSearchGoal] = useState("");
    // load saved goals in from backend
    async function loadGoals() {
        setLoading(true);
        setError("");

        try {
            // sends GET request to backend
            const response = await fetch("http://localhost:8080/goals", {
                credentials: "include", // cookies
            });

            // check if server returned success, if not error
            if (!response.ok) {
                throw new Error(
                    response.status === 401
                        ? "You must log in to view your goals."
                        : "Unable to load goals."
                );
            }
            // convert into javascript 
            const data = await response.json();
            setGoals(data);

            // updating goal-- tracking
            if (selectedGoal) {
                const updatedGoal = data.find(
                    (goal) => goal.goal_id === selectedGoal.goal_id
                );

                setSelectedGoal(updatedGoal || null);
            }
        } catch (err) {
            setError(err.message || "Unable to connect to the server.");
        } finally {
            setLoading(false);
        }
    }
// create goal/editing goals
    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        setMessage("");

        // needs a title
        if (!title.trim()) {
            setError("Please enter a goal title.");
            return;
        }
        // finding goalID
        const existingGoal = goals.find(
            (goal) => goal.goal_id === editingId
        );
        // goal info
        const goalData = {
            goal_name: title.trim(),
            description: description.trim(),
            goal_date: goalDate || null,
            status: existingGoal?.status || "in_progress",
        };
        // create or edit request
        try {
            // Get CSRF token
            const csrfToken = await getCsrfToken();

            const url = editingId
                ? `http://localhost:8080/goals/${editingId}`
                : "http://localhost:8080/goals";

            // Send request to backend
            const response = await fetch(url, {
                method: editingId ? "PUT" : "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json",
                    "X-CSRF-Token": csrfToken
                },
                body: JSON.stringify(goalData),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to save goal.");
            }

            setMessage(
                editingId
                    ? "Goal updated successfully!"
                    : "Goal created successfully!"
            );

            resetGoal();
            await loadGoals();

        } catch (err) {
            setError(err.message || "Unable to save goal.");
        }
    }

    //goals saved info
    function handleEdit(goal) {
        setEditingId(goal.goal_id);
        setTitle(goal.goal_name);
        setDescription(goal.description || "");
        setTargetDate(
            goal.goal_date
                ? String(goal.goal_date).slice(0, 10)
                : ""
        );

        setSelectedGoal(null);
        setError("");
        setMessage("");

        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    // delete goal after user confirms
    async function handleDelete(goalId) {
        const confirmed = window.confirm(
            "Are you sure you want to delete this goal? (cannot be undone)..."
        );

        if (!confirmed) {
            return;
        }
        setError("");
        setMessage("");

        // DELETE request from backend to delete goal
        try {
            const csrfToken = await getCsrfToken();

            const response = await fetch(
                `http://localhost:8080/goals/${goalId}`,
                {
                    method: "DELETE",
                    credentials: "include",
                    headers: {
                        "X-CSRF-Token": csrfToken
                    },
                }
            );

            const data = await response.json();

            // if no success, error
            if (!response.ok) {
                throw new Error(data.message || "Unable to delete goal.");
            }

            if (selectedGoal?.goal_id === goalId) {
                setSelectedGoal(null);
            }

            if (editingId === goalId) {
                resetGoal();
            }

            setMessage("Goal deleted successfully!");
            await loadGoals();

        } catch (err) {
            setError(err.message || "Unable to delete goal.");
        }
    }
    //goal is marked as completed
    async function handleCompletedGoal(goal) {
        setError("");
        setMessage("");
    // PUT request to backend
        try {
            // Get CSRF token
            const csrfToken = await getCsrfToken();

            const response = await fetch(
                `http://localhost:8080/goals/${goal.goal_id}`,
                {
                    method: "PUT",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json",
                        "X-CSRF-Token": csrfToken
                    },
                    body: JSON.stringify({
                        goal_name: goal.goal_name,
                        description: goal.description || "",
                        goal_date: goal.goal_date
                            ? String(goal.goal_date).slice(0, 10)
                            : null,
                        status: "completed",
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to complete goal."
                );
            }

            setMessage("Congratulations! Goal completed!");
            await loadGoals();

        } catch (err) {
            setError(err.message || "Unable to complete goal.");
        }
    }
    // view history of a goal
    
        async function handleViewHistory(goal) {
        setSelectedGoal(goal);
        setHistory([]);
        setHistoryLoading(true);
        setError("");
        setMessage("");
// sends GET request to backend
        try {
            const response = await fetch(
                `http://localhost:8080/goals/${goal.goal_id}/history`,
                {
                    credentials: "include",
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to load goal history.");
            }

            setHistory(Array.isArray(data) ? data : []);
        } catch (err) {
            setError(err.message || "Unable to load goal history.");
        } finally {
            setHistoryLoading(false);
        }
    }


    // save a update
    async function handleAddUpdate(event) {
        event.preventDefault();
        setError("");
        setMessage("");
    // sends POST request to backend
         try {
            // Get CSRF token
            const csrfToken = await getCsrfToken();

            const response = await fetch(
                `http://localhost:8080/goals/${selectedGoal.goal_id}/updates`,
                {
                    method: "POST",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json",
                        "X-CSRF-Token": csrfToken
                    },
                    body: JSON.stringify({
                        update_date: updateDate,
                        comment: comment.trim(),
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to save update.");
            }

            setMessage("Tracking update saved successfully!");
            setUpdateDate("");
            setComment("");

            await handleViewHistory(selectedGoal);
        } catch (err) {
            setError(err.message || "Unable to save update.");
        }
    }
    // cancel edit
    function resetGoal() {
        setTitle("");
        setDescription("");
        setTargetDate("");
        setEditingId(null);
    }

    //organize goals by completed or in progress
    const filteredGoals = goals.filter((goal) =>
        goal.goal_name.toLowerCase().includes(searchGoal.toLowerCase())
    );
    const progressGoals = filteredGoals.filter(
        (goal) => goal.status !== "completed"
    );

    const completedGoals = filteredGoals.filter(
        (goal) => goal.status === "completed"
    );

    return (
    <main className="goals-page">
        <header className="goals-header">
             <h1>Garden Goals!</h1>
        <p>What's Been Planted so Far...</p>

        <button 
            type="button"
            onClick={loadGoals}
            disabled={loading}
            >
                {loading ? "Loading Goals..." : "Load Goals"}
            </button>
        </header>
        {error && <p role="alert">{error}</p>}
        {message && <p role="status">{message}</p>}

        <section className = "goal-serch">
            <h2>Search Goals</h2>
            <input
                id="searchGoal"
                type="text"
                placeholder="Search goals..."
                value={searchGoal}
                onChange={(event) => setSearchGoal(event.target.value)}
            /> 
        </section>

        <section>
            <h2>{editingId ? "Edit Goal" : "Create a New Goal"}</h2>
        <form onSubmit={handleSubmit}>
            <label htmlFor="title">Goal Title </label>
            <input
                id="title"
                type="text"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={150}
                required
            />       
        <label htmlFor="description">Description</label>
                <textarea
                    id="description"
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                />
                <label htmlFor="targetDate">Target Date</label>
                <input
                    id="targetDate"
                    type="date"
                    value={goalDate}
                    onChange={(event) => setTargetDate(event.target.value)}
                />
                <button type="submit">
                    {editingId ? "Save Changes" : "Create Goal"}
                </button>

                {editingId && (
                    <button type="button" onClick={resetGoal}>
                        Cancel Edit
                    </button>
                )}
            </form>
        </section>
        <section className="goals-section">
             <h2>Goals In Progress ({progressGoals.length})</h2>

            {progressGoals.length === 0 ? (
                <p>Looks like your current garden is empty... Create a new goal!</p>
            ) : (
                progressGoals.map((goal) => (
                    <article className="goal-card" key={goal.goal_id}>
                        <h3>{goal.goal_name}</h3>
                        <p>{goal.description || "No description added..."}</p>

                        <p>
                        Target Date: {goal.goal_date
                        ? String(goal.goal_date).slice(0, 10)
                        : "No target date set"}
                        </p>
                    <button
                        type="button"
                        onClick={() => handleViewHistory(goal)}
                        >
                              View Goal
                        </button>
                        <button
                            type="button"
                            onClick={() => handleEdit(goal)}
                        >
                        Edit
                        </button>

                        <button
                            type="button"
                            onClick={() => handleCompletedGoal(goal)}
                        >
                        Mark Completed
                        </button>

                        <button
                            type="button"
                            onClick={() => handleDelete(goal.goal_id)}
                        >
                        Delete
                        </button>
                    </article>
                ))
            )}
            </section>
               <section className="goals-section">
            <h2>🌸 Completed Goals ({completedGoals.length})</h2>

            {completedGoals.length === 0 ? (
                <p>Completed Goals!</p>
            ) : (
                completedGoals.map((goal) => (
                    <article className="goal-card" key={goal.goal_id}>
                        <h3>🌸 {goal.goal_name}</h3>
                        <p>Status: Completed!</p>

                    <p>
                    Target Date: {goal.goal_date
                    ? String(goal.goal_date).slice(0, 10)
                    : "No target date set"}
                    </p>
                        <button
                            type="button"
                            onClick={() => handleViewHistory(goal)}
                        >
                            View History
                        </button>

                        <button
                            type="button"
                            onClick={() => handleDelete(goal.goal_id)}
                        >
                            Delete
                        </button>
                    </article>
                ))
            )}
        </section>
        {selectedGoal && (
    <section>
        <h2>
            {selectedGoal.status === "completed"
                ? "Goal History"
                : "Goal Details"}
        </h2>

        <h3>{selectedGoal.goal_name}</h3>

        <p>
            {selectedGoal.description || "No description added."}
        </p>

        <p>
            Status: {selectedGoal.status === "completed"
                ? "Completed"
                : "In Progress"}
        </p>

        {selectedGoal.status !== "completed" && (
    <>
        <h3>Add a Progress Update</h3>

        <form onSubmit={handleAddUpdate}>
            <label htmlFor="updateDate">Update Date</label>
            <input
                id="updateDate"
                type="date"
                value={updateDate}
                onChange={(event) => setUpdateDate(event.target.value)}
                required
            />

            <label htmlFor="comment">Progress Comment</label>
            <textarea
                id="comment"
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                placeholder="How is your progress going?"
                required
            />

            <button type="submit">Save Update</button>
        </form>
    </>
)}

        <h3>Previous Updates</h3>

        {historyLoading ? (
            <p>Loading history...</p>
        ) : history.length === 0 ? (
            <p>No tracking updates yet.</p>
        ) : (
            history.map((update) => (
                <article key={update.tracking_id}>
                    <p>
                        <strong>Date:</strong>{" "}
                        {String(update.update_date).slice(0, 10)}
                    </p>

                    <p>
                        <strong>Comment:</strong> {update.comment}
                    </p>
                </article>
            ))
        )}

        <button
            type="button"
            onClick={() => {
                setSelectedGoal(null);
                setHistory([]);
                setError("");
                setMessage("");
            }}
        >
            Close
        </button>
    </section>
)}
    </main>
);
}
export default Goals;
