import React, { useState } from "react";
import UserPanel from "./UserPanel";
import AdminPanel from "./AdminPanel";
import QRTest from "./pages/QRTest";
import "./App.css";

function App() {
  const [view, setView] = useState("user");

  return (
    <div className="container">
      <h1>MealsOnMe QR System</h1>
      <div className="tabs">
        <button className={view === "user" ? "active" : ""} onClick={() => setView("user")}>User</button>
        <button className={view === "admin" ? "active" : ""} onClick={() => setView("admin")}>Admin</button>
        <button className={view === "test" ? "active" : ""} onClick={() => setView("test")}>Test QR</button>
      </div>
      <div className="content">
        {view === "user" ? <UserPanel /> : view === "admin" ? <AdminPanel /> : <QRTest />}
      </div>
    </div>
  );
}

export default App;
