import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import api from "../../api/axios";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!email || !password) {
      toast.error("Please fill in all fields");
      return;
    }

    setLoading(true);
    try {
      await login(email, password);
      toast.success("Welcome back!");

      const res = await api.get("/auth/me");
      const role = res.data.user.role;

      if (role === "PATIENT") navigate("/patient/dashboard");
      else if (role === "DOCTOR") navigate("/doctor/dashboard");
      else if (role === "ADMIN") navigate("/admin/dashboard");
    } catch (err: any) {
      const message = err.response?.data?.message || "Login failed";

      if (err.response?.data?.userId) {
        toast.error("Please verify your email first");
        navigate("/verify-otp", {
          state: { userId: err.response.data.userId },
        });
        return;
      }

      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex bg-gray-100">
      {/* LEFT SIDE IMAGE */}
      <div className=" p-4 hidden lg:flex lg:w-2/4 relative overflow-hidden">
        <img
          src="/login.png"
          alt="Hospital"
          className="absolute inset-0 w-full h-full object-fit object-center"
        />

        {/* gradient overlay*/}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0a1628]/70 via-[#0a1628]/40 to-transparent" />

        {/* logo */}
        <div className="absolute top-10 left-10 text-white z-10">
          <img
            src="/Logo.png"
            alt="MediCore Hospital"
            className="h-10 object-contain"
          />
        </div>
      </div>

      {/* RIGHT SIDE LOGIN */}
      <div className="flex-1 flex items-center justify-center p-6 relative bg-[#0a1628] overflow-hidden">
        <div className="absolute top-20 left-20 w-72 h-72 bg-teal-500/20 blur-3xl rounded-full" />
        <div className="absolute bottom-20 right-20 w-72 h-72 bg-blue-500/20 blur-3xl rounded-full" />

        <div className="relative z-10 w-full max-w-md">
          {/* CARD */}
          <div className="bg-white/95 backdrop-blur-xl shadow-2xl rounded-2xl p-8 border border-gray-200">
            {/* Heading */}
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Welcome to
              <span className="text-teal-600"> MEDICORE</span>
            </h2>

            <p className="text-gray-500 text-sm mb-6">
              Access your records and appointments securely.
            </p>

            {/* FORM */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* EMAIL */}
              <div>
                <label className="text-sm text-gray-600">
                  Patient ID or Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full mt-1 px-4 py-2.5 border border-gray-300 rounded-lg 
            focus:ring-2 focus:ring-teal-500 outline-none transition"
                />
              </div>

              {/* PASSWORD */}
              <div>
                <label className="text-sm text-gray-600">Password</label>
                <div className="relative">
                  <input
                    type={showPass ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full mt-1 px-4 py-2.5 pr-10 border border-gray-300 rounded-lg 
              focus:ring-2 focus:ring-teal-500 outline-none transition"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-teal-600"
                  >
                    {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* LOGIN BUTTON */}
              <button
                type="submit"
                className="w-full bg-gradient-to-r from-orange-500 to-orange-600 
          hover:from-orange-600 hover:to-orange-700 
          text-white py-2.5 rounded-full font-semibold 
          transition-all hover:shadow-lg hover:shadow-orange-400/40"
              >
                Log In
              </button>
            </form>

            {/* DIVIDER */}
            <div className="my-6 flex items-center gap-3">
              <div className="flex-1 h-px bg-gray-200" />
              <span className="text-xs text-gray-400">OR</span>
              <div className="flex-1 h-px bg-gray-200" />
            </div>

            {/* ACTION BUTTONS */}
            <div className="space-y-3">
              {/* PATIENT REGISTER */}
              <Link
                to="/register"
                className="block text-center border border-teal-500 text-teal-600 
          py-2.5 rounded-full font-medium 
          hover:bg-teal-50 transition"
              >
                Create Patient Account
              </Link>

              {/* DOCTOR REGISTER */}
              <Link
                to="/register/doctor"
                className="block text-center border border-blue-500 text-blue-600 
          py-2.5 rounded-full font-medium 
          hover:bg-blue-50 transition"
              >
                Register as Doctor
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
