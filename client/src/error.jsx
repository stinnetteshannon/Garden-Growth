// error page no connection yet
import { useNavigate } from "react-router-dom";

export default function Error() {
    const navigate = useNavigate();

    return (
        <div>
            <h1>Something Went Wrong</h1>

            <p>
                An error occurred. Please try again.
            </p>

            <button onClick={() => navigate("/")}>
                Return to Welcome
            </button>
        </div>
    );
}