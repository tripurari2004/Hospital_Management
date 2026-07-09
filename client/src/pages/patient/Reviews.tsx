import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Star, ChevronLeft, Loader2, CheckCircle } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../api/axios";

interface CompletedAppointment {
  id: string;
  appointmentDate: string;
  doctor: {
    specialization: string;
    user: { name: string };
  };
  department: { name: string };
  reviewed?: boolean;
}

function ReviewsPage() {
  const [appointments, setAppointments] = useState<CompletedAppointment[]>([]);
  const [loading, setLoading] = useState(false);
  const [reviewedMap, setReviewedMap] = useState<Record<string, boolean>>({});

  async function load() {
    setLoading(true);
    try {
      // get all completed appointments
      const res = await api.get("/appointments/my?status=COMPLETED");
      const appts = res.data.appointments;

      // check which ones are already reviewed
      const reviewed: Record<string, boolean> = {};
      await Promise.all(
        appts.map(async (a: CompletedAppointment) => {
          try {
            const r = await api.get(`/reviews/appointment/${a.id}`);
            reviewed[a.id] = r.data.reviewed;
          } catch {
            reviewed[a.id] = false;
          }
        }),
      );

      setAppointments(appts);
      setReviewedMap(reviewed);
    } catch {
      toast.error("Could not load appointments");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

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
        <h1 className="text-xl font-bold text-gray-900">Rate Your Doctors</h1>
      </div>

      <div className="max-w-2xl mx-auto p-8">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
          </div>
        ) : appointments.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
            <Star className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">
              No completed appointments
            </p>
            <p className="text-gray-400 text-sm mt-1">
              Reviews become available after your appointment is completed
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {appointments.map((appt) => (
              <div
                key={appt.id}
                className="bg-white rounded-2xl border border-gray-100 p-5"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-teal-500 rounded-xl flex items-center justify-center flex-shrink-0">
                      <span className="text-white font-bold">
                        {appt.doctor.user.name.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">
                        Dr. {appt.doctor.user.name}
                      </p>
                      <p className="text-teal-600 text-sm">
                        {appt.doctor.specialization}
                      </p>
                      <p className="text-gray-400 text-xs mt-0.5">
                        {appt.department.name} · {appt.appointmentDate}
                      </p>
                    </div>
                  </div>

                  {reviewedMap[appt.id] ? (
                    <div className="flex items-center gap-1.5 text-teal-600 text-sm font-medium">
                      <CheckCircle className="w-4 h-4" />
                      Reviewed
                    </div>
                  ) : (
                    <ReviewForm
                      appointmentId={appt.id}
                      doctorName={appt.doctor.user.name}
                      onDone={() => {
                        setReviewedMap((prev) => ({
                          ...prev,
                          [appt.id]: true,
                        }));
                      }}
                    />
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// inline review form inside each card
function ReviewForm({
  appointmentId,
  doctorName,
  onDone,
}: {
  appointmentId: string;
  doctorName: string;
  onDone: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit() {
    if (rating === 0) {
      toast.error("Please select a star rating");
      return;
    }
    setSaving(true);
    try {
      await api.post("/reviews", {
        appointmentId,
        rating,
        comment: comment || null,
      });
      toast.success(`Review submitted for Dr. ${doctorName}`);
      onDone();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Could not submit review");
    } finally {
      setSaving(false);
    }
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 px-4 py-2 rounded-xl text-sm font-medium transition-all"
      >
        <Star className="w-4 h-4" />
        Rate Doctor
      </button>
    );
  }

  return (
    <div className="mt-4 w-full border-t border-gray-100 pt-4">
      <p className="text-sm font-medium text-gray-700 mb-3">
        How was your experience with Dr. {doctorName}?
      </p>

      {/* star selector */}
      <div className="flex items-center gap-1 mb-3">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => setRating(star)}
            onMouseEnter={() => setHover(star)}
            onMouseLeave={() => setHover(0)}
          >
            <Star
              className={`w-7 h-7 transition-all ${
                star <= (hover || rating)
                  ? "text-amber-400 fill-amber-400"
                  : "text-gray-300"
              }`}
            />
          </button>
        ))}
        {rating > 0 && (
          <span className="text-sm text-gray-500 ml-2">
            {["", "Poor", "Fair", "Good", "Very Good", "Excellent"][rating]}
          </span>
        )}
      </div>

      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Share your experience (optional)..."
        rows={2}
        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent resize-none text-sm"
      />

      <div className="flex gap-2 mt-3">
        <button
          onClick={submit}
          disabled={saving || rating === 0}
          className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-teal-600 text-white px-5 py-2 rounded-xl text-sm font-semibold disabled:opacity-60 transition-all"
        >
          {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          {saving ? "Submitting..." : "Submit Review"}
        </button>
        <button
          onClick={() => {
            setOpen(false);
            setRating(0);
            setComment("");
          }}
          className="px-4 py-2 border border-gray-200 text-gray-600 rounded-xl text-sm font-medium hover:border-gray-300 transition-all"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

export default ReviewsPage;
