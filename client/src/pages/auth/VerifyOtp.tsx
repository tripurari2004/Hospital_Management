import { useState, useRef, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

function VerifyOtp() {
  // otp is stored as array of 6 single digits
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [countdown, setCountdown] = useState(60);

  // refs for each input box so we can auto-focus next box
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const location = useLocation();
  const navigate = useNavigate();
  const { setTokenAndUser } = useAuth();

  const userId = location.state?.userId;

  // if no userId in state, send back to register
  useEffect(() => {
    if (!userId) navigate("/register");
  }, [userId, navigate]);

  // countdown timer for resend button
  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  function handleChange(index: number, value: string) {
    // only allow numbers
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);

    // move focus to next box automatically
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  }

  function handleKeyDown(index: number, e: React.KeyboardEvent) {
    // on backspace go to previous box
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  }

  function handlePaste(e: React.ClipboardEvent) {
    e.preventDefault();
    // if user pastes a 6 digit code, fill all boxes
    const paste = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);
    if (paste.length === 6) {
      setOtp(paste.split(""));
      inputRefs.current[5]?.focus();
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const otpString = otp.join("");
    if (otpString.length !== 6) {
      toast.error("Please enter the complete 6-digit OTP");
      return;
    }

    setLoading(true);
    try {
      const res = await api.post("/auth/verify-otp", {
        userId,
        otp: otpString,
      });

      // doctor no token yet needs admin approval
      if (res.data.message?.includes("pending")) {
        toast.success("Email verified! Waiting for admin approval.");
        navigate("/login");
        return;
      }

      // patient token issued go to dashboard
      setTokenAndUser(res.data.accessToken, res.data.user);
      toast.success("Email verified successfully!");
      navigate("/patient/dashboard");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Invalid OTP");
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    setResending(true);
    try {
      await api.post("/auth/resend-otp", { userId });
      toast.success("New OTP sent to your email");
      setCountdown(60);
      setOtp(["", "", "", "", "", ""]);
      inputRefs.current[0]?.focus();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to resend OTP");
    } finally {
      setResending(false);
    }
  }

  return (
    <div className="min-h-screen flex bg-gray-100">
      {/* LEFT IMAGE */}
      <div className="hidden lg:flex lg:w-2/4 relative overflow-hidden">
        <img
          src="/login.png"
          alt="Hospital"
          className="absolute inset-0 w-full h-full object-fit object-center"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-[#0a1628]/70 via-[#0a1628]/40 to-transparent" />

        <div className="absolute top-10 left-10 text-white z-10">
          <img
            src="/Logo.png"
            alt="MediCore Hospital"
            className="h-10 object-contain"
          />
        </div>
      </div>

      {/* RIGHT SIDE */}
      <div className="flex-1 flex items-center justify-center p-6 relative bg-[#0a1628] overflow-hidden">
        {/* glow */}
        <div className="absolute top-20 left-20 w-72 h-72 bg-teal-500/20 blur-3xl rounded-full" />
        <div className="absolute bottom-20 right-20 w-72 h-72 bg-blue-500/20 blur-3xl rounded-full" />

        <div className="relative z-10 w-full max-w-md">
          {/* CARD */}
          <div className="bg-white/95 backdrop-blur-xl shadow-2xl rounded-2xl p-8 border border-gray-200 text-center">
            {/* ICON */}
            <div className="w-16 h-16 bg-teal-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <svg
                className="w-8 h-8 text-teal-600"
                fill="none"
                viewBox="0 0 24 24"
              >
                <path
                  stroke="currentColor"
                  strokeWidth={2}
                  d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8"
                />
              </svg>
            </div>

            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Verify your email
            </h1>

            <p className="text-gray-500 text-sm mb-8">
              Enter the 6-digit code sent to your email
            </p>

            <form onSubmit={handleSubmit}>
              {/* OTP BOXES */}
              <div
                className="flex gap-3 justify-center mb-8"
                onPaste={handlePaste}
              >
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => (inputRefs.current[index] = el)}
                    value={digit}
                    onChange={(e) => handleChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    maxLength={1}
                    className={`w-12 h-14 text-center text-xl font-bold border-2 rounded-xl transition-all ${
                      digit
                        ? "border-teal-500 bg-teal-50"
                        : "border-gray-200 focus:border-teal-500"
                    }`}
                  />
                ))}
              </div>

              {/* BUTTON */}
              <button
                type="submit"
                disabled={loading || otp.join("").length !== 6}
                className="w-full flex items-center justify-center gap-2 
            bg-gradient-to-r from-blue-600 to-teal-600 
            hover:from-blue-700 hover:to-teal-700 
            text-white py-3 rounded-xl font-semibold 
            transition-all disabled:opacity-60"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                {loading ? "Verifying..." : "Verify OTP"}
              </button>
            </form>

            {/* RESEND */}
            <div className="mt-6 text-center">
              {countdown > 0 ? (
                <p className="text-gray-500 text-sm">
                  Resend in{" "}
                  <span className="text-teal-600 font-semibold">
                    {countdown}s
                  </span>
                </p>
              ) : (
                <button
                  onClick={handleResend}
                  disabled={resending}
                  className="text-teal-600 text-sm font-medium hover:underline"
                >
                  {resending ? "Sending..." : "Resend OTP"}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default VerifyOtp;
