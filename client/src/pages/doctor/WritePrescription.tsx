import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { ChevronLeft, Plus, Trash2, Loader2, CheckCircle } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../api/axios";

interface Medicine {
  name: string;
  dosage: string;
  duration: string;
  instructions: string;
}

interface Appointment {
  id: string;
  appointmentDate: string;
  timeSlot: string;
  reason?: string;
  patient: {
    name: string;
    email: string;
  };
}

const LAB_TESTS = [
  { value: "NONE", label: "None" },
  { value: "BLOOD_TEST", label: "Blood Test" },
  { value: "URINE_TEST", label: "Urine Test" },
  { value: "XRAY", label: "X-Ray" },
  { value: "MRI", label: "MRI Scan" },
];

function WritePrescription() {
  const { appointmentId } = useParams<{ appointmentId: string }>();
  const navigate = useNavigate();

  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // prescription form state
  const [medicines, setMedicines] = useState<Medicine[]>([
    { name: "", dosage: "", duration: "", instructions: "" },
  ]);
  const [notes, setNotes] = useState("");
  const [labTestSuggested, setLabTestSuggested] = useState(false);
  const [suggestedTestType, setSuggestedTestType] = useState("NONE");
  const [labTestNotes, setLabTestNotes] = useState("");

  // load appointment on mount
  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const res = await api.get(`/appointments/${appointmentId}`);
        setAppointment(res.data.appointment);
      } catch {
        toast.error("Appointment not found");
        navigate("/doctor/dashboard");
      } finally {
        setLoading(false);
      }
    }
    if (appointmentId) load();
  }, [appointmentId, navigate]);

  // add a new empty medicine row
  function addMedicine() {
    setMedicines([
      ...medicines,
      { name: "", dosage: "", duration: "", instructions: "" },
    ]);
  }

  // remove a medicine row
  function removeMedicine(index: number) {
    if (medicines.length === 1) return;
    setMedicines(medicines.filter((_, i) => i !== index));
  }

  // update a specific medicine field
  function updateMedicine(index: number, field: keyof Medicine, value: string) {
    const updated = [...medicines];
    updated[index][field] = value;
    setMedicines(updated);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    // validate at least one medicine has a name
    const validMedicines = medicines.filter((m) => m.name.trim());
    if (validMedicines.length === 0) {
      toast.error("Please add at least one medicine");
      return;
    }

    // validate all filled medicines have required fields
    for (const med of validMedicines) {
      if (!med.dosage || !med.duration) {
        toast.error("Each medicine must have dosage and duration");
        return;
      }
    }

    setSaving(true);
    try {
      await api.post("/prescriptions", {
        appointmentId,
        medicines: validMedicines,
        notes: notes || null,
        labTestSuggested: labTestSuggested,
        suggestedTestType: labTestSuggested ? suggestedTestType : "NONE",
        labTestNotes: labTestNotes || null,
      });

      setSaved(true);
      toast.success("Prescription saved successfully!");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Could not save prescription");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
      </div>
    );
  }

  // success screen
  if (saved) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-10 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-teal-50 rounded-full flex items-center justify-center mx-auto mb-5">
            <CheckCircle className="w-9 h-9 text-teal-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Prescription Saved!
          </h2>
          <p className="text-gray-500 mb-2">
            Prescription for {appointment?.patient.name} has been saved.
          </p>
          {labTestSuggested && (
            <p className="text-amber-600 text-sm mb-6">
              Patient has been notified about the{" "}
              {suggestedTestType.replace("_", " ")} suggestion.
            </p>
          )}
          <Link
            to="/doctor/dashboard"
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
          to="/doctor/dashboard"
          className="flex items-center gap-1 text-gray-400 hover:text-gray-600 text-sm"
        >
          <ChevronLeft className="w-4 h-4" />
          Dashboard
        </Link>
        <span className="text-gray-300">/</span>
        <h1 className="text-xl font-bold text-gray-900">Write Prescription</h1>
      </div>

      <div className="max-w-3xl mx-auto p-8">
        {/* patient info */}
        {appointment && (
          <div className="bg-white rounded-2xl border border-gray-100 p-5 mb-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center">
                <span className="text-blue-600 font-bold text-lg">
                  {appointment.patient.name.charAt(0)}
                </span>
              </div>
              <div>
                <p className="font-semibold text-gray-900">
                  {appointment.patient.name}
                </p>
                <p className="text-gray-400 text-sm">
                  {appointment.patient.email}
                </p>
                <p className="text-gray-400 text-xs mt-0.5">
                  {appointment.appointmentDate} at {appointment.timeSlot}
                  {appointment.reason && ` · ${appointment.reason}`}
                </p>
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* medicines */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">Medicines</h3>
              <button
                type="button"
                onClick={addMedicine}
                className="flex items-center gap-1.5 text-teal-600 hover:text-teal-700 text-sm font-medium"
              >
                <Plus className="w-4 h-4" />
                Add Medicine
              </button>
            </div>

            <div className="space-y-4">
              {medicines.map((med, index) => (
                <div key={index} className="bg-gray-50 rounded-xl p-4">
                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <input
                      value={med.name}
                      onChange={(e) =>
                        updateMedicine(index, "name", e.target.value)
                      }
                      placeholder="Medicine name *"
                      className="px-3 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-white"
                    />
                    <input
                      value={med.dosage}
                      onChange={(e) =>
                        updateMedicine(index, "dosage", e.target.value)
                      }
                      placeholder="Dosage (e.g. 500mg) *"
                      className="px-3 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-white"
                    />
                    <input
                      value={med.duration}
                      onChange={(e) =>
                        updateMedicine(index, "duration", e.target.value)
                      }
                      placeholder="Duration (e.g. 7 days) *"
                      className="px-3 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-white"
                    />
                    <input
                      value={med.instructions}
                      onChange={(e) =>
                        updateMedicine(index, "instructions", e.target.value)
                      }
                      placeholder="Instructions (e.g. After meals)"
                      className="px-3 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-white"
                    />
                  </div>
                  {medicines.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeMedicine(index)}
                      className="flex items-center gap-1 text-red-400 hover:text-red-600 text-xs font-medium"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Remove
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* doctor notes */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <h3 className="font-semibold text-gray-900 mb-4">
              Clinical Notes{" "}
              <span className="text-gray-400 font-normal">(optional)</span>
            </h3>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add clinical notes, observations, or follow-up instructions..."
              rows={3}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent resize-none"
            />
          </div>

          {/* lab test suggestion */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">
                Lab Test Suggestion
              </h3>
              <label className="flex items-center gap-2 cursor-pointer">
                <span className="text-sm text-gray-600">Suggest a test</span>
                <div
                  onClick={() => {
                    setLabTestSuggested(!labTestSuggested);
                    if (labTestSuggested) setSuggestedTestType("NONE");
                  }}
                  className={`w-11 h-6 rounded-full transition-all cursor-pointer ${
                    labTestSuggested ? "bg-teal-600" : "bg-gray-200"
                  }`}
                >
                  <div
                    className={`w-5 h-5 bg-white rounded-full shadow transition-all m-0.5 ${
                      labTestSuggested ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </div>
              </label>
            </div>

            {labTestSuggested && (
              <div className="space-y-3">
                <select
                  value={suggestedTestType}
                  onChange={(e) => setSuggestedTestType(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white"
                >
                  {LAB_TESTS.filter((t) => t.value !== "NONE").map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
                <input
                  value={labTestNotes}
                  onChange={(e) => setLabTestNotes(e.target.value)}
                  placeholder="Special instructions for the test (e.g. 8 hours fasting required)"
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                />
                <p className="text-amber-600 text-xs">
                  Patient will be notified and can book the lab test from their
                  dashboard.
                </p>
              </div>
            )}
          </div>

          {/* submit */}
          <button
            type="submit"
            disabled={saving}
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-teal-600 hover:from-blue-700 hover:to-teal-700 text-white py-3.5 rounded-xl font-semibold transition-all disabled:opacity-60"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            {saving ? "Saving..." : "Save Prescription"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default WritePrescription;
