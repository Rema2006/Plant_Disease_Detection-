import { useState } from "react";
import { Info, ShieldCheck, Cpu, Zap, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface HeaderProps {
  historyCount: number;
}

export default function Header({ historyCount }: HeaderProps) {
  const [showInfo, setShowInfo] = useState(false);

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40" id="app-header">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
        <div className="flex items-center justify-between">
          {/* Logo & Branding - Geometric Balance Theme */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-emerald-600 rounded-sm flex items-center justify-center flex-shrink-0 shadow-xs">
              <div className="w-4 h-4 border-2 border-white"></div>
            </div>
            <div>
              <span className="font-display font-bold tracking-tight text-base sm:text-lg text-emerald-900 uppercase block sm:inline">
                AgriScan <span className="font-light opacity-50">| AI Pathology</span>
              </span>
              <p className="text-[10px] text-slate-500 font-sans tracking-wide uppercase font-bold sm:hidden">
                Engine active
              </p>
            </div>
          </div>

          {/* Action Stats */}
          <div className="flex items-center space-x-3">
            <div className="hidden md:flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-md px-3 py-1.5 text-xs font-medium text-slate-500">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>System Active</span>
            </div>

            <div className="hidden sm:inline bg-slate-100 border border-slate-200 text-slate-600 text-[11px] font-mono uppercase px-2.5 py-1.5 rounded-md font-bold">
              Scan ID: <span className="text-slate-900 font-semibold">#842-XJ</span>
            </div>

            {historyCount > 0 && (
              <div className="bg-slate-50 text-slate-600 text-[11px] px-2.5 py-1.5 rounded-md border border-slate-200 font-mono hidden sm:block">
                Cabinet Scans: <span className="font-bold text-slate-900">{historyCount}</span>
              </div>
            )}

            <button
              id="header-info-btn"
              onClick={() => setShowInfo(!showInfo)}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 px-4 py-1.5 sm:py-2 rounded-md border border-slate-200 transition-all flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest cursor-pointer"
              title="System Instructions & Specifications"
            >
              <Info className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Inspect Model Spec</span>
            </button>
          </div>
        </div>
      </div>

      {/* Slide down specifications info banner */}
      <AnimatePresence>
        {showInfo && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="overflow-hidden bg-slate-50 border-t border-slate-200"
            id="system-spec-drawer"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
              <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-sm relative">
                <button
                  onClick={() => setShowInfo(false)}
                  className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>

                <h3 className="font-display font-bold text-sm text-slate-950 uppercase tracking-widest flex items-center gap-2 mb-3">
                  <Cpu className="w-4 h-4 text-emerald-600" />
                  Structured Pathology AI Specifications
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-slate-600 font-sans">
                  <div className="space-y-2">
                    <h4 className="font-bold text-slate-800 flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                      Role Identity
                    </h4>
                    <p className="leading-relaxed">
                      Operates under strict instruction sets as an expert agricultural assistant specializing in plant pathology and agronomy for commercial crops.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-bold text-slate-800 flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5 text-emerald-500" />
                      Inference Schemas
                    </h4>
                    <p className="leading-relaxed">
                      Diagnoses are channeled through a strict system json model outlining: Crop Taxonomy, Health Assessment (Healthy/Diseased), Pathology Classifications, and Action-Ready Precautionary Steps.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-semibold text-slate-800">
                      Processing Flow
                    </h4>
                    <p className="leading-relaxed">
                      Uses <strong>gemini-3.5-flash</strong> and client-provided base64 images. Ensures 100% server-side secret isolation with real-time feedback loops.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
