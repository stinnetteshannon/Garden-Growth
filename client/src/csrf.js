const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";

export async function getCsrfToken() {
    const response = await fetch(`${API_URL}/csrf-token`, {
        method: "GET",
        credentials: "include",
    });

    if (!response.ok) {
        throw new Error("Could not retrieve CSRF token.");
    }

    const data = await response.json();

    return data.csrfToken;
}