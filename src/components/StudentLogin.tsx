
import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  Delete,
  Fingerprint,
  X,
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

  const isValid = /^[0-9]{7}$/.test(digits);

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
    if (!isValid || isSubmitting) return;

    setError("");
    setIsSubmitting(true);

    try {
      // Automatically register the student if the ID does not exist.
      // Existing students will simply continue.
      await registerOrLoginStudent(digits);

      onContinue(digits);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to continue. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }, [digits, isValid, isSubmitting, onContinue]);

  useEffect(() => {
    const handleKeyboard = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (!isSubmitting) onBack();
        return;
      }

      if (event.key === "Enter") {
        if (isValid) void handleContinue();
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
  }, [
    isValid,
    handleContinue,
    handleKey,
    onBack,
    isSubmitting,
  ]);

  return (
    <div className="fixed inset-0 z-50 flex h-[100dvh] w-full items-center justify-center overflow-y-auto bg-[#2D2A26]/70 p-0 backdrop-blur-sm">

      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="student-login-title"
        className="relative flex h-full min-h-0 w-full flex-col overflow-hidden bg-[#F9F5EF] shadow-2xl md:h-[min(90dvh,760px)] md:max-w-5xl md:flex-row md:rounded-3xl"
      >

        {/* CLOSE BUTTON */}
        <button
          onClick={onBack}
          disabled={isSubmitting}
          className="absolute right-4 top-4 z-30 rounded-full bg-white/80 p-2.5 transition hover:bg-white disabled:opacity-50"
          aria-label="Close login"
        >
          <X size={20} />
        </button>

        {/* LEFT PANEL */}
        <div className="flex shrink-0 flex-col justify-between bg-gradient-to-br from-[#D3E5CC] to-[#C9D970] px-6 py-5 sm:px-9 sm:py-8 md:w-[42%] md:px-10 md:py-10">

          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              disabled={isSubmitting}
              className="rounded-full p-2 transition hover:bg-black/5"
              aria-label="Go back"
            >
              <ArrowLeft size={22} />
            </button>

            <h2 className="text-xl font-bold sm:text-2xl">
              KainTap
            </h2>
          </div>

          <div className="my-7 md:my-0">
            <h1 className="text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
              Hello,
              <br />
              student.
            </h1>

            <p className="mt-4 max-w-xs text-sm leading-relaxed sm:text-base">
              Enter your Student ID to start ordering your
              favorite meals on campus.
            </p>
          </div>

          <p className="hidden text-xs text-[#2D2A26]/60 md:block">
            Quick, easy, and convenient campus ordering.
          </p>
        </div>

        {/* RIGHT PANEL */}
        <div className="flex min-h-0 flex-1 items-center justify-center overflow-y-auto px-5 py-6 sm:px-10 md:px-12">

          <div className="w-full max-w-md">

            <div className="mb-6">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#D3E5CC]">
                <Fingerprint size={30} />
              </div>

              <h2
                id="student-login-title"
                className="text-2xl font-bold sm:text-3xl"
              >
                Student Login
              </h2>

              <p className="mt-2 text-sm leading-relaxed text-[#2D2A26]/65">
                Enter your 7-digit Student ID to continue.
                No registration or password required.
              </p>
            </div>

            {/* STUDENT ID DISPLAY */}
            <div
              className={`flex min-h-[65px] items-center justify-center rounded-xl border-2 bg-white px-4 text-center text-2xl font-semibold tracking-[0.35em] transition sm:min-h-[72px] sm:text-3xl ${
                digits.length > 0 && !isValid
                  ? "border-red-500"
                  : "border-[#2D2A26]/20"
              }`}
              aria-label={`${digits.length} of 7 Student ID digits entered`}
            >
              {digits ? (
                <span>{digits}</span>
              ) : (
                <span className="text-[#2D2A26]/30">
                  1234567
                </span>
              )}
            </div>

            {/* KEYPAD */}
            <div className="mt-5 grid grid-cols-3 gap-3">
              {keys.flat().map((key) => (
                <button
                  key={key}
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleKey(key)}
                  className="flex min-h-[52px] items-center justify-center rounded-xl bg-[#EFE3CC] text-lg font-semibold transition hover:bg-[#E2D2B5] active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-[58px] sm:text-xl"
                >
                  {key === "Backspace" ? (
                    <Delete size={21} />
                  ) : (
                    key
                  )}
                </button>
              ))}
            </div>

            {/* DIGIT COUNTER */}
            <div className="mt-3 flex items-center justify-between text-xs">
              <span className="text-[#2D2A26]/60">
                {digits.length}/7 digits entered
              </span>

              {isValid && (
                <span className="font-semibold text-green-700">
                  ID complete
                </span>
              )}
            </div>

            {/* VALIDATION */}
            {digits.length > 0 && !isValid && (
              <p className="mt-2 text-xs text-red-600">
                Please enter exactly 7 numeric digits.
              </p>
            )}

            {/* API ERROR */}
            {error && (
              <p
                role="alert"
                className="mt-3 rounded-lg bg-red-50 p-3 text-xs text-red-700"
              >
                {error}
              </p>
            )}

            {/* CONTINUE BUTTON */}
            <button
              type="button"
              onClick={() => void handleContinue()}
              disabled={!isValid || isSubmitting}
              className="mt-5 flex min-h-[54px] w-full items-center justify-center gap-2 rounded-xl bg-[#C73E1D] text-base font-semibold text-[#FBF7F0] transition hover:bg-[#AD3519] active:scale-[.99] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="animate-spin" size={21} />
                  Registering...
                </>
              ) : (
                <>
                  <Fingerprint size={21} />
                  Continue
                </>
              )}
            </button>

            <p className="mt-4 text-center text-xs leading-relaxed text-[#2D2A26]/55">
              Your Student ID will automatically be registered
              when you continue for the first time.
            </p>

          </div>
        </div>
      </section>
    </div>
  );
}
