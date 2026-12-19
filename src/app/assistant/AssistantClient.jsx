"use client";
import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowUpRight, Bot, Check, Copy, ExternalLink, Moon, Plus, RefreshCw, Send, ShieldCheck, Sparkles, Sun, Trash2, User as UserIcon, } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/context/AuthContext";
const SUGGESTED_QUESTIONS = [
    {
        topic: "Physics Lab",
        prompt: "How do I reach the Physics Lab from the main entrance?",
    },
    {
        topic: "CSE Dept",
        prompt: "Where is the CSE Department?",
    },
    {
        topic: "Library",
        prompt: "Guide me to the library from the main entrance.",
    },
    {
        topic: "Faculty",
        prompt: "Which faculty members are currently available?",
    },
    {
        topic: "Principal",
        prompt: "Where is the Principal's office?",
    },
    {
        topic: "Third Floor",
        prompt: "What rooms and labs are on the third floor?",
    },
];
const MAX_MESSAGE_LENGTH = 1000;
/**
 * Safely renders light Markdown (paragraphs, bullet lines, and **bold**) as React nodes
 * without dangerouslySetInnerHTML so LLM output can never inject HTML/scripts.
 */
function renderSafeFormattedText(text, darkMode) {
    const renderInlineBold = (line, keyPrefix) => {
        const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
        return parts.map((part, idx) => {
            if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
                return (<strong key={`${keyPrefix}-b-${idx}`} className="font-semibold">
            {part.slice(2, -2)}
          </strong>);
            }
            if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
                return (<code key={`${keyPrefix}-c-${idx}`} className={`px-1 py-0.5 rounded font-mono text-[12px] ${darkMode ? "bg-slate-700 text-teal-200" : "bg-slate-200/80 text-[#0f274a]"}`}>
            {part.slice(1, -1)}
          </code>);
            }
            return <React.Fragment key={`${keyPrefix}-t-${idx}`}>{part}</React.Fragment>;
        });
    };
    const lines = text.split("\n");
    const blocks = [];
    let listBuffer = [];
    const flushList = (idx) => {
        if (listBuffer.length === 0)
            return;
        blocks.push(<ul key={`ul-${idx}`} className="list-disc pl-5 space-y-1 my-1.5">
        {listBuffer.map((item, i) => (<li key={`li-${idx}-${i}`} className="leading-relaxed">
            {renderInlineBold(item, `li-${idx}-${i}`)}
          </li>))}
      </ul>);
        listBuffer = [];
    };
    lines.forEach((rawLine, idx) => {
        const line = rawLine.trim();
        if (!line) {
            flushList(idx);
            return;
        }
        const bulletMatch = line.match(/^(?:[-*•]|\d+\.)\s+(.+)$/);
        if (bulletMatch) {
            listBuffer.push(bulletMatch[1]);
            return;
        }
        flushList(idx);
        blocks.push(<p key={`p-${idx}`} className={`leading-relaxed ${darkMode ? "text-slate-100" : "text-slate-800"}`}>
        {renderInlineBold(line, `p-${idx}`)}
      </p>);
    });
    flushList(lines.length);
    return <div className="space-y-1.5 text-sm break-words">{blocks}</div>;
}
export function AssistantClient({ user }) {
    const { user: firebaseUser } = useAuth();
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState(null);
    const [failedPrompt, setFailedPrompt] = useState(null);
    const [copiedId, setCopiedId] = useState(null);
    const [darkMode, setDarkMode] = useState(false);
    const [status, setStatus] = useState(null);
    const [remainingMinute, setRemainingMinute] = useState(null);
    const endOfChatRef = useRef(null);
    const inputRef = useRef(null);
    useEffect(() => {
        try {
            const saved = window.localStorage.getItem("cm_ai_theme");
            if (saved === "dark")
                setDarkMode(true);
        }
        catch {
            // ignore storage restrictions
        }
    }, []);
    useEffect(() => {
        let active = true;
        async function loadStatus() {
            try {
                const headers = {};
                if (firebaseUser) {
                    const token = await firebaseUser.getIdToken();
                    if (token)
                        headers.Authorization = `Bearer ${token}`;
                }
                const res = await fetch("/api/assistant", { headers, cache: "no-store" });
                if (!res.ok)
                    return;
                const data = (await res.json());
                if (active) {
                    setStatus(data);
                    setRemainingMinute(data.rateLimit.remainingMinute);
                }
            }
            catch {
                // non-fatal status check
            }
        }
        loadStatus();
        return () => {
            active = false;
        };
    }, [firebaseUser]);
    useEffect(() => {
        endOfChatRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }, [messages, loading]);
    function toggleDarkMode() {
        setDarkMode((prev) => {
            const next = !prev;
            try {
                window.localStorage.setItem("cm_ai_theme", next ? "dark" : "light");
            }
            catch {
                // ignore
            }
            return next;
        });
    }
    function startNewConversation() {
        setMessages([]);
        setInput("");
        setErrorMsg(null);
        setFailedPrompt(null);
        inputRef.current?.focus();
    }
    async function copyMessage(id, text) {
        try {
            await navigator.clipboard.writeText(text);
            setCopiedId(id);
            setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
        }
        catch {
            // clipboard permission unavailable
        }
    }
    async function sendQuestion(promptText, isRetry = false) {
        const trimmed = promptText.trim();
        if (!trimmed || loading)
            return;
        if (trimmed.length > MAX_MESSAGE_LENGTH) {
            setErrorMsg(`Please keep questions under ${MAX_MESSAGE_LENGTH} characters.`);
            return;
        }
        setErrorMsg(null);
        setFailedPrompt(null);
        const priorHistory = messages.slice(-6).map((m) => ({
            role: m.role,
            content: m.content,
        }));
        if (!isRetry) {
            const userMsg = {
                id: `u_${Date.now()}`,
                role: "user",
                content: trimmed,
                timestamp: new Date().toISOString(),
            };
            setMessages((prev) => [...prev, userMsg]);
            setInput("");
        }
        setLoading(true);
        try {
            const headers = {
                "Content-Type": "application/json",
            };
            if (firebaseUser) {
                const token = await firebaseUser.getIdToken();
                if (token)
                    headers.Authorization = `Bearer ${token}`;
            }
            const res = await fetch("/api/assistant", {
                method: "POST",
                headers,
                body: JSON.stringify({
                    message: trimmed,
                    history: isRetry ? priorHistory.slice(0, -1) : priorHistory,
                }),
            });
            const data = (await res.json());
            if (!res.ok || !data.reply) {
                setErrorMsg(data.error || "Campusmate AI could not answer that right now.");
                setFailedPrompt(trimmed);
                return;
            }
            if (typeof data.remainingRequests?.minute === "number") {
                setRemainingMinute(data.remainingRequests.minute);
            }
            const aiMsg = {
                id: `a_${Date.now()}`,
                role: "assistant",
                content: data.reply,
                sources: data.sources ?? [],
                followUps: data.followUps ?? [],
                grounded: data.grounded,
                redactedPiiTypes: data.redactedPiiTypes ?? [],
                model: data.model,
                timestamp: data.timestamp || new Date().toISOString(),
            };
            setMessages((prev) => [...prev, aiMsg]);
        }
        catch {
            setErrorMsg("Network error while reaching Campusmate AI. Please check your connection and retry.");
            setFailedPrompt(trimmed);
        }
        finally {
            setLoading(false);
        }
    }
    function handleKeyDown(e) {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            void sendQuestion(input);
        }
    }
    const cardBg = darkMode
        ? "bg-slate-900 border-slate-700/80 text-slate-100"
        : "bg-white border-slate-200 text-slate-900";
    const subtleBg = darkMode
        ? "bg-slate-800/80 border-slate-700 text-slate-200"
        : "bg-slate-50 border-slate-200 text-slate-700";
    return (<AppShell user={user} title="Campusmate AI Assistant" subtitle="Grounded campus guidance powered by Google Gemini & LangChain (read-only).">
      <div className="space-y-4 max-w-5xl mx-auto">
        {/* Privacy Notice Banner */}
        <section role="note" className={`rounded-2xl border p-3.5 sm:p-4 flex items-start gap-3 text-xs ${darkMode
            ? "bg-emerald-950/50 border-emerald-800/70 text-emerald-100"
            : "bg-emerald-50 border-emerald-200 text-emerald-950"}`}>
          <ShieldCheck className={`w-4 h-4 shrink-0 mt-0.5 ${darkMode ? "text-emerald-400" : "text-emerald-700"}`}/>
          <div className="space-y-1 min-w-0 leading-relaxed">
            <strong className="font-bold">AI Privacy &amp; Grounding Notice:</strong>{" "}
            <span>
              Do not enter passwords, USNs, phone numbers, email addresses, grades, or InPulse
              credentials — automatic redaction strips common sensitive patterns before messages go
              to Google Gemini. On the free Gemini API tier, prompts may be reviewed by Google for
              service improvement. Campusmate AI is read-only and never modifies database records.
            </span>
          </div>
        </section>

        {/* Main Chat Container */}
        <div data-theme={darkMode ? "dark" : "light"} className={`rounded-3xl border shadow-sm overflow-hidden flex flex-col min-h-[600px] sm:min-h-[640px] transition-colors ${cardBg}`}>
          {/* Chat Header Toolbar */}
          <div className={`px-4 sm:px-5 py-3.5 border-b flex flex-wrap items-center justify-between gap-2.5 ${darkMode ? "border-slate-800 bg-slate-950/50" : "border-slate-200 bg-[#f8fafc]"}`}>
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="h-9 w-9 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0">
                <Bot className="w-5 h-5"/>
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className={`text-sm font-bold truncate ${darkMode ? "text-white" : "text-[#0f274a]"}`}>
                    Campusmate AI
                  </h2>
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${status?.configured
            ? darkMode
                ? "bg-emerald-950 text-emerald-300 border-emerald-700"
                : "bg-emerald-50 text-emerald-800 border-emerald-200"
            : darkMode
                ? "bg-amber-950 text-amber-300 border-amber-700"
                : "bg-amber-50 text-amber-800 border-amber-200"}`}>
                    <Sparkles className="w-2.5 h-2.5"/>
                    {status
            ? status.configured
                ? `Gemini • ${status.model}`
                : "API Key Setup Needed"
            : "Checking status..."}
                  </span>
                </div>
                <p className={`text-[11px] truncate ${darkMode ? "text-slate-400" : "text-slate-500"}`}>
                  Read-only • Grounded in verified campus &amp; demo records
                  {remainingMinute !== null ? ` • ${remainingMinute} left this min` : ""}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button type="button" onClick={toggleDarkMode} aria-label={darkMode ? "Switch chat to light mode" : "Switch chat to dark mode"} title={darkMode ? "Light mode" : "Dark mode"} className={`p-2 rounded-xl border text-xs font-medium transition ${darkMode
            ? "border-slate-700 text-amber-300 hover:bg-slate-800"
            : "border-slate-200 text-slate-600 hover:bg-slate-100"}`}>
                {darkMode ? <Sun className="w-4 h-4"/> : <Moon className="w-4 h-4"/>}
              </button>
              <button type="button" onClick={startNewConversation} className={`inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl border text-xs font-semibold transition ${darkMode
            ? "border-slate-700 text-slate-200 hover:bg-slate-800"
            : "border-slate-200 text-slate-700 hover:bg-slate-100"}`}>
                <Plus className="w-3.5 h-3.5"/>
                <span className="hidden sm:inline">New Chat</span>
              </button>
              {messages.length > 0 && (<button type="button" onClick={startNewConversation} aria-label="Clear chat" title="Clear chat" className={`inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl border text-xs font-semibold transition ${darkMode
                ? "border-slate-700 text-rose-300 hover:bg-rose-950/50"
                : "border-slate-200 text-rose-600 hover:bg-rose-50"}`}>
                  <Trash2 className="w-3.5 h-3.5"/>
                  <span className="hidden sm:inline">Clear</span>
                </button>)}
            </div>
          </div>

          {/* Messages Viewport */}
          <div aria-live="polite" className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-5">
            {messages.length === 0 ? (<div className="h-full flex flex-col justify-center items-center text-center py-4 space-y-6">
                <div className="max-w-lg space-y-2">
                  <div className="mx-auto h-12 w-12 rounded-2xl bg-teal-600/15 text-teal-600 flex items-center justify-center">
                    <Sparkles className="w-6 h-6"/>
                  </div>
                  <h3 className={`text-lg font-bold ${darkMode ? "text-white" : "text-[#0f274a]"}`}>
                    Ask about Sahyadri Campus &amp; Campusmate
                  </h3>
                  <p className={`text-xs sm:text-sm ${darkMode ? "text-slate-400" : "text-slate-600"}`}>
                    Get quick, grounded answers about labs, rooms, faculty cabins, study materials,
                    weather, InPulse, Lost &amp; Found, and Hostel–Day Scholar Assistance.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full max-w-2xl text-left">
                  {SUGGESTED_QUESTIONS.map((item) => (<button key={item.topic} type="button" disabled={loading} onClick={() => void sendQuestion(item.prompt)} className={`p-3 rounded-2xl border text-left transition group ${subtleBg} ${darkMode
                    ? "hover:border-teal-500 hover:bg-slate-800"
                    : "hover:border-teal-400 hover:bg-white hover:shadow-xs"}`}>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-teal-600">
                          {item.topic}
                        </span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-teal-500 shrink-0"/>
                      </div>
                      <p className={`text-xs font-medium mt-1 line-clamp-2 ${darkMode ? "text-slate-200" : "text-slate-800"}`}>
                        {item.prompt}
                      </p>
                    </button>))}
                </div>
              </div>) : (<>
                {messages.map((msg) => {
                const isUser = msg.role === "user";
                return (<div key={msg.id} className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"}`}>
                      {!isUser && (<div className="h-8 w-8 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                          <Bot className="w-4 h-4"/>
                        </div>)}

                      <div className={`max-w-[88%] sm:max-w-[78%] min-w-0 space-y-2 ${isUser ? "items-end" : "items-start"}`}>
                        <div className={`rounded-2xl px-4 py-3 border ${isUser
                        ? "bg-[#0f274a] border-[#0f274a] text-white"
                        : darkMode
                            ? "bg-slate-800 border-slate-700 text-slate-100"
                            : "bg-[#f8fafc] border-slate-200 text-slate-900"}`}>
                          {isUser ? (<p className="text-sm whitespace-pre-wrap break-words leading-relaxed">
                              {msg.content}
                            </p>) : (renderSafeFormattedText(msg.content, darkMode))}
                        </div>

                        {!isUser && (<div className="space-y-2 px-1">
                            {msg.redactedPiiTypes && msg.redactedPiiTypes.length > 0 && (<p className={`text-[11px] font-medium ${darkMode ? "text-amber-300" : "text-amber-700"}`}>
                                Sensitive pattern redacted before calling Gemini:{" "}
                                {msg.redactedPiiTypes.join(", ")}.
                              </p>)}

                            {msg.sources && msg.sources.length > 0 && (<div className="flex flex-wrap gap-1.5">
                                {msg.sources.map((src) => src.external ? (<a key={src.href} href={src.href} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition ${darkMode
                                    ? "bg-teal-950/60 border-teal-700 text-teal-300 hover:bg-teal-900/60"
                                    : "bg-teal-50 border-teal-200 text-teal-800 hover:bg-teal-100"}`}>
                                      {src.label}
                                      <ExternalLink className="w-3 h-3"/>
                                    </a>) : (<Link key={src.href} href={src.href} className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition ${darkMode
                                    ? "bg-slate-800 border-slate-600 text-teal-300 hover:border-teal-400"
                                    : "bg-white border-slate-200 text-[#0f274a] hover:border-teal-400"}`}>
                                      {src.label}
                                      <ArrowUpRight className="w-3 h-3"/>
                                    </Link>))}
                              </div>)}

                            <div className="flex items-center gap-2 flex-wrap">
                              <button type="button" onClick={() => void copyMessage(msg.id, msg.content)} className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium transition ${darkMode
                            ? "text-slate-400 hover:text-white hover:bg-slate-800"
                            : "text-slate-500 hover:text-slate-800 hover:bg-slate-100"}`}>
                                {copiedId === msg.id ? (<>
                                    <Check className="w-3 h-3 text-emerald-500"/>
                                    Copied
                                  </>) : (<>
                                    <Copy className="w-3 h-3"/>
                                    Copy
                                  </>)}
                              </button>
                              {msg.grounded === false && (<span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${darkMode
                                ? "bg-amber-950/60 border-amber-700 text-amber-300"
                                : "bg-amber-50 border-amber-200 text-amber-800"}`}>
                                  Info not in verified catalog
                                </span>)}
                            </div>

                            {msg.followUps && msg.followUps.length > 0 && (<div className="flex flex-wrap gap-1.5 pt-1">
                                {msg.followUps.map((fq) => (<button key={fq} type="button" disabled={loading} onClick={() => void sendQuestion(fq)} className={`text-[11px] px-2.5 py-1 rounded-xl border transition text-left ${darkMode
                                    ? "border-slate-700 text-slate-300 hover:border-teal-500 hover:text-white"
                                    : "border-slate-200 text-slate-600 hover:border-teal-400 hover:text-[#0f274a]"}`}>
                                    {fq}
                                  </button>))}
                              </div>)}
                          </div>)}
                      </div>

                      {isUser && (<div className="h-8 w-8 rounded-xl bg-[#0f274a] text-white flex items-center justify-center shrink-0 mt-0.5">
                          <UserIcon className="w-4 h-4"/>
                        </div>)}
                    </div>);
            })}

                {loading && (<div className="flex gap-3 justify-start" role="status" aria-label="Campusmate AI is thinking">
                    <div className="h-8 w-8 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0">
                      <Bot className="w-4 h-4"/>
                    </div>
                    <div className={`rounded-2xl px-4 py-3 border flex items-center gap-2 text-xs ${darkMode
                    ? "bg-slate-800 border-slate-700 text-slate-300"
                    : "bg-[#f8fafc] border-slate-200 text-slate-600"}`}>
                      <span className="flex gap-1">
                        <span className="h-1.5 w-1.5 rounded-full bg-teal-500 animate-bounce"/>
                        <span className="h-1.5 w-1.5 rounded-full bg-teal-500 animate-bounce [animation-delay:120ms]"/>
                        <span className="h-1.5 w-1.5 rounded-full bg-teal-500 animate-bounce [animation-delay:240ms]"/>
                      </span>
                      <span>Thinking with Campusmate AI…</span>
                    </div>
                  </div>)}
              </>)}

            {errorMsg && (<div role="alert" className={`rounded-2xl border p-3.5 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${darkMode
                ? "bg-rose-950/60 border-rose-800 text-rose-100"
                : "bg-rose-50 border-rose-200 text-rose-900"}`}>
                <div className="flex items-start gap-2 min-w-0">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500"/>
                  <span className="leading-relaxed break-words">{errorMsg}</span>
                </div>
                {failedPrompt && (<button type="button" disabled={loading} onClick={() => void sendQuestion(failedPrompt, true)} className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold shrink-0 transition">
                    <RefreshCw className="w-3.5 h-3.5"/>
                    Retry
                  </button>)}
              </div>)}

            <div ref={endOfChatRef}/>
          </div>

          {/* Input Composer */}
          <form onSubmit={(e) => {
            e.preventDefault();
            void sendQuestion(input);
        }} className={`p-3 sm:p-4 border-t ${darkMode ? "border-slate-800 bg-slate-950/60" : "border-slate-200 bg-[#f8fafc]"}`}>
            <div className={`flex items-end gap-2 rounded-2xl border px-3 py-2 transition focus-within:ring-2 focus-within:ring-teal-500/40 ${darkMode
            ? "bg-slate-900 border-slate-700 text-white"
            : "bg-white border-slate-300 text-slate-900"}`}>
              <textarea ref={inputRef} rows={1} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={handleKeyDown} maxLength={MAX_MESSAGE_LENGTH + 50} placeholder="Ask about rooms, labs, faculty, resources, weather, or Campusmate..." aria-label="Message Campusmate AI" className="flex-1 min-w-0 resize-none bg-transparent text-sm placeholder:text-slate-400 focus:outline-none max-h-32 py-1"/>
              <button type="submit" disabled={loading || !input.trim() || input.trim().length > MAX_MESSAGE_LENGTH} aria-label="Send message" className="h-9 w-9 rounded-xl bg-teal-600 hover:bg-teal-500 disabled:opacity-40 disabled:cursor-not-allowed text-white flex items-center justify-center shrink-0 transition">
                <Send className="w-4 h-4"/>
              </button>
            </div>
            <div className={`flex items-center justify-between gap-2 mt-2 px-1 text-[11px] ${darkMode ? "text-slate-400" : "text-slate-500"}`}>
              <span>Enter to send • Shift+Enter for new line</span>
              <span className={input.length > MAX_MESSAGE_LENGTH ? "text-rose-500 font-semibold" : ""}>
                {input.length}/{MAX_MESSAGE_LENGTH}
              </span>
            </div>
          </form>
        </div>
      </div>
    </AppShell>);
}
