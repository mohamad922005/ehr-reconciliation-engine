import { useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ShieldCheck,
  XCircle,
} from "lucide-react";

const reconcileSampleInput = {
  patient_context: {
    age: 67,
    conditions: ["Type 2 Diabetes", "Hypertension"],
    recent_labs: { eGFR: 45 },
  },
  sources: [
    {
      system: "Hospital EHR",
      medication: "Metformin 1000mg twice daily",
      last_updated: "2024-10-15",
      source_reliability: "high",
    },
    {
      system: "Primary Care",
      medication: "Metformin 500mg twice daily",
      last_updated: "2025-01-20",
      source_reliability: "high",
    },
    {
      system: "Pharmacy",
      medication: "Metformin 1000mg daily",
      last_filled: "2025-01-25",
      source_reliability: "medium",
    },
  ],
};

const reconcileMockResponse = {
  reconciled_medication: "Metformin 500mg twice daily",
  confidence_score: 0.88,
  reasoning:
    "Primary care record is the most recent high-reliability clinical source. The lower dose is also more appropriate given reduced kidney function (eGFR 45), while the pharmacy fill may reflect an older prescription.",
  recommended_actions: [
    "Update Hospital EHR to 500mg twice daily",
    "Verify with pharmacist that the current fill matches the active prescription",
  ],
  clinical_safety_check: "PASSED",
};

const qualitySampleInput = {
  demographics: { name: "John Doe", dob: "1955-03-15", gender: "M" },
  medications: ["Metformin 500mg", "Lisinopril 10mg"],
  allergies: [],
  conditions: ["Type 2 Diabetes"],
  vital_signs: { blood_pressure: "340/180", heart_rate: 72 },
  last_updated: "2024-06-15",
};

const qualityMockResponse = {
  overall_score: 62,
  breakdown: {
    completeness: 60,
    accuracy: 50,
    timeliness: 70,
    clinical_plausibility: 40,
  },
  issues_detected: [
    {
      field: "allergies",
      issue: "No allergies documented - likely incomplete",
      severity: "medium",
    },
    {
      field: "vital_signs.blood_pressure",
      issue: "Blood pressure 340/180 is physiologically implausible",
      severity: "high",
    },
    {
      field: "last_updated",
      issue: "Data is 7+ months old",
      severity: "medium",
    },
  ],
};

function cardClass() {
  return "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm";
}

function getScoreTone(score) {
  if (score >= 80) return "border-green-200 bg-green-50 text-green-700";
  if (score >= 60) return "border-yellow-200 bg-yellow-50 text-yellow-700";
  return "border-red-200 bg-red-50 text-red-700";
}

function severityClass(severity) {
  if (severity === "high") return "bg-red-100 text-red-700";
  if (severity === "medium") return "bg-yellow-100 text-yellow-700";
  return "bg-slate-100 text-slate-700";
}

function ConfidenceBar({ score }) {
  const percent = Math.round((score || 0) * 100);
  const color =
    percent >= 80 ? "bg-green-500" : percent >= 60 ? "bg-yellow-500" : "bg-red-500";

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm font-medium text-slate-700">
        <span>Confidence Score</span>
        <span>{percent}%</span>
      </div>
      <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

function JsonEditor({ label, value, onChange }) {
  let isValid = true;
  try {
    JSON.parse(value);
  } catch {
    isValid = false;
  }

  return (
    <div className="space-y-2">
      <label className="text-sm font-semibold text-slate-700">{label}</label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-[280px] w-full rounded-xl border border-slate-300 p-3 font-mono text-sm outline-none focus:border-slate-500"
      />
      {!isValid && <p className="text-sm text-red-600">Invalid JSON format</p>}
    </div>
  );
}

function ReconciliationPanel() {
  const [jsonText, setJsonText] = useState(JSON.stringify(reconcileSampleInput, null, 2));
  const [result, setResult] = useState(reconcileMockResponse);
  const [decision, setDecision] = useState("");
  const [apiBase, setApiBase] = useState("http://localhost:8000");
  const [apiKey, setApiKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const parsedInput = useMemo(() => {
    try {
      return JSON.parse(jsonText);
    } catch {
      return null;
    }
  }, [jsonText]);

  const callBackend = async () => {
    if (!parsedInput) {
      setError("Please fix the JSON before sending.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${apiBase}/api/reconcile/medication`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(apiKey ? { "x-api-key": apiKey } : {}),
        },
        body: JSON.stringify(parsedInput),
      });

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(err.message || "Backend call failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className={cardClass()}>
        <div className="mb-4 flex items-center gap-2 text-xl font-bold text-slate-900">
          <Activity className="h-5 w-5" />
          Medication Reconciliation Input
        </div>

        <div className="mb-4 grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">Backend URL</label>
            <input
              value={apiBase}
              onChange={(e) => setApiBase(e.target.value)}
              className="w-full rounded-xl border border-slate-300 p-3"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">API Key</label>
            <input
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="w-full rounded-xl border border-slate-300 p-3"
              placeholder="optional"
            />
          </div>
        </div>

        <JsonEditor label="Request JSON" value={jsonText} onChange={setJsonText} />

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            onClick={() => {
              setResult(reconcileMockResponse);
              setError("");
            }}
            className="rounded-xl border border-slate-300 px-4 py-2 font-medium"
          >
            Use Mock Result
          </button>
          <button
            onClick={callBackend}
            disabled={loading || !parsedInput}
            className="rounded-xl bg-slate-900 px-4 py-2 font-medium text-white disabled:opacity-50"
          >
            {loading ? "Sending..." : "Send to Backend"}
          </button>
        </div>

        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      </div>

      <div className={cardClass()}>
        <div className="mb-4 text-xl font-bold text-slate-900">Reconciliation Result</div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <div className="text-sm text-slate-500">Reconciled Medication</div>
          <div className="mt-1 text-2xl font-bold text-slate-900">
            {result?.reconciled_medication || "No result yet"}
          </div>
        </div>

        <div className="mt-5">
          <ConfidenceBar score={result?.confidence_score || 0} />
        </div>

        <div className="mt-5">
          <div className="mb-2 text-sm font-semibold text-slate-700">Clinical Reasoning</div>
          <p className="rounded-2xl border border-slate-200 p-4 text-sm leading-6 text-slate-700">
            {result?.reasoning || "Reasoning will appear here."}
          </p>
        </div>

        <div className="mt-5">
          <div className="mb-2 text-sm font-semibold text-slate-700">Recommended Actions</div>
          <div className="space-y-2">
            {(result?.recommended_actions || []).map((action, idx) => (
              <div key={idx} className="rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700">
                {action}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-5 flex items-center gap-2">
          <span className="inline-flex items-center gap-2 rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-700">
            <ShieldCheck className="h-4 w-4" />
            {result?.clinical_safety_check || "UNKNOWN"}
          </span>
        </div>

        <div className="mt-5 rounded-2xl border border-slate-200 p-4">
          <div className="mb-3 text-sm font-semibold text-slate-700">Clinician Decision</div>
          <div className="flex gap-3">
            <button
              onClick={() => setDecision("approved")}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 font-medium ${
                decision === "approved"
                  ? "bg-slate-900 text-white"
                  : "border border-slate-300 text-slate-700"
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              Approve
            </button>
            <button
              onClick={() => setDecision("rejected")}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 font-medium ${
                decision === "rejected"
                  ? "bg-red-600 text-white"
                  : "border border-slate-300 text-slate-700"
              }`}
            >
              <XCircle className="h-4 w-4" />
              Reject
            </button>
          </div>
          {decision && (
            <p className="mt-3 text-sm text-slate-600">
              Current status: <span className="font-semibold capitalize">{decision}</span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function QualityPanel() {
  const [jsonText, setJsonText] = useState(JSON.stringify(qualitySampleInput, null, 2));
  const [result, setResult] = useState(qualityMockResponse);
  const [apiBase, setApiBase] = useState("http://localhost:8000");
  const [apiKey, setApiKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const parsedInput = useMemo(() => {
    try {
      return JSON.parse(jsonText);
    } catch {
      return null;
    }
  }, [jsonText]);

  const callBackend = async () => {
    if (!parsedInput) {
      setError("Please fix the JSON before sending.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${apiBase}/api/validate/data-quality`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(apiKey ? { "x-api-key": apiKey } : {}),
        },
        body: JSON.stringify(parsedInput),
      });

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(err.message || "Backend call failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className={cardClass()}>
        <div className="mb-4 flex items-center gap-2 text-xl font-bold text-slate-900">
          <AlertTriangle className="h-5 w-5" />
          Data Quality Input
        </div>

        <div className="mb-4 grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">Backend URL</label>
            <input
              value={apiBase}
              onChange={(e) => setApiBase(e.target.value)}
              className="w-full rounded-xl border border-slate-300 p-3"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">API Key</label>
            <input
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="w-full rounded-xl border border-slate-300 p-3"
              placeholder="optional"
            />
          </div>
        </div>

        <JsonEditor label="Request JSON" value={jsonText} onChange={setJsonText} />

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            onClick={() => {
              setResult(qualityMockResponse);
              setError("");
            }}
            className="rounded-xl border border-slate-300 px-4 py-2 font-medium"
          >
            Use Mock Result
          </button>
          <button
            onClick={callBackend}
            disabled={loading || !parsedInput}
            className="rounded-xl bg-slate-900 px-4 py-2 font-medium text-white disabled:opacity-50"
          >
            {loading ? "Sending..." : "Send to Backend"}
          </button>
        </div>

        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      </div>

      <div className={cardClass()}>
        <div className="mb-4 text-xl font-bold text-slate-900">Data Quality Dashboard</div>

        <div className={`rounded-2xl border p-4 ${getScoreTone(result?.overall_score || 0)}`}>
          <div className="text-sm font-medium">Overall Score</div>
          <div className="mt-1 text-3xl font-bold">{result?.overall_score ?? "--"}</div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {Object.entries(result?.breakdown || {}).map(([key, value]) => (
            <div key={key} className={`rounded-2xl border p-4 ${getScoreTone(value)}`}>
              <div className="text-sm font-medium capitalize">{key.replace("_", " ")}</div>
              <div className="mt-2 text-2xl font-bold">{value}</div>
            </div>
          ))}
        </div>

        <div className="mt-5">
          <div className="mb-3 text-sm font-semibold text-slate-700">Issues Detected</div>
          <div className="space-y-3">
            {(result?.issues_detected || []).map((issue, idx) => (
              <div key={idx} className="rounded-2xl border border-slate-200 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-semibold text-slate-800">{issue.field}</div>
                    <div className="mt-1 text-sm text-slate-600">{issue.issue}</div>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${severityClass(issue.severity)}`}>
                    {issue.severity}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [tab, setTab] = useState("reconcile");

  return (
    <div className="min-h-screen bg-slate-100 p-4 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="rounded-3xl bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-slate-900">
                Clinical Data Reconciliation Engine
              </h1>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
                Frontend MVP with mock data, ready to connect to your Python backend.
              </p>
            </div>
            <span className="w-fit rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-600">
              React + Tailwind
            </span>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-2 shadow-sm">
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setTab("reconcile")}
              className={`rounded-xl px-4 py-3 text-sm font-medium ${
                tab === "reconcile" ? "bg-slate-900 text-white" : "text-slate-700"
              }`}
            >
              Medication Reconciliation
            </button>
            <button
              onClick={() => setTab("quality")}
              className={`rounded-xl px-4 py-3 text-sm font-medium ${
                tab === "quality" ? "bg-slate-900 text-white" : "text-slate-700"
              }`}
            >
              Data Quality Validation
            </button>
          </div>
        </div>

        {tab === "reconcile" ? <ReconciliationPanel /> : <QualityPanel />}
      </div>
    </div>
  );
}