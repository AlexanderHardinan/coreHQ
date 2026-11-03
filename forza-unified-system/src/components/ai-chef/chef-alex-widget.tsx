// File name: src/components/ai-chef/chef-alex-widget.tsx

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Bot,
  ChefHat,
  AlertTriangle,
  HelpCircle,
  Maximize2,
  Mic,
  MicOff,
  Minimize2,
  Send,
  Sparkles,
  Volume2,
  X,
} from "lucide-react";
import { canAccessPath, type UserRole } from "@/lib/auth/permissions";
import { chefAlexNavigationUrl, resolveChefAlexNavigation } from "@/components/ai-chef/chef-alex-navigation";
import {
  getChefAlexPageContext,
  getChefAlexQuickQuestions,
} from "@/components/ai-chef/chef-alex-knowledge";

type ChefAlexAlert = {
  id: string;
  severity: "critical" | "warning";
  category: string;
  brand: string;
  outlet: string;
  subject: string;
  detail: string;
  action: string;
};

type VoiceRecognition = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

type ChefAlexMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

type ChefAlexWidgetProps = {
  role?: UserRole;
};

function createMessageId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function useTypewriterText(text: string, speed = 18) {
  const [displayText, setDisplayText] = useState("");

  useEffect(() => {
    setDisplayText("");

    if (!text) {
      return;
    }

    let index = 0;

    const interval = window.setInterval(() => {
      index += 1;
      setDisplayText(text.slice(0, index));

      if (index >= text.length) {
        window.clearInterval(interval);
      }
    }, speed);

    return () => {
      window.clearInterval(interval);
    };
  }, [speed, text]);

  return displayText;
}

export function ChefAlexWidget({ role }: ChefAlexWidgetProps) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentBrand = (searchParams.get("brand") || "FORZA").toUpperCase();

  const quickQuestions = useMemo(
    () => getChefAlexQuickQuestions(pathname),
    [pathname],
  );

  const pageContext = useMemo(() => getChefAlexPageContext(pathname), [pathname]);

  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [alertData, setAlertData] = useState<{ critical: number; warning: number; risks: ChefAlexAlert[]; checkedAt: string } | null>(null);
  const [alertsError, setAlertsError] = useState("");
  const recognitionRef = useRef<VoiceRecognition | null>(null);
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeTypedMessageId, setActiveTypedMessageId] = useState("");
  const [messages, setMessages] = useState<ChefAlexMessage[]>([
    {
      id: createMessageId(),
      role: "assistant",
      content:
        "Chef Alex AI Manager ready. Ask for an operational analysis or tell me to open any module. For example: Bring me to Sales Performance under Forza. You can also use the microphone for voice navigation.",
    },
  ]);

  const latestAssistantMessage = useMemo(() => {
    return [...messages].reverse().find((message) => message.role === "assistant");
  }, [messages]);

  const typedAssistantText = useTypewriterText(
    latestAssistantMessage?.id === activeTypedMessageId
      ? latestAssistantMessage.content
      : "",
    16,
  );

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let mounted = true;
    async function refreshAlerts() {
      try {
        const response = await fetch(`/api/chef-alex?brand=${encodeURIComponent(currentBrand)}`, { cache: "no-store" });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "Unable to load operational alerts.");
        if (mounted) {
          setAlertData(result.alerts || null);
          setAlertsError("");
        }
      } catch (error) {
        if (mounted) setAlertsError(error instanceof Error ? error.message : "Alert monitoring is unavailable.");
      }
    }
    void refreshAlerts();
    const interval = window.setInterval(() => void refreshAlerts(), 90000);
    return () => { mounted = false; window.clearInterval(interval); };
  }, [currentBrand]);

  useEffect(() => () => {
    recognitionRef.current?.stop();
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
  }, []);

  function toggleListening() {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }
    const browser = window as unknown as {
      SpeechRecognition?: new () => VoiceRecognition;
      webkitSpeechRecognition?: new () => VoiceRecognition;
    };
    const Recognition = browser.SpeechRecognition || browser.webkitSpeechRecognition;
    if (!Recognition) {
      setAlertsError("Speech recognition is unsupported in this browser. Use Chrome or Edge with microphone permissions.");
      return;
    }
    try {
      const recognition = new Recognition();
      recognition.lang = "en-US";
      recognition.interimResults = false;
      recognition.continuous = false;
      recognition.onresult = (event) => {
        const transcript = event.results[0]?.[0]?.transcript?.trim();
        if (transcript) {
          setInput(transcript);
          void sendQuestion(transcript);
        }
      };
      recognition.onerror = (event) => {
        setIsListening(false);
        setAlertsError(`Microphone: ${event.error}`);
      };
      recognition.onend = () => setIsListening(false);
      recognitionRef.current = recognition;
      recognition.start();
      setAlertsError("");
      setIsListening(true);
    } catch {
      setAlertsError("Unable to start speech recognition. Check microphone permissions.");
    }
  }


  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages, typedAssistantText, isThinking]);

  useEffect(() => {
    if (!latestAssistantMessage || latestAssistantMessage.id !== activeTypedMessageId) {
      setIsSpeaking(false);
      return;
    }

    if (typedAssistantText.length < latestAssistantMessage.content.length) {
      setIsSpeaking(true);
      return;
    }

    setIsSpeaking(false);
  }, [activeTypedMessageId, latestAssistantMessage, typedAssistantText]);

  useEffect(() => {
    if (!isVoiceEnabled || !latestAssistantMessage) {
      return;
    }

    if (latestAssistantMessage.id !== activeTypedMessageId) {
      return;
    }

    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      return;
    }

    const utterance = new SpeechSynthesisUtterance(latestAssistantMessage.content);
    utterance.rate = 0.92;
    utterance.pitch = 0.88;
    utterance.volume = 0.9;

    utterance.onstart = () => {
      setIsSpeaking(true);
    };

    utterance.onend = () => {
      setIsSpeaking(false);
    };

    utterance.onerror = () => {
      setIsSpeaking(false);
    };

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);

    return () => {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    };
  }, [activeTypedMessageId, isVoiceEnabled, latestAssistantMessage]);

  async function getChefAlexAiAnswer(question: string) {
    const response = await fetch("/api/chef-alex", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question, pathname, brand: currentBrand }),
    });
    const result = await response.json();
    if (result.alerts) setAlertData(result.alerts);
    if (!response.ok) throw new Error(result.message || "Operational analysis failed.");
    return String(result.answer || "").trim();
  }

  async function sendQuestion(question: string) {
    const cleanQuestion = question.trim();
    if (!cleanQuestion || isThinking) return;
    const userMessage: ChefAlexMessage = {
      id: createMessageId(), role: "user", content: cleanQuestion,
    };
    setMessages((current) => [...current, userMessage]);
    setInput("");

    // Navigate locally for explicit page requests; do not ask the language model
    // to invent a destination or navigate to untrusted addresses.
    const navigation = resolveChefAlexNavigation(cleanQuestion, currentBrand);
    if (navigation) {
      const allowed = !role || canAccessPath(role, navigation.path);
      const message: ChefAlexMessage = {
        id: createMessageId(),
        role: "assistant",
        content: allowed
          ? `Opening ${navigation.label} for ${navigation.brand}...`
          : `Your ${role} account does not have permission to open ${navigation.label}.`,
      };
      setMessages((current) => [...current, message]);
      setActiveTypedMessageId(message.id);
      if (allowed) router.push(chefAlexNavigationUrl(navigation));
      return;
    }

    setIsThinking(true);
    try {
      const answer = await getChefAlexAiAnswer(cleanQuestion);
      const message: ChefAlexMessage = {
        id: createMessageId(), role: "assistant", content: answer || "No analysis returned.",
      };
      setMessages((current) => [...current, message]);
      setActiveTypedMessageId(message.id);
    } catch (error) {
      const message: ChefAlexMessage = {
        id: createMessageId(), role: "assistant",
        content: `Live manager analysis unavailable: ${error instanceof Error ? error.message : "Unknown error"}. No action was executed.`,
      };
      setMessages((current) => [...current, message]);
      setActiveTypedMessageId(message.id);
    } finally {
      setIsThinking(false);
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    sendQuestion(input);
  }

  return (
    <>
      {!isOpen ? (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-[80] flex items-center gap-3 rounded-full border border-slate-200 bg-slate-950 px-5 py-4 text-sm font-black text-white shadow-2xl transition hover:-translate-y-1 hover:shadow-slate-400/40"
          aria-label="Open Chef Alex AI Manager"
        >
          <span className="relative h-12 w-12 overflow-hidden rounded-full border-2 border-white bg-slate-900 shadow-lg">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/chef-alex/chef-alex-avatar.png"
              alt="Chef Alex"
              className="h-full w-full scale-125 object-cover object-top"
            />
            <span className="absolute -right-1 -top-1 h-4 w-4 animate-ping rounded-full bg-emerald-400" />
            <span className="absolute -right-1 -top-1 h-4 w-4 rounded-full border-2 border-slate-950 bg-emerald-400" />
          </span>

          <span className="hidden sm:block">Chef Alex AI Manager</span>
          {alertData && alertData.critical > 0 ? (
            <span className="rounded-full bg-red-600 px-2 py-1 text-xs font-black text-white">{alertData.critical} critical</span>
          ) : null}
        </button>
      ) : null}

      {isOpen ? (
        <section
          className={`fixed bottom-6 right-6 z-[80] flex flex-col overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-2xl ${
            isExpanded
              ? "h-[min(760px,calc(100vh-48px))] w-[min(860px,calc(100vw-48px))]"
              : "h-[640px] w-[min(430px,calc(100vw-32px))]"
          }`}
        >
          <div className="relative overflow-hidden bg-slate-950 p-5 text-white">
            <div className="absolute -right-10 -top-10 h-32 w-32 animate-pulse rounded-full bg-amber-300/20 blur-2xl" />
            <div className="absolute -bottom-12 -left-8 h-36 w-36 animate-pulse rounded-full bg-emerald-300/20 blur-2xl" />

            <div className="relative z-10 flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <ChefAlexAvatar isSpeaking={isSpeaking || isThinking} />

                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-black">Chef Alex</h2>
                    <span className="rounded-full bg-emerald-400 px-2 py-0.5 text-[10px] font-black uppercase tracking-wide text-slate-950">
                      Online
                    </span>
                  </div>

                  <p className="mt-1 text-xs font-bold text-slate-300">
                    Operational AI Manager · Live Analysis
                  </p>

                  <div className="mt-2 flex items-center gap-2 text-[11px] font-bold text-slate-300">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        isThinking || isSpeaking
                          ? "animate-ping bg-amber-300"
                          : "bg-emerald-400"
                      }`}
                    />
                    {isThinking
                      ? "Analyzing live operational records..."
                      : isSpeaking
                        ? "Speaking..."
                        : "Ready to analyze"}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsVoiceEnabled((current) => !current)}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
                  aria-label="Toggle spoken responses"
                  title="Toggle spoken responses"
                >
                  {isVoiceEnabled ? <Mic size={17} /> : <MicOff size={17} />}
                </button>

                <button
                  type="button"
                  onClick={toggleListening}
                  disabled={isThinking}
                  className={`flex h-9 w-9 items-center justify-center rounded-full text-white transition ${isListening ? "bg-red-600" : "bg-white/10 hover:bg-white/20"}`}
                  aria-label={isListening ? "Stop voice command" : "Start voice command"}
                  title={isListening ? "Listening — click to stop" : "Speak a management command"}
                >
                  {isListening ? <MicOff size={17} /> : <Mic size={17} />}
                </button>

                <button
                  type="button"
                  onClick={() => setIsExpanded((current) => !current)}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
                  aria-label="Resize Chef Alex assistant"
                >
                  {isExpanded ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
                </button>

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
                  aria-label="Close Chef Alex assistant"
                >
                  <X size={17} />
                </button>
              </div>
            </div>
          </div>

          <div className="border-b border-slate-200 bg-slate-50 p-4">
            <div className="mb-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs font-bold leading-5 text-slate-600 shadow-sm">
              {pageContext} · {role || "Role verified on server"} · {currentBrand}
            </div>
            {alertData ? (
              <button
                type="button"
                onClick={() => sendQuestion("Provide the current critical and warning report, affected outlets, evidence, and corrective actions.")}
                disabled={isThinking}
                className="mb-3 flex w-full items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-left text-xs font-black text-amber-950 disabled:opacity-50"
              >
                <span className="flex items-center gap-2"><AlertTriangle size={16} /> Operational alerts</span>
                <span>{alertData.critical} critical · {alertData.warning} warning</span>
              </button>
            ) : null}
            {alertsError ? <p className="mb-2 text-xs font-bold text-red-700">{alertsError}</p> : null}

            <div className="flex gap-2 overflow-x-auto pb-1">
              {quickQuestions.map((question) => (
                <button
                  key={question}
                  type="button"
                  onClick={() => sendQuestion(question)}
                  className="shrink-0 rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-black text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-slate-950 hover:text-slate-950"
                >
                  {question}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto bg-white p-5">
            {messages.map((message) => {
              const isActiveTyping =
                message.role === "assistant" && message.id === activeTypedMessageId;

              return (
                <div
                  key={message.id}
                  className={`flex ${
                    message.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[88%] rounded-[1.35rem] px-4 py-3 text-sm leading-6 shadow-sm ${
                      message.role === "user"
                        ? "bg-slate-950 text-white"
                        : "border border-slate-200 bg-slate-50 text-slate-700"
                    }`}
                  >
                    {message.role === "assistant" ? (
                      <div className="mb-2 flex items-center gap-2 text-xs font-black uppercase tracking-wide text-slate-400">
                        <Bot size={14} />
                        Chef Alex
                      </div>
                    ) : null}

                    <p className="whitespace-pre-wrap">
                      {isActiveTyping ? typedAssistantText : message.content}
                      {isActiveTyping &&
                      typedAssistantText.length < message.content.length ? (
                        <span className="ml-1 inline-block h-4 w-2 animate-pulse rounded-sm bg-slate-500 align-middle" />
                      ) : null}
                    </p>
                  </div>
                </div>
              );
            })}

            {isThinking ? (
              <div className="flex justify-start">
                <div className="rounded-[1.35rem] border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-bold text-slate-500 shadow-sm">
                  <div className="flex items-center gap-2">
                    <Sparkles size={16} className="animate-spin" />
                    Chef Alex is analyzing authorized system records...
                  </div>
                </div>
              </div>
            ) : null}

            <div ref={messagesEndRef} />
          </div>

          <form
            onSubmit={handleSubmit}
            className="border-t border-slate-200 bg-white p-4"
          >
            <div className="flex items-center gap-3">
              <div className="relative flex-1">
                <HelpCircle
                  size={18}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-4 pl-11 pr-4 text-sm font-bold text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-slate-950 focus:bg-white"
                  placeholder={isListening ? "Listening to your command..." : "Ask for analysis or say: Open sales for Forza..."}
                />
              </div>

              <button
                type="submit"
                disabled={!input.trim() || isThinking}
                className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-950 text-white shadow-lg transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
                aria-label="Send message"
              >
                <Send size={18} />
              </button>
            </div>
          </form>
        </section>
      ) : null}
    </>
  );
}

type ChefAlexAvatarProps = {
  isSpeaking: boolean;
};

function ChefAlexAvatar({ isSpeaking }: ChefAlexAvatarProps) {
  return (
    <div className="relative h-[92px] w-[92px] shrink-0">
      <div
        className={`absolute inset-0 rounded-full blur-xl ${
          isSpeaking
            ? "animate-pulse bg-amber-300/50"
            : "animate-pulse bg-emerald-300/30"
        }`}
      />

      <div className="relative h-[92px] w-[92px] animate-[chefFloat_3.4s_ease-in-out_infinite] overflow-hidden rounded-full border-2 border-white/30 bg-slate-900 shadow-2xl">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/chef-alex/chef-alex-avatar.png"
          alt="Chef Alex"
          className={`h-full w-full scale-[1.45] object-cover object-top transition duration-500 ${
            isSpeaking ? "brightness-110 saturate-110" : "brightness-100"
          }`}
        />

        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/45 via-transparent to-white/5" />

        <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 items-end gap-1">
          <span
            className={`w-1 rounded-full bg-emerald-300 ${
              isSpeaking ? "h-4 animate-[voiceWave_0.45s_ease-in-out_infinite]" : "h-1"
            }`}
          />
          <span
            className={`w-1 rounded-full bg-amber-300 ${
              isSpeaking
                ? "h-6 animate-[voiceWave_0.6s_ease-in-out_infinite]"
                : "h-1"
            }`}
          />
          <span
            className={`w-1 rounded-full bg-emerald-300 ${
              isSpeaking
                ? "h-3 animate-[voiceWave_0.5s_ease-in-out_infinite]"
                : "h-1"
            }`}
          />
        </div>
      </div>

      <div className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full border-2 border-slate-950 bg-white text-slate-950 shadow-lg">
        {isSpeaking ? <Volume2 size={15} /> : <ChefHat size={15} />}
      </div>

      <style jsx>{`
        @keyframes chefFloat {
          0%,
          100% {
            transform: translateY(0) scale(1);
          }
          50% {
            transform: translateY(-4px) scale(1.015);
          }
        }

        @keyframes voiceWave {
          0%,
          100% {
            transform: scaleY(0.55);
            opacity: 0.65;
          }
          50% {
            transform: scaleY(1);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}