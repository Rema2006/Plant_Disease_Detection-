import { useState, useEffect } from "react";
import Header from "./components/Header";
import Dropzone from "./components/Dropzone";
import DiagnosisResult from "./components/DiagnosisResult";
import AdvisorChat from "./components/AdvisorChat";
import ScanHistory from "./components/ScanHistory";
import { CropDiagnosis, ScanHistoryItem } from "./types";
import { CropSample } from "./data/samples";
import { Sparkles, Sprout, HeartPulse, Activity } from "lucide-react";

export default function App() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>("image/jpeg");
  const [currentDiagnosis, setCurrentDiagnosis] = useState<CropDiagnosis | null>(null);
  const [status, setStatus] = useState<"idle" | "diagnosing" | "completed" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [history, setHistory] = useState<ScanHistoryItem[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isMock, setIsMock] = useState<boolean>(false);

  // Load history on initialization
  useEffect(() => {
    const saved = localStorage.getItem("crop_scan_history_v1");
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (err) {
        console.error("Failed to load local storage scan history:", err);
      }
    }
  }, []);

  // Sync to local storage
  const saveHistory = (items: ScanHistoryItem[]) => {
    setHistory(items);
    localStorage.setItem("crop_scan_history_v1", JSON.stringify(items));
  };

  // Preset Selection (Instant Mock Demo)
  const handlePresetSelected = (preset: CropSample) => {
    setSelectedImage(preset.imageUrl);
    setMimeType("image/jpeg");
    setCurrentDiagnosis({
      crop_identified: preset.crop_identified,
      status: preset.status,
      disease_name: preset.disease_name,
      confidence_score: preset.confidence_score,
      precautionary_measures: preset.precautionary_measures,
    });
    setStatus("completed");
    setActiveId(preset.id);
    setIsMock(true);
    setErrorMsg(null);
  };

  // Image uploaded/captured
  const handleImageSelected = (base64: string, type: string) => {
    setSelectedImage(base64);
    setMimeType(type);
    setCurrentDiagnosis(null);
    setStatus("idle");
    setActiveId(null);
    setIsMock(false);
    setErrorMsg(null);
  };

  // Reset/Clear workspace
  const handleClearImage = () => {
    setSelectedImage(null);
    setCurrentDiagnosis(null);
    setStatus("idle");
    setActiveId(null);
    setIsMock(false);
    setErrorMsg(null);
  };

  // Run real live Gemini crop analysis
  const handleDiagnoseNow = async () => {
    if (!selectedImage) return;

    setStatus("diagnosing");
    setErrorMsg(null);

    try {
      const response = await fetch("/api/analyze-crop", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          imageBase64: selectedImage,
          mimeType: mimeType,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || `Server returned error status ${response.status}`);
      }

      const diagnosisResult: CropDiagnosis = await response.json();

      setCurrentDiagnosis(diagnosisResult);
      setStatus("completed");
      setIsMock(false);

      // Add to cabinet scan history
      const uniqueId = `scan-${Date.now()}`;
      const historyItem: ScanHistoryItem = {
        id: uniqueId,
        crop_identified: diagnosisResult.crop_identified,
        status: diagnosisResult.status,
        disease_name: diagnosisResult.disease_name,
        confidence_score: diagnosisResult.confidence_score,
        precautionary_measures: diagnosisResult.precautionary_measures,
        timestamp: new Date().toISOString(),
        imageUrl: selectedImage.startsWith("data:") ? selectedImage : "https://images.unsplash.com/photo-1591857177580-fc82b17af0af?auto=format&fit=crop&w=150&q=80",
      };

      const updatedHistory = [historyItem, ...history];
      saveHistory(updatedHistory);
      setActiveId(uniqueId);
    } catch (err: any) {
      console.error(err);
      setStatus("error");
      setErrorMsg(err.message || "Diagnostics failed. Ensure server is online and valid Gemini API keys are attached.");
    }
  };

  // Select item from record drawer history
  const handleSelectHistory = (item: ScanHistoryItem) => {
    setSelectedImage(item.imageUrl);
    setCurrentDiagnosis({
      crop_identified: item.crop_identified,
      status: item.status,
      disease_name: item.disease_name,
      confidence_score: item.confidence_score,
      precautionary_measures: item.precautionary_measures,
    });
    setStatus("completed");
    setActiveId(item.id);
    setIsMock(false);
    setErrorMsg(null);
  };

  // Clear Scan History
  const handleClearHistory = () => {
    if (confirm("Are you sure you want to permanently clear all previous diagnostic records?")) {
      saveHistory([]);
      if (activeId && activeId.startsWith("scan-")) {
        handleClearImage();
      }
    }
  };

  const handleCopyJSON = () => {
    if (!currentDiagnosis) {
      alert("No diagnostic data to copy yet. Complete a scan or select a preset first.");
      return;
    }
    navigator.clipboard.writeText(JSON.stringify(currentDiagnosis, null, 2))
      .then(() => alert("Diagnostic JSON successfully copied to clipboard!"))
      .catch((err) => console.error("Could not copy:", err));
  };

  return (
    <div className="bg-slate-50 min-h-screen flex flex-col font-sans" id="app-viewport">
      {/* Structural Headers */}
      <Header historyCount={history.length} />

      {/* Main Container Stage */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8" id="workspace-container">
        
        {/* Quick welcome metrics dashboard banner */}
        <section className="bg-gradient-to-tr from-emerald-950 via-slate-900 to-slate-900 text-white rounded-lg p-6 sm:p-8 relative overflow-hidden border border-slate-200/10 shadow-sm" id="welcome-banner">
          {/* Backing decorative elements */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl -mr-20 -mt-20"></div>

          <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            {/* Header copy */}
            <div className="md:col-span-8 space-y-3">
              <span className="inline-flex items-center gap-1.5 bg-emerald-500/10 text-emerald-300 font-mono text-[10px] uppercase font-bold tracking-widest px-3 py-1 rounded-sm border border-emerald-400/10">
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                Agronomic Intelligence Gateway
              </span>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-white tracking-tight uppercase">
                AI Leaf Pathology & Remediation
              </h2>
              <p className="text-slate-350 text-xs sm:text-sm font-sans max-w-xl leading-relaxed">
                Connect optical video feeds or snapshot images directly to our deep agricultural neural net. Instantly isolate fungal mold, bacterial blight, and viral wilt with accurate countermeasure guidelines.
              </p>
            </div>

            {/* Quick stats board */}
            <div className="md:col-span-4 grid grid-cols-3 gap-3">
              <div className="bg-white/5 border border-white/10 rounded-lg p-3.5 text-center">
                <Sprout className="w-5 h-5 mx-auto text-emerald-400 mb-1" />
                <p className="text-[9px] font-mono text-slate-400 uppercase tracking-widest font-bold">Flora Match</p>
                <p className="font-display font-bold text-base text-white mt-0.5">Dual-Sci</p>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-lg p-3.5 text-center">
                <HeartPulse className="w-5 h-5 mx-auto text-emerald-400 mb-1" />
                <p className="text-[9px] font-mono text-slate-400 uppercase tracking-widest font-bold">Diagnoses</p>
                <p className="font-display font-bold text-base text-white mt-0.5">{history.length}</p>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-lg p-3.5 text-center">
                <Activity className="w-5 h-5 mx-auto text-emerald-400 mb-1" />
                <p className="text-[9px] font-mono text-slate-400 uppercase tracking-widest font-bold">Latency</p>
                <p className="font-display font-bold text-base text-white mt-0.5">&lt; 2.5s</p>
              </div>
            </div>
          </div>
        </section>

        {/* Modular Diagnostics columns layout */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="workspace-columns-layout">
          {/* FEED COLUMN (UPLOAD & RECORDS) */}
          <div className="lg:col-span-5 space-y-8" id="feeder-column">
            <Dropzone
              onImageSelected={handleImageSelected}
              onPresetSelected={handlePresetSelected}
              selectedImage={selectedImage}
              onClearImage={handleClearImage}
            />

            <ScanHistory
              history={history}
              onSelectHistory={handleSelectHistory}
              onClearHistory={handleClearHistory}
              activeId={activeId}
            />
          </div>

          {/* CLASSIFICATIONS & ACTIONS COLUMN */}
          <div className="lg:col-span-7 space-y-8" id="diagnostics-column">
            <DiagnosisResult
              status={status}
              diagnosis={currentDiagnosis}
              errorMsg={errorMsg}
              onDiagnoseNow={handleDiagnoseNow}
              hasSelectedImage={selectedImage !== null}
              isMock={isMock}
            />

            {/* Pathologist Chatbot Block */}
            <AdvisorChat
              cropIdentified={currentDiagnosis?.crop_identified || ""}
              diseaseName={currentDiagnosis?.disease_name || ""}
              status={currentDiagnosis?.status as "Healthy" | "Diseased" || "Healthy"}
              isEnabled={status === "completed" && currentDiagnosis !== null}
            />
          </div>
        </section>
      </main>

      {/* Footer Action Bar - Geometric Balance Layout */}
      <footer className="h-16 border-t border-slate-200 bg-white flex items-center justify-between px-4 sm:px-8" id="app-footer">
        <div className="text-[10px] font-mono text-slate-400 truncate max-w-[50%]">
          {currentDiagnosis ? (
            <span>JSON: {`{ "crop": "${currentDiagnosis.crop_identified}", "status": "${currentDiagnosis.status}", "confidence": ${currentDiagnosis.confidence_score} }`}</span>
          ) : (
            <span>JSON: Waiting for feed input analysis...</span>
          )}
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handleCopyJSON}
            disabled={!currentDiagnosis}
            className="px-4 sm:px-6 py-2 bg-slate-100 text-slate-700 text-[10px] sm:text-xs font-bold uppercase tracking-widest border border-slate-200 rounded-md hover:bg-slate-200 transition-colors cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
          >
            Copy JSON
          </button>
          <button 
            onClick={handleClearImage}
            className="px-4 sm:px-6 py-2 bg-emerald-900 hover:bg-emerald-950 text-white text-[10px] sm:text-xs font-bold uppercase tracking-widest rounded-md transition-colors cursor-pointer"
          >
            New Analysis
          </button>
        </div>
      </footer>
    </div>
  );
}
