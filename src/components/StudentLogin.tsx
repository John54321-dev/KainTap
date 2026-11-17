import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Delete,
  Fingerprint,
  X,
} from "lucide-react";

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

  const studentId =
    digits.length > 4
      ? `${digits.slice(0, 4)}-${digits.slice(4)}`
      : digits;

  const handleKey = (key: string) => {
    if (key === "Clear") {
      setDigits("");
    } else if (key === "Backspace") {
      setDigits((prev) => prev.slice(0, -1));
    } else if (digits.length < 9 && /^[0-9]$/.test(key)) {
      setDigits((prev) => prev + key);
    }
  };

  // Physical keyboard support
  useEffect(() => {
    const handleKeyboard = (event: KeyboardEvent) => {
      if (/^[0-9]$/.test(event.key)) {
        setDigits((prev) =>
          prev.length < 9 ? prev + event.key : prev
        );
      }

      if (event.key === "Backspace") {
        setDigits((prev) => prev.slice(0, -1));
      }

      if (event.key === "Escape") {
        onBack();
      }

      if (event.key === "Enter") {
        onContinue(studentId);
      }
    };

    window.addEventListener("keydown", handleKeyboard);

    return () => {
      window.removeEventListener("keydown", handleKeyboard);
    };
  }, [studentId, onBack, onContinue]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#2D2A26]/60 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onBack();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        className="relative grid w-full max-w-5xl grid-cols-1 overflow-hidden rounded-[24px] bg-[#F9F5EF] shadow-2xl lg:grid-cols-[0.85fr_1.15fr]"
      >
        {/* CLOSE BUTTON */}
        <button
          onClick={onBack}
          className="absolute right-4 top-4 z-10 rounded-full bg-white/80 p-2 hover:bg-white"
          aria-label="Close login"
        >
          <X size={22} />
        </button>

        {/* LEFT PANEL */}
        <div className="flex min-h-[250px] flex-col justify-between bg-gradient-to-br from-[#D3E5CC] to-[#C9D970] px-8 py-9 sm:px-12 lg:min-h-[650px]">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="rounded-full p-2 hover:bg-black/5"
            >
              <ArrowLeft size={25} />
            </button>

            <h2 className="text-2xl font-semibold">KainTap</h2>
          </div>

          <div className="mt-8">
            <h1 className="text-5xl font-bold leading-tight sm:text-6xl">
              Hello,
              <br />
              student.
            </h1>

            <p className="mt-5 text-lg sm:text-xl">
              Identify yourself to start ordering.
            </p>
          </div>

          <p className="mt-8 text-sm text-[#2D2A26]/60">
            Quick, easy, and convenient campus ordering.
          </p>
        </div>

        {/* RIGHT PANEL */}
        <div className="flex items-center justify-center px-5 py-10 sm:px-10 lg:px-14">
          <div className="w-full max-w-md">
            <h2 className="text-2xl font-semibold sm:text-3xl">
              Enter your Student ID
            </h2>

            <p className="mt-2 text-[#2D2A26]/70">
              Use the keypad below, or continue as a guest.
            </p>

            {/* STUDENT ID DISPLAY */}
            <div className="mt-7 flex min-h-[76px] items-center rounded-2xl border border-[#2D2A26]/30 bg-[#D9D9D9]/40 px-5 text-2xl tracking-widest sm:text-3xl">
              {studentId || (
                <span className="text-[#2D2A26]/40">
                  20XX-XXXXX
                </span>
              )}
            </div>

            {/* KEYPAD */}
            <div className="mt-6 grid grid-cols-3 gap-3">
              {keys.flat().map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleKey(key)}
                  className="flex min-h-[62px] items-center justify-center rounded-2xl bg-[#EFE3CC] text-2xl font-semibold transition hover:bg-[#E2D2B5] active:scale-95 sm:min-h-[70px]"
                >
                  {key === "Backspace" ? (
                    <Delete size={26} />
                  ) : (
                    key
                  )}
                </button>
              ))}
            </div>

            <p className="mt-3 text-center text-sm text-[#2D2A26]/60">
              {digits.length}/9 digits entered
            </p>

            {/* CONTINUE */}
            <button
              type="button"
              onClick={() => onContinue(studentId)}
              className="mt-5 flex min-h-[68px] w-full items-center justify-center gap-3 rounded-2xl bg-[#C73E1D] text-xl font-semibold text-[#FBF7F0] transition hover:bg-[#AD3519] active:scale-[.99]"
            >
              <Fingerprint size={24} />
              Continue
            </button>

            <p className="mt-3 text-center text-xs text-[#2D2A26]/55">
              Student ID is optional. You can continue without entering one.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}