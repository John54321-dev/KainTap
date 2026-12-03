
import { useEffect, useState } from "react";
import { useKioskSession } from "./hooks/useKioskSession";

import KainTapWelcome from "./components/KainTapWelcome";
import StudentLogin from "./components/StudentLogin";
import KainTapDashboard from "./components/KainTapDashboard";
import AdminLogin from "./components/AdminLogin";
import AdminDashboard from "./components/AdminDashboard";

import { logoutAdmin } from "./services/adminAuth";

type Page =
  | "welcome"
  | "login"
  | "dashboard"
  | "admin-login"
  | "admin-dashboard";

export default function App() {
  const {
    studentId,
    isAuthenticated,
    startSession,
    logout: clearStudentSession,
  } = useKioskSession();

  // Restore the student dashboard after a browser refresh.
  const [currentPage, setCurrentPage] = useState<Page>(
    () => (isAuthenticated ? "dashboard" : "welcome")
  );

  const [adminEmail, setAdminEmail] = useState("");

  useEffect(() => {
    if (!isAuthenticated && currentPage === "dashboard") {
      setCurrentPage("welcome");
    }
  }, [isAuthenticated, currentPage]);

  // Student login or guest login.
  const handleContinue = (id: string) => {
    const normalizedId = id.replace(/\D/g, "");

    // Empty ID means Guest mode.
    startSession(normalizedId);

    setCurrentPage("dashboard");
  };

  // Student manual logout.
  const handleLogout = () => {
    clearStudentSession();
    setCurrentPage("welcome");
  };

  // Admin authentication successful.
  const handleAdminSuccess = (email: string) => {
    setAdminEmail(email);
    setCurrentPage("admin-dashboard");
  };

  // Admin logout remains separate from student kiosk sessions.
  const handleAdminLogout = async () => {
    try {
      await logoutAdmin();

      setAdminEmail("");
      setCurrentPage("welcome");
    } catch (error) {
      console.error("ADMIN LOGOUT ERROR:", error);
      alert("Unable to log out. Please try again.");
    }
  };

  const openAdminLogin = () => {
    setCurrentPage("admin-login");
  };

  return (
    <>
      {/* WELCOME PAGE */}
      {currentPage === "welcome" && (
        <KainTapWelcome
          onStartOrder={() => setCurrentPage("login")}
          onCheckBalance={() => setCurrentPage("login")}
          onAdminLogin={openAdminLogin}
        />
      )}

      {/* STUDENT LOGIN */}
      {currentPage === "login" && (
        <>
          <KainTapWelcome
            onStartOrder={() => setCurrentPage("login")}
            onCheckBalance={() => setCurrentPage("login")}
            onAdminLogin={openAdminLogin}
          />

          <StudentLogin
            onBack={() => setCurrentPage("welcome")}
            onContinue={handleContinue}
          />
        </>
      )}

      {/* STUDENT DASHBOARD */}
      {currentPage === "dashboard" && isAuthenticated && (
        <KainTapDashboard
          studentId={studentId}
          onLogout={handleLogout}
        />
      )}

      {/* ADMIN LOGIN */}
      {currentPage === "admin-login" && (
        <AdminLogin
          onBack={() => setCurrentPage("welcome")}
          onSuccess={handleAdminSuccess}
        />
      )}

      {/* ADMIN DASHBOARD */}
      {currentPage === "admin-dashboard" && (
        <AdminDashboard
          adminEmail={adminEmail}
          onLogout={handleAdminLogout}
        />
      )}
    </>
  );
}
