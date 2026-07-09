import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Calendar,
  FileText,
  Bell,
  LogOut,
  User,
  Loader2,
  CheckCircle,
  Clock,
  ChevronRight,
  TrendingUp,
  FlaskConical,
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

interface Appointment {
  id: string;
  appointmentDate: string;
  timeSlot: string;
  reason?: string;
  status: string;
  patient: {
    id: string;
    name: string;
    email: string;
    phone: string;
  };
  prescription?: { id: string };
}

interface Notification {
  id: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

function DoctorDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [dashboard, setDashboard] = useState<any>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadDashboard();
    loadNotifications();
  }, []);

  async function loadDashboard() {
    setLoading(true);
    try {
      const res = await api.get("/doctors/me/dashboard");
      setDashboard(res.data.dashboard);
    } catch {
      toast.error("Could not load dashboard");
    } finally {
      setLoading(false);
    }
  }

  async function loadNotifications() {
    try {
      const res = await api.get("/notifications");
      setNotifications(res.data.notifications);
      setUnreadCount(res.data.unreadCount);
    } catch {
      // ignore
    }
  }

  async function markAllRead() {
    try {
      await api.patch("/notifications/read-all");
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch {
      // ignore
    }
  }

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  const sidebarItems = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "appointments", label: "Appointments", icon: Calendar },
    { id: "prescriptions", label: "Prescriptions", icon: FileText },
    { id: "notifications", label: "Notifications", icon: Bell },
  ];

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
              <p className="text-white/40 text-xs">Doctor</p>
            </div>
          </div>
        </div>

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
              {item.id === "notifications" && unreadCount > 0 && (
                <span className="ml-auto bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>
          ))}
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
        <div className="bg-white border-b border-gray-100 px-8 py-5">
          <h1 className="text-xl font-bold text-gray-900">
            {sidebarItems.find((i) => i.id === activeTab)?.label}
          </h1>
        </div>

        <div className="p-8">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
            </div>
          ) : (
            <>
              {/* OVERVIEW */}
              {activeTab === "overview" && dashboard && (
                <div className="space-y-6">
                  {/* stat cards */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                      {
                        label: "This Month",
                        value: dashboard.stats.totalThisMonth,
                        icon: Calendar,
                        color: "text-blue-600",
                        bg: "bg-blue-50",
                      },
                      {
                        label: "Completed",
                        value: dashboard.stats.completedTotal,
                        icon: CheckCircle,
                        color: "text-teal-600",
                        bg: "bg-teal-50",
                      },
                      {
                        label: "Completion Rate",
                        value: `${dashboard.stats.completionRate}%`,
                        icon: TrendingUp,
                        color: "text-green-600",
                        bg: "bg-green-50",
                      },
                      {
                        label: "Top Lab Test",
                        value:
                          dashboard.stats.mostSuggestedTest?.replace(
                            "_",
                            " ",
                          ) || "N/A",
                        icon: FlaskConical,
                        color: "text-purple-600",
                        bg: "bg-purple-50",
                      },
                    ].map((card) => (
                      <div
                        key={card.label}
                        className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center gap-4"
                      >
                        <div
                          className={`w-12 h-12 ${card.bg} rounded-xl flex items-center justify-center flex-shrink-0`}
                        >
                          <card.icon className={`w-6 h-6 ${card.color}`} />
                        </div>
                        <div>
                          <p className="text-xl font-bold text-gray-900">
                            {card.value}
                          </p>
                          <p className="text-gray-500 text-sm">{card.label}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* charts row */}
                  <div className="grid lg:grid-cols-2 gap-6">
                    {/* appointment status pie chart */}
                    <div className="bg-white rounded-2xl border border-gray-100 p-6">
                      <h3 className="font-semibold text-gray-900 mb-6">
                        Appointment Status Breakdown
                      </h3>
                      <ResponsiveContainer width="100%" height={220}>
                        <PieChart>
                          <Pie
                            data={[
                              {
                                name: "Completed",
                                value: dashboard.stats.completedTotal,
                              },
                              {
                                name: "This Month",
                                value: dashboard.stats.totalThisMonth,
                              },
                            ].filter((d) => d.value > 0)}
                            cx="50%"
                            cy="50%"
                            outerRadius={80}
                            paddingAngle={4}
                            dataKey="value"
                          >
                            <Cell fill="#0d9488" />
                            <Cell fill="#2563eb" />
                          </Pie>
                          <Tooltip
                            contentStyle={{
                              borderRadius: "12px",
                              border: "none",
                              boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
                            }}
                          />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>

                    {/* performance summary bar chart */}
                    <div className="bg-white rounded-2xl border border-gray-100 p-6">
                      <h3 className="font-semibold text-gray-900 mb-6">
                        Performance Summary
                      </h3>
                      <ResponsiveContainer width="100%" height={220}>
                        <BarChart
                          data={[
                            {
                              name: "This Month",
                              value: dashboard.stats.totalThisMonth,
                            },
                            {
                              name: "Completed",
                              value: dashboard.stats.completedTotal,
                            },
                            {
                              name: "Rate (%)",
                              value: dashboard.stats.completionRate,
                            },
                          ]}
                        >
                          <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="#f0f0f0"
                          />
                          <XAxis
                            dataKey="name"
                            tick={{ fontSize: 12, fill: "#9ca3af" }}
                          />
                          <YAxis tick={{ fontSize: 12, fill: "#9ca3af" }} />
                          <Tooltip
                            contentStyle={{
                              borderRadius: "12px",
                              border: "none",
                              boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
                            }}
                          />
                          <Bar
                            dataKey="value"
                            radius={[6, 6, 0, 0]}
                            name="Value"
                          >
                            <Cell fill="#0d9488" />
                            <Cell fill="#2563eb" />
                            <Cell fill="#7c3aed" />
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* today's queue */}
                  <div className="bg-white rounded-2xl border border-gray-100 p-6">
                    <div className="flex items-center justify-between mb-5">
                      <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                        <Clock className="w-5 h-5 text-teal-600" />
                        Today's Appointments
                      </h2>
                      <button
                        onClick={() => setActiveTab("appointments")}
                        className="text-teal-600 text-sm font-medium flex items-center gap-1"
                      >
                        View all <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>

                    {dashboard.todayAppointments.length === 0 ? (
                      <div className="text-center py-8">
                        <Calendar className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-400 text-sm">
                          No appointments today
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {dashboard.todayAppointments.map(
                          (appt: Appointment) => (
                            <AppointmentRow
                              key={appt.id}
                              appt={appt}
                              onUpdate={loadDashboard}
                            />
                          ),
                        )}
                      </div>
                    )}
                  </div>

                  {/* pending prescriptions*/}
                  {dashboard.pendingPrescriptions.length > 0 && (
                    <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6">
                      <h2 className="font-semibold text-amber-800 mb-4 flex items-center gap-2">
                        <FileText className="w-5 h-5" />
                        Prescriptions Pending —{" "}
                        {dashboard.pendingPrescriptions.length} appointment(s)
                      </h2>
                      <div className="space-y-3">
                        {dashboard.pendingPrescriptions.map(
                          (appt: Appointment) => (
                            <div
                              key={appt.id}
                              className="flex items-center justify-between bg-white rounded-xl p-4"
                            >
                              <div>
                                <p className="font-medium text-gray-900 text-sm">
                                  {appt.patient.name}
                                </p>
                                <p className="text-gray-400 text-xs">
                                  {appt.appointmentDate} at {appt.timeSlot}
                                </p>
                              </div>
                              <Link
                                to={`/doctor/prescriptions/${appt.id}`}
                                className="bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-xl text-xs font-semibold transition-all"
                              >
                                Write Prescription
                              </Link>
                            </div>
                          ),
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* APPOINTMENTS TAB */}
              {activeTab === "appointments" && (
                <DoctorAppointmentsTab onUpdate={loadDashboard} />
              )}

              {/* PRESCRIPTIONS TAB */}
              {activeTab === "prescriptions" && <DoctorPrescriptionsTab />}

              {/* NOTIFICATIONS TAB */}
              {activeTab === "notifications" && (
                <DoctorNotificationsTab
                  notifications={notifications}
                  onMarkAllRead={markAllRead}
                  onReload={loadNotifications}
                />
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}

//single appointment row with mark complete / no-show
function AppointmentRow({
  appt,
  onUpdate,
}: {
  appt: Appointment;
  onUpdate: () => void;
}) {
  const [acting, setActing] = useState(false);

  async function markComplete() {
    setActing(true);
    try {
      await api.patch(`/doctors/me/appointments/${appt.id}/complete`);
      toast.success("Appointment marked as completed");
      onUpdate();
    } catch (err: any) {
      // log to see actual backend error
      console.error("Complete error:", err.response?.data);
      toast.error(err.response?.data?.message || "Failed");
    } finally {
      setActing(false);
    }
  }

  async function markNoShow() {
    setActing(true);
    try {
      await api.patch(`/doctors/me/appointments/${appt.id}/no-show`);
      toast.success("Marked as no-show");
      onUpdate();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed");
    } finally {
      setActing(false);
    }
  }

  return (
    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
          <User className="w-5 h-5 text-blue-600" />
        </div>
        <div>
          <p className="font-medium text-gray-900 text-sm">
            {appt.patient.name}
          </p>
          <p className="text-gray-400 text-xs">
            {appt.timeSlot}
            {appt.reason && ` · ${appt.reason}`}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {appt.status === "CONFIRMED" ? (
          acting ? (
            <Loader2 className="w-4 h-4 animate-spin text-teal-600" />
          ) : (
            <>
              <button
                onClick={markComplete}
                className="bg-teal-600 hover:bg-teal-700 text-white px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
              >
                Complete
              </button>
              <button
                onClick={markNoShow}
                className="bg-gray-100 hover:bg-gray-200 text-gray-600 px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
              >
                No Show
              </button>
            </>
          )
        ) : (
          <span
            className={`text-xs font-medium px-2.5 py-1 rounded-lg ${
              appt.status === "COMPLETED"
                ? "bg-teal-50 text-teal-700"
                : appt.status === "NO_SHOW"
                  ? "bg-gray-100 text-gray-500"
                  : "bg-gray-100 text-gray-500"
            }`}
          >
            {appt.status}
          </span>
        )}

        {/* write prescription button */}
        {appt.status === "COMPLETED" && !appt.prescription && (
          <Link
            to={`/doctor/prescriptions/${appt.id}`}
            className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
          >
            Prescribe
          </Link>
        )}
      </div>
    </div>
  );
}

//doctor appointments tab
function DoctorAppointmentsTab({ onUpdate }: { onUpdate?: () => void }) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState("");
  const [date, setDate] = useState("");

  useEffect(() => {
    load();
  }, [filter, date]);

  async function load() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filter) params.append("status", filter);
      if (date) params.append("date", date);
      const query = params.toString();
      const url = query
        ? `/doctors/me/appointments?${query}`
        : `/doctors/me/appointments`;
      const res = await api.get(url);
      setAppointments(res.data?.appointments || []);
    } catch (err: any) {
      const msg = err?.response?.data?.message || "Could not load appointments";
      toast.error(msg);
      console.error("Appointments error:", err?.response?.data);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="flex gap-2">
          {["", "CONFIRMED", "COMPLETED", "CANCELLED", "NO_SHOW"].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                filter === s
                  ? "bg-teal-600 text-white"
                  : "bg-white border border-gray-200 text-gray-600 hover:border-teal-300"
              }`}
            >
              {s || "All"}
            </button>
          ))}
        </div>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="px-4 py-2 border border-gray-200 rounded-xl text-gray-700 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
        />
        {date && (
          <button
            onClick={() => setDate("")}
            className="text-gray-400 hover:text-gray-600 text-sm"
          >
            Clear date
          </button>
        )}
      </div>

      {appointments.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
          <Calendar className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-400">No appointments found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {appointments.map((appt) => (
            <div
              key={appt.id}
              className="bg-white rounded-2xl border border-gray-100 p-5"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center flex-shrink-0">
                    <User className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">
                      {appt.patient.name}
                    </p>
                    <p className="text-gray-400 text-sm">
                      {appt.patient.email}
                    </p>
                    {appt.patient.phone && (
                      <p className="text-gray-400 text-sm">
                        {appt.patient.phone}
                      </p>
                    )}
                    <p className="text-gray-400 text-sm mt-1">
                      {appt.appointmentDate} at {appt.timeSlot}
                    </p>
                    {appt.reason && (
                      <p className="text-gray-500 text-sm mt-1">
                        Reason: {appt.reason}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <AppointmentRow appt={appt} onUpdate={load} />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

//doctor prescriptions tab
function DoctorPrescriptionsTab() {
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    try {
      const res = await api.get("/prescriptions/written");
      setPrescriptions(res.data.prescriptions);
    } catch {
      toast.error("Could not load prescriptions");
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {prescriptions.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
          <FileText className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-400">No prescriptions written yet</p>
        </div>
      ) : (
        prescriptions.map((p) => (
          <div
            key={p.id}
            className="bg-white rounded-2xl border border-gray-100 p-5"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-gray-900">{p.patient.name}</p>
                <p className="text-gray-400 text-sm">
                  {new Date(p.createdAt).toLocaleDateString()}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {p.labTestSuggested && (
                  <span className="bg-amber-50 text-amber-700 text-xs font-medium px-2.5 py-1 rounded-lg">
                    Lab Suggested
                  </span>
                )}
                <span className="bg-teal-50 text-teal-700 text-xs font-medium px-2.5 py-1 rounded-lg">
                  {p.medicines?.length || 0} medicine(s)
                </span>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

//notifications tab
function DoctorNotificationsTab({
  notifications,
  onMarkAllRead,
  onReload,
}: {
  notifications: Notification[];
  onMarkAllRead: () => void;
  onReload: () => void;
}) {
  async function markOne(id: string) {
    try {
      await api.patch(`/notifications/${id}/read`);
      onReload();
    } catch {
      // ignore
    }
  }

  return (
    <div className="space-y-3">
      {notifications.length > 0 && (
        <div className="flex justify-end">
          <button
            onClick={onMarkAllRead}
            className="text-teal-600 text-sm font-medium hover:underline"
          >
            Mark all as read
          </button>
        </div>
      )}

      {notifications.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
          <Bell className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-400">No notifications yet</p>
        </div>
      ) : (
        notifications.map((n) => (
          <div
            key={n.id}
            onClick={() => !n.isRead && markOne(n.id)}
            className={`rounded-2xl border p-5 cursor-pointer transition-all ${
              n.isRead
                ? "bg-white border-gray-100"
                : "bg-blue-50 border-blue-100"
            }`}
          >
            <div className="flex items-start justify-between">
              <div>
                <p
                  className={`font-semibold text-sm ${n.isRead ? "text-gray-700" : "text-blue-900"}`}
                >
                  {n.title}
                </p>
                <p
                  className={`text-sm mt-1 ${n.isRead ? "text-gray-400" : "text-blue-700"}`}
                >
                  {n.message}
                </p>
                <p className="text-gray-400 text-xs mt-2">
                  {new Date(n.createdAt).toLocaleString()}
                </p>
              </div>
              {!n.isRead && (
                <span className="w-2.5 h-2.5 bg-blue-500 rounded-full flex-shrink-0 mt-1" />
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export default DoctorDashboard;
