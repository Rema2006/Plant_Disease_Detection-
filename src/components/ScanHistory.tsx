import { ScanHistoryItem } from "../types";
import { History, Trash2, Calendar, ChevronRight, Ban } from "lucide-react";
import { motion } from "motion/react";

interface ScanHistoryProps {
  history: ScanHistoryItem[];
  onSelectHistory: (item: ScanHistoryItem) => void;
  onClearHistory: () => void;
  activeId: string | null;
}

export default function ScanHistory({
  history,
  onSelectHistory,
  onClearHistory,
  activeId,
}: ScanHistoryProps) {
  return (
    <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm space-y-4" id="history-panel-wrapper">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-emerald-600" />
          <h2 className="font-display font-bold text-sm text-slate-800 uppercase tracking-widest">
            Diagnostic Records Cabinet
          </h2>
        </div>

        {history.length > 0 && (
          <button
            id="clear-all-history-btn"
            onClick={onClearHistory}
            className="text-[10px] font-mono text-slate-400 hover:text-red-500 font-bold transition-colors flex items-center gap-1 cursor-pointer uppercase tracking-wider"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Purge records
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="text-center py-8 font-sans text-slate-400 border border-dashed border-slate-200 rounded-lg" id="empty-history">
          <Ban className="w-6 h-6 text-slate-300 mx-auto mb-1.5 stroke-1" />
          <p className="font-bold text-xs text-slate-700 uppercase tracking-wider">No records found</p>
          <p className="text-[10px] text-slate-500 mt-1 max-w-xs mx-auto px-4">
            Processed diagnostics will appear here for subsequent reference.
          </p>
        </div>
      ) : (
        <div className="max-h-[300px] overflow-y-auto divide-y divide-slate-100 pr-1 space-y-1.5" id="history-items-list">
          {history.map((item) => {
            const dateObj = new Date(item.timestamp);
            const dateFormatted = isNaN(dateObj.getTime()) 
              ? "Recent" 
              : dateObj.toLocaleDateString([], { month: "short", day: "numeric" }) + " " + dateObj.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

            const isSelected = activeId === item.id;

            return (
              <motion.button
                id={`history-item-${item.id}`}
                key={item.id}
                onClick={() => onSelectHistory(item)}
                whileHover={{ x: 2 }}
                className={`w-full text-left p-3 rounded-lg transition-all flex gap-3 items-center cursor-pointer border ${
                  isSelected
                    ? "bg-slate-50 border-emerald-500 shadow-sm"
                    : "bg-slate-50/30 hover:bg-slate-50 border-transparent hover:border-slate-200"
                }`}
              >
                {/* Mini Image Preview */}
                <img
                  src={item.imageUrl}
                  alt={item.crop_identified}
                  className="w-10 h-10 rounded-sm object-cover bg-slate-100 flex-shrink-0 border border-slate-200"
                  referrerPolicy="no-referrer"
                />

                {/* Details */}
                <div className="flex-grow overflow-hidden">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold text-xs text-slate-800 truncate leading-none">
                      {item.crop_identified.split("(")[0]}
                    </p>
                    <span className={`text-[9px] font-mono font-bold uppercase rounded px-1.5 py-0.5 border flex-shrink-0 ${
                      item.status === "Healthy"
                        ? "bg-emerald-50 text-emerald-800 border-emerald-100"
                        : "bg-red-50 text-red-800 border-red-150"
                    }`}>
                      {item.status}
                    </span>
                  </div>

                  <p className="text-[10px] text-slate-500 truncate mt-0.5">
                    {item.status === "Healthy" ? "Leaf system clean" : item.disease_name}
                  </p>

                  <div className="flex items-center gap-1.5 text-[9px] text-slate-400 font-mono mt-1">
                    <Calendar className="w-3 h-3 text-slate-350" />
                    <span>{dateFormatted}</span>
                  </div>
                </div>

                <ChevronRight className={`w-3.5 h-3.5 text-slate-400 ${isSelected ? "text-emerald-700 translate-x-0.5 font-bold" : ""}`} />
              </motion.button>
            );
          })}
        </div>
      )}
    </div>
  );
}
