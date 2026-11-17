import { useState } from "react";

import KainTapWelcome from "./components/KainTapWelcome";
import StudentLogin from "./components/StudentLogin";
import KainTapDashboard from "./components/KainTapDashboard";

type Page = "welcome" | "login" | "dashboard";

export default function App() {
  const [currentPage, setCurrentPage] =
    useState<Page>("welcome");

  const [studentId, setStudentId] = useState("");

  const handleContinue = (id: string) => {
    setStudentId(id);
    setCurrentPage("dashboard");
  };

  const handleLogout = () => {
    setStudentId("");
    setCurrentPage("welcome");
  };

  return (
    <>
      {currentPage === "welcome" && (
        <KainTapWelcome
          onStartOrder={() => setCurrentPage("login")}
          onCheckBalance={() => setCurrentPage("login")}
        />
      )}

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

      {currentPage === "dashboard" && (
        <KainTapDashboard
          studentId={studentId}
          onLogout={handleLogout}
        />
      )}
    </>
  );
}