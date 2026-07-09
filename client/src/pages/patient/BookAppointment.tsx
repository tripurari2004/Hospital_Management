import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  Calendar,
  Clock,
  ChevronLeft,
  Star,
  Loader2,
  CheckCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

interface Doctor {
  id: string;
  specialization: string;
  qualification: string;
  experienceYears: number;
  consultationFee: number;
  bio?: string;
  averageRating?: number;
  totalReviews?: number;
  user: { name: string };
  department: { id: string; name: string };
}

interface Slot {
  time: string;
  available: boolean;
}

// Razorpay types
declare global {
  interface Window {
    Razorpay: any;
  }
}

function BookAppointment() {
  const { doctorId } = useParams<{ doctorId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedSlot, setSelectedSlot] = useState("");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [paying, setPaying] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  // get minimum date (today)
  const today = new Date().toISOString().split("T")[0];

  // load doctor details on mount
  useEffect(() => {
    async function loadDoctor() {
      setLoading(true);
      try {
        const res = await api.get(`/doctors/${doctorId}`);
        setDoctor(res.data.doctor);
      } catch {
        toast.error("Doctor not found");
        navigate("/patient/doctors");
      } finally {
        setLoading(false);
      }
    }
    if (doctorId) loadDoctor();
  }, [doctorId]);

  // load slots when date changes
  useEffect(() => {
    if (!selectedDate || !doctorId) return;

    async function loadSlots() {
      setLoadingSlots(true);
      setSelectedSlot("");
      try {
        const res = await api.get(
          `/doctors/${doctorId}/slots?date=${selectedDate}`,
        );
        setSlots(res.data.slots);
      } catch {
        toast.error("Could not load slots");
      } finally {
        setLoadingSlots(false);
      }
    }
    loadSlots();
  }, [selectedDate, doctorId]);

  // load Razorpay
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);
    return () => {
      document.body.removeChild(script);
    };
  }, []);

  async function handleBooking() {
    if (!selectedDate || !selectedSlot) {
      toast.error("Please select a date and time slot");
      return;
    }

    setPaying(true);
    try {
      // create appointment and get Razorpay order
      const res = await api.post("/appointments", {
        doctorId: doctorId,
        departmentId: doctor?.department?.id,
        appointmentDate: selectedDate,
        timeSlot: selectedSlot,
        reason: reason || "General consultation",
      });

      const { appointmentId, order, razorpayKeyId } = res.data;

      // open Razorpay checkout
      const options = {
        key: razorpayKeyId,
        amount: order.amount,
        currency: order.currency,
        name: "MediCore Hospital",
        description: `Appointment with Dr. ${doctor?.user.name}`,
        order_id: order.id,
        prefill: {
          name: user?.name || "",
          email: user?.email || "",
        },
        theme: { color: "#0d9488" },

        handler: async function (response: any) {
          // verify payment with backend
          try {
            await api.post("/appointments/verify-payment", {
              appointmentId: appointmentId,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            setConfirmed(true);
            toast.success("Appointment booked successfully!");
          } catch {
            toast.error("Payment verification failed. Contact support.");
          } finally {
            setPaying(false);
          }
        },

        modal: {
          ondismiss: function () {
            setPaying(false);
            toast("Payment cancelled");
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Booking failed");
      setPaying(false);
    }
  }

  // show loading spinner
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
      </div>
    );
  }

  // show confirmation screen after successful booking
  if (confirmed) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-10 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-teal-50 rounded-full flex items-center justify-center mx-auto mb-5">
            <CheckCircle className="w-9 h-9 text-teal-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Appointment Confirmed!
          </h2>
          <p className="text-gray-500 mb-2">
            Your appointment with Dr. {doctor?.user.name} is confirmed.
          </p>
          <p className="text-gray-500 text-sm mb-8">
            {selectedDate} at {selectedSlot}
          </p>
          <div className="flex gap-3">
            <Link
              to="/patient/dashboard"
              className="flex-1 bg-gradient-to-r from-blue-600 to-teal-600 text-white py-3 rounded-xl font-semibold text-sm text-center"
            >
              Go to Dashboard
            </Link>
            <Link
              to="/patient/doctors"
              className="flex-1 border border-gray-200 text-gray-700 py-3 rounded-xl font-medium text-sm text-center hover:border-teal-300 transition-all"
            >
              Book Another
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* top bar */}
      <div className="bg-white border-b border-gray-100 px-8 py-5 flex items-center gap-4">
        <Link
          to="/patient/doctors"
          className="flex items-center gap-1 text-gray-400 hover:text-gray-600 text-sm"
        >
          <ChevronLeft className="w-4 h-4" />
          Back to Doctors
        </Link>
        <span className="text-gray-300">/</span>
        <h1 className="text-xl font-bold text-gray-900">Book Appointment</h1>
      </div>

      <div className="max-w-4xl mx-auto p-8">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* doctor info */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden sticky top-6">
              {/* header */}
              <div className="h-24 bg-gradient-to-br from-blue-500 to-teal-600 flex items-center justify-center">
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                  <span className="text-white text-2xl font-bold">
                    {doctor?.user.name.charAt(0)}
                  </span>
                </div>
              </div>

              <div className="p-5">
                <h2 className="font-bold text-gray-900">
                  Dr. {doctor?.user.name}
                </h2>
                <p className="text-teal-600 text-sm font-medium mt-0.5">
                  {doctor?.specialization}
                </p>
                <p className="text-gray-400 text-xs mt-1">
                  {doctor?.department.name}
                </p>
                <p className="text-gray-400 text-xs">{doctor?.qualification}</p>

                {/* rating */}
                <div className="flex items-center gap-1 mt-3">
                  <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                  <span className="text-gray-700 text-sm font-medium">
                    {doctor?.averageRating?.toFixed(1) || "New"}
                  </span>
                  {(doctor?.totalReviews || 0) > 0 && (
                    <span className="text-gray-400 text-xs">
                      ({doctor?.totalReviews} reviews)
                    </span>
                  )}
                </div>

                <div className="mt-3 pt-3 border-t border-gray-100">
                  <p className="text-gray-500 text-xs">
                    {doctor?.experienceYears} years experience
                  </p>
                  {doctor?.bio && (
                    <p className="text-gray-500 text-xs mt-2 leading-relaxed">
                      {doctor.bio}
                    </p>
                  )}
                </div>

                {/* fee */}
                <div className="mt-4 bg-teal-50 rounded-xl p-3 text-center">
                  <p className="text-teal-600 text-xs font-medium">
                    Consultation Fee
                  </p>
                  <p className="text-teal-700 text-2xl font-bold">
                    ₹{doctor?.consultationFee}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* booking form */}
          <div className="lg:col-span-2 space-y-5">
            {/* date picker */}
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-teal-600" />
                Select Date
              </h3>
              <input
                type="date"
                value={selectedDate}
                min={today}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              />
            </div>

            {/* time slots */}
            {selectedDate && (
              <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-teal-600" />
                  Select Time Slot
                </h3>

                {loadingSlots ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin text-teal-600" />
                  </div>
                ) : slots.length === 0 ? (
                  <p className="text-gray-400 text-sm text-center py-4">
                    No slots available for this date
                  </p>
                ) : (
                  <div className="grid grid-cols-4 gap-2">
                    {slots.map((slot) => (
                      <button
                        key={slot.time}
                        onClick={() =>
                          slot.available && setSelectedSlot(slot.time)
                        }
                        disabled={!slot.available}
                        className={`py-2.5 rounded-xl text-sm font-medium transition-all ${
                          !slot.available
                            ? "bg-gray-100 text-gray-300 cursor-not-allowed"
                            : selectedSlot === slot.time
                              ? "bg-teal-600 text-white"
                              : "bg-gray-50 text-gray-700 hover:bg-teal-50 hover:text-teal-700 border border-gray-200 hover:border-teal-300"
                        }`}
                      >
                        {slot.time}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* reason */}
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
              <h3 className="font-semibold text-gray-900 mb-4">
                Reason for Visit{" "}
                <span className="text-gray-400 font-normal">(optional)</span>
              </h3>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Describe your symptoms or reason for consultation..."
                rows={3}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent resize-none"
              />
            </div>

            {/* booking summary and pay button */}
            {selectedDate && selectedSlot && (
              <div className="bg-gradient-to-r from-blue-600 to-teal-600 rounded-2xl p-6 text-white">
                <h3 className="font-semibold mb-3">Booking Summary</h3>
                <div className="space-y-2 mb-5">
                  <div className="flex justify-between text-sm">
                    <span className="text-white/70">Doctor</span>
                    <span>Dr. {doctor?.user.name}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-white/70">Date</span>
                    <span>{selectedDate}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-white/70">Time</span>
                    <span>{selectedSlot}</span>
                  </div>
                  <div className="flex justify-between text-sm border-t border-white/20 pt-2 mt-2">
                    <span className="text-white/70">Consultation Fee</span>
                    <span className="font-bold text-lg">
                      ₹{doctor?.consultationFee}
                    </span>
                  </div>
                </div>

                <button
                  onClick={handleBooking}
                  disabled={paying}
                  className="w-full bg-white text-teal-700 hover:bg-teal-50 py-3 rounded-xl font-bold transition-all disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  {paying ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Processing...
                    </>
                  ) : (
                    `Pay ₹${doctor?.consultationFee} & Confirm`
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default BookAppointment;
