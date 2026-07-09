import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Building2,
  Users,
  UserCheck,
  LayoutDashboard,
  LogOut,
  Plus,
  CheckCircle,
  XCircle,
  Loader2,
  TrendingUp,
  FlaskConical,
  Clock,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import toast from "react-hot-toast";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

// types for this page
interface DailyAppointment {
  date: string;
  count: number;
}

interface Stats {
  totalPatients: number;
  totalDoctors: number;
  pendingDoctors: number;
  totalDepartments: number;
  appointmentsToday: number;
  appointmentsThisWeek: number;
  dailyAppointments: DailyAppointment[];
  pendingLabTests: number;
  revenue: {
    total: number;
    appointment: number;
    lab: number;
  };
}

interface Doctor {
  id: string;
  specialization: string;
  qualification: string;
  experienceYears: number;
  consultationFee: number;
  approvalStatus: string;
  createdAt: string;
  user: {
    id: string;
    name: string;
    email: string;
    phone: string;
  };
  department: {
    id: string;
    name: string;
  };
}

interface Department {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
}

function AdminDashboard() {
  // which tab is active
  const [activeTab, setActiveTab] = useState("overview");

  // data states
  const [stats, setStats] = useState<Stats | null>(null);
  const [pendingDocs, setPendingDocs] = useState<Doctor[]>([]);
  const [allDoctors, setAllDoctors] = useState<Doctor[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);

  // loading states
  const [loadingStats, setLoadingStats] = useState(false);
  const [loadingDocs, setLoadingDocs] = useState(false);
  const [loadingDepts, setLoadingDepts] = useState(false);

  // new department form
  const [deptForm, setDeptForm] = useState({ name: "", description: "" });
  const [savingDept, setSavingDept] = useState(false);

  // action loading (approve/block)
  const [actionId, setActionId] = useState<string | null>(null);

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // load data when tab changes
  useEffect(() => {
    if (activeTab === "overview") loadStats();
    if (activeTab === "pending") loadPendingDoctors();
    if (activeTab === "doctors") loadAllDoctors();
    if (activeTab === "departments") loadDepartments();
  }, [activeTab]);

  async function loadStats() {
    setLoadingStats(true);
    try {
      const res = await api.get("/admin/stats");
      setStats(res.data.stats);
    } catch {
      toast.error("Could not load stats");
    } finally {
      setLoadingStats(false);
    }
  }

  async function loadPendingDoctors() {
    setLoadingDocs(true);
    try {
      const res = await api.get("/admin/doctors/pending");
      setPendingDocs(res.data.doctors);
    } catch {
      toast.error("Could not load pending doctors");
    } finally {
      setLoadingDocs(false);
    }
  }

  async function loadAllDoctors() {
    setLoadingDocs(true);
    try {
      const res = await api.get("/admin/doctors");
      setAllDoctors(res.data.doctors);
    } catch {
      toast.error("Could not load doctors");
    } finally {
      setLoadingDocs(false);
    }
  }

  async function loadDepartments() {
    setLoadingDepts(true);
    try {
      const res = await api.get("/admin/departments");
      setDepartments(res.data.departments);
    } catch {
      toast.error("Could not load departments");
    } finally {
      setLoadingDepts(false);
    }
  }

  async function approveDoctor(doctorId: string) {
    setActionId(doctorId);
    try {
      await api.patch(`/admin/doctors/${doctorId}/approve`);
      toast.success("Doctor approved successfully");
      loadPendingDoctors();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to approve");
    } finally {
      setActionId(null);
    }
  }

  async function blockDoctor(doctorId: string) {
    setActionId(doctorId);
    try {
      await api.patch(`/admin/doctors/${doctorId}/block`, {
        reason: "Account blocked by admin",
      });
      toast.success("Doctor blocked");
      loadPendingDoctors();
      loadAllDoctors();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to block");
    } finally {
      setActionId(null);
    }
  }

  async function createDepartment(e: React.FormEvent) {
    e.preventDefault();
    if (!deptForm.name) {
      toast.error("Department name is required");
      return;
    }
    setSavingDept(true);
    try {
      await api.post("/admin/departments", deptForm);
      toast.success("Department created!");
      setDeptForm({ name: "", description: "" });
      loadDepartments();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to create department");
    } finally {
      setSavingDept(false);
    }
  }

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  const sidebarItems = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "pending", label: "Pending Doctors", icon: Clock },
    { id: "doctors", label: "All Doctors", icon: UserCheck },
    { id: "departments", label: "Departments", icon: Building2 },
    { id: "users", label: "Users", icon: Users },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* sidebar */}
      <aside className="w-64 bg-[#0a1628] flex flex-col flex-shrink-0">
        {/* logo */}
        <div className="p-6 border-b border-white/10">
          <img src="/Logo.png" alt="MediCore" className="h-8 object-contain" />
        </div>

        {/* admin info */}
        <div className="p-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-teal-500 rounded-xl flex items-center justify-center">
              <span className="text-white text-sm font-bold">
                {user?.name.charAt(0)}
              </span>
            </div>
            <div>
              <p className="text-white text-sm font-medium">{user?.name}</p>
              <p className="text-white/40 text-xs">Administrator</p>
            </div>
          </div>
        </div>

        {/* nav items */}
        <nav className="flex-1 p-4 space-y-1">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                activeTab === item.id
                  ? "bg-white/15 text-white"
                  : "text-white/50 hover:text-white hover:bg-white/8"
              }`}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
              {/* show count badge for pending doctors */}
              {item.id === "pending" && pendingDocs.length > 0 && (
                <span className="ml-auto bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {pendingDocs.length}
                </span>
              )}
            </button>
          ))}
        </nav>

        {/* logout */}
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

      {/* main content */}
      <main className="flex-1 overflow-auto">
        {/* top bar */}
        <div className="bg-white border-b border-gray-100 px-8 py-5">
          <h1 className="text-xl font-bold text-gray-900">
            {sidebarItems.find((i) => i.id === activeTab)?.label || "Dashboard"}
          </h1>
        </div>

        <div className="p-8">
          {/* OVERVIEW TAB */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              {loadingStats ? (
                <div className="flex items-center justify-center py-20">
                  <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
                </div>
              ) : stats ? (
                <>
                  {/* stat cards */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
                    {[
                      {
                        label: "Total Patients",
                        value: stats.totalPatients,
                        icon: Users,
                        color: "text-blue-600",
                        bg: "bg-blue-50",
                      },
                      {
                        label: "Total Doctors",
                        value: stats.totalDoctors,
                        icon: UserCheck,
                        color: "text-teal-600",
                        bg: "bg-teal-50",
                      },
                      {
                        label: "Pending Approvals",
                        value: stats.pendingDoctors,
                        icon: Clock,
                        color: "text-amber-600",
                        bg: "bg-amber-50",
                      },
                      {
                        label: "Departments",
                        value: stats.totalDepartments,
                        icon: Building2,
                        color: "text-purple-600",
                        bg: "bg-purple-50",
                      },
                      {
                        label: "Appointments Today",
                        value: stats.appointmentsToday,
                        icon: LayoutDashboard,
                        color: "text-green-600",
                        bg: "bg-green-50",
                      },
                      {
                        label: "This Week",
                        value: stats.appointmentsThisWeek,
                        icon: TrendingUp,
                        color: "text-indigo-600",
                        bg: "bg-indigo-50",
                      },
                      {
                        label: "Pending Lab Tests",
                        value: stats.pendingLabTests,
                        icon: FlaskConical,
                        color: "text-rose-600",
                        bg: "bg-rose-50",
                      },
                      {
                        label: "Revenue This Week",
                        value: `₹${stats.revenue.total}`,
                        icon: TrendingUp,
                        color: "text-emerald-600",
                        bg: "bg-emerald-50",
                      },
                    ].map((card) => (
                      <div
                        key={card.label}
                        className="bg-white rounded-2xl p-6 border border-gray-100 flex items-center gap-4"
                      >
                        <div
                          className={`w-12 h-12 ${card.bg} rounded-xl flex items-center justify-center`}
                        >
                          <card.icon className={`w-6 h-6 ${card.color}`} />
                        </div>
                        <div>
                          <p className="text-2xl font-bold text-gray-900">
                            {card.value}
                          </p>
                          <p className="text-gray-500 text-sm">{card.label}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* charts row */}
                  <div className="grid lg:grid-cols-2 gap-6">
                    {/* appointments this week bar chart */}
                    <div className="bg-white rounded-2xl border border-gray-100 p-6">
                      <h3 className="font-semibold text-gray-900 mb-6">
                        Appointments This Week
                      </h3>
                      {stats.dailyAppointments &&
                      stats.dailyAppointments.length > 0 ? (
                        <ResponsiveContainer width="100%" height={220}>
                          <BarChart data={stats.dailyAppointments}>
                            <CartesianGrid
                              strokeDasharray="3 3"
                              stroke="#f0f0f0"
                            />
                            <XAxis
                              dataKey="date"
                              tick={{ fontSize: 12, fill: "#9ca3af" }}
                              tickFormatter={(val) => {
                                const d = new Date(val);
                                return d.toLocaleDateString("en-IN", {
                                  weekday: "short",
                                });
                              }}
                            />
                            <YAxis tick={{ fontSize: 12, fill: "#9ca3af" }} />
                            <Tooltip
                              contentStyle={{
                                borderRadius: "12px",
                                border: "none",
                                boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
                              }}
                              labelFormatter={(val) =>
                                new Date(val).toLocaleDateString("en-IN", {
                                  dateStyle: "medium",
                                })
                              }
                            />
                            <Bar
                              dataKey="count"
                              fill="#0d9488"
                              radius={[6, 6, 0, 0]}
                              name="Appointments"
                            />
                          </BarChart>
                        </ResponsiveContainer>
                      ) : (
                        <div className="h-56 flex items-center justify-center text-gray-400 text-sm">
                          No appointment data this week
                        </div>
                      )}
                    </div>

                    {/* revenue pie chart */}
                    <div className="bg-white rounded-2xl border border-gray-100 p-6">
                      <h3 className="font-semibold text-gray-900 mb-6">
                        Revenue Breakdown
                      </h3>
                      {stats.revenue.total > 0 ? (
                        <>
                          <ResponsiveContainer width="100%" height={220}>
                            <PieChart>
                              <Pie
                                data={[
                                  {
                                    name: "Appointments",
                                    value: stats.revenue.appointment,
                                  },
                                  {
                                    name: "Lab Tests",
                                    value: stats.revenue.lab,
                                  },
                                ]}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={90}
                                paddingAngle={4}
                                dataKey="value"
                              >
                                <Cell fill="#0d9488" />
                                <Cell fill="#2563eb" />
                              </Pie>
                              <Tooltip
                                formatter={(val: any) => [`₹${val}`, ""]}
                                contentStyle={{
                                  borderRadius: "12px",
                                  border: "none",
                                  boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
                                }}
                              />
                              <Legend />
                            </PieChart>
                          </ResponsiveContainer>
                          <div className="flex justify-center gap-8 mt-2">
                            <div className="text-center">
                              <p className="text-teal-600 font-bold text-lg">
                                ₹{stats.revenue.appointment}
                              </p>
                              <p className="text-gray-400 text-xs">
                                Appointments
                              </p>
                            </div>
                            <div className="text-center">
                              <p className="text-blue-600 font-bold text-lg">
                                ₹{stats.revenue.lab}
                              </p>
                              <p className="text-gray-400 text-xs">Lab Tests</p>
                            </div>
                            <div className="text-center">
                              <p className="text-gray-900 font-bold text-lg">
                                ₹{stats.revenue.total}
                              </p>
                              <p className="text-gray-400 text-xs">Total</p>
                            </div>
                          </div>
                        </>
                      ) : (
                        <div className="h-56 flex items-center justify-center text-gray-400 text-sm">
                          No revenue data yet
                        </div>
                      )}
                    </div>
                  </div>

                  {/* hospital overview bar chart */}
                  <div className="bg-white rounded-2xl border border-gray-100 p-6">
                    <h3 className="font-semibold text-gray-900 mb-6">
                      Hospital Overview
                    </h3>
                    <ResponsiveContainer width="100%" height={200}>
                      <BarChart
                        data={[
                          { name: "Patients", value: stats.totalPatients },
                          { name: "Doctors", value: stats.totalDoctors },
                          {
                            name: "Departments",
                            value: stats.totalDepartments,
                          },
                          {
                            name: "Appts Today",
                            value: stats.appointmentsToday,
                          },
                          {
                            name: "This Week",
                            value: stats.appointmentsThisWeek,
                          },
                          { name: "Lab Pending", value: stats.pendingLabTests },
                        ]}
                        layout="vertical"
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="#f0f0f0"
                          horizontal={false}
                        />
                        <XAxis
                          type="number"
                          tick={{ fontSize: 12, fill: "#9ca3af" }}
                        />
                        <YAxis
                          type="category"
                          dataKey="name"
                          tick={{ fontSize: 12, fill: "#6b7280" }}
                          width={90}
                        />
                        <Tooltip
                          contentStyle={{
                            borderRadius: "12px",
                            border: "none",
                            boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
                          }}
                        />
                        <Bar
                          dataKey="value"
                          fill="#2563eb"
                          radius={[0, 6, 6, 0]}
                          name="Count"
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </>
              ) : null}
            </div>
          )}

          {/* PENDING DOCTORS TAB */}
          {activeTab === "pending" && (
            <div>
              {loadingDocs ? (
                <div className="flex items-center justify-center py-20">
                  <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
                </div>
              ) : pendingDocs.length === 0 ? (
                <div className="text-center py-20">
                  <CheckCircle className="w-12 h-12 text-teal-400 mx-auto mb-3" />
                  <p className="text-gray-500">No pending doctor approvals</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {pendingDocs.map((doc) => (
                    <div
                      key={doc.id}
                      className="bg-white rounded-2xl border border-gray-100 p-6"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4">
                          {/* avatar */}
                          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-teal-500 rounded-xl flex items-center justify-center flex-shrink-0">
                            <span className="text-white font-bold">
                              {doc.user.name.charAt(0)}
                            </span>
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-900">
                              {doc.user.name}
                            </h3>
                            <p className="text-teal-600 text-sm">
                              {doc.specialization}
                            </p>
                            <p className="text-gray-400 text-sm">
                              {doc.user.email}
                            </p>
                            <div className="flex flex-wrap gap-3 mt-2">
                              <span className="text-xs bg-gray-100 text-gray-600 px-2.5 py-1 rounded-lg">
                                {doc.department?.name}
                              </span>
                              <span className="text-xs bg-gray-100 text-gray-600 px-2.5 py-1 rounded-lg">
                                {doc.qualification}
                              </span>
                              <span className="text-xs bg-gray-100 text-gray-600 px-2.5 py-1 rounded-lg">
                                {doc.experienceYears} yrs exp
                              </span>
                              <span className="text-xs bg-gray-100 text-gray-600 px-2.5 py-1 rounded-lg">
                                ₹{doc.consultationFee} fee
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* action buttons */}
                        <div className="flex gap-2 flex-shrink-0">
                          <button
                            onClick={() => approveDoctor(doc.id)}
                            disabled={actionId === doc.id}
                            className="flex items-center gap-1.5 bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-xl text-sm font-medium transition-all disabled:opacity-60"
                          >
                            {actionId === doc.id ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <CheckCircle className="w-4 h-4" />
                            )}
                            Approve
                          </button>
                          <button
                            onClick={() => blockDoctor(doc.id)}
                            disabled={actionId === doc.id}
                            className="flex items-center gap-1.5 bg-red-50 hover:bg-red-100 text-red-600 px-4 py-2 rounded-xl text-sm font-medium transition-all disabled:opacity-60"
                          >
                            <XCircle className="w-4 h-4" />
                            Block
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ALL DOCTORS TAB */}
          {activeTab === "doctors" && (
            <div>
              {loadingDocs ? (
                <div className="flex items-center justify-center py-20">
                  <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-100">
                      <tr>
                        <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                          Doctor
                        </th>
                        <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                          Department
                        </th>
                        <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                          Experience
                        </th>
                        <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                          Fee
                        </th>
                        <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                        <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {allDoctors.map((doc) => (
                        <tr
                          key={doc.id}
                          className="hover:bg-gray-50 transition-colors"
                        >
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-teal-500 rounded-xl flex items-center justify-center">
                                <span className="text-white text-sm font-bold">
                                  {doc.user.name.charAt(0)}
                                </span>
                              </div>
                              <div>
                                <p className="font-medium text-gray-900 text-sm">
                                  {doc.user.name}
                                </p>
                                <p className="text-gray-400 text-xs">
                                  {doc.user.email}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-gray-600 text-sm">
                            {doc.department?.name}
                          </td>
                          <td className="px-6 py-4 text-gray-600 text-sm">
                            {doc.experienceYears} yrs
                          </td>
                          <td className="px-6 py-4 text-gray-600 text-sm">
                            ₹{doc.consultationFee}
                          </td>
                          <td className="px-6 py-4">
                            <span
                              className={`inline-flex px-2.5 py-1 rounded-lg text-xs font-medium ${
                                doc.approvalStatus === "APPROVED"
                                  ? "bg-teal-50 text-teal-700"
                                  : doc.approvalStatus === "PENDING"
                                    ? "bg-amber-50 text-amber-700"
                                    : "bg-red-50 text-red-700"
                              }`}
                            >
                              {doc.approvalStatus}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            {doc.approvalStatus === "APPROVED" ? (
                              <button
                                onClick={() => blockDoctor(doc.id)}
                                disabled={actionId === doc.id}
                                className="text-red-500 hover:text-red-700 text-sm font-medium transition-colors"
                              >
                                Block
                              </button>
                            ) : doc.approvalStatus === "PENDING" ? (
                              <button
                                onClick={() => approveDoctor(doc.id)}
                                disabled={actionId === doc.id}
                                className="text-teal-600 hover:text-teal-800 text-sm font-medium transition-colors"
                              >
                                Approve
                              </button>
                            ) : (
                              <span className="text-gray-400 text-sm">
                                Blocked
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {allDoctors.length === 0 && (
                    <div className="text-center py-12 text-gray-400">
                      No doctors registered yet
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* DEPARTMENTS TAB */}
          {activeTab === "departments" && (
            <div className="space-y-6">
              {/* create department form */}
              <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Plus className="w-5 h-5 text-teal-600" />
                  Create New Department
                </h2>
                <form onSubmit={createDepartment} className="flex gap-3">
                  <input
                    value={deptForm.name}
                    onChange={(e) =>
                      setDeptForm({ ...deptForm, name: e.target.value })
                    }
                    placeholder="Department name (e.g. Cardiology)"
                    className="flex-1 px-4 py-3 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  />
                  <input
                    value={deptForm.description}
                    onChange={(e) =>
                      setDeptForm({ ...deptForm, description: e.target.value })
                    }
                    placeholder="Description (optional)"
                    className="flex-1 px-4 py-3 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  />
                  <button
                    type="submit"
                    disabled={savingDept}
                    className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 rounded-xl font-medium transition-all disabled:opacity-60"
                  >
                    {savingDept ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Plus className="w-4 h-4" />
                    )}
                    Create
                  </button>
                </form>
              </div>

              {/* departments list */}
              {loadingDepts ? (
                <div className="flex items-center justify-center py-20">
                  <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {departments.map((dept) => (
                    <div
                      key={dept.id}
                      className="bg-white rounded-2xl border border-gray-100 p-5"
                    >
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 bg-teal-50 rounded-xl flex items-center justify-center">
                          <Building2 className="w-5 h-5 text-teal-600" />
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">
                            {dept.name}
                          </p>
                          <span
                            className={`text-xs font-medium ${dept.isActive ? "text-teal-600" : "text-red-500"}`}
                          >
                            {dept.isActive ? "Active" : "Inactive"}
                          </span>
                        </div>
                      </div>
                      {dept.description && (
                        <p className="text-gray-400 text-sm mt-2">
                          {dept.description}
                        </p>
                      )}
                    </div>
                  ))}

                  {departments.length === 0 && (
                    <div className="col-span-3 text-center py-12 text-gray-400">
                      No departments yet. Create one above.
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* USERS TAB */}
          {activeTab === "users" && <UsersTab />}
        </div>
      </main>
    </div>
  );
}

function UsersTab() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");

  useEffect(() => {
    loadUsers();
  }, []);

  async function loadUsers() {
    setLoading(true);
    try {
      const res = await api.get("/admin/users");
      setUsers(res.data.users);
    } catch {
      toast.error("Could not load users");
    } finally {
      setLoading(false);
    }
  }

  async function deactivateUser(userId: string) {
    try {
      await api.patch(`/admin/users/${userId}/deactivate`);
      toast.success("User deactivated");
      loadUsers();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed");
    }
  }

  async function activateUser(userId: string) {
    try {
      await api.patch(`/admin/users/${userId}/activate`);
      toast.success("User activated");
      loadUsers();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed");
    }
  }

  // filter users based on search and role
  const filtered = users.filter((u) => {
    const matchSearch =
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase());
    const matchRole = role ? u.role === role : true;
    return matchSearch && matchRole;
  });

  return (
    <div className="space-y-5">
      {/* filters */}
      <div className="flex gap-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or email..."
          className="flex-1 px-4 py-3 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
        />
        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="px-4 py-3 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white"
        >
          <option value="">All Roles</option>
          <option value="PATIENT">Patient</option>
          <option value="DOCTOR">Doctor</option>
          <option value="ADMIN">Admin</option>
        </select>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  User
                </th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Role
                </th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Joined
                </th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map((u) => (
                <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-gray-100 rounded-xl flex items-center justify-center">
                        <span className="text-gray-600 text-sm font-bold">
                          {u.name.charAt(0)}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 text-sm">
                          {u.name}
                        </p>
                        <p className="text-gray-400 text-xs">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`text-xs font-medium px-2.5 py-1 rounded-lg ${
                        u.role === "ADMIN"
                          ? "bg-purple-50 text-purple-700"
                          : u.role === "DOCTOR"
                            ? "bg-blue-50 text-blue-700"
                            : "bg-teal-50 text-teal-700"
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`text-xs font-medium px-2.5 py-1 rounded-lg ${
                        u.isActive
                          ? "bg-green-50 text-green-700"
                          : "bg-red-50 text-red-700"
                      }`}
                    >
                      {u.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-500 text-sm">
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4">
                    {u.role !== "ADMIN" &&
                      (u.isActive ? (
                        <button
                          onClick={() => deactivateUser(u.id)}
                          className="text-red-500 hover:text-red-700 text-sm font-medium"
                        >
                          Deactivate
                        </button>
                      ) : (
                        <button
                          onClick={() => activateUser(u.id)}
                          className="text-teal-600 hover:text-teal-800 text-sm font-medium"
                        >
                          Activate
                        </button>
                      ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filtered.length === 0 && (
            <div className="text-center py-12 text-gray-400">
              No users found
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
