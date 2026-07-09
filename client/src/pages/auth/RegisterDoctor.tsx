import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../api/axios";

// department type
interface Department {
  id: string;
  name: string;
}

function RegisterDoctor() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    specialization: "",
    qualification: "",
    experienceYears: "",
    consultationFee: "",
    bio: "",
    departmentId: "",
  });
  const [departments, setDepartments] = useState<Department[]>([]);
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // load departments when page opens
  useEffect(() => {
    async function loadDepartments() {
      try {
        const res = await api.get("/admin/departments");
        setDepartments(res.data.departments);
      } catch {
        toast.error("Could not load departments");
      }
    }
    loadDepartments();
  }, []);

  function handleChange(
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (
      !form.name ||
      !form.email ||
      !form.password ||
      !form.specialization ||
      !form.qualification ||
      !form.experienceYears ||
      !form.consultationFee ||
      !form.departmentId
    ) {
      toast.error("Please fill in all required fields");
      return;
    }

    setLoading(true);
    try {
      const res = await api.post("/auth/register/doctor", form);
      toast.success("Registration submitted!");
      navigate("/verify-otp", { state: { userId: res.data.userId } });
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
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

        <div className="relative z-10 w-full max-w-xl overflow-y-auto max-h-[90vh] pr-2">
          {/* CARD */}
          <div className="bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-gray-200 p-8">
            {/* HEADER */}
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-gray-900">
                Doctor Registration
              </h1>
              <p className="text-gray-500 text-sm">
                Fill details. Admin approval required before activation.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* PERSONAL */}
              <div>
                <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                  Personal Information
                </h2>

                <div className="grid md:grid-cols-2 gap-4">
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Full Name"
                    className="input-style"
                  />

                  <input
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="Email"
                    className="input-style"
                  />

                  <input
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="Phone"
                    className="input-style"
                  />

                  {/* PASSWORD */}
                  <div className="relative">
                    <input
                      name="password"
                      type={showPass ? "text" : "password"}
                      value={form.password}
                      onChange={handleChange}
                      placeholder="Password"
                      className="input-style pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass(!showPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                    >
                      {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>
              </div>

              {/* PROFESSIONAL */}
              <div>
                <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                  Professional Information
                </h2>

                <div className="grid md:grid-cols-2 gap-4">
                  <select
                    name="departmentId"
                    value={form.departmentId}
                    onChange={handleChange}
                    className="input-style"
                  >
                    <option value="">Select Department</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>

                  <input
                    name="specialization"
                    value={form.specialization}
                    onChange={handleChange}
                    placeholder="Specialization"
                    className="input-style"
                  />

                  <input
                    name="qualification"
                    value={form.qualification}
                    onChange={handleChange}
                    placeholder="Qualification"
                    className="input-style"
                  />

                  <input
                    name="experienceYears"
                    type="number"
                    value={form.experienceYears}
                    onChange={handleChange}
                    placeholder="Experience"
                    className="input-style"
                  />

                  <input
                    name="consultationFee"
                    type="number"
                    value={form.consultationFee}
                    onChange={handleChange}
                    placeholder="Consultation Fee"
                    className="input-style"
                  />
                </div>

                {/* BIO */}
                <textarea
                  name="bio"
                  value={form.bio}
                  onChange={handleChange}
                  placeholder="Bio"
                  rows={3}
                  className="input-style mt-4"
                />
              </div>

              {/* BUTTON */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-blue-600 to-teal-600 
            hover:from-blue-700 hover:to-teal-700 
            text-white py-3 rounded-xl font-semibold 
            transition-all hover:shadow-lg hover:shadow-teal-400/40"
              >
                {loading ? "Submitting..." : "Submit Registration"}
              </button>
            </form>

            {/* FOOTER */}
            <p className="text-center text-gray-500 text-sm mt-6">
              Already registered?{" "}
              <Link to="/login" className="text-teal-600 hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RegisterDoctor;
