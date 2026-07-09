import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import VerifyOtp from "./pages/auth/VerifyOtp";
import RegisterDoctor from "./pages/auth/RegisterDoctor";
import AdminDashboard from "./pages/admin/Dashboard";
import PatientDashboard from "./pages/patient/Dashboard";
import DoctorSearch from "./pages/patient/DoctorSearch";
import BookAppointment from "./pages/patient/BookAppointment";
import DoctorDashboard from "./pages/doctor/Dashboard";
import WritePrescription from "./pages/doctor/WritePrescription";
import LabBookingPage from "./pages/patient/LabBooking";
import ReviewsPage from "./pages/patient/Reviews";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster position="top-right" />
        <Routes>
          {/* public pages */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/verify-otp" element={<VerifyOtp />} />
          <Route path="/register/doctor" element={<RegisterDoctor />} />

          {/* patient */}
          <Route
            path="/patient/dashboard"
            element={
              <ProtectedRoute allowedRoles={["PATIENT"]}>
                {" "}
                <PatientDashboard />{" "}
              </ProtectedRoute>
            }
          />
          <Route
            path="/patient/doctors"
            element={
              <ProtectedRoute allowedRoles={["PATIENT"]}>
                {" "}
                <DoctorSearch />{" "}
              </ProtectedRoute>
            }
          />
          <Route
            path="/patient/book/:doctorId"
            element={
              <ProtectedRoute allowedRoles={["PATIENT"]}>
                {" "}
                <BookAppointment />{" "}
              </ProtectedRoute>
            }
          />
          <Route
            path="/patient/lab-bookings"
            element={
              <ProtectedRoute allowedRoles={["PATIENT"]}>
                {" "}
                <LabBookingPage />{" "}
              </ProtectedRoute>
            }
          />
          <Route
            path="/patient/reviews"
            element={
              <ProtectedRoute allowedRoles={["PATIENT"]}>
                {" "}
                <ReviewsPage />{" "}
              </ProtectedRoute>
            }
          />

          {/* admin */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={["ADMIN"]}>
                {" "}
                <AdminDashboard />{" "}
              </ProtectedRoute>
            }
          />

          {/* doctor */}
          <Route
            path="/doctor/dashboard"
            element={
              <ProtectedRoute allowedRoles={["DOCTOR"]}>
                {" "}
                <DoctorDashboard />{" "}
              </ProtectedRoute>
            }
          />
          <Route
            path="/doctor/prescriptions/:appointmentId"
            element={
              <ProtectedRoute allowedRoles={["DOCTOR"]}>
                {" "}
                <WritePrescription />{" "}
              </ProtectedRoute>
            }
          />

          {/* catch all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
