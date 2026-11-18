
import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  Delete,
  Fingerprint,
  X,
  UserRound,
  Loader2,
} from "lucide-react";
import { registerOrLoginStudent } from "../services/studentVerification";

type StudentLoginProps = {
  onBack: () => void;
  onContinue: (studentId: string) => void;
};

const keys = [
  ["1", "2", "3"],
  ["4", "5", "6"],
  ["7", "8", "9"],
  ["Clear", "0", "Backspace"],
];

export default function StudentLogin({
  onBack,
  onContinue,
}: StudentLoginProps) {
  const [digits, setDigits] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const studentId =
    digits;

  const isValid = digits.length === 7;

  const handleKey = useCallback((key: string) => {
    if (isSubmitting) return;

    setError("");

    if (key === "Clear") {
      setDigits("");
    } else if (key === "Backspace") {
      setDigits((prev) => prev.slice(0, -1));
    } else if (/^[0-9]$/.test(key)) {
      setDigits((prev) =>
        prev.length < 7 ? prev + key : prev
      );
    }
  }, [isSubmitting]);

  // Save the ID to Supabase through the backend.
  const handleContinue = useCallback(async () => {
    if (digits.length !== 7 || isSubmitting) return;

    setError("");
    setIsSubmitting(true);

    try {
      await registerOrLoginStudent(digits);

      // Continue after the backend confirms the save/login.
      onContinue(studentId);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to continue. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }, [digits, isSubmitting, onContinue, studentId]);

  // Guest mode does not require a Student ID or database entry.
  const handleGuestContinue = () => {
    if (isSubmitting) return;
    onContinue("");
  };

  // Physical keyboard support.
  useEffect(() => {
    const handleKeyboard = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onBack();
        return;
      }

      if (event.key === "Enter") {
        if (digits.length === 7) {
          void handleContinue();
        }
        return;
      }

      if (/^[0-9]$/.test(event.key)) {
        handleKey(event.key);
      } else if (event.key === "Backspace") {
        handleKey("Backspace");
      }
    };

    window.addEventListener("keydown", handleKeyboard);

    return () => {
      window.removeEventListener("keydown", handleKeyboard);
    };
  }, [digits.length, handleContinue, handleKey, onBack]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#2D2A26]/60 p-3 backdrop-blur-sm sm:p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onBack();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="student-login-title"
        className="relative grid max-h-[95vh] w-full max-w-5xl grid-cols-1 overflow-y-auto rounded-[24px] bg-[#F9F5EF] shadow-2xl lg:max-h-[90vh] lg:grid-cols-[0.85fr_1.15fr] lg:overflow-hidden"
      >
        {/* CLOSE BUTTON */}
        <button
          onClick={onBack}
          disabled={isSubmitting}
          className="absolute right-3 top-3 z-20 rounded-full bg-white/80 p-2 transition hover:bg-white disabled:opacity-50 sm:right-4 sm:top-4"
          aria-label="Close login"
        >
          <X size={22} />
        </button>

        {/* LEFT PANEL */}
        <div className="flex min-h-[210px] flex-col justify-between bg-gradient-to-br from-[#D3E5CC] to-[#C9D970] px-6 py-7 sm:min-h-[250px] sm:px-10 sm:py-9 lg:min-h-[650px] lg:px-12">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              disabled={isSubmitting}
              className="rounded-full p-2 transition hover:bg-black/5"
              aria-label="Go back"
            >
              <ArrowLeft size={25} />
            </button>

            <h2 className="text-2xl font-semibold">KainTap</h2>
          </div>

          <div className="mt-8">
            <h1 className="text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
              Hello,
              <br />
              student.
            </h1>

            <p className="mt-4 text-base sm:text-lg lg:text-xl">
              Identify yourself to start ordering.
            </p>
          </div>

          <p className="mt-6 text-xs text-[#2D2A26]/60 sm:text-sm">
            Quick, easy, and convenient campus ordering.
          </p>
        </div>

        {/* RIGHT PANEL */}
        <div className="flex items-center justify-center px-5 py-7 sm:px-10 sm:py-9 lg:px-14 lg:py-10">
          <div className="w-full max-w-md">
            <h2
              id="student-login-title"
              className="text-2xl font-semibold sm:text-3xl"
            >
              Enter your Student ID
            </h2>

            <p className="mt-2 text-sm text-[#2D2A26]/70 sm:text-base">
              Enter your 7-digit Student ID or continue as a guest.
            </p>

            {/* STUDENT ID DISPLAY */}
            <div
              className={`mt-6 flex min-h-[65px] items-center rounded-2xl border bg-[#D9D9D9]/40 px-5 text-2xl tracking-widest transition sm:mt-7 sm:min-h-[76px] sm:text-3xl ${
                digits.length > 0 && !isValid
                  ? "border-red-500"
                  : "border-[#2D2A26]/30"
              }`}
            >
              {studentId || (
                <span className="text-[#2D2A26]/40">
                  1234567
                </span>
              )}
            </div>

            {/* KEYPAD */}
            <div className="mt-5 grid grid-cols-3 gap-2.5 sm:mt-6 sm:gap-3">
              {keys.flat().map((key) => (
                <button
                  key={key}
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleKey(key)}
                  className="flex min-h-[55px] items-center justify-center rounded-xl bg-[#EFE3CC] text-xl font-semibold transition hover:bg-[#E2D2B5] active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-[70px] sm:rounded-2xl sm:text-2xl"
                >
                  {key === "Backspace" ? (
                    <Delete size={24} />
                  ) : (
                    key
                  )}
                </button>
              ))}
            </div>

            {/* DIGIT COUNTER */}
            <div className="mt-3 flex items-center justify-between text-xs sm:text-sm">
              <span className="text-[#2D2A26]/60">
                {digits.length}/7 digits entered
              </span>

              {digits.length === 0 && (
                <span className="text-[#2D2A26]/60">
                  Guest mode available
                </span>
              )}

              {digits.length === 7 && (
                <span className="font-medium text-green-700">
                  ID complete
                </span>
              )}
            </div>

            {digits.length > 0 && digits.length < 7 && (
              <p className="mt-2 text-sm text-red-600">
                Please enter all 7 digits.
              </p>
            )}

            {/* API ERROR */}
            {error && (
              <p
                role="alert"
                className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700"
              >
                {error}
              </p>
            )}

            {/* CONTINUE WITH STUDENT ID */}
            <button
              type="button"
              onClick={() => void handleContinue()}
              disabled={!isValid || isSubmitting}
              className="mt-5 flex min-h-[62px] w-full items-center justify-center gap-3 rounded-2xl bg-[#C73E1D] text-lg font-semibold text-[#FBF7F0] transition hover:bg-[#AD3519] active:scale-[.99] disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-[68px] sm:text-xl"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="animate-spin" size={24} />
                  Saving...
                </>
              ) : (
                <>
                  <Fingerprint size={24} />
                  Continue
                </>
              )}
            </button>

            {/* DIVIDER */}
            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-[#2D2A26]/20" />
              <span className="text-xs font-medium text-[#2D2A26]/50">
                OR
              </span>
              <div className="h-px flex-1 bg-[#2D2A26]/20" />
            </div>

            {/* CONTINUE AS GUEST */}
            <button
              type="button"
              onClick={handleGuestContinue}
              disabled={isSubmitting}
              className="flex min-h-[58px] w-full items-center justify-center gap-3 rounded-2xl border-2 border-[#2D2A26]/20 bg-transparent text-base font-semibold text-[#2D2A26] transition hover:border-[#2D2A26]/40 hover:bg-[#EFE3CC]/60 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <UserRound size={22} />
              Continue as Guest
            </button>

            <p className="mt-3 text-center text-xs text-[#2D2A26]/55">
              No registration page is required. Enter your Student ID
              to continue, or choose guest mode.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
