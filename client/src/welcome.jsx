//homepage of the site 
// import logo hedre 
import { useNavigate } from 'react-router-dom';
function Welcome() {
    const navigate = useNavigate();
    return (
        <div className="welcome">

            <h1>Welcome to Garden Growth!</h1>
            <p>Diving into Mental Health isn't Always Fun; so Make it!</p>
             <button onClick={() => navigate("/registration")}>
              Create Your Profile!
             </button>

             <button onClick={() => navigate("/login")}>
              Already have an Account?
             </button>
            </div>
    );
}

export default Welcome;