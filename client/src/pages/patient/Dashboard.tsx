import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Calendar,
  FlaskConical,
  FileText,
  Bell,
  Star,
  LogOut,
  LayoutDashboard,
  CheckCircle,
  ChevronRight,
  User,
  Loader2,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

interface Appointment {
  id: string;
  appointmentDate: string;
  timeSlot: string;
  reason: string;
  status: string;
  paymentStatus: string;
  paymentAmount: number;
  doctor: {
    specialization: string;
    user: { name: string };
  };
  department: { name: string };
}

interface Notification {
  id: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

interface PendingLab {
  id: string;
  appointmentDate: string;
  doctor: { user: { name: string } };
  prescription: {
    suggestedTestType: string;
    labTestNote: string;
  };
}

function PatientDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [pendingLabs, setPendingLabs] = useState<PendingLab[]>([]);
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
      const res = await api.get("/appointments/dashboard");
      setAppointments(res.data.dashboard.upcomingAppointments || []);
      setPendingLabs(res.data.dashboard.pendingLabActions || []);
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

  async function cancelAppointment(id: string) {
    try {
      await api.patch(`/appointments/${id}/cancel`);
      toast.success("Appointment cancelled. Refund initiated.");
      loadDashboard();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Could not cancel");
    }
  }

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  function getStatusColor(status: string) {
    if (status === "CONFIRMED") return "bg-teal-50 text-teal-700";
    if (status === "COMPLETED") return "bg-blue-50 text-blue-700";
    if (status === "CANCELLED") return "bg-red-50 text-red-700";
    if (status === "PENDING") return "bg-amber-50 text-amber-700";
    return "bg-gray-50 text-gray-700";
  }

  const sidebarItems = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "appointments", label: "My Appointments", icon: Calendar },
    { id: "labs", label: "Lab Bookings", icon: FlaskConical },
    { id: "prescriptions", label: "Prescriptions", icon: FileText },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "reviews", label: "Rate Doctors", icon: Star },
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
              <p className="text-white/40 text-xs">Patient</p>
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
              {item.id === "labs" && pendingLabs.length > 0 && (
                <span className="ml-auto bg-amber-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {pendingLabs.length}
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
        <div className="bg-white border-b border-gray-100 px-8 py-5 flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">
            {sidebarItems.find((i) => i.id === activeTab)?.label}
          </h1>
          {activeTab === "overview" && (
            <Link
              to="/patient/doctors"
              className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-teal-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold"
            >
              <Calendar className="w-4 h-4" />
              Book Appointment
            </Link>
          )}
        </div>

        <div className="p-8">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
            </div>
          ) : (
            <>
              {/* OVERVIEW */}
              {activeTab === "overview" && (
                <div className="space-y-6">
                  {/* summary cards */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                      {
                        label: "Upcoming",
                        value: appointments.length,
                        icon: Calendar,
                        color: "text-blue-600",
                        bg: "bg-blue-50",
                      },
                      {
                        label: "Pending Labs",
                        value: pendingLabs.length,
                        icon: FlaskConical,
                        color: "text-amber-600",
                        bg: "bg-amber-50",
                      },
                      {
                        label: "Notifications",
                        value: unreadCount,
                        icon: Bell,
                        color: "text-teal-600",
                        bg: "bg-teal-50",
                      },
                      {
                        label: "Total Visits",
                        value: appointments.length,
                        icon: CheckCircle,
                        color: "text-purple-600",
                        bg: "bg-purple-50",
                      },
                    ].map((card) => (
                      <div
                        key={card.label}
                        className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center gap-4"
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

                  {/* upcoming appointments */}
                  <div className="bg-white rounded-2xl border border-gray-100 p-6">
                    <div className="flex items-center justify-between mb-5">
                      <h2 className="font-semibold text-gray-900">
                        Upcoming Appointments
                      </h2>
                      <button
                        onClick={() => setActiveTab("appointments")}
                        className="text-teal-600 text-sm font-medium flex items-center gap-1"
                      >
                        View all <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>

                    {appointments.length === 0 ? (
                      <div className="text-center py-8">
                        <Calendar className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-400 text-sm">
                          No upcoming appointments
                        </p>
                        <Link
                          to="/patient/doctors"
                          className="inline-flex items-center gap-1 text-teal-600 text-sm font-medium mt-2"
                        >
                          Book one now <ChevronRight className="w-4 h-4" />
                        </Link>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {appointments.slice(0, 3).map((appt) => (
                          <div
                            key={appt.id}
                            className="flex items-center justify-between p-4 bg-gray-50 rounded-xl"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                                <Calendar className="w-5 h-5 text-blue-600" />
                              </div>
                              <div>
                                <p className="font-medium text-gray-900 text-sm">
                                  Dr. {appt.doctor.user.name}
                                </p>
                                <p className="text-gray-400 text-xs">
                                  {appt.department.name} ·{" "}
                                  {appt.appointmentDate} at {appt.timeSlot}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <span
                                className={`text-xs font-medium px-2.5 py-1 rounded-lg ${getStatusColor(appt.status)}`}
                              >
                                {appt.status}
                              </span>
                              {appt.status === "CONFIRMED" && (
                                <button
                                  onClick={() => cancelAppointment(appt.id)}
                                  className="text-red-400 hover:text-red-600 text-xs font-medium"
                                >
                                  Cancel
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* pending lab actions */}
                  {pendingLabs.length > 0 && (
                    <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6">
                      <h2 className="font-semibold text-amber-800 mb-4 flex items-center gap-2">
                        <FlaskConical className="w-5 h-5" />
                        Pending Lab Tests — Action Required
                      </h2>
                      <div className="space-y-3">
                        {pendingLabs.map((lab) => (
                          <div
                            key={lab.id}
                            className="flex items-center justify-between bg-white rounded-xl p-4"
                          >
                            <div>
                              <p className="font-medium text-gray-900 text-sm">
                                {lab.prescription.suggestedTestType.replace(
                                  "_",
                                  " ",
                                )}
                              </p>
                              <p className="text-gray-400 text-xs">
                                Suggested by Dr. {lab.doctor.user.name}
                              </p>
                              {lab.prescription.labTestNote && (
                                <p className="text-amber-600 text-xs mt-0.5">
                                  Note: {lab.prescription.labTestNote}
                                </p>
                              )}
                            </div>
                            <Link
                              to="/patient/lab-bookings"
                              className="bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-xl text-xs font-semibold transition-all"
                            >
                              Book Now
                            </Link>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* APPOINTMENTS TAB */}
              {activeTab === "appointments" && <AppointmentsTab />}

              {/* LABS TAB */}
              {activeTab === "labs" && <LabsTab />}

              {/* PRESCRIPTIONS TAB */}
              {activeTab === "prescriptions" && <PrescriptionsTab />}

              {activeTab === "reviews" && (
                <div className="text-center py-8">
                  <Link
                    to="/patient/reviews"
                    className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-teal-600 text-white px-6 py-3 rounded-xl font-semibold"
                  >
                    <Star className="w-4 h-4" />
                    Go to Reviews
                  </Link>
                </div>
              )}

              {/* NOTIFICATIONS TAB */}
              {activeTab === "notifications" && (
                <NotificationsTab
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

// APPOINTMENTS TAB
function AppointmentsTab() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    try {
      const res = await api.get("/appointments/my");
      setAppointments(res.data.appointments);
    } catch {
      toast.error("Could not load appointments");
    } finally {
      setLoading(false);
    }
  }

  async function cancel(id: string) {
    try {
      await api.patch(`/appointments/${id}/cancel`);
      toast.success("Appointment cancelled");
      load();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Could not cancel");
    }
  }

  function getStatusColor(status: string) {
    if (status === "CONFIRMED") return "bg-teal-50 text-teal-700";
    if (status === "COMPLETED") return "bg-blue-50 text-blue-700";
    if (status === "CANCELLED") return "bg-red-50 text-red-700";
    if (status === "PENDING") return "bg-amber-50 text-amber-700";
    return "bg-gray-50 text-gray-700";
  }

  const filtered = filter
    ? appointments.filter((a) => a.status === filter)
    : appointments;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* filter */}
      <div className="flex gap-2">
        {["", "CONFIRMED", "COMPLETED", "CANCELLED", "PENDING"].map((s) => (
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

      {filtered.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
          <Calendar className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-400">No appointments found</p>
          <Link
            to="/patient/doctors"
            className="inline-flex items-center gap-1 text-teal-600 text-sm font-medium mt-2"
          >
            Book an appointment <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((appt) => (
            <div
              key={appt.id}
              className="bg-white rounded-2xl border border-gray-100 p-5"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Calendar className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">
                      Dr. {appt.doctor.user.name}
                    </p>
                    <p className="text-teal-600 text-sm">
                      {appt.doctor.specialization}
                    </p>
                    <p className="text-gray-400 text-sm mt-1">
                      {appt.department.name} · {appt.appointmentDate} at{" "}
                      {appt.timeSlot}
                    </p>
                    {appt.reason && (
                      <p className="text-gray-500 text-sm mt-1">
                        Reason: {appt.reason}
                      </p>
                    )}
                    <p className="text-gray-400 text-xs mt-1">
                      Fee: ₹{appt.paymentAmount} · Payment: {appt.paymentStatus}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span
                    className={`text-xs font-medium px-2.5 py-1 rounded-lg ${getStatusColor(appt.status)}`}
                  >
                    {appt.status}
                  </span>
                  {appt.status === "CONFIRMED" && (
                    <button
                      onClick={() => cancel(appt.id)}
                      className="text-red-400 hover:text-red-600 text-xs font-medium"
                    >
                      Cancel & Refund
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// LABS TAB
function LabsTab() {
  const [labs, setLabs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    try {
      const res = await api.get("/lab-bookings/my");
      setLabs(res.data.labBookings);
    } catch {
      toast.error("Could not load lab bookings");
    } finally {
      setLoading(false);
    }
  }

  async function cancel(id: string) {
    try {
      await api.patch(`/lab-bookings/${id}/cancel`);
      toast.success("Lab booking cancelled");
      load();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Could not cancel");
    }
  }

  function getStatusColor(status: string) {
    if (status === "CONFIRMED") return "bg-teal-50 text-teal-700";
    if (status === "COMPLETED") return "bg-blue-50 text-blue-700";
    if (status === "CANCELLED") return "bg-red-50 text-red-700";
    return "bg-amber-50 text-amber-700";
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {labs.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
          <FlaskConical className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-400">No lab bookings yet</p>
          <p className="text-gray-400 text-sm mt-1">
            Lab tests will appear here when your doctor suggests one
          </p>
        </div>
      ) : (
        labs.map((lab) => (
          <div
            key={lab.id}
            className="bg-white rounded-2xl border border-gray-100 p-5"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-teal-50 rounded-xl flex items-center justify-center">
                  <FlaskConical className="w-6 h-6 text-teal-600" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">
                    {lab.testType.replace("_", " ")}
                  </p>
                  <p className="text-gray-400 text-sm">{lab.labName}</p>
                  <p className="text-gray-400 text-sm">
                    {lab.slotDate} at {lab.slotTime}
                  </p>
                  <p className="text-gray-400 text-xs mt-1">
                    Fee: ₹{lab.paymentAmount}
                  </p>
                  {lab.resultFileUrl && (
                    <a
                      href={`http://localhost:3000/${lab.resultFileUrl}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-blue-600 text-sm font-medium mt-2"
                    >
                      View Result <ChevronRight className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>
              <div className="flex flex-col items-end gap-2">
                <span
                  className={`text-xs font-medium px-2.5 py-1 rounded-lg ${getStatusColor(lab.status)}`}
                >
                  {lab.status}
                </span>
                {lab.status === "CONFIRMED" && (
                  <button
                    onClick={() => cancel(lab.id)}
                    className="text-red-400 hover:text-red-600 text-xs font-medium"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

// PRESCRIPTIONS TAB
function PrescriptionsTab() {
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    try {
      const res = await api.get("/prescriptions/my");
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
          <p className="text-gray-400">No prescriptions yet</p>
        </div>
      ) : (
        prescriptions.map((p) => (
          <div
            key={p.id}
            className="bg-white rounded-2xl border border-gray-100 p-6"
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="font-semibold text-gray-900">
                  Dr. {p.doctor.user.name}
                </p>
                <p className="text-teal-600 text-sm">
                  {p.doctor.specialization}
                </p>
                <p className="text-gray-400 text-xs mt-1">
                  {new Date(p.createdAt).toLocaleDateString()}
                </p>
              </div>
              {p.labTestSuggested && (
                <span className="bg-amber-50 text-amber-700 text-xs font-medium px-2.5 py-1 rounded-lg">
                  Lab Test Suggested
                </span>
              )}
            </div>

            {/* medicines */}
            {p.medicines && p.medicines.length > 0 && (
              <div className="mb-4">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Medicines
                </p>
                <div className="space-y-2">
                  {p.medicines.map((med: any, i: number) => (
                    <div
                      key={i}
                      className="bg-gray-50 rounded-xl p-3 flex items-center justify-between"
                    >
                      <div>
                        <p className="font-medium text-gray-900 text-sm">
                          {med.name}
                        </p>
                        <p className="text-gray-400 text-xs">
                          {med.instructions}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-gray-600 text-sm font-medium">
                          {med.dosage}
                        </p>
                        <p className="text-gray-400 text-xs">{med.duration}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* notes */}
            {p.notes && (
              <div className="bg-blue-50 rounded-xl p-3">
                <p className="text-xs font-semibold text-blue-600 mb-1">
                  Doctor's Notes
                </p>
                <p className="text-blue-800 text-sm">{p.notes}</p>
              </div>
            )}

            {/* lab info */}
            {p.labTestSuggested && (
              <div className="mt-3 bg-amber-50 rounded-xl p-3">
                <p className="text-xs font-semibold text-amber-600 mb-1">
                  Lab Test Required
                </p>
                <p className="text-amber-800 text-sm">
                  {p.suggestedTestType.replace("_", " ")}
                </p>
                {p.labTestNote && (
                  <p className="text-amber-600 text-xs mt-1">{p.labTestNote}</p>
                )}
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}

// NOTIFICATIONS TAB
function NotificationsTab({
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

export default PatientDashboard;
