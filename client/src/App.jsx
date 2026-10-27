import {Routes, Route} from "react-router-dom";
import "./app.css";
import Welcome from "./welcome.jsx";
import Registration from "./registration.jsx";
import Login from "./login.jsx";
import VerifyEmail from "./verifyOtp.jsx";
import VerifyLogin from "./verifyLogin.jsx"; 
import Dashboard from "./dashboard.jsx";
import Error from "./error.jsx";
import Goals from "./goals.jsx"; 


function App() {
  return (
    <Routes>
      <Route path="/" element={<Welcome />} />
      <Route path="/registration" element={<Registration />} />
      <Route path="/login" element={<Login />} />
      <Route path ="/verify-email" element={<VerifyEmail/>}/>
      <Route path ="/verify-login" element={<VerifyLogin/>}/>
      <Route path = "/dashboard" element ={<Dashboard/>}/>
      <Route path ="/error" element={<Error/>}/>
      <Route path = "/goals" element={<Goals/>}/>
    </Routes>
  );
}

export default App;
