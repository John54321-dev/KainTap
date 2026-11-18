
import { useState } from "react";

import KainTapWelcome from "./components/KainTapWelcome";
import StudentLogin from "./components/StudentLogin";
import KainTapDashboard from "./components/KainTapDashboard";

type Page = "welcome" | "login" | "dashboard";

export default function App() {
  const [currentPage, setCurrentPage] =
    useState<Page>("welcome");

  const [studentId, setStudentId] = useState("");

  // Student login or guest login.
  const handleContinue = (id: string) => {
    // Keep numbers only. An empty string means Guest.
    const normalizedId = id.replace(/\D/g, "");

    setStudentId(normalizedId);
    setCurrentPage("dashboard");
  };

  // Logout and return to Welcome Page.
  const handleLogout = () => {
    setStudentId("");
    setCurrentPage("welcome");
  };

  return (
    <>
      {/* WELCOME PAGE */}
      {currentPage === "welcome" && (
        <KainTapWelcome
          onStartOrder={() => setCurrentPage("login")}
          onCheckBalance={() => setCurrentPage("login")}
        />
      )}

      {/* STUDENT LOGIN MODAL */}
      {currentPage === "login" && (
        <>
          <KainTapWelcome
            onStartOrder={() => setCurrentPage("login")}
            onCheckBalance={() => setCurrentPage("login")}
          />

          <StudentLogin
            onBack={() => setCurrentPage("welcome")}
            onContinue={handleContinue}
          />
        </>
      )}

      {/* DASHBOARD */}
      {currentPage === "dashboard" && (
        <KainTapDashboard
          studentId={studentId}
          onLogout={handleLogout}
        />
      )}
    </>
  );
}
