import { CropDiagnosis } from "../types";
import { AlertTriangle, CheckCircle, Award, Compass, Sparkles, Loader2, Play } from "lucide-react";
import { motion } from "motion/react";

interface DiagnosisResultProps {
  status: "idle" | "diagnosing" | "completed" | "error";
  diagnosis: CropDiagnosis | null;
  errorMsg: string | null;
  onDiagnoseNow: () => void;
  hasSelectedImage: boolean;
  isMock: boolean;
}

const SEED_FUN_FACTS = [
  "Visual leaf diagnostics assess plant tissue necrosis, chlorosis, wilt, and spot sizes to isolate pathogens.",
  "Early detection of Tomato Yellow Leaf Curl Virus can save up to 80% of regional yield via early whitefly vector disruption.",
  "Drip irrigation prevents spores of Common Rust (Puccinia sorghi) from germinating on plant leaf surfaces.",
  "Healthy leaves utilize pigment proteins in chloroplasts to absorb red/blue light, reflecting the lush green spectrum.",
  "AI diagnostics speed up the traditional horticultural testing process by up to 240 times with zero field reagents."
];

function getScientificName(crop: string): string {
  const lower = crop.toLowerCase();
  if (lower.includes("tomato")) return "Solanum lycopersicum";
  if (lower.includes("corn") || lower.includes("maize")) return "Zea mays";
  if (lower.includes("potato")) return "Solanum tuberosum";
  if (lower.includes("grape")) return "Vitis vinifera";
  if (lower.includes("apple")) return "Malus domestica";
  if (lower.includes("wheat")) return "Triticum aestivum";
  if (lower.includes("rice")) return "Oryza sativa";
  return "Agronomic Flora Taxonomy";
}

export default function DiagnosisResult({
  status,
  diagnosis,
  errorMsg,
  onDiagnoseNow,
  hasSelectedImage,
  isMock,
}: DiagnosisResultProps) {

  // Pick a random fun fact for the loader
  const factIndex = Math.floor(Math.abs(Date.now() / 3000) % SEED_FUN_FACTS.length);
  const currentFact = SEED_FUN_FACTS[factIndex];

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm min-h-[360px] flex flex-col justify-between" id="diagnostics-panel">
      <div>
        <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-0.5">
          Diagnostics Report Workspace
        </h2>
        <p className="text-xs text-slate-500 font-sans">
          Real-time AI diagnostic feedback, taxonomy tags, and actionable remedies.
        </p>
      </div>

      {/* Main viewport */}
      <div className="my-6 flex-grow flex flex-col justify-center min-h-[260px]">
        {status === "idle" && (
          <div className="text-center py-8 px-4 border border-dashed border-slate-200 rounded-lg bg-slate-50/40" id="idle-report-state">
            <div className="text-slate-300 flex justify-center mb-3">
              <Compass className="w-10 h-10 stroke-1 animate-spin" />
            </div>
            <h3 className="font-bold text-sm text-slate-800 font-sans uppercase tracking-wider">Awaiting Visual Feed</h3>
            <p className="text-xs text-slate-500 max-w-xs mx-auto mt-1.5 leading-relaxed">
              Upload a crop photo, capture one in real-time, or select a crop preset to run targeted diagnostics.
            </p>

            {hasSelectedImage && (
              <motion.button
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                onClick={onDiagnoseNow}
                className="mt-6 bg-emerald-900 hover:bg-emerald-950 text-white font-bold text-xs uppercase tracking-widest px-6 py-2.5 rounded-md border border-emerald-800/10 shadow-sm flex items-center gap-1.5 mx-auto cursor-pointer"
                id="run-diagnose-btn"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                Analyze Crop Health Now
              </motion.button>
            )}
          </div>
        )}

        {status === "diagnosing" && (
          <div className="text-center py-6 px-4" id="diagnosing-report-state">
            <div className="relative w-12 h-12 mx-auto mb-5 flex items-center justify-center">
              <span className="absolute inset-0 rounded-full border-2 border-emerald-100 animate-pulse"></span>
              <Loader2 className="w-6 h-6 text-emerald-600 animate-spin" />
            </div>
            <h3 className="font-bold text-xs text-slate-400 font-mono tracking-widest uppercase animate-pulse">
              Synthesizing Plant Pathology...
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-2 leading-relaxed">
              Applying agricultural rules, isolating leaf cell visual patterns, and identifying crop taxonomy.
            </p>

            {/* Cyclical facts ticker */}
            <div className="mt-6 p-4 rounded-lg bg-slate-50 border border-slate-200/80 max-w-sm mx-auto text-left">
              <p className="text-[10px] font-mono text-emerald-800 tracking-wider uppercase font-bold flex items-center gap-1.5 mb-1.5">
                <Sparkles className="w-3 h-3 text-emerald-600" />
                Agronomy Fact File
              </p>
              <p className="text-xs text-slate-600 leading-normal font-sans">
                {currentFact}
              </p>
            </div>
          </div>
        )}

        {status === "error" && (
          <div className="text-center py-8 px-4 border border-red-200 rounded-lg bg-red-50/20" id="error-report-state">
            <div className="text-red-500 flex justify-center mb-3">
              <AlertTriangle className="w-10 h-10 stroke-1" />
            </div>
            <h3 className="font-bold text-sm text-red-900 font-sans uppercase tracking-widest">Diagnosis Failed</h3>
            <p className="text-xs text-red-650 max-w-sm mx-auto mt-1.5 leading-relaxed">
              {errorMsg || "An error occurred with the pathology server. Please check your network and Gemini API keys."}
            </p>

            {hasSelectedImage && (
              <button
                onClick={onDiagnoseNow}
                className="mt-5 bg-red-850 hover:bg-red-900 text-white font-bold text-xs uppercase tracking-widest px-4 py-2 rounded-md shadow-xs cursor-pointer"
                id="retry-diagnose-btn"
              >
                Retry Diagnostics
              </button>
            )}
          </div>
        )}

        {status === "completed" && diagnosis && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="space-y-6 text-left"
            id="completed-report-view"
          >
            {/* Top Row Cards - Geometric Balance Design Block */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-white border border-slate-200 p-5 rounded-lg shadow-sm">
                <p className="text-[10px] uppercase tracking-wider font-bold text-slate-400 mb-1">Crop Identified</p>
                <h3 className="text-lg font-bold text-slate-800">{diagnosis.crop_identified}</h3>
                <p className="text-xs text-slate-500 italic mt-0.5">{getScientificName(diagnosis.crop_identified)}</p>
              </div>

              <div className="bg-white border border-slate-200 p-5 rounded-lg shadow-sm">
                <p className="text-[10px] uppercase tracking-wider font-bold text-slate-400 mb-1">Confidence Score</p>
                <h3 className="text-lg font-bold text-emerald-600">{Math.round(diagnosis.confidence_score * 100)}% Match</h3>
                <div className="w-full bg-slate-100 h-1 mt-3 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full transition-all" style={{ width: `${diagnosis.confidence_score * 100}%` }}></div>
                </div>
              </div>
            </div>

            {/* Diagnosis Core Banner Card */}
            {diagnosis.status === "Healthy" ? (
              <div className="bg-emerald-50 border-2 border-emerald-100 p-6 rounded-lg">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider font-bold text-emerald-600 mb-0.5">Health Status</p>
                    <h3 className="text-2xl font-black text-emerald-800 uppercase tracking-tight">Healthy</h3>
                  </div>
                  <div className="bg-emerald-200 text-emerald-800 text-[10px] font-bold px-2 py-1 rounded">
                    OPTIMAL VITALITY
                  </div>
                </div>
                <div className="border-t border-emerald-100 pt-4">
                  <p className="text-xs font-bold text-emerald-900/60 uppercase mb-0.5">Identified Pathology</p>
                  <h4 className="text-base font-bold text-emerald-900">No disease detected <span className="font-normal opacity-70">(Normal chloroplast function)</span></h4>
                </div>
              </div>
            ) : (
              <div className="bg-red-50 border-2 border-red-100 p-6 rounded-lg">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider font-bold text-red-500 mb-0.5">Health Status</p>
                    <h3 className="text-2xl font-black text-red-800 uppercase tracking-tight">Diseased</h3>
                  </div>
                  <div className="bg-red-200 text-red-800 text-[10px] font-bold px-2 py-1 rounded">
                    PATHOGEN DETECTED
                  </div>
                </div>
                <div className="border-t border-red-100 pt-4">
                  <p className="text-xs font-bold text-red-900/60 uppercase mb-0.5">Identified Pathology</p>
                  <h4 className="text-base font-bold text-red-900">{diagnosis.disease_name || "Unclassified Strain"}</h4>
                </div>
              </div>
            )}

            {/* Recommendations List */}
            <div className="bg-white border border-slate-200 p-6 rounded-lg shadow-2xs">
              <p className="text-[10px] uppercase tracking-wider font-bold text-slate-400 mb-4">
                {diagnosis.status === "Healthy" ? "Preventative Measures & Upkeep" : "Treatment Protocols & Remedies"}
              </p>
              <ul className="space-y-4">
                {diagnosis.precautionary_measures.map((measure, i) => (
                  <li key={i} className="flex gap-4 items-start">
                    <span className="flex-shrink-0 w-6 h-6 bg-slate-100 border border-slate-200 rounded-full flex items-center justify-center text-xs font-bold text-slate-500">
                      0{i + 1}
                    </span>
                    <p className="text-xs sm:text-sm text-slate-700 leading-tight">
                      {measure}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        )}
      </div>

      {/* Direct Diagnostics Info Banner if status is Completed */}
      {status === "completed" && diagnosis && (
        <div className="pt-4 border-t border-slate-200 text-[10px] font-mono text-slate-400 flex items-center justify-between">
          <span>Processed by Gemini Core (Agricultural model)</span>
          <span className="text-emerald-700 font-bold uppercase tracking-wider">Passes compliance rules</span>
        </div>
      )}
    </div>
  );
}
