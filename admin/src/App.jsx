import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Login from "./components/Login";

export const backendUrl = import.meta.env.VITE_BACKEND_URL;
export const currency = "$";

function App() {
  const [token, setToken] = useState(() => localStorage.getItem("token") || "");

  useEffect(() => {
    if (token) {
      localStorage.setItem("token", token);
    } else {
      localStorage.removeItem("token");
    }
  }, [token]);

  return (
    <div className="min-h-screen bg-surface text-foreground">
      <ToastContainer
        position="bottom-right"
        autoClose={3000}
        theme="light"
        className="runway-admin-toast"
      />
      {token === "" ? (
        <Login setToken={setToken} />
      ) : (
        <div className="flex min-h-screen flex-col">
          <Navbar setToken={setToken} />
          <div className="flex flex-1 min-w-0">
            <Sidebar />
            <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-10">
              <div className="mx-auto max-w-7xl">
                <Outlet context={{ token }} />
              </div>
            </main>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
