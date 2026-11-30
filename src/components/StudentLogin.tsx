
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

  const studentId = digits;
  const isValid = digits.length === 7;

  const handleKey = useCallback(
    (key: string) => {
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
    },
    [isSubmitting]
  );

  const handleContinue = useCallback(async () => {
    if (digits.length !== 7 || isSubmitting) return;

    setError("");
    setIsSubmitting(true);

    try {
      await registerOrLoginStudent(digits);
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

  const handleGuestContinue = () => {
    if (isSubmitting) return;
    onContinue("");
  };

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
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#2D2A26]/60 p-3 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) {
          onBack();
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="student-login-title"
        className="relative grid w-full max-w-3xl grid-cols-1 overflow-hidden rounded-[22px] bg-[#F9F5EF] shadow-2xl md:max-h-[90vh] md:grid-cols-[0.85fr_1.15fr]"
      >
        {/* CLOSE BUTTON */}
        <button
          onClick={onBack}
          disabled={isSubmitting}
          className="absolute right-3 top-3 z-20 rounded-full bg-white/80 p-2 transition hover:bg-white disabled:opacity-50"
          aria-label="Close login"
        >
          <X size={19} />
        </button>

        {/* LEFT PANEL */}
        <div className="flex flex-col justify-between bg-gradient-to-br from-[#D3E5CC] to-[#C9D970] px-6 py-6 md:min-h-[500px] md:px-7 md:py-8">
          <div className="flex items-center gap-2">
            <button
              onClick={onBack}
              disabled={isSubmitting}
              className="rounded-full p-2 transition hover:bg-black/5"
              aria-label="Go back"
            >
              <ArrowLeft size={21} />
            </button>

            <h2 className="text-xl font-semibold">KainTap</h2>
          </div>

          <div className="my-8 md:my-0">
            <h1 className="text-4xl font-bold leading-tight lg:text-5xl">
              Hello,
              <br />
              student.
            </h1>

            <p className="mt-3 text-sm leading-relaxed md:text-base">
              Identify yourself to start ordering.
            </p>
          </div>

          <p className="hidden text-xs text-[#2D2A26]/60 md:block">
            Quick, easy, and convenient campus ordering.
          </p>
        </div>

        {/* RIGHT PANEL */}
        <div className="flex items-center justify-center overflow-y-auto px-5 py-6 sm:px-8 md:px-9 md:py-7">
          <div className="w-full max-w-sm">
            <h2
              id="student-login-title"
              className="text-xl font-semibold sm:text-2xl"
            >
              Enter your Student ID
            </h2>

            <p className="mt-1.5 text-xs leading-relaxed text-[#2D2A26]/70 sm:text-sm">
              Enter your 7-digit Student ID or continue as a guest.
            </p>

            {/* STUDENT ID DISPLAY */}
            <div
              className={`mt-4 flex min-h-[55px] items-center rounded-xl border bg-[#D9D9D9]/40 px-4 text-xl tracking-[0.3em] transition sm:min-h-[62px] sm:text-2xl ${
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
            <div className="mt-4 grid grid-cols-3 gap-2">
              {keys.flat().map((key) => (
                <button
                  key={key}
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleKey(key)}
                  className="flex min-h-[43px] items-center justify-center rounded-xl bg-[#EFE3CC] text-lg font-semibold transition hover:bg-[#E2D2B5] active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-[49px] sm:text-xl"
                >
                  {key === "Backspace" ? (
                    <Delete size={20} />
                  ) : (
                    key
                  )}
                </button>
              ))}
            </div>

            {/* DIGIT COUNTER */}
            <div className="mt-2 flex items-center justify-between text-[11px] sm:text-xs">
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
              <p className="mt-1 text-xs text-red-600">
                Please enter all 7 digits.
              </p>
            )}

            {/* API ERROR */}
            {error && (
              <p
                role="alert"
                className="mt-2 rounded-lg bg-red-50 p-2.5 text-xs text-red-700"
              >
                {error}
              </p>
            )}

            {/* CONTINUE */}
            <button
              type="button"
              onClick={() => void handleContinue()}
              disabled={!isValid || isSubmitting}
              className="mt-4 flex min-h-[49px] w-full items-center justify-center gap-2 rounded-xl bg-[#C73E1D] text-base font-semibold text-[#FBF7F0] transition hover:bg-[#AD3519] active:scale-[.99] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  Saving...
                </>
              ) : (
                <>
                  <Fingerprint size={20} />
                  Continue
                </>
              )}
            </button>

            {/* DIVIDER */}
            <div className="my-3 flex items-center gap-3">
              <div className="h-px flex-1 bg-[#2D2A26]/20" />
              <span className="text-[10px] font-medium text-[#2D2A26]/50">
                OR
              </span>
              <div className="h-px flex-1 bg-[#2D2A26]/20" />
            </div>

            {/* GUEST */}
            <button
              type="button"
              onClick={handleGuestContinue}
              disabled={isSubmitting}
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border-2 border-[#2D2A26]/20 bg-transparent text-sm font-semibold text-[#2D2A26] transition hover:border-[#2D2A26]/40 hover:bg-[#EFE3CC]/60 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <UserRound size={19} />
              Continue as Guest
            </button>

            <p className="mt-2 text-center text-[10px] leading-relaxed text-[#2D2A26]/55">
              No registration page is required. Enter your Student ID
              to continue, or choose guest mode.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
