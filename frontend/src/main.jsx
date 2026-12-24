import { useState } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Link, Navigate, useNavigate } from "react-router-dom";
import api from "./api";
import Auth from "./pages/Auth";
import { CourseList, CourseDetail } from "./pages/Courses";
import { MyCourses, Viewer } from "./pages/Learn";
import Manage from "./pages/Manage";
import "./styles.css";

function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("user")));
  const go = useNavigate();
  const logout = async () => {
    await api.post("/auth/logout/", { refresh: localStorage.getItem("refresh") }).catch(() => {});
    localStorage.clear();
    setUser(null);
    go("/login");
  };
  const guard = (page, role) => !user ? <Navigate to="/login" /> : role && user.role !== role ? <Navigate to="/" /> : page;
  return (
    <>
      <nav>
        <Link to="/" className="brand">Mini LMS</Link>
        {user?.role === "student" && <Link to="/my">My courses</Link>}
        {user?.role === "instructor" && <Link to="/manage">Manage</Link>}
        {user ? <button onClick={logout}>Log out {user.username}</button> : <><Link to="/login">Log in</Link><Link to="/register">Register</Link></>}
      </nav>
      <main>
        <Routes>
          <Route path="/" element={<CourseList />} />
          <Route path="/login" element={<Auth key="l" setUser={setUser} />} />
          <Route path="/register" element={<Auth key="r" register setUser={setUser} />} />
          <Route path="/courses/:id" element={<CourseDetail user={user} />} />
          <Route path="/learn/:id" element={guard(<Viewer user={user} />)} />
          <Route path="/my" element={guard(<MyCourses />, "student")} />
          <Route path="/manage" element={guard(<Manage />, "instructor")} />
          <Route path="*" element={<p>Page not found. <Link to="/">See all courses</Link></p>} />
        </Routes>
      </main>
    </>
  );
}
createRoot(document.getElementById("root")).render(<BrowserRouter><App /></BrowserRouter>);
