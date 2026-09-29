import {Routes, Route} from "react-router-dom";
import "./app.css";
import Welcome from "./welcome.jsx";
import Registration from "./registration.jsx";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Welcome />} />
      <Route path="/registration" element={<Registration />} />
    </Routes>
  );
}

export default App;
