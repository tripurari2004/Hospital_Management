import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  Star,
  ArrowRight,
  LogOut,
  LayoutDashboard,
  User,
  Loader2,
  ChevronLeft,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

interface Department {
  id: string;
  name: string;
}

interface Doctor {
  id: string;
  specialization: string;
  qualification: string;
  experienceYears: number;
  consultationFee: number;
  bio?: string;
  averageRating?: number;
  totalReviews?: number;
  user: {
    name: string;
    email: string;
  };
  department: {
    id: string;
    name: string;
  };
}

function DoctorSearch() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(false);

  // filters
  const [keyword, setKeyword] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [order, setOrder] = useState("DESC");

  // pagination
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // load departments on mount
  useEffect(() => {
    async function loadDepartments() {
      try {
        const res = await api.get("/admin/departments");
        setDepartments(res.data.departments);
      } catch {
        // ignore
      }
    }
    loadDepartments();
  }, []);

  // load doctors when filters change
  useEffect(() => {
    async function loadDoctors() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (keyword) params.append("keyword", keyword);
        if (departmentId) params.append("departmentId", departmentId);
        params.append("sortBy", sortBy);
        params.append("order", order);
        params.append("page", String(page));
        params.append("limit", "9");

        const res = await api.get(`/doctors?${params.toString()}`);
        setDoctors(res.data.doctors);
        setTotalPages(res.data.pagination.totalPages);
      } catch {
        toast.error("Could not load doctors");
      } finally {
        setLoading(false);
      }
    }

    loadDoctors();
  }, [keyword, departmentId, sortBy, order, page]);

  // reset page when filters change
  function handleKeywordChange(value: string) {
    setKeyword(value);
    setPage(1);
  }

  function handleDeptChange(value: string) {
    setDepartmentId(value);
    setPage(1);
  }

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* sidebar */}
      <aside className="w-64 bg-[#0a1628] flex flex-col flex-shrink-0">
        <div className="p-6 border-b border-white/10">
          <img src="/Logo.png" alt="MediCore" className="h-8 object-contain" />
        </div>

        <div className="p-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-teal-500 rounded-xl flex items-center justify-center">
              <User className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="text-white text-sm font-medium">{user?.name}</p>
              <p className="text-white/40 text-xs">Patient</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          <Link
            to="/patient/dashboard"
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-white/50 hover:text-white hover:bg-white/8 text-sm font-medium transition-all"
          >
            <LayoutDashboard className="w-4 h-4" />
            Dashboard
          </Link>
          <div className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-white/15 text-white text-sm font-medium">
            <Search className="w-4 h-4" />
            Find Doctors
          </div>
        </nav>

        <div className="p-4 border-t border-white/10">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 text-sm font-medium transition-all"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>
      </aside>

      {/* main */}
      <main className="flex-1 overflow-auto">
        {/* top bar */}
        <div className="bg-white border-b border-gray-100 px-8 py-5 flex items-center gap-4">
          <Link
            to="/patient/dashboard"
            className="flex items-center gap-1 text-gray-400 hover:text-gray-600 text-sm"
          >
            <ChevronLeft className="w-4 h-4" />
            Dashboard
          </Link>
          <span className="text-gray-300">/</span>
          <h1 className="text-xl font-bold text-gray-900">Find a Doctor</h1>
        </div>

        <div className="p-8">
          {/* search and filters */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-6">
            <div className="grid md:grid-cols-4 gap-4">
              {/* keyword search */}
              <div className="relative md:col-span-2">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  value={keyword}
                  onChange={(e) => handleKeywordChange(e.target.value)}
                  placeholder="Search by name or specialization..."
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                />
              </div>

              {/* department filter */}
              <select
                value={departmentId}
                onChange={(e) => handleDeptChange(e.target.value)}
                className="px-4 py-3 border border-gray-200 rounded-xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white"
              >
                <option value="">All Departments</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>

              {/* sort */}
              <select
                value={`${sortBy}-${order}`}
                onChange={(e) => {
                  const [s, o] = e.target.value.split("-");
                  setSortBy(s);
                  setOrder(o);
                  setPage(1);
                }}
                className="px-4 py-3 border border-gray-200 rounded-xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white"
              >
                <option value="createdAt-DESC">Newest First</option>
                <option value="consultationFee-ASC">Fee: Low to High</option>
                <option value="consultationFee-DESC">Fee: High to Low</option>
                <option value="experienceYears-DESC">Most Experienced</option>
              </select>
            </div>
          </div>

          {/* results */}
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
            </div>
          ) : doctors.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
              <Search className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 font-medium">No doctors found</p>
              <p className="text-gray-400 text-sm mt-1">
                Try a different search or filter
              </p>
            </div>
          ) : (
            <>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 mb-6">
                {doctors.map((doc) => (
                  <DoctorCard key={doc.id} doctor={doc} />
                ))}
              </div>

              {/* pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:border-teal-300 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                  >
                    Previous
                  </button>
                  <span className="text-gray-500 text-sm">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:border-teal-300 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}

// single doctor card
function DoctorCard({ doctor }: { doctor: Doctor }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-lg transition-shadow">
      {/* colored header */}
      <div className="h-24 bg-gradient-to-br from-blue-500 to-teal-600 flex items-center justify-center relative">
        <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
          <span className="text-white text-2xl font-bold">
            {doctor.user.name.charAt(0)}
          </span>
        </div>
      </div>

      <div className="p-5">
        <h3 className="font-semibold text-gray-900">Dr. {doctor.user.name}</h3>
        <p className="text-teal-600 text-sm font-medium mt-0.5">
          {doctor.specialization}
        </p>
        <p className="text-gray-400 text-xs mt-1">{doctor.department.name}</p>
        <p className="text-gray-400 text-xs">{doctor.qualification}</p>

        <div className="flex items-center justify-between mt-3 mb-4">
          <div className="flex items-center gap-1">
            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
            <span className="text-gray-700 text-sm font-medium">
              {doctor.averageRating?.toFixed(1) || "New"}
            </span>
            {(doctor.totalReviews || 0) > 0 && (
              <span className="text-gray-400 text-xs">
                ({doctor.totalReviews})
              </span>
            )}
          </div>
          <span className="text-gray-500 text-sm">
            {doctor.experienceYears} yrs exp
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-gray-900 font-bold">
            ₹{doctor.consultationFee}
          </span>
          <Link
            to={`/patient/book/${doctor.id}`}
            className="flex items-center gap-1.5 bg-gradient-to-r from-blue-600 to-teal-600 hover:from-blue-700 hover:to-teal-700 text-white px-4 py-2 rounded-xl text-sm font-medium transition-all"
          >
            Book <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default DoctorSearch;
