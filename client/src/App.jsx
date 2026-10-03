import {Routes, Route} from "react-router-dom";
import "./app.css";
import Welcome from "./welcome.jsx";
import Registration from "./registration.jsx";
import Login from "./login.jsx";
import VerifyEmail from "./verifyOtp.jsx";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Welcome />} />
      <Route path="/registration" element={<Registration />} />
      <Route path="/login" element={<Login />} />
      <Route path ="/verify-email" element={<VerifyEmail/>}/>
    </Routes>
  );
}

export default App;
