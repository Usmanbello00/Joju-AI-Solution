import React, { useState } from "react";
import { 
  Sparkles, Send, BrainCircuit, RefreshCw, FileText, Gift, HelpCircle, 
  Coins, AlertTriangle, ShieldCheck, ChevronRight
} from "lucide-react";

interface AICopilotProps {
  products: any[];
  customers: any[];
  sales: any[];
}

export default function AICopilot({ products, customers, sales }: AICopilotProps) {
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([
    {
      role: 'assistant',
      content: `### 👋 Welcome to your Frozen Foods AI Intelligence Auditor & Copilot!

I have audited your **customers' directories**, **product inventory shelves**, and **transaction sales rolls** in real-time. How can I assist you with auditing or rewarding your clients today?

**Quick audits you can trigger immediately:**
1. 📈 **Financial Margin Audit**: Audits current costs vs retail prices to detect under-priced stock.
2. 🎁 **Monthly Loyalty Rewards Generator**: Analyzes your highest-spending accounts to recommend rebate programs.
3. ⚠️ **Supply Refill Warnings**: Tells you what frozen meats, fish kgs or drinks packages will trigger stockouts soonest based on sale velocities.
4. 📱 **WhatsApp Promotion Message Draft**: Writes tailored, high-converting social promotional offers for your top customers.`
    }
  ]);
  const [userInput, setUserInput] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const triggerPresetAudit = (promptText: string) => {
    setUserInput(promptText);
    handleSend(new Event('submit') as any, promptText);
  };

  const handleSend = async (e: React.FormEvent, overridePrompt?: string) => {
    if (e) e.preventDefault();
    const query = (overridePrompt || userInput).trim();
    if (!query) return;

    // Append user message
    const updatedMessages = [...messages, { role: 'user' as const, content: query }];
    setMessages(updatedMessages);
    setUserInput("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/ai/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: query })
      });
      
      const data = await res.json();
      if (res.ok) {
        setMessages([...updatedMessages, { role: 'assistant' as const, content: data.response || "No response received" }]);
      } else {
        throw new Error(data.error || "Failed to finalize Gemini response.");
      }
    } catch (err: any) {
      setMessages([...updatedMessages, { 
        role: 'assistant' as const, 
        content: `### ❌ Audit Analysis Postponed\n\n${err.message || 'The backend was unable to parse Gemini parameters. Ensure your server environment matches standard rules.'}` 
      }]);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start font-sans">
      
      {/* QUICK PRESETS BOARD (COL-4) */}
      <div className="lg:col-span-4 space-y-4">
        <div className="bg-gradient-to-br from-gray-900 to-slate-800 text-white p-5 rounded-2xl shadow-md space-y-3 border border-slate-750">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-emerald-500/20 rounded-lg text-emerald-300">
              <BrainCircuit className="h-5 w-5 animate-pulse" />
            </div>
            <h3 className="font-bold text-sm tracking-wide font-display">Operational AI Copilot</h3>
          </div>
          <p className="text-[11px] text-slate-350 leading-relaxed font-sans font-medium">
            Instantly execute real-time audits on inventory costs, identify loyalty point anomalies, and generate customized promotional materials with server-side Gemini 3.5.
          </p>
          <div className="text-[10px] bg-emerald-500/10 border border-emerald-500/20 p-2.5 rounded-lg text-emerald-300 flex items-center gap-1.5 font-sans font-medium">
            <ShieldCheck className="h-4 w-4" /> Secures Gemini credentials on the server
          </div>
        </div>

        {/* Quick action cards */}
        <div className="space-y-2">
          <button
            onClick={() => triggerPresetAudit("Give me a comprehensive Profit & Loss margin audit of all frozen food kgs and soft drinks. Tell me exactly where we are losing margins, analyze Titus and Croaker fish costs against Coke, and list the average product gross markup.")}
            className="w-full p-3 bg-white hover:bg-slate-50 border border-gray-100 hover:border-emerald-300 rounded-xl text-left block transition-all group shadow-2xs active:scale-98"
          >
            <div className="flex items-center justify-between pb-1">
              <span className="font-bold font-display text-gray-800 text-xs">📈 Profit & Loss Audit</span>
              <ChevronRight className="h-3.5 w-3.5 text-gray-300 group-hover:text-emerald-600 transition-colors" />
            </div>
            <p className="text-[10px] text-gray-400 font-sans leading-normal">Inspect markup differences on Titus fish vs soft drink categories.</p>
          </button>

          <button
            onClick={() => triggerPresetAudit("Analyze customer directories. Find who spent the most revenue or has highest loyalty points, and write a customized loyalty program reward idea for each high-tier customer including a specific offer on chicken kgs or drinks crates.")}
            className="w-full p-3 bg-white hover:bg-slate-50 border border-gray-100 hover:border-emerald-300 rounded-xl text-left block transition-all group shadow-2xs active:scale-98"
          >
            <div className="flex items-center justify-between pb-1">
              <span className="font-bold font-display text-gray-800 text-xs">🎁 Tailor Rewards & Loyalty</span>
              <ChevronRight className="h-3.5 w-3.5 text-gray-300 group-hover:text-emerald-600 transition-colors" />
            </div>
            <p className="text-[10px] text-gray-400 font-sans leading-normal">Recommend point-based rebates for top spending wholesalers like Chioma.</p>
          </button>

          <button
            onClick={() => triggerPresetAudit("Compare current inventory counts against minStockLevels. Tell me which products have low stock, estimate the total supply replenishment cost to refill them completely, and predict which we should stock up for hot summer months.")}
            className="w-full p-3 bg-white hover:bg-slate-50 border border-gray-100 hover:border-emerald-300 rounded-xl text-left block transition-all group shadow-2xs active:scale-98"
          >
            <div className="flex items-center justify-between pb-1">
              <span className="font-bold font-display text-gray-800 text-xs">⚠️ Refill Velocities & Alerts</span>
              <ChevronRight className="h-3.5 w-3.5 text-gray-300 group-hover:text-emerald-600 transition-colors" />
            </div>
            <p className="text-[10px] text-gray-400 font-sans leading-normal">Generate cost projections to restock all low inventory items.</p>
          </button>

          <button
            onClick={() => triggerPresetAudit("Help me write an exciting WhatsApp marketing promo text. Focus on titanium frozen Titus fish buy options, add prices, mention we accept bank transfers and card POS on-site, and format with emojis for bulk buyers.")}
            className="w-full p-3 bg-white hover:bg-slate-50 border border-gray-100 hover:border-emerald-300 rounded-xl text-left block transition-all group shadow-2xs active:scale-98"
          >
            <div className="flex items-center justify-between pb-1">
              <span className="font-bold font-display text-gray-800 text-xs">📱 Write WhatsApp Broadcast</span>
              <ChevronRight className="h-3.5 w-3.5 text-gray-300 group-hover:text-emerald-600 transition-colors" />
            </div>
            <p className="text-[10px] text-gray-400 font-sans leading-normal">Bulk WhatsApp broadcast copywriting targeting Titus fish and packing crates.</p>
          </button>
        </div>
      </div>

      {/* CHAT INTERACTIVE WINDOW (COL-8) */}
      <div className="lg:col-span-8 bg-white border border-gray-100 rounded-2xl shadow-sm flex flex-col h-[520px] overflow-hidden">
        
        {/* Chat top header */}
        <div className="bg-gray-50 border-b border-gray-100 p-4.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <h4 className="font-bold text-gray-800 text-xs font-display tracking-tight">AI Co-Auditor Terminal</h4>
          </div>
          <span className="text-[10px] font-mono text-gray-400">Gemini 3.5 Flash Model loaded</span>
        </div>

        {/* Scrollable messages panel */}
        <div className="flex-1 p-5 overflow-y-auto space-y-4 text-xs font-sans">
          {messages.map((m, idx) => (
            <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`p-4 rounded-2xl max-w-xl leading-relaxed space-y-2 border ${
                m.role === 'user' 
                  ? 'bg-emerald-600 text-white border-emerald-500 rounded-tr-transparent shadow-xs font-medium' 
                  : 'bg-slate-50 text-gray-800 border-slate-100 rounded-tl-transparent font-sans'
              }`}>
                {/* Visual role identifiers */}
                {m.role === 'assistant' && (
                  <span className="inline-flex items-center gap-1 text-[9px] uppercase font-black text-emerald-700 tracking-wider mb-1 bg-emerald-100/60 px-2 py-0.5 rounded">
                    🤖 Systems Auditor
                  </span>
                )}
                
                {/* Lightweight text presentation */}
                <div className="whitespace-pre-line text-xs font-medium space-y-2">
                  {m.content}
                </div>
              </div>
            </div>
          ))}

          {submitting && (
            <div className="flex justify-start">
              <div className="bg-slate-50 text-gray-400 border border-slate-100 p-4 rounded-2xl rounded-tl-transparent flex items-center gap-2">
                <RefreshCw className="h-4 w-4 animate-spin text-emerald-600" />
                <span className="text-[11px] font-medium animate-pulse">Gemini analyzing warehouse ledger audits...</span>
              </div>
            </div>
          )}
        </div>

        {/* Chat input form */}
        <form onSubmit={handleSend} className="bg-gray-50 p-3 border-t border-gray-100 flex gap-2">
          <input
            type="text"
            id="copilot-input"
            className="flex-1 text-xs bg-white border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-sans"
            placeholder="Ask Copilot e.g., 'Optimize bulk discounts on chicken' or 'Audit Titus fish cost margins'..."
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            disabled={submitting}
          />
          <button
            type="submit"
            disabled={submitting || !userInput.trim()}
            className={`px-4.5 rounded-xl text-white font-bold transition-all flex items-center justify-center gap-1.5 ${
              submitting || !userInput.trim() 
                ? 'bg-gray-300 cursor-not-allowed' 
                : 'bg-emerald-600 hover:bg-emerald-700 active:scale-95'
            }`}
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </form>

      </div>

    </div>
  );
}
