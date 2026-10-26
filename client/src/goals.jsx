// goals page where all goals are displayed for the user 
// able to click on specific goals 
// create button for goals 
// edit button for existing goals 
// delete goals button
// completed goals button and history for when tracking is enabled

import { useState } from "react";
import "./goals.css";

function Goals() {
    const [goals, setGoals] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    // creating goal variables
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [targetDate, setTargetDate] = useState("");
    // editing and viewing goals variables
    const [editingId, setEditingId] = useState(null);
    const [selectedGoal, setSelectedGoal] = useState(null);
    // load saved goals in
    async function loadGoals() {
        setLoading(true);
        setError("");

        try {
            const response = await fetch("http://localhost:8080/goals", {
                credentials: "include",
            });

            if (!response.ok) {
                throw new Error(
                    response.status === 401
                        ? "You must log in to view your goals."
                        : "Unable to load goals."
                );
            }
            const data = await response.json();
            setGoals(data);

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
// create goal/update
    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        setMessage("");

        if (!title.trim()) {
            setError("Please enter a goal title.");
            return;
        }
        const existingGoal = goals.find(
            (goal) => goal.goal_id === editingId
        );
        const goalData = {
            title: title.trim(),
            description: description.trim(),
            target_date: targetDate || null,
            status: existingGoal?.status || "in_progress",
        };
        try {
            const url = editingId
                ? `http://localhost:8080/goals/${editingId}`
                : "http://localhost:8080/goals";

            const response = await fetch(url, {
                method: editingId ? "PUT" : "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json",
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
        setTitle(goal.title);
        setDescription(goal.description || "");
        setTargetDate(
            goal.target_date
                ? String(goal.target_date).slice(0, 10)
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

        try {
            const response = await fetch(
                `http://localhost:8080/goals/${goalId}`,
                {
                    method: "DELETE",
                    credentials: "include",
                }
            );
            const data = await response.json();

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

        try {
            const response = await fetch(
                `http://localhost:8080/goals/${goal.goal_id}`,
                {
                    method: "PUT",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        title: goal.title,
                        description: goal.description || "",
                        target_date: goal.target_date
                            ? String(goal.target_date).slice(0, 10)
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

    // cancel edit
    function resetGoal() {
        setTitle("");
        setDescription("");
        setTargetDate("");
        setEditingId(null);
    }

    //organize goals by completed or in progress
    const progressGoals = goals.filter(
        (goal) => goal.status !== "completed"
    );

    const completedGoals = goals.filter(
        (goal) => goal.status === "completed"
    );

    return (
    <main className="goals-page">
        <h1>Garden Goals!</h1>
        <p>What's Been Planted so Far...</p>
    </main>
);
}
export default Goals;
