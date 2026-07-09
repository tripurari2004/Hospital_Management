import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  FlaskConical,
  ChevronLeft,
  Clock,
  CheckCircle,
  Loader2,
  Calendar,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

interface Prescription {
  id: string;
  suggestedTestType: string;
  labTestNote?: string;
  appointment: {
    appointmentDate: string;
    doctor: { user: { name: string } };
  };
}

interface Slot {
  time: string;
  available: boolean;
}

declare global {
  interface Window {
    Razorpay: any;
  }
}

const LAB_PRICES: Record<string, number> = {
  BLOOD_TEST: 300,
  URINE_TEST: 200,
  XRAY: 500,
  MRI: 2500,
};

const LAB_NAMES: Record<string, string> = {
  BLOOD_TEST: "Hematology Lab",
  URINE_TEST: "Biochemistry Lab",
  XRAY: "Radiology Lab",
  MRI: "MRI Scan Centre",
};

function LabBookingPage() {
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [selected, setSelected] = useState<Prescription | null>(null);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedSlot, setSelectedSlot] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [paying, setPaying] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  const { user } = useAuth();
  const today = new Date().toISOString().split("T")[0];

  // load unbooked prescriptions with lab suggestions
  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const res = await api.get("/appointments/dashboard");
        const pending = res.data.dashboard.pendingLabActions || [];
        // each pending item is an appointment — extract prescription
        const presc = pending
          .filter((a: any) => a.prescription)
          .map((a: any) => ({
            id: a.prescription.id,
            suggestedTestType: a.prescription.suggestedTestType,
            labTestNote: a.prescription.labTestNote,
            appointment: {
              appointmentDate: a.appointmentDate,
              doctor: { user: { name: a.doctor.user.name } },
            },
          }));
        setPrescriptions(presc);
        if (presc.length > 0) setSelected(presc[0]);
      } catch {
        toast.error("Could not load pending lab tests");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  // load Razorpay script
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);
    return () => {
      document.body.removeChild(script);
    };
  }, []);

  // load slots when date changes
  useEffect(() => {
    if (!selectedDate || !selected) return;
    async function loadSlots() {
      setLoadingSlots(true);
      setSelectedSlot("");
      try {
        const res = await api.get(
          `/lab-bookings/slots?testType=${selected!.suggestedTestType}&date=${selectedDate}`,
        );
        setSlots(res.data.slots);
      } catch {
        toast.error("Could not load slots");
      } finally {
        setLoadingSlots(false);
      }
    }
    loadSlots();
  }, [selectedDate, selected]);

  async function handleBook() {
    if (!selected || !selectedDate || !selectedSlot) {
      toast.error("Please select a date and time slot");
      return;
    }

    setPaying(true);
    try {
      // create lab booking and get Razorpay order
      const res = await api.post("/lab-bookings", {
        prescriptionId: selected.id,
        slotDate: selectedDate,
        slotTime: selectedSlot,
      });

      const { labBookingId, order, razorpayKeyId } = res.data;
      const testType = selected.suggestedTestType;

      // open Razorpay checkout
      const options = {
        key: razorpayKeyId,
        amount: order.amount,
        currency: order.currency,
        name: "MediCore Hospital",
        description: `${testType.replace("_", " ")} at ${LAB_NAMES[testType]}`,
        order_id: order.id,
        prefill: {
          name: user?.name || "",
          email: user?.email || "",
        },
        theme: { color: "#0d9488" },

        handler: async function (response: any) {
          try {
            await api.post("/lab-bookings/verify-payment", {
              labBookingId: labBookingId,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            setConfirmed(true);
            toast.success("Lab booking confirmed!");
          } catch {
            toast.error("Payment verification failed");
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

  // confirmation screen
  if (confirmed) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-10 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-teal-50 rounded-full flex items-center justify-center mx-auto mb-5">
            <CheckCircle className="w-9 h-9 text-teal-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Lab Booking Confirmed!
          </h2>
          <p className="text-gray-500 mb-2">
            {selected?.suggestedTestType.replace("_", " ")} at{" "}
            {LAB_NAMES[selected?.suggestedTestType || ""]}
          </p>
          <p className="text-gray-400 text-sm mb-8">
            {selectedDate} at {selectedSlot}
          </p>
          <Link
            to="/patient/dashboard"
            className="block bg-gradient-to-r from-blue-600 to-teal-600 text-white py-3 rounded-xl font-semibold text-sm"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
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
        <h1 className="text-xl font-bold text-gray-900">Book Lab Test</h1>
      </div>

      <div className="max-w-3xl mx-auto p-8">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
          </div>
        ) : prescriptions.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
            <FlaskConical className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No pending lab tests</p>
            <p className="text-gray-400 text-sm mt-1">
              Lab tests will appear here when your doctor suggests one
            </p>
            <Link
              to="/patient/dashboard"
              className="inline-flex items-center gap-1 text-teal-600 text-sm font-medium mt-4 hover:underline"
            >
              Back to Dashboard
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {/* select prescription if multiple */}
            {prescriptions.length > 1 && (
              <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <h3 className="font-semibold text-gray-900 mb-4">
                  Select Lab Test
                </h3>
                <div className="space-y-2">
                  {prescriptions.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => {
                        setSelected(p);
                        setSelectedDate("");
                        setSelectedSlot("");
                        setSlots([]);
                      }}
                      className={`w-full flex items-center justify-between p-4 rounded-xl border text-left transition-all ${
                        selected?.id === p.id
                          ? "border-teal-500 bg-teal-50"
                          : "border-gray-200 hover:border-teal-300"
                      }`}
                    >
                      <div>
                        <p className="font-medium text-gray-900 text-sm">
                          {p.suggestedTestType.replace("_", " ")}
                        </p>
                        <p className="text-gray-400 text-xs mt-0.5">
                          Suggested by Dr. {p.appointment.doctor.user.name}
                        </p>
                      </div>
                      <span className="text-teal-700 font-bold text-sm">
                        ₹{LAB_PRICES[p.suggestedTestType]}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* test info card */}
            {selected && (
              <div className="bg-gradient-to-r from-blue-600 to-teal-600 rounded-2xl p-6 text-white">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
                    <FlaskConical className="w-7 h-7 text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-lg">
                      {selected.suggestedTestType.replace("_", " ")}
                    </p>
                    <p className="text-white/70 text-sm">
                      {LAB_NAMES[selected.suggestedTestType]}
                    </p>
                    <p className="text-white/70 text-sm">
                      Suggested by Dr. {selected.appointment.doctor.user.name}
                    </p>
                  </div>
                  <p className="text-3xl font-bold">
                    ₹{LAB_PRICES[selected.suggestedTestType]}
                  </p>
                </div>
                {selected.labTestNote && (
                  <div className="mt-4 bg-white/10 rounded-xl p-3">
                    <p className="text-white/80 text-sm">
                      Note: {selected.labTestNote}
                    </p>
                  </div>
                )}
              </div>
            )}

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

            {/* pay button */}
            {selectedDate && selectedSlot && selected && (
              <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="font-semibold text-gray-900">
                      Booking Summary
                    </p>
                    <p className="text-gray-400 text-sm mt-1">
                      {selected.suggestedTestType.replace("_", " ")} ·{" "}
                      {selectedDate} at {selectedSlot}
                    </p>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">
                    ₹{LAB_PRICES[selected.suggestedTestType]}
                  </p>
                </div>

                <button
                  onClick={handleBook}
                  disabled={paying}
                  className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-teal-600 hover:from-blue-700 hover:to-teal-700 text-white py-3.5 rounded-xl font-semibold transition-all disabled:opacity-60"
                >
                  {paying ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Processing...
                    </>
                  ) : (
                    `Pay ₹${LAB_PRICES[selected.suggestedTestType]} & Confirm`
                  )}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default LabBookingPage;
