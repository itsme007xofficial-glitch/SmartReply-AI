import { useState, useEffect, useRef, ReactNode } from "react";
import { 
  motion, 
  AnimatePresence 
} from "motion/react";
import { 
  Sparkles, 
  Send, 
  Copy, 
  Check, 
  ArrowLeftRight, 
  HelpCircle, 
  Globe, 
  Languages,
  Cpu,
  Bot,
  Brain,
  CloudRain, 
  RefreshCw, 
  Trash2, 
  History, 
  Settings, 
  ShieldCheck, 
  SlidersHorizontal, 
  CornerDownLeft, 
  Download, 
  CheckCircle2, 
  Wifi, 
  WifiOff, 
  Palette, 
  Lock, 
  Unlock, 
  UserPlus, 
  X, 
  Eye, 
  EyeOff, 
  ChevronRight, 
  CloudLightning,
  AlertTriangle,
  Flame,
  CheckCircle,
  HelpCircle as KeyIcon,
  Info,
  Mic,
  MicOff,
  Clock,
  Hourglass,
  Coins,
  MessageSquare,
  UserX
} from "lucide-react";
import { fonts } from "./data/fonts";
import { translations } from "./data/translations";
import { encryptText, decryptText, sha256 } from "./utils/crypto";
import { 
  TranslationHistoryItem, 
  PrivacySettings, 
  AppThemeSettings, 
  SupportedLanguage 
} from "./types";

// Standard localstorage helpers
const LOCAL_STORAGE_HISTORY_KEY = "smartreply_history_v1";
const LOCAL_STORAGE_THEME_KEY = "smartreply_theme_v1";
const LOCAL_STORAGE_PRIVACY_KEY = "smartreply_privacy_v1";
const LOCAL_STORAGE_SYNC_KEY = "smartreply_sync_profile_v1";

// Rich Text Renderer for AI Output (Handles bold, code, bullets, numbered lists, and paragraphs)
const renderRichText = (text: string) => {
  if (!text) return null;

  const rawLines = text.split('\n');
  const elements: ReactNode[] = [];
  let currentGroup: { type: 'ul' | 'ol'; items: string[] } | null = null;

  const parseInlineStyles = (lineText: string): ReactNode[] => {
    if (!lineText) return [];
    
    // Split on bold markers (**bold**)
    const boldParts = lineText.split(/(\*\*.*?\*\*)/g);
    const result: ReactNode[] = [];
    
    boldParts.forEach((part, index) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        const cleanBold = part.slice(2, -2);
        result.push(
          <strong key={`b-${index}`} className="font-semibold text-white">
            {cleanBold}
          </strong>
        );
      } else {
        // Parse backtick code markers (`code`)
        const codeParts = part.split(/(`.*?`)/g);
        codeParts.forEach((subPart, subIndex) => {
          if (subPart.startsWith('`') && subPart.endsWith('`')) {
            const cleanCode = subPart.slice(1, -1);
            result.push(
              <code key={`c-${index}-${subIndex}`} className="px-1.5 py-0.5 rounded-md bg-white/10 font-mono text-xs text-cyan-300 border border-white/5">
                {cleanCode}
              </code>
            );
          } else {
            result.push(subPart);
          }
        });
      }
    });
    
    return result;
  };

  const flushGroup = (key: number) => {
    if (!currentGroup) return null;
    const groupEl = currentGroup.type === 'ul' ? (
      <ul key={`ul-${key}`} className="space-y-1.5 my-3 pl-5 list-disc text-slate-200">
        {currentGroup.items.map((item, idx) => (
          <li key={idx} className="marker:text-cyan-400 pl-1">
            {parseInlineStyles(item)}
          </li>
        ))}
      </ul>
    ) : (
      <ol key={`ol-${key}`} className="space-y-1.5 my-3 pl-5 list-decimal text-slate-200">
        {currentGroup.items.map((item, idx) => (
          <li key={idx} className="marker:text-cyan-400 font-mono text-sm pl-1">
            {parseInlineStyles(item)}
          </li>
        ))}
      </ol>
    );
    currentGroup = null;
    return groupEl;
  };

  for (let i = 0; i < rawLines.length; i++) {
    const line = rawLines[i];
    const trimmed = line.trim();

    // Matching bullet formats: *, -, •, + followed by space
    const bulletMatch = line.match(/^(\s*)([*\-•◦+])\s+(.*)/);
    // Matching numbered lists: digit(s) followed by dot and space
    const numberMatch = line.match(/^(\s*)(\d+)\.\s+(.*)/);

    if (bulletMatch) {
      const content = bulletMatch[3];
      if (currentGroup && currentGroup.type !== 'ul') {
        const el = flushGroup(i);
        if (el) elements.push(el);
      }
      if (!currentGroup) {
        currentGroup = { type: 'ul', items: [] };
      }
      currentGroup.items.push(content);
    } else if (numberMatch) {
      const content = numberMatch[3];
      if (currentGroup && currentGroup.type !== 'ol') {
        const el = flushGroup(i);
        if (el) elements.push(el);
      }
      if (!currentGroup) {
        currentGroup = { type: 'ol', items: [] };
      }
      currentGroup.items.push(content);
    } else {
      if (currentGroup) {
        const el = flushGroup(i);
        if (el) elements.push(el);
      }

      if (trimmed === '') {
        // Empty lines create small elegant space spacers
        elements.push(<div key={`empty-${i}`} className="h-2" />);
      } else {
        elements.push(
          <p key={`p-${i}`} className="my-1.5 text-slate-200 leading-relaxed font-sans text-sm">
            {parseInlineStyles(line)}
          </p>
        );
      }
    }
  }

  if (currentGroup) {
    const el = flushGroup(rawLines.length);
    if (el) elements.push(el);
  }

  return <div className="space-y-1">{elements}</div>;
};

const TACTICAL_SCENARIOS = [
  {
    id: "boundary",
    name: "Setting Boundaries",
    tag: "Late Work",
    description: "Sovereign boundary of not working late without feeling guilty.",
    draft: "I won't be able to stay late tonight. Let's pick this up tomorrow morning. I have personal matters to attend to.",
    mode: "casual-to-professional",
    length: "short",
    intensity: "assertive",
    iconName: "Clock"
  },
  {
    id: "meetings",
    name: "Meetings Feedback",
    tag: "Time Waste",
    description: "Politely challenge redundant or useless meetings to suggest async updates.",
    draft: "This meeting was completely pointless and a waste of time. We could have just handled this asynchronously with a quick email next time.",
    mode: "casual-to-professional",
    length: "short",
    intensity: "assertive",
    iconName: "MessageSquare"
  },
  {
    id: "instructions",
    name: "Ignored Instructions",
    tag: "Teammate Blunder",
    description: "Professional frustration when detailed guidelines are completely bypassed.",
    draft: "You completely missed the instructions I sent earlier. Please read the documentation and redo it.",
    mode: "casual-to-professional",
    length: "detailed",
    intensity: "assertive",
    iconName: "AlertTriangle"
  },
  {
    id: "serious_error",
    name: "Explaining Serious Error",
    tag: "Damage Control",
    description: "Accountability for a massive mistake or outage with an active restore plan.",
    draft: "I made a huge mistake and broke the database. I'm super sorry. I'm working on restoring it now and will keep you posted.",
    mode: "casual-to-professional",
    length: "detailed",
    intensity: "mild",
    iconName: "Flame"
  },
  {
    id: "pay_increase",
    name: "Asking for Pay Increase",
    tag: "Salary Review",
    description: "Clear, factual request for higher compensation based on workload.",
    draft: "I want a pay raise. I have been taking on a lot of extra work lately and feel I deserve higher compensation based on my contributions.",
    mode: "casual-to-professional",
    length: "detailed",
    intensity: "balanced",
    iconName: "Coins"
  },
  {
    id: "casual_followup",
    name: "Following Up Casually",
    tag: "Corporate Poke",
    description: "Polite follow-up on outstanding updates based on corporate descriptives.",
    draft: "Just following up on my previous message to see if you have any updates on this project.",
    mode: "casual-to-professional",
    length: "short",
    intensity: "mild",
    iconName: "RefreshCw"
  },
  {
    id: "decline_invite",
    name: "Declining Invites",
    tag: "Polite No",
    description: "Decline social or professional events cleanly and respectfully.",
    draft: "Thanks for the invitation to the team party, but I honestly can't make it to this event, I have other plans that day.",
    mode: "casual-to-professional",
    length: "short",
    intensity: "mild",
    iconName: "UserX"
  },
  {
    id: "deliverable_delay",
    name: "Friendly Delay",
    tag: "Delay Alert",
    description: "Friendly explanation for deliverables delay while maintaining rapport.",
    draft: "I'm running a bit behind on the project/deliverables and need another day or two to wrap it up properly. Thanks for your patience!",
    mode: "casual-to-professional",
    length: "short",
    intensity: "mild",
    iconName: "Hourglass"
  }
];

const getScenarioIcon = (name: string, className: string) => {
  switch (name) {
    case "Clock": return <Clock className={className} />;
    case "MessageSquare": return <MessageSquare className={className} />;
    case "AlertTriangle": return <AlertTriangle className={className} />;
    case "Flame": return <Flame className={className} />;
    case "Coins": return <Coins className={className} />;
    case "RefreshCw": return <RefreshCw className={className} />;
    case "UserX": return <UserX className={className} />;
    case "Hourglass": return <Hourglass className={className} />;
    default: return <Clock className={className} />;
  }
};

export default function App() {
  // Locale State
  const [locale, setLocale] = useState<SupportedLanguage>("en");
  const [dropdownOpen, setDropdownOpen] = useState(false);

  // Translation Input Settings
  const [inputText, setInputText] = useState("");
  const [selectedScenarioId, setSelectedScenarioId] = useState<string | null>(null);
  const [outputText, setOutputText] = useState("");
  const [mode, setMode] = useState<'casual-to-professional' | 'professional-to-casual'>('casual-to-professional');
  const [lengthParam, setLengthParam] = useState<'short' | 'detailed'>('short');
  const [intensity, setIntensity] = useState<'mild' | 'balanced' | 'assertive'>('balanced');
  const [sourceLang, setSourceLang] = useState("English");
  const [targetLang, setTargetLang] = useState("English");

  // Core App states
  const [isTranslating, setIsTranslating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Notification Toast States
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'info' | 'error' | 'warning' } | null>(null);

  // Keyboard Shortcuts overlay toggle
  const [showShortcuts, setShowShortcuts] = useState(false);

  // Sidebar Toggles
  const [activeSidebar, setActiveSidebar] = useState<'history' | 'theme' | 'sync' | 'privacy' | null>(null);

  // History Store
  const [history, setHistory] = useState<TranslationHistoryItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  // Theme Config
  const [theme, setTheme] = useState<AppThemeSettings>({
    fontName: "Inter",
    accentColor: "neon-cyan",
    darkMode: true,
    glowEffect: true
  });

  // Privacy Options & E2E configuration 
  const [privacy, setPrivacy] = useState<PrivacySettings>({
    enableE2E: true,
    passphrase: "9000-ai-diplomats-local-pass",
    autoDeleteAge: "never",
    localStorageOnly: false,
    zeroKnowledgeStored: true
  });
  const [showPassphrase, setShowPassphrase] = useState(false);

  // Cloud Sync Identity Settings
  const [syncProfile, setSyncProfile] = useState<{
    userId: string;
    lastSyncedAt: number;
    syncEnabled: boolean;
  }>({
    userId: `vlt_${Math.random().toString(36).substring(2, 11).toUpperCase()}`,
    lastSyncedAt: 0,
    syncEnabled: false
  });

  // Network offline tracker
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  // Offline Buffer queue for automated failure recovery processes
  const [offlineQueue, setOfflineQueue] = useState<{
    id: string;
    originalText: string;
    mode: string;
    length: string;
    intensity: string;
    sourceLang: string;
    targetLang: string;
    timestamp: number;
  }[]>([]);

  // Local helper pointer to trigger translations
  const t = translations[locale] || translations.en;

  // Speech Recognition / Voice Dictation States
  const [isListening, setIsListening] = useState(false);
  const [speechError, setSpeechError] = useState("");
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (e) {
          console.error("Clean abort speech recognition error:", e);
        }
      }
    };
  }, []);

  const toggleDictation = () => {
    if (isListening) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {
          console.error("Stop speech recognition error:", e);
        }
      }
      setIsListening(false);
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      showToast("Speech Recognition is not supported in this browser. Please use Chrome, Edge, or Safari.", "error");
      return;
    }

    const startActualRecognition = () => {
      try {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        
        // Select appropriate language code
        let recognitionLang = "en-US";
        if (sourceLang === "Spanish") recognitionLang = "es-ES";
        else if (sourceLang === "Italian") recognitionLang = "it-IT";
        else if (sourceLang === "French") recognitionLang = "fr-FR";
        else if (sourceLang === "Hindi") recognitionLang = "hi-IN";
        else if (sourceLang === "Sanskrit") recognitionLang = "sa-IN";
        else if (sourceLang === "Japanese") recognitionLang = "ja-JP";
        
        recognition.lang = recognitionLang;
        
        // Store current text base
        const baseText = inputText.trim();
        
        recognition.onstart = () => {
          setIsListening(true);
          setSpeechError("");
          showToast(`Dictation active! Speak in ${sourceLang}...`, "info");
        };

        recognition.onerror = (event: any) => {
          console.warn("Speech recognition notice:", event.error);
          setSpeechError(event.error);
          if (event.error === "not-allowed") {
            showToast("Microphone access denied. Please open the app in a new tab or grant mic permissions.", "error");
          } else {
            showToast(`Dictation status: ${event.error}`, "warning");
          }
          setIsListening(false);
        };

        recognition.onend = () => {
          setIsListening(false);
        };

        recognition.onresult = (event: any) => {
          let interimTranscript = "";
          let finalTranscript = "";

          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              finalTranscript += event.results[i][0].transcript;
            } else {
              interimTranscript += event.results[i][0].transcript;
            }
          }

          let updatedText = baseText;
          if (finalTranscript) {
            updatedText += (updatedText ? " " : "") + finalTranscript;
          }
          
          let showingText = updatedText;
          if (interimTranscript) {
            showingText += (showingText ? " " : "") + interimTranscript;
          }

          setInputText(showingText);
        };

        recognitionRef.current = recognition;
        recognition.start();
      } catch (err) {
        console.warn("SpeechRecognition construct detail:", err);
        showToast("Speech service initialization notice.", "info");
      }
    };

    // Preemptively ask for mic permission to give browser prompt and detect iframe blocking
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ audio: true })
        .then((stream) => {
          // Release the stream immediately
          stream.getTracks().forEach(track => track.stop());
          startActualRecognition();
        })
        .catch((err) => {
          console.info("Microphone permission was not granted by user/browser:", err);
          setSpeechError("not-allowed");
          showToast("Microphone permission denied. Open the app in a new tab to bypass iframe restrictions.", "error");
        });
    } else {
      startActualRecognition();
    }
  };

  // Sync Network Status listener
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      showToast(t.recoveryRestoreSuccess, "success");
      // Trigger synchronized vault processing of custom cached values
      processOfflineQueue();
    };
    const handleOffline = () => {
      setIsOnline(false);
      showToast(t.offlineMode, "warning");
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [locale]);

  // Load configuration and data from localStorage on component mount
  useEffect(() => {
    // 1. History loading (and decrypt if E2E is set)
    const storedHistory = localStorage.getItem(LOCAL_STORAGE_HISTORY_KEY);
    const storedPrivacy = localStorage.getItem(LOCAL_STORAGE_PRIVACY_KEY);
    const storedTheme = localStorage.getItem(LOCAL_STORAGE_THEME_KEY);
    const storedSync = localStorage.getItem(LOCAL_STORAGE_SYNC_KEY);

    let parsedPrivacy = privacy;
    if (storedPrivacy) {
      try {
        parsedPrivacy = JSON.parse(storedPrivacy);
        setPrivacy(parsedPrivacy);
      } catch (e) {
        console.error("Failed to restore privacy settings", e);
      }
    }

    if (storedTheme) {
      try {
        const parsedTheme = JSON.parse(storedTheme);
        setTheme(parsedTheme);
      } catch (e) {
        console.error("Failed to restore custom theme layout", e);
      }
    }

    if (storedSync) {
      try {
        setSyncProfile(JSON.parse(storedSync));
      } catch (e) {
        console.error("Failed to restore cloud sync identifiers", e);
      }
    }

    if (storedHistory) {
      try {
        const rawItems = JSON.parse(storedHistory);
        // If decrypting is necessary, we'll map them appropriately
        decryptStoredHistory(rawItems, parsedPrivacy.passphrase).then(decrypted => {
          setHistory(decrypted);
        });
      } catch (e) {
        console.error("Failed to retrieve or decrypt history", e);
      }
    }
  }, []);

  // Async helper to decrypt loaded items
  const decryptStoredHistory = async (items: any[], passkey: string): Promise<TranslationHistoryItem[]> => {
    try {
      const results: TranslationHistoryItem[] = [];
      for (const item of items) {
        if (item.encrypted) {
          const original = await decryptText(item.originalText, passkey);
          const rewritten = await decryptText(item.rewrittenText, passkey);
          results.push({
            ...item,
            originalText: original,
            rewrittenText: rewritten,
          });
        } else {
          results.push(item);
        }
      }
      return results;
    } catch (e) {
      console.error("Symmetric decryption loop failed:", e);
      return items;
    }
  };

  // Synchronously load selected font dynamically inside head
  useEffect(() => {
    const font = fonts.find(f => f.name === theme.fontName);
    if (font) {
      const linkId = "font-link-" + font.family.replace(/\s+/g, "-").toLowerCase();
      if (!document.getElementById(linkId)) {
        const link = document.createElement("link");
        link.id = linkId;
        link.rel = "stylesheet";
        link.href = `https://fonts.googleapis.com/css2?family=${font.family.replace(/\s+/g, "+")}:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400&display=swap`;
        document.head.appendChild(link);
      }
    }
  }, [theme.fontName]);

  // Persists local states on updates
  const saveHistoryToLocalStorage = async (updatedHistory: TranslationHistoryItem[]) => {
    try {
      const formattedItems = [];
      for (const item of updatedHistory) {
        if (privacy.enableE2E && privacy.passphrase) {
          const encOrig = await encryptText(item.originalText, privacy.passphrase);
          const encRewritten = await encryptText(item.rewrittenText, privacy.passphrase);
          formattedItems.push({
            ...item,
            originalText: encOrig,
            rewrittenText: encRewritten,
            encrypted: true
          });
        } else {
          formattedItems.push(item);
        }
      }
      localStorage.setItem(LOCAL_STORAGE_HISTORY_KEY, JSON.stringify(formattedItems));
    } catch (e) {
      console.error("LocalStorage write crash:", e);
    }
  };

  const savePrivacySettings = (updatedPrivacy: PrivacySettings) => {
    localStorage.setItem(LOCAL_STORAGE_PRIVACY_KEY, JSON.stringify(updatedPrivacy));
  };

  const saveThemeSettings = (updatedTheme: AppThemeSettings) => {
    localStorage.setItem(LOCAL_STORAGE_THEME_KEY, JSON.stringify(updatedTheme));
  };

  const saveSyncProfile = (updatedProfile: any) => {
    localStorage.setItem(LOCAL_STORAGE_SYNC_KEY, JSON.stringify(updatedProfile));
  };

  // Toast notifier
  const showToast = (message: string, type: 'success' | 'info' | 'error' | 'warning' = 'info') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  // Mode changer toggle
  const toggleDirectionMode = () => {
    setMode(prev => prev === 'casual-to-professional' ? 'professional-to-casual' : 'casual-to-professional');
    showToast(mode === 'casual-to-professional' ? "Switched to Professional-to-Casual casualizer style!" : "Switched to Casual-to-Professional professionalizer style!", "info");
  };

  // Copy handler
  const handleCopy = () => {
    if (!outputText) return;
    navigator.clipboard.writeText(outputText);
    setCopied(true);
    showToast("Successfully copied refined message to system clipboard!", "success");
    setTimeout(() => setCopied(false), 2000);
  };

  // Hotkey mapping triggers
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // 1. ESC to close modals/drawers
      if (e.key === "Escape") {
        setActiveSidebar(null);
        setShowShortcuts(false);
      }

      // 2. Translate Shortcut: Ctrl + Enter
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        triggerToneTranslation();
      }

      // 3. Copy Shortcut: Ctrl + Shift + C
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "c") {
        e.preventDefault();
        if (outputText) handleCopy();
      }

      // 4. Clear/Reset: Ctrl + Shift + D
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "d") {
        e.preventDefault();
        handleClearArea();
      }

      // 5. Toggle history sidebar: Ctrl + Shift + H
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "h") {
        e.preventDefault();
        setActiveSidebar(prev => prev === 'history' ? null : 'history');
      }

      // 6. Force Cloud Sync: Ctrl + Shift + S
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "s") {
        e.preventDefault();
        triggerManualCloudSync();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [inputText, outputText, mode, lengthParam, intensity, locale, sourceLang, targetLang, privacy, history]);

  // Clears workspaces
  const handleClearArea = () => {
    setInputText("");
    setOutputText("");
    setErrorMessage("");
    showToast("Workspace draft cleared successfully.", "info");
  };

  // Main processing logic
  const triggerToneTranslation = async () => {
    if (!inputText.trim()) {
      showToast("Please enter or paste a draft message to refine first.", "warning");
      return;
    }

    setErrorMessage("");
    setIsTranslating(true);

    // If offline, push draft to secure local Execution cache and notify
    if (!isOnline) {
      const offlineId = `off_${Date.now()}`;
      const queuedItem = {
        id: offlineId,
        originalText: inputText,
        mode,
        length: lengthParam,
        intensity,
        sourceLang,
        targetLang,
        timestamp: Date.now()
      };
      setOfflineQueue(prev => [...prev, queuedItem]);
      
      // Simulate polished response locally to let the user keep working uninterrupted
      const simulatedResponse = `[OFFLINE RESPONSE PREVIEW - Saved to Offline Queue]\nAs you're currently disconnected, we've safely encrypted and stored your raw draft. Once your network returns, SmartReply's 9,000 AI Diplomats will automatically compile this rewrite for you!\n\nDraft cached: "${inputText.substring(0, 50)}..."`;
      setOutputText(simulatedResponse);
      
      // Save item to history as pending offline item
      const newHistoryItem: TranslationHistoryItem = {
        id: offlineId,
        originalText: inputText,
        rewrittenText: simulatedResponse,
        sourceLang,
        targetLang,
        mode,
        length: lengthParam,
        intensity,
        timestamp: Date.now()
      };

      const updatedHistory = [newHistoryItem, ...history];
      setHistory(updatedHistory);
      saveHistoryToLocalStorage(updatedHistory);

      setIsTranslating(false);
      showToast(t.failureRecoveryTriggered, "warning");
      return;
    }

    try {
      const response = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: inputText,
          mode,
          length: lengthParam,
          intensity,
          sourceLang,
          targetLang
        })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({ error: "Translation request failed." }));
        throw new Error(errData.error || "The diplomatic service is currently rate limited.");
      }

      const data = await response.json();
      if (data.refined) {
        setOutputText(data.refined);
        
        // Save to History List
        const newHistoryItem: TranslationHistoryItem = {
          id: `tx_${Date.now()}`,
          originalText: inputText,
          rewrittenText: data.refined,
          sourceLang,
          targetLang,
          mode,
          length: lengthParam,
          intensity,
          timestamp: Date.now()
        };

        const updatedHistory = [newHistoryItem, ...history];
        
        // Handle auto deletion intervals
        const filteredHistory = pruneExpiredHistory(updatedHistory, privacy.autoDeleteAge);
        setHistory(filteredHistory);
        saveHistoryToLocalStorage(filteredHistory);

        // Auto Sync if enabled
        if (syncProfile.syncEnabled && !privacy.localStorageOnly) {
          triggerAutoSyncBackground(filteredHistory);
        }

        showToast("Your draft has been successfully polished!", "success");
      }
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || "Communication server timed out.");
      showToast(err.message || "Failed to contact diplomatic server.", "error");
    } finally {
      setIsTranslating(false);
    }
  };

  // Helper routine to run queued offline drafts once connection returns
  const processOfflineQueue = async () => {
    if (offlineQueue.length === 0) return;
    showToast("Internet restored! Processing cached offline translations...", "info");

    const activeHistory = [...history];

    for (const item of offlineQueue) {
      try {
        const response = await fetch("/api/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: item.originalText,
            mode: item.mode,
            length: item.length,
            intensity: item.intensity,
            sourceLang: item.sourceLang,
            targetLang: item.targetLang
          })
        });

        if (response.ok) {
          const data = await response.json();
          // Find simulator placeholder and swap it with real AI outcome
          const targetIndex = activeHistory.findIndex(h => h.id === item.id);
          if (targetIndex !== -1) {
            activeHistory[targetIndex].rewrittenText = data.refined;
          }
        }
      } catch (err) {
        console.error("Failed to compile queued offline transaction during restore:", err);
      }
    }

    setOfflineQueue([]);
    setHistory(activeHistory);
    saveHistoryToLocalStorage(activeHistory);
    showToast("All offline draft queues successfully processed & synced!", "success");
  };

  // Remove history items older than chosen date range
  const pruneExpiredHistory = (historyList: TranslationHistoryItem[], autoDelete: string): TranslationHistoryItem[] => {
    if (autoDelete === "never") return historyList;
    const now = Date.now();
    let duration = 24 * 60 * 60 * 1000; // 1 day default
    if (autoDelete === "7-days") duration *= 7;
    if (autoDelete === "30-days") duration *= 30;

    return historyList.filter(item => (now - item.timestamp) < duration);
  };

  // Active sync trigger of vaults to the server
  const triggerManualCloudSync = async () => {
    if (!isOnline) {
      showToast("Cannot synchronize vaults while offline.", "warning");
      return;
    }
    if (privacy.localStorageOnly) {
      showToast("Sovereign Local Mode Active: Cloud connection blocked.", "warning");
      return;
    }

    showToast("Synchronizing localized data vault. Please wait...", "info");
    
    try {
      const passHash = await sha256(privacy.passphrase);
      
      // Gather latest encrypted history
      const encryptedHistoryPayload = [];
      for (const item of history) {
        const encOrig = await encryptText(item.originalText, privacy.passphrase);
        const encRewritten = await encryptText(item.rewrittenText, privacy.passphrase);
        encryptedHistoryPayload.push({
          ...item,
          originalText: encOrig,
          rewrittenText: encRewritten,
          encrypted: true
        });
      }

      const syncObj = {
        userId: syncProfile.userId,
        passphraseHash: passHash,
        encryptedHistory: JSON.stringify(encryptedHistoryPayload),
        encryptedSettings: JSON.stringify({ theme }),
        updatedAt: Date.now()
      };

      const res = await fetch("/api/sync/push", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(syncObj)
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || "Server vault communication failure.");
      }

      const resData = await res.json();
      
      setSyncProfile(prev => {
        const updated = {
          ...prev,
          lastSyncedAt: Date.now(),
          syncEnabled: true
        };
        saveSyncProfile(updated);
        return updated;
      });

      showToast("Local vault successfully locked, encrypted, and synced with secondary devices!", "success");
    } catch (err: any) {
      console.error(err);
      showToast(err.message || "Failed to upload sync state.", "error");
    }
  };

  // Background auto-sync trigger
  const triggerAutoSyncBackground = async (freshHistory: TranslationHistoryItem[]) => {
    if (!isOnline || privacy.localStorageOnly || !syncProfile.syncEnabled) return;
    try {
      const passHash = await sha256(privacy.passphrase);
      const encryptedHistoryPayload = [];
      for (const item of freshHistory) {
        const encOrig = await encryptText(item.originalText, privacy.passphrase);
        const encRewritten = await encryptText(item.rewrittenText, privacy.passphrase);
        encryptedHistoryPayload.push({
          ...item,
          originalText: encOrig,
          rewrittenText: encRewritten,
          encrypted: true
        });
      }

      await fetch("/api/sync/push", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: syncProfile.userId,
          passphraseHash: passHash,
          encryptedHistory: JSON.stringify(encryptedHistoryPayload),
          encryptedSettings: JSON.stringify({ theme }),
          updatedAt: Date.now()
        })
      });
    } catch (e) {
      console.warn("Background auto sync silent failure:", e);
    }
  };

  // Vault recovery retrieval code (Pull)
  const triggerRestoreFromCloudInfo = async (restoreId: string, restorePassphrase: string) => {
    if (!isOnline) {
      showToast("Database query failed. Connection required.", "warning");
      return;
    }
    if (!restoreId || !restorePassphrase) {
      showToast("Vault ID and secret passphrase must be completed.", "warning");
      return;
    }

    try {
      const passHash = await sha256(restorePassphrase);
      const res = await fetch("/api/sync/pull", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: restoreId,
          passphraseHash: passHash
        })
      });

      if (!res.ok) {
        const errDetail = await res.json().catch(() => ({}));
        throw new Error(errDetail.error || "Vault verification key validation failed.");
      }

      const resData = await res.json();
      const downloadedVault = resData.vault;

      if (downloadedVault) {
        // Parse settings & history
        const parsedHistory = JSON.parse(downloadedVault.encryptedHistory || "[]");
        const decryptedHistory = await decryptStoredHistory(parsedHistory, restorePassphrase);
        
        setHistory(decryptedHistory);
        saveHistoryToLocalStorage(decryptedHistory);

        // Update active context
        setPrivacy({
          ...privacy,
          passphrase: restorePassphrase
        });
        setSyncProfile({
          userId: restoreId,
          lastSyncedAt: downloadedVault.updatedAt,
          syncEnabled: true
        });

        showToast("Synchronized Vault recovered successfully! Swapping keys...", "success");
      }
    } catch (err: any) {
      console.error(err);
      showToast(err.message || "Failed to retrieve specified vault.", "error");
    }
  };

  // Erases all histories of local scope
  const handleWipeClientHistory = () => {
    setHistory([]);
    localStorage.removeItem(LOCAL_STORAGE_HISTORY_KEY);
    showToast("Sovereign vault contents wiped of local existence.", "success");
  };

  // Exports vault transaction list as a CSV readable template log
  const handleExportCSVLogOfHistory = () => {
    if (history.length === 0) {
      showToast("Nothing to extract.", "warning");
      return;
    }

    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "ID,Source Language,Target Language,Mode,Length,Intensity,Original Text,Refined Diplomatic Output,Processed Timestamp\n";

    history.forEach(item => {
      const row = [
        item.id,
        item.sourceLang,
        item.targetLang,
        item.mode,
        item.length,
        item.intensity,
        `"${item.originalText.replace(/"/g, '""')}"`,
        `"${item.rewrittenText.replace(/"/g, '""')}"`,
        new Date(item.timestamp).toISOString()
      ].join(",");
      csvContent += row + "\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `smartreply_vault_backup_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("Export process successfully compiled. Download initialized.", "success");
  };

  // Highlight active theme configuration styles dynamic helpers
  const getAccentColorClass = () => {
    switch (theme.accentColor) {
      case "neon-green": return "emerald-400";
      case "neon-pink": return "pink-400";
      case "neon-purple": return "purple-400";
      case "amber-glow": return "amber-400";
      case "neon-cyan":
      default: return "cyan-400";
    }
  };

  const getAccentBorderHex = () => {
    switch (theme.accentColor) {
      case "neon-green": return "rgba(16,185,129,0.3)";
      case "neon-pink": return "rgba(236,72,153,0.3)";
      case "neon-purple": return "rgba(168,85,247,0.3)";
      case "amber-glow": return "rgba(245,158,11,0.3)";
      case "neon-cyan":
      default: return "rgba(6,182,212,0.3)";
    }
  };

  const getAccentGlowShadow = () => {
    if (!theme.glowEffect) return "none";
    switch (theme.accentColor) {
      case "neon-green": return "0 0 20px rgba(16,185,129,0.15), inset 0 0 10px rgba(16,185,129,0.05)";
      case "neon-pink": return "0 0 20px rgba(236,72,153,0.15), inset 0 0 10px rgba(236,72,153,0.05)";
      case "neon-purple": return "0 0 20px rgba(168,85,247,0.15), inset 0 0 10px rgba(168,85,247,0.05)";
      case "amber-glow": return "0 0 20px rgba(245,158,11,0.15), inset 0 0 10px rgba(245,158,11,0.05)";
      case "neon-cyan":
      default: return "0 0 20px rgba(6,182,212,0.15), inset 0 0 10px rgba(6,182,212,0.05)";
    }
  };

  const getSolidBtnGradient = () => {
    switch (theme.accentColor) {
      case "neon-green": return "bg-emerald-500 hover:bg-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.3)] text-slate-950";
      case "neon-pink": return "bg-pink-500 hover:bg-pink-400 shadow-[0_0_15px_rgba(236,72,153,0.3)] text-white";
      case "neon-purple": return "bg-purple-500 hover:bg-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.3)] text-white";
      case "amber-glow": return "bg-amber-500 hover:bg-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.3)] text-slate-950";
      case "neon-cyan":
      default: return "bg-cyan-500 hover:bg-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.3)] text-slate-950";
    }
  };

  return (
    <div 
      className="min-h-screen relative flex flex-col justify-between"
      style={{ fontFamily: theme.fontName }}
    >
      {/* Background Mesh Gradients */}
      <div className="absolute inset-0 z-0 bg-[#05070A] overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-cyan-500/20 rounded-full blur-[120px] pointer-events-none"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-purple-600/20 rounded-full blur-[150px] pointer-events-none"></div>
      </div>

      {/* HEADER SECTION */}
      <header className="relative z-10 border-b border-white/10 bg-white/[0.02] backdrop-blur-xl sticky top-0 px-4 md:px-8 py-5 flex items-center justify-between">
        <div className="max-w-7xl mx-auto w-full flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="relative group cursor-default">
              {/* Soft atmospheric ambient glow */}
              <div 
                className="absolute -inset-1.5 rounded-2xl bg-gradient-to-r from-cyan-500/15 via-purple-500/10 to-pink-500/15 blur-md group-hover:scale-110 transition-all duration-300 opacity-80"
                style={{ 
                  boxShadow: getAccentGlowShadow() 
                }}
              />
              
              {/* Main Crest Outer Capsule */}
              <div className="relative w-12 h-12 rounded-2xl flex items-center justify-center border border-white/20 bg-gradient-to-b from-white/[0.08] to-white/[0.02] backdrop-blur-xl transition-all duration-300 group-hover:border-white/35 group-hover:shadow-[0_0_20px_rgba(34,211,238,0.25)] overflow-hidden">
                
                {/* Slow rotating elegant cyber celestial coordinate line */}
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-1 rounded-full border border-dashed border-white/10 pointer-events-none group-hover:border-white/20"
                />

                {/* Overlapping offset secondary orbit */}
                <motion.div
                  animate={{ rotate: -360 }}
                  transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-2 rounded-full border border-dotted border-white/5 pointer-events-none group-hover:border-white/10"
                />

                {/* High tech digital target grid crosshairs on corners */}
                <div className="absolute top-1 left-1.5 w-1 h-1 rounded-full bg-white/10" />
                <div className="absolute bottom-1 right-1.5 w-1 h-1 rounded-full bg-white/10" />
                
                {/* Embedded Glassmorphism Shield / Emblem Core */}
                <motion.div
                  animate={{ 
                    y: [0, -1, 0],
                    rotateY: [0, 10, 0]
                  }}
                  transition={{ 
                    duration: 4, 
                    repeat: Infinity, 
                    ease: "easeInOut" 
                  }}
                  className="relative z-10 flex items-center justify-center w-8 h-8 rounded-xl bg-white/5 border border-white/10 shadow-[inner_0_1px_1px_rgba(255,255,255,0.2)] group-hover:bg-white/10 transition-colors duration-300"
                >
                  <Cpu className={`w-4.5 h-4.5 text-${getAccentColorClass()} filter drop-shadow-[0_0_8px_rgba(34,211,238,0.65)]`} />
                  {/* Glowing atomic neural junction core */}
                  <span className="absolute w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping opacity-75" />
                  <span className="absolute w-1.5 h-1.5 rounded-full bg-cyan-300 shadow-[0_0_6px_rgba(34,211,238,0.9)]" />
                </motion.div>
                
                {/* Laser-cut light reflection overlay sweeping across */}
                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out" />
              </div>

              {/* Status active pulse pointer */}
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.8)]"></span>
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tighter flex items-center gap-2">
                  <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-purple-400">{t.appName}</span>
                  <span className="text-[10px] bg-cyan-500/20 text-cyan-400 px-2 py-0.5 rounded-full border border-cyan-500/30 uppercase tracking-widest leading-none font-mono">
                    v2.8
                  </span>
                </h1>
              </div>
              <p className="text-xs text-slate-400 font-medium tracking-wide">{t.tagline ? t.tagline.toUpperCase() : "POWERED BY 9,000 AI DIPLOMATS"}</p>
            </div>
          </div>

          <div className="flex items-center flex-wrap gap-2">
            {/* Online/Offline Status Indicator */}
            <div className="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 flex items-center gap-2 text-xs font-semibold text-slate-300">
              {isOnline ? (
                <>
                  <Wifi className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">CLOUD SYNC READY</span>
                </>
              ) : (
                <>
                  <WifiOff className="w-3.5 h-3.5 text-amber-500" />
                  <span className="text-amber-500">OFFLINE EXECUTIVE MODE</span>
                </>
              )}
            </div>

            {/* Localized Language Switcher */}
            <div className="relative">
              <button 
                id="btn-lang-switcher"
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition duration-150 flex items-center gap-1.5 text-xs text-slate-200 backdrop-blur-md"
              >
                <Globe className="w-4 h-4 text-slate-300" />
                <span>{locale.toUpperCase()}</span>
              </button>

              <AnimatePresence>
                {dropdownOpen && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute right-0 mt-2 w-48 bg-slate-950/90 border border-white/10 shadow-2xl rounded-2xl p-1.5 z-50 text-xs backdrop-blur-xl"
                  >
                    {[
                      { code: "en", label: "English" },
                      { code: "es", label: "Español (Spanish)" },
                      { code: "it", label: "Italiano (Italian)" },
                      { code: "fr", label: "Français (French)" },
                      { code: "hi", label: "हिन्दी (Hindi)" },
                      { code: "sa", label: "संस्कृतम् (Sanskrit)" },
                      { code: "ja", label: "日本語 (Japanese)" }
                    ].map((lang) => (
                      <button
                        key={lang.code}
                        onClick={() => {
                          setLocale(lang.code as SupportedLanguage);
                          setDropdownOpen(false);
                          showToast(`Switched interface localization to ${lang.label}!`, "success");
                        }}
                        className={`w-full text-left px-3 py-2 rounded-xl transition duration-150 ${locale === lang.code ? 'bg-white/10 font-bold text-white' : 'hover:bg-white/5 text-slate-400 hover:text-slate-200'}`}
                      >
                        {lang.label}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Shortcuts Trigger */}
            <button 
              id="btn-show-keyboard-shortcuts"
              onClick={() => setShowShortcuts(true)}
              className="p-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-slate-300 hover:text-white transition duration-150 backdrop-blur-md"
              title={t.shortcutsTitle}
            >
              <HelpCircle className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* CORE APPLICATION DISPLAY */}
      <main className="relative z-10 flex-grow max-w-7xl mx-auto w-full px-4 md:px-8 py-8 flex flex-col lg:flex-row gap-8 items-start">
        
        {/* LEFT COLUMN: Controls + Input Workspace Panel */}
        <div className="w-full lg:w-7/12 flex flex-col gap-6">
          
          {/* Tone Translation Card Module (perfect-excuse.lovable.app card layout inspired) */}
          <div 
            className="w-full backdrop-blur-xl bg-white/5 border border-white/10 p-6 md:p-8 rounded-3xl relative transition-all duration-300 shadow-2xl"
            style={{ 
              boxShadow: getAccentGlowShadow() 
            }}
          >
            {/* Top Control Banner: Direction Toggle */}
            <div className="w-full pb-6 border-b border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <label className="text-xs font-semibold uppercase font-mono tracking-widest text-slate-400 block mb-1.5">{t.modeLabel}</label>
                <div className="flex items-center gap-3">
                  <span className={`text-sm font-bold transition-all duration-200 ${mode === 'casual-to-professional' ? `text-${getAccentColorClass()}` : 'text-slate-400'}`}>
                    {t.modeCasualToProf}
                  </span>
                  
                  {/* Custom Modern Toggle Switch */}
                  <button 
                    id="btn-direction-mode-toggle"
                    onClick={toggleDirectionMode}
                    className={`w-14 h-7 bg-white/5 hover:bg-white/10 rounded-full border border-white/10 relative p-0.5 transition duration-300 flex items-center ${
                      mode === 'casual-to-professional' ? 'justify-start' : 'justify-end'
                    }`}
                  >
                    <motion.div 
                      layout
                      transition={{ type: "spring", stiffness: 500, damping: 30 }}
                      className="w-5.5 h-5.5 rounded-full bg-gradient-to-tr from-cyan-400 to-purple-400 flex items-center justify-center text-slate-950 shadow-[0_0_10px_rgba(34,211,238,0.5)] cursor-pointer"
                    >
                      <ArrowLeftRight className="w-3 h-3 text-slate-950" />
                    </motion.div>
                  </button>

                  <span className={`text-sm font-bold transition-all duration-200 ${mode === 'professional-to-casual' ? `text-${getAccentColorClass()}` : 'text-slate-400'}`}>
                    {t.modeProfToCasual}
                  </span>
                </div>
              </div>

              {/* Source/Target language selection */}
              <div className="flex items-center gap-2">
                <div className="flex flex-col">
                  <label className="text-[9px] uppercase font-mono tracking-widest text-slate-400 mb-1">Source Interface</label>
                  <select 
                    id="select-source-language"
                    value={sourceLang}
                    onChange={(e) => setSourceLang(e.target.value)}
                    className="bg-[#05070a]/90 text-xs border border-white/10 hover:border-white/20 rounded-lg py-1.5 px-3 text-slate-200 focus:outline-none focus:border-cyan-500"
                  >
                    {["English", "Spanish", "Italian", "French", "Hindi", "Sanskrit", "Japanese"].map(n => (
                      <option key={n} value={n} className="bg-[#05070a] text-slate-200">{n}</option>
                    ))}
                  </select>
                </div>
                <div className="text-slate-500 mt-4">&rarr;</div>
                <div className="flex flex-col">
                  <label className="text-[9px] uppercase font-mono tracking-widest text-slate-400 mb-1">Target Refined</label>
                  <select 
                    id="select-target-language"
                    value={targetLang}
                    onChange={(e) => setTargetLang(e.target.value)}
                    className="bg-[#05070a]/90 text-xs border border-white/10 hover:border-white/20 rounded-lg py-1.5 px-3 text-slate-200 focus:outline-none focus:border-cyan-500"
                  >
                    {["English", "Spanish", "Italian", "French", "Hindi", "Sanskrit", "Japanese"].map(n => (
                      <option key={n} value={n} className="bg-[#05070a] text-slate-200">{n}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Tactical Scenario Playbooks Section */}
            <div className="py-5 border-b border-white/5">
              <div className="flex justify-between items-center mb-3">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <Bot className={`w-4 h-4 text-${getAccentColorClass()}`} />
                  Tactical Scenario Playbooks
                </span>
                <span className="text-[10px] bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-2 py-0.5 rounded font-mono uppercase tracking-wider">
                  8 Presets
                </span>
              </div>
              
              {/* Horizontally scrollable container */}
              <div className="relative group/scenarios">
                <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent -mx-1 px-1">
                  {TACTICAL_SCENARIOS.map((sc) => {
                    const isSelected = selectedScenarioId === sc.id;
                    return (
                      <button
                        key={sc.id}
                        type="button"
                        onClick={() => {
                          setInputText(sc.draft);
                          setMode(sc.mode as any);
                          setLengthParam(sc.length as any);
                          setIntensity(sc.intensity as any);
                          setSelectedScenarioId(sc.id);
                          showToast(`Playbook loaded: ${sc.name}! Presets set to ${sc.intensity} tone.`, "success");
                        }}
                        className={`flex-shrink-0 text-left w-56 rounded-2xl p-3.5 transition-all duration-300 border backdrop-blur-md cursor-pointer relative overflow-hidden ${
                          isSelected
                            ? `border-${getAccentColorClass()} bg-white/[0.08]`
                            : "border-white/10 bg-white/[0.02] hover:bg-white/[0.05] hover:border-white/20"
                        }`}
                        style={{
                          boxShadow: isSelected ? getAccentGlowShadow() : "none"
                        }}
                      >
                        {isSelected && (
                          <div className={`absolute top-0 right-0 w-8 h-8 -mr-2 -mt-2 rounded-full blur-md opacity-45 bg-${getAccentColorClass()}`} />
                        )}
                        
                        <div className="flex items-center gap-2 mb-1.5">
                          <div className={`p-1.5 rounded-lg border ${
                            isSelected 
                              ? `bg-cyan-500/15 border-cyan-500/30 text-${getAccentColorClass()}` 
                              : "bg-white/5 border-white/5 text-slate-400"
                          }`}>
                            {getScenarioIcon(sc.iconName, "w-3.5 h-3.5")}
                          </div>
                          <div className="min-w-0">
                            <span className="text-[8px] font-bold tracking-widest uppercase text-cyan-400/80 font-mono block leading-none mb-0.5">
                              {sc.tag}
                            </span>
                            <h3 className="text-xs font-bold text-slate-200 leading-none truncate">
                              {sc.name}
                            </h3>
                          </div>
                        </div>
                        <p className="text-[10px] text-slate-400 leading-normal line-clamp-2">
                          {sc.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Input message Textarea block */}
            <div className="py-6 border-b border-white/5">
              <div className="flex justify-between items-center mb-4">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <Sparkles className={`w-4 h-4 text-${getAccentColorClass()}`} />
                  {t.inputHeadline}
                </span>
                <div className="flex gap-1.5 flex-row">
                  <motion.span
                    animate={isTranslating ? {
                      scale: [1, 1.3, 1],
                      filter: ["brightness(0.6)", "brightness(2.2)", "brightness(0.6)"],
                      opacity: [0.6, 1, 0.6],
                      boxShadow: ["0 0 2px rgba(255,95,86,0.2)", "0 0 16px rgba(255,95,86,0.95)", "0 0 2px rgba(255,95,86,0.2)"]
                    } : {
                      scale: 1,
                      filter: "brightness(1)",
                      opacity: 0.8,
                      boxShadow: "0 0 8px rgba(255,95,86,0.2)"
                    }}
                    transition={isTranslating ? {
                      duration: 1.2,
                      repeat: Infinity,
                      ease: "easeInOut",
                      delay: 0
                    } : {}}
                    className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]"
                  />
                  <motion.span
                    animate={isTranslating ? {
                      scale: [1, 1.3, 1],
                      filter: ["brightness(0.6)", "brightness(2.2)", "brightness(0.6)"],
                      opacity: [0.6, 1, 0.6],
                      boxShadow: ["0 0 2px rgba(255,189,46,0.2)", "0 0 16px rgba(255,189,46,0.95)", "0 0 2px rgba(255,189,46,0.2)"]
                    } : {
                      scale: 1,
                      filter: "brightness(1)",
                      opacity: 0.8,
                      boxShadow: "0 0 8px rgba(255,189,46,0.2)"
                    }}
                    transition={isTranslating ? {
                      duration: 1.2,
                      repeat: Infinity,
                      ease: "easeInOut",
                      delay: 0.3
                    } : {}}
                    className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]"
                  />
                  <motion.span
                    animate={isTranslating ? {
                      scale: [1, 1.3, 1],
                      filter: ["brightness(0.6)", "brightness(2.2)", "brightness(0.6)"],
                      opacity: [0.6, 1, 0.6],
                      boxShadow: ["0 0 2px rgba(39,201,63,0.2)", "0 0 16px rgba(39,201,63,0.95)", "0 0 2px rgba(39,201,63,0.2)"]
                    } : {
                      scale: 1,
                      filter: "brightness(1)",
                      opacity: 0.8,
                      boxShadow: "0 0 8px rgba(39,201,63,0.2)"
                    }}
                    transition={isTranslating ? {
                      duration: 1.2,
                      repeat: Infinity,
                      ease: "easeInOut",
                      delay: 0.6
                    } : {}}
                    className="w-2.5 h-2.5 rounded-full bg-[#27c93f]"
                  />
                </div>
              </div>
              <textarea
                id="textarea-raw-draft-input"
                rows={5}
                value={inputText}
                onChange={(e) => {
                  setInputText(e.target.value);
                  setSelectedScenarioId(null);
                }}
                placeholder={t.textareaPlaceholder}
                className="w-full bg-transparent border-0 text-base text-slate-200 placeholder:text-slate-600 focus:outline-none focus:ring-0 resize-none transition duration-150"
              />
              <div className="mt-4 pt-4 border-t border-white/5 flex justify-between items-center text-[10px] text-slate-500 font-mono">
                <span>{inputText.length} Characters</span>
                
                {/* Voice Dictation Button */}
                <div className="flex items-center gap-2">
                  <button
                    id="btn-voice-dictation"
                    onClick={toggleDictation}
                    className={`relative flex items-center gap-1.5 px-3 py-1 rounded-lg border font-mono text-[9px] font-bold transition-all duration-300 backdrop-blur-md cursor-pointer ${
                      isListening
                        ? "bg-rose-500/10 border-rose-500/40 text-rose-400 shadow-[0_0_12px_rgba(244,63,94,0.3)] animate-pulse"
                        : "bg-white/5 border-white/10 hover:bg-white/10 hover:border-cyan-500/30 text-cyan-400 hover:text-cyan-300"
                    }`}
                    title={isListening ? "Stop Dictation" : "Dictate with voice input"}
                  >
                    <span className="relative flex h-2 w-2">
                      {isListening ? (
                        <>
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                        </>
                      ) : (
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-400"></span>
                      )}
                    </span>
                    {isListening ? (
                      <MicOff className="w-3.5 h-3.5 text-rose-400" />
                    ) : (
                      <Mic className="w-3.5 h-3.5" />
                    )}
                    <span>{isListening ? "Listening..." : "Dictate"}</span>
                  </button>
                  <span className="text-cyan-400/80">Interactive Workspace Buffer</span>
                </div>
              </div>
            </div>

            {speechError && (
              <div className="mt-3 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs flex flex-col gap-1.5 text-rose-300">
                <div className="flex items-center gap-1.5 font-bold font-mono text-rose-400">
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-400 flex-shrink-0" />
                  <span>DICTATION ERROR: {speechError.toUpperCase()}</span>
                </div>
                <p className="text-slate-400 leading-relaxed">
                  {speechError === "not-allowed" ? (
                    <>
                      The browser denied microphone access. Since this application is running inside a sandboxed preview iframe, the browser may automatically block voice permissions. Please try opening the application in a <strong>new tab</strong> using the URL button at the top-right, and make sure to grant microphone access in your browser.
                    </>
                  ) : (
                    `Voice recognition failed (${speechError}). Please verify your system mic configuration and browser settings, then click Try Again.`
                  )}
                </p>
              </div>
            )}

            {/* Sliders and secondary micro-adjustment criteria attributes */}
            <div className="py-6 flex flex-col sm:flex-row gap-6">
              
              {/* Length Parameter Option slider block */}
              <div className="flex-1">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest block mb-2">{t.lengthLabel}</label>
                <div className="grid grid-cols-2 gap-2 bg-white/5 p-1 rounded-xl border border-white/10 backdrop-blur-md">
                  <button 
                    id="btn-length-short"
                    onClick={() => setLengthParam('short')}
                    className={`py-2 px-3 rounded-lg text-xs font-semibold transition duration-150 ${lengthParam === 'short' ? 'bg-white/10 text-cyan-400 border border-white/10 shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
                  >
                    {t.lengthShort}
                  </button>
                  <button 
                    id="btn-length-detailed"
                    onClick={() => setLengthParam('detailed')}
                    className={`py-2 px-3 rounded-lg text-xs font-semibold transition duration-150 ${lengthParam === 'detailed' ? 'bg-white/10 text-cyan-400 border border-white/10 shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
                  >
                    {t.lengthDetailed}
                  </button>
                </div>
              </div>

              {/* Intensity Parameter Option slider block */}
              <div className="flex-1">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest block mb-2">{t.intensityLabel}</label>
                <div className="grid grid-cols-3 gap-1 bg-white/5 p-1 rounded-xl border border-white/10 backdrop-blur-md">
                  {['mild', 'balanced', 'assertive'].map((option) => (
                    <button
                      key={option}
                      id={`btn-intensity-${option}`}
                      onClick={() => setIntensity(option as any)}
                      className={`py-2 px-1 rounded-lg text-[10px] uppercase tracking-wider font-semibold text-center transition duration-150 ${intensity === option ? 'bg-white/10 text-cyan-400 border border-white/10 shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
                    >
                      {option === 'mild' ? t.intensityMild.split(' ')[0] : option === 'balanced' ? t.intensityBalanced.split(' ')[0] : t.intensityAssertive.split(' ')[0]}
                    </button>
                  ))}
                </div>
              </div>

            </div>

            {/* Error Message Box if failure occurs */}
            {errorMessage && (
              <div className="my-4 p-3.5 bg-red-950/20 border border-red-900/50 rounded-xl flex items-start gap-2.5 text-xs text-red-400">
                <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-red-300">Failure compiling rewrites</p>
                  <p>{errorMessage}</p>
                </div>
              </div>
            )}

            {/* Bottom Processing Control Actions */}
            <div className="pt-6 flex flex-col sm:flex-row items-center gap-4">
              <button
                id="btn-trigger-translation"
                onClick={triggerToneTranslation}
                disabled={isTranslating}
                className={`w-full sm:w-auto py-4 px-8 rounded-2xl font-semibold transition duration-150 flex items-center justify-center gap-2 text-sm select-none ${isTranslating ? 'bg-[#05070a]/40 text-slate-500 pointer-events-none cursor-not-allowed border border-white/5' : getSolidBtnGradient()}`}
              >
                {isTranslating ? (
                  <>
                    <RefreshCw className="w-4.5 h-4.5 animate-spin text-cyan-400" />
                    <span>{t.translatingBtn}</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4.5 h-4.5" />
                    <span>{t.translateBtn}</span>
                  </>
                )}
              </button>

              <button 
                id="btn-clear-workspace"
                onClick={handleClearArea}
                className="w-full sm:w-auto py-4 px-6 rounded-2xl border border-white/10 hover:bg-white/5 hover:text-white text-slate-400 text-sm font-semibold transition"
              >
                Clear
              </button>

              {/* Active settings indicators */}
              <div className="hidden sm:flex items-center gap-1.5 ml-auto text-[10px] font-mono text-slate-500">
                <span>{intensity.toUpperCase()}</span>
                <span>•</span>
                <span>{lengthParam.toUpperCase()}</span>
              </div>
            </div>

          </div>

          {/* Quick tips about privacy/sovereignty card block */}
          <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-4 flex gap-3 text-xs text-slate-400 shadow-xl">
            <Info className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-slate-300">Private Workplace Translation Vault</p>
              <p>{t.sovereignNotice}</p>
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: Output display Box / Secondary Dynamic Outcome card */}
        <div className="w-full lg:w-5/12 flex flex-col gap-6">

          {/* Dynamic Polished output Display Board */}
          <div 
            className="w-full backdrop-blur-xl bg-white/5 border border-white/10 p-6 md:p-8 rounded-[32px] relative transition duration-200 min-h-[350px] flex flex-col justify-between shadow-2xl"
            style={{ 
              boxShadow: getAccentGlowShadow() 
            }}
          >
            <div className="absolute -top-3 left-8 bg-gradient-to-r from-cyan-400 to-purple-400 text-slate-950 text-[10px] font-extrabold px-4 py-1.5 rounded-full uppercase tracking-widest shadow-[0_0_20px_rgba(34,211,238,0.4)]">
              {t.outputHeadline || "DIPLOMATIC OUTPUT"}
            </div>

            {/* Top outline label and utilities */}
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-6">
                <span className="text-sm font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                  <ShieldCheck className={`w-4 h-4 text-cyan-400`} />
                  DIPLOMATIC SCORECARD
                </span>
                
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-mono uppercase text-slate-500">Active Typeface:</span>
                  <span className={`text-[10px] font-mono text-cyan-400`}>{theme.fontName}</span>
                </div>
              </div>

              {/* Output Content */}
              <div className="relative">
                {isTranslating ? (
                  <div className="space-y-3 py-4">
                    <div className="h-4 bg-white/5 border border-white/10 rounded-md animate-pulse w-3/4"></div>
                    <div className="h-4 bg-white/5 border border-white/10 rounded-md animate-pulse w-5/6"></div>
                    <div className="h-4 bg-white/5 border border-white/10 rounded-md animate-pulse w-2/3"></div>
                  </div>
                ) : outputText ? (
                  <div className="relative group/output">
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-slate-200 text-sm leading-relaxed py-2 pr-12 focus:outline-none"
                    >
                      {renderRichText(outputText)}
                    </motion.div>

                    {/* Elegant floating/absolute Copy button */}
                    <div className="absolute top-0 right-0 z-20">
                      <button
                        id="btn-floating-copy"
                        onClick={handleCopy}
                        className={`p-2 rounded-xl backdrop-blur-md border text-xs font-semibold flex items-center gap-1.5 transition-all duration-300 shadow-lg ${
                          copied 
                            ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.35)]' 
                            : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:border-white/20 hover:scale-[1.03] active:scale-95'
                        }`}
                        title="Copy Response"
                      >
                        <motion.div
                          animate={{ scale: copied ? [1, 1.25, 1] : 1 }}
                          transition={{ duration: 0.3 }}
                          className="flex items-center justify-center"
                        >
                          {copied ? (
                            <Check className="w-4 h-4 text-emerald-400" />
                          ) : (
                            <Copy className="w-4 h-4 text-slate-400" />
                          )}
                        </motion.div>
                        <AnimatePresence mode="wait">
                          {copied && (
                            <motion.span
                              initial={{ opacity: 0, width: 0 }}
                              animate={{ opacity: 1, width: "auto" }}
                              exit={{ opacity: 0, width: 0 }}
                              transition={{ duration: 0.2 }}
                              className="text-[11px] font-bold text-emerald-400 overflow-hidden whitespace-nowrap"
                            >
                              Copied!
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="text-slate-500 text-xs italic py-12 text-center flex flex-col items-center justify-center gap-2">
                    <CloudLightning className="w-8 h-8 text-slate-700" />
                    <p>{t.outputPlaceholder}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Utilities section of output board */}
            {outputText && !isTranslating && (
              <div className="pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 mt-8">
                
                {/* One click Copy Action with checkmark anim */}
                <button
                  id="btn-copy-polished-text"
                  onClick={handleCopy}
                  className={`py-2.5 px-4 rounded-xl border text-xs font-semibold flex items-center gap-2 transition duration-150 ${copied ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'}`}
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>{t.copiedBtn}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-slate-400" />
                      <span>{t.copyBtn}</span>
                    </>
                  )}
                </button>

                {/* Additional sharing utilities */}
                <span className="text-[10px] font-mono text-slate-500">
                  Ready to send
                </span>
              </div>
            )}

          </div>

          {/* Quick config settings drawer buttons panel */}
          <div className="backdrop-blur-xl bg-white/5 border border-white/10 p-4 rounded-3xl grid grid-cols-2 md:grid-cols-4 gap-2 shadow-2xl">
            <button
              id="sidebar-trigger-history"
              onClick={() => setActiveSidebar(prev => prev === 'history' ? null : 'history')}
              className={`py-3 px-2 rounded-xl flex flex-col items-center gap-1.5 transition duration-150 ${activeSidebar === 'history' ? 'bg-white/15 text-white border border-white/20' : 'bg-white/5 text-slate-400 hover:text-slate-200 border border-white/5'}`}
            >
              <History className="w-4.5 h-4.5" />
              <span className="text-[10px] font-medium leading-none">History</span>
            </button>
            <button
              id="sidebar-trigger-theme"
              onClick={() => setActiveSidebar(prev => prev === 'theme' ? null : 'theme')}
              className={`py-3 px-2 rounded-xl flex flex-col items-center gap-1.5 transition duration-150 ${activeSidebar === 'theme' ? 'bg-white/15 text-white border border-white/20' : 'bg-white/5 text-slate-400 hover:text-slate-200 border border-white/5'}`}
            >
              <Palette className="w-4.5 h-4.5" />
              <span className="text-[10px] font-medium leading-none">Theme</span>
            </button>
            <button
              id="sidebar-trigger-sync"
              onClick={() => setActiveSidebar(prev => prev === 'sync' ? null : 'sync')}
              className={`py-3 px-2 rounded-xl flex flex-col items-center gap-1.5 transition duration-150 ${activeSidebar === 'sync' ? 'bg-white/15 text-white border border-white/20' : 'bg-white/5 text-slate-400 hover:text-slate-200 border border-white/5'}`}
            >
              <RefreshCw className="w-4.5 h-4.5" />
              <span className="text-[10px] font-medium leading-none">Sync Cloud</span>
            </button>
            <button
              id="sidebar-trigger-privacy"
              onClick={() => setActiveSidebar(prev => prev === 'privacy' ? null : 'privacy')}
              className={`py-3 px-2 rounded-xl flex flex-col items-center gap-1.5 transition duration-150 ${activeSidebar === 'privacy' ? 'bg-white/15 text-white border border-white/20' : 'bg-white/5 text-slate-400 hover:text-slate-200 border border-white/5'}`}
            >
              <ShieldCheck className="w-4.5 h-4.5" />
              <span className="text-[10px] font-medium leading-none">Privacy</span>
            </button>
          </div>

        </div>

      </main>

      {/* DYNAMIC DRAWERS PANEL OVERLAY (Only maps when dynamic activeSidebar is populated) */}
      <AnimatePresence>
        {activeSidebar && (
          <>
            {/* Dim Backdrop cover */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveSidebar(null)}
              className="fixed inset-0 bg-[#05070a]/60 backdrop-blur-md z-40"
            />

            {/* Sidebar drawer sheet */}
            <motion.div 
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="fixed right-0 top-0 bottom-0 w-full sm:max-w-md bg-[#05070a]/90 border-l border-white/10 backdrop-blur-2xl z-50 p-6 md:p-8 overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-6">
                <div className="flex items-center gap-2">
                  {activeSidebar === 'history' && <History className="w-5 h-5 text-cyan-400" />}
                  {activeSidebar === 'theme' && <Palette className="w-5 h-5 text-pink-400" />}
                  {activeSidebar === 'sync' && <RefreshCw className="w-5 h-5 text-purple-400" />}
                  {activeSidebar === 'privacy' && <ShieldCheck className="w-5 h-5 text-emerald-400" />}
                  <h3 className="text-sm uppercase font-mono tracking-widest text-slate-300 font-bold">
                    {activeSidebar === 'history' ? t.historyTitle : activeSidebar === 'theme' ? t.themeTitle : activeSidebar === 'sync' ? t.syncTitle : t.privacyTitle}
                  </h3>
                </div>
                <button 
                  id="btn-close-active-sidebar"
                  onClick={() => setActiveSidebar(null)}
                  className="p-1 rounded-lg hover:bg-white/10 text-slate-500 hover:text-white transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* SIDEBAR VIEW 1: History of transactions directory list */}
              {activeSidebar === 'history' && (
                <div className="space-y-6">
                  <div className="flex items-center gap-2">
                    <input 
                      id="input-history-search"
                      type="text"
                      placeholder={t.historySearchPlaceholder}
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-4 text-xs text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-cyan-500 backdrop-blur-md"
                    />
                  </div>

                  <div className="space-y-4">
                    {history.length === 0 ? (
                      <p className="text-xs text-slate-500 italic py-12 text-center">{t.historyEmpty}</p>
                    ) : (
                      history
                        .filter(item => 
                          item.originalText.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.rewrittenText.toLowerCase().includes(searchQuery.toLowerCase())
                        )
                        .map((item) => (
                          <div 
                            key={item.id}
                            className="p-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition duration-150 relative space-y-3"
                          >
                            <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                              <span className="px-1.5 py-0.5 rounded bg-black/40 border border-white/5">
                                {item.mode === 'casual-to-professional' ? 'C &rarr; P' : 'P &rarr; C'}
                              </span>
                              <span>{new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                            </div>
                            
                            <div className="space-y-1.5">
                              <p className="text-[11px] text-slate-400 line-clamp-2 italic">"{item.originalText}"</p>
                              <div className="border-t border-white/5 my-1"></div>
                              <p className="text-[11px] text-cyan-400 font-medium line-clamp-3">"{item.rewrittenText}"</p>
                            </div>

                            <div className="flex items-center gap-2 pt-1.5">
                              <button 
                                id={`btn-history-restore-${item.id}`}
                                onClick={() => {
                                  setInputText(item.originalText);
                                  setOutputText(item.rewrittenText);
                                  setMode(item.mode);
                                  setLengthParam(item.length);
                                  setIntensity(item.intensity);
                                  setActiveSidebar(null);
                                  showToast("Restored correspondence session state to main dashboard.", "success");
                                }}
                                className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-[10px] text-slate-300 font-semibold border border-white/10 transition"
                              >
                                Restore
                              </button>
                              <button 
                                id={`btn-history-delete-${item.id}`}
                                onClick={() => {
                                  const updated = history.filter(h => h.id !== item.id);
                                  setHistory(updated);
                                  saveHistoryToLocalStorage(updated);
                                  showToast("Archived record deleted.", "info");
                                }}
                                className="p-1 rounded hover:bg-red-500/10 text-slate-500 hover:text-red-400 ml-auto transition"
                                title="Delete"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))
                    )}
                  </div>

                  {history.length > 0 && (
                    <div className="pt-6 border-t border-white/10 flex items-center justify-between gap-4">
                      <button 
                        id="btn-export-csv-log"
                        onClick={handleExportCSVLogOfHistory}
                        className="py-2.5 px-4 rounded-xl border border-white/10 text-xs font-semibold text-slate-300 hover:bg-white/10 hover:text-white flex items-center gap-1.5 transition"
                      >
                        <Download className="w-4 h-4" />
                        <span>Export CSV Log</span>
                      </button>
                      <button 
                        id="btn-wipe-history"
                        onClick={handleWipeClientHistory}
                        className="py-2.5 px-4 rounded-xl bg-red-950/20 hover:bg-red-950/40 border border-red-900/30 text-xs font-semibold text-red-400 transition"
                      >
                        Wipe Records
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* SIDEBAR VIEW 2: Visual Configurator, custom layout type, 50+ Custom Typography font selector */}
              {activeSidebar === 'theme' && (
                <div className="space-y-6">
                  <p className="text-xs text-slate-400">{t.themeDesc}</p>

                  <div className="space-y-4">
                    {/* Visual Glow configuration */}
                    <div className="flex items-center justify-between p-3.5 bg-white/5 border border-white/10 rounded-xl backdrop-blur-md">
                      <div>
                        <p className="text-xs font-semibold text-slate-300">{t.glowToggle}</p>
                        <p className="text-[10px] text-slate-500">Apply dynamic high-voltage accent glows</p>
                      </div>
                      <input 
                        id="checkbox-theme-glow"
                        type="checkbox"
                        checked={theme.glowEffect}
                        onChange={(e) => {
                          const updated = { ...theme, glowEffect: e.target.checked };
                          setTheme(updated);
                          saveThemeSettings(updated);
                        }}
                        className="w-4.5 h-4.5 accent-cyan-500 rounded cursor-pointer"
                      />
                    </div>

                    {/* Accent Color picker */}
                    <div>
                      <label className="text-[10px] uppercase font-mono tracking-widest text-slate-400 block mb-2">{t.accentColorLabel}</label>
                      <div className="flex flex-wrap items-center gap-2">
                        {[
                          { key: 'neon-cyan', label: 'Neon Cyan', color: 'bg-cyan-500' },
                          { key: 'neon-green', label: 'Neon Emerald', color: 'bg-emerald-500' },
                          { key: 'neon-pink', label: 'Laser Pink', color: 'bg-pink-500' },
                          { key: 'neon-purple', label: 'Wired Purple', color: 'bg-purple-500' },
                          { key: 'amber-glow', label: 'Amber Flame', color: 'bg-amber-500' }
                        ].map((c) => (
                          <button
                            key={c.key}
                            id={`btn-color-accent-${c.key}`}
                            onClick={() => {
                              const updated = { ...theme, accentColor: c.key as any };
                              setTheme(updated);
                              saveThemeSettings(updated);
                              showToast(`Applied visual signature accent: ${c.label}!`, "success");
                            }}
                            className={`px-3 py-2 rounded-xl border text-[11px] font-semibold flex items-center gap-2 transition ${theme.accentColor === c.key ? 'bg-white/15 text-white border-white/30' : 'bg-white/5 text-slate-400 hover:text-slate-200 border-white/10'}`}
                          >
                            <span className={`w-2.5 h-2.5 rounded-full ${c.color}`} />
                            <span>{c.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Typography Font selector with 50+ items config */}
                    <div>
                      <label className="text-[10px] uppercase font-mono tracking-widest text-slate-400 block mb-2">
                        {t.fontFamilyLabel}
                      </label>
                      
                      {/* Search Font filter input */}
                      <div className="grid grid-cols-1 gap-2 max-h-[300px] overflow-y-auto border border-white/10 rounded-2xl p-2 bg-white/5 backdrop-blur-md">
                        {fonts.map((f) => (
                          <button
                            key={f.name}
                            id={`btn-font-selector-${f.name.replace(/\s+/g, '-')}`}
                            onClick={() => {
                              const updated = { ...theme, fontName: f.name };
                              setTheme(updated);
                              saveThemeSettings(updated);
                              showToast(`Typography successfully modified to ${f.name}!`, "success");
                            }}
                            className={`w-full text-left px-3 py-2 rounded-lg text-xs leading-tight transition flex items-center justify-between ${theme.fontName === f.name ? 'bg-white/10 font-bold text-cyan-400' : 'hover:bg-white/5 text-slate-400 hover:text-slate-200'}`}
                            style={{ fontFamily: f.family }}
                          >
                            <span>{f.name}</span>
                            <span className="text-[9px] text-slate-500 uppercase font-mono tracking-wider">{f.category}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                  </div>
                </div>
              )}

              {/* SIDEBAR VIEW 3: Cloud Vault synchronizations, E2E zero-knowledge */}
              {activeSidebar === 'sync' && (
                <div className="space-y-6">
                  <p className="text-xs text-slate-400">{t.syncDesc}</p>

                  <div className="space-y-4">
                    {/* Dev/Sync details block */}
                    <div className="p-4 bg-white/5 border border-white/10 rounded-2xl relative space-y-3 backdrop-blur-md">
                      <div>
                        <span className="text-[9px] uppercase font-mono tracking-widest text-slate-400 block mb-1">Your Unique Sync ID</span>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold text-white tracking-wider">{syncProfile.userId}</span>
                          <button 
                            id="btn-copy-sync-id"
                            onClick={() => {
                              navigator.clipboard.writeText(syncProfile.userId);
                              showToast("Sync ID copied to clipboard!", "success");
                            }}
                            className="p-1.5 hover:bg-white/10 text-slate-300 hover:text-white rounded-lg border border-white/5 text-[10px] transition"
                          >
                            Copy ID
                          </button>
                        </div>
                      </div>

                      <div className="flex justify-between items-center text-[10px] font-mono text-slate-400 pt-2 border-t border-white/5">
                        <span>Vault status:</span>
                        <span className={syncProfile.syncEnabled ? "text-cyan-400 font-bold" : "text-amber-500 font-bold"}>
                          {syncProfile.syncEnabled ? "ACTIVE SYNC" : "NOT CONFIGURED"}
                        </span>
                      </div>

                      {syncProfile.lastSyncedAt > 0 && (
                        <div className="text-[10px] text-slate-500 font-mono text-right">
                          Last synchronized: {new Date(syncProfile.lastSyncedAt).toLocaleString()}
                        </div>
                      )}
                    </div>

                    <div className="border-t border-white/5 my-4"></div>

                    {/* Trigger manual backup Sync config link */}
                    <div className="space-y-2">
                      <p className="text-xs font-semibold text-slate-300">Synchronize Device Active State</p>
                      <button 
                        id="btn-sync-vault-cloud"
                        onClick={triggerManualCloudSync}
                        className="w-full py-3.5 px-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-xs font-semibold text-cyan-400 hover:text-cyan-300 flex items-center justify-center gap-2 transition"
                      >
                        <RefreshCw className="w-4 h-4 text-cyan-400" />
                        <span>{t.syncBtn}</span>
                      </button>
                    </div>

                    {/* RESTORE VAULT FROM OTHER DEVICE SUB PANEL */}
                    <div className="pt-4 border-t border-white/5 space-y-3">
                      <p className="text-xs font-semibold text-slate-300">Connect to Secondary Vault</p>
                      
                      <RestoreDeviceVaultForm onRestore={triggerRestoreFromCloudInfo} />
                    </div>

                  </div>
                </div>
              )}

              {/* SIDEBAR VIEW 4: Sovereignty privacy settings & parameters */}
              {activeSidebar === 'privacy' && (
                <div className="space-y-6">
                  <p className="text-xs text-slate-400">{t.privacyDesc}</p>

                  <div className="space-y-5">
                    
                    {/* AES E2E Cryptography Configuration Toggle */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between p-3.5 bg-white/5 border border-white/10 rounded-xl backdrop-blur-md">
                        <div>
                          <p className="text-xs font-semibold text-slate-300">{t.e2eToggle}</p>
                          <p className="text-[10px] text-slate-500">Decrypts/Encrypts local items inside the sandbox</p>
                        </div>
                        <input 
                          id="checkbox-e2e-encryption"
                          type="checkbox"
                          checked={privacy.enableE2E}
                          onChange={(e) => {
                            const updated = { ...privacy, enableE2E: e.target.checked };
                            setPrivacy(updated);
                            savePrivacySettings(updated);
                            showToast(e.target.checked ? "Zero-Knowledge AES E2E Encryption fully activated!" : "Warning: local transactions are now cached as plain text.", "warning");
                          }}
                          className="w-5 h-5 accent-cyan-500 cursor-pointer"
                        />
                      </div>
                    </div>

                    {/* Encryption key passkey field input */}
                    {privacy.enableE2E && (
                      <motion.div 
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-3.5 bg-white/5 border border-white/10 rounded-xl space-y-2.5 backdrop-blur-md"
                      >
                        <label className="text-[10px] uppercase font-mono tracking-widest text-slate-400 block">
                          Local Encryption Key Keyphrase
                        </label>
                        <div className="relative">
                          <input 
                            id="input-e2e-passphrase"
                            type={showPassphrase ? "text" : "password"}
                            value={privacy.passphrase}
                            onChange={(e) => {
                              const updated = { ...privacy, passphrase: e.target.value };
                              setPrivacy(updated);
                              savePrivacySettings(updated);
                            }}
                            placeholder="Set complex keyphrases..."
                            className="w-full bg-[#05070a] border border-white/10 rounded-lg py-2 px-3 text-xs text-slate-300 font-mono focus:outline-none focus:border-cyan-500 pr-10"
                          />
                          <button
                            id="btn-toggle-show-passphrase"
                            type="button"
                            onClick={() => setShowPassphrase(!showPassphrase)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                          >
                            {showPassphrase ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                        <span className="text-[9px] text-slate-500 block mt-1 leading-normal">
                          {t.passphraseHint}
                        </span>
                      </motion.div>
                    )}

                    {/* Cloud storage block switcher (Local Host Mode) */}
                    <div className="p-3.5 bg-white/5 border border-white/10 rounded-xl flex items-center justify-between backdrop-blur-md">
                      <div>
                        <p className="text-xs font-semibold text-slate-300">{t.localStorageOnlyLabel}</p>
                        <p className="text-[10px] text-slate-500">Disconnects application from sending sync updates entirely</p>
                      </div>
                      <input 
                        id="checkbox-local-only-sovereign-mode"
                        type="checkbox"
                        checked={privacy.localStorageOnly}
                        onChange={(e) => {
                          const updated = { ...privacy, localStorageOnly: e.target.checked };
                          setPrivacy(updated);
                          savePrivacySettings(updated);
                          showToast(e.target.checked ? "Sovereign local mode initialized. All cloud requests routed into Null buffer." : "Cloud options reactivated.", "info");
                        }}
                        className="w-5 h-5 accent-cyan-500 cursor-pointer"
                      />
                    </div>

                    {/* Duration / Lifecycle Eraser policy option dropdown */}
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase font-mono tracking-widest text-slate-400 block">
                        {t.autoDeleteLabel}
                      </label>
                      <select
                        id="select-auto-delete-age-policy"
                        value={privacy.autoDeleteAge}
                        onChange={(e) => {
                          const updated = { ...privacy, autoDeleteAge: e.target.value as any };
                          setPrivacy(updated);
                          savePrivacySettings(updated);
                          const processedHistory = pruneExpiredHistory(history, e.target.value);
                          setHistory(processedHistory);
                          saveHistoryToLocalStorage(processedHistory);
                          showToast(`History erasure policy updated: ${e.target.value}`, "info");
                        }}
                        className="w-full bg-[#05070a]/90 border border-white/10 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                      >
                        <option value="never" className="bg-[#05070a]">{t.autoDeleteNever}</option>
                        <option value="1-day" className="bg-[#05070a]">{t.autoDeleteDay}</option>
                        <option value="7-days" className="bg-[#05070a]">{t.autoDeleteWeek}</option>
                        <option value="30-days" className="bg-[#05070a]">{t.autoDeleteMonth}</option>
                      </select>
                    </div>

                  </div>
                </div>
              )}

            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* KEYBOARD SHORTCUTS INSTRUCTIONS MODAL OVERLAY */}
      <AnimatePresence>
        {showShortcuts && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowShortcuts(false)}
              className="absolute inset-0 bg-slate-980/90 backdrop-blur-md"
            />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-md bg-slate-950 border border-slate-900 rounded-3xl p-6 md:p-8 shadow-2xl z-10"
              style={{ boxShadow: getAccentGlowShadow() }}
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-900 mb-6">
                <h4 className="text-sm uppercase font-mono tracking-widest text-slate-350 font-bold flex items-center gap-2">
                  <KeyIcon className="w-5 h-5 text-cyan-400" />
                  {t.shortcutsTitle}
                </h4>
                <button 
                  id="btn-close-shortcuts-modal"
                  onClick={() => setShowShortcuts(false)}
                  className="p-1 rounded-lg hover:bg-slate-900 text-slate-500 hover:text-slate-350"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                {[
                  { keys: ["Ctrl/Cmd", "Enter"], desc: "Refine message draft" },
                  { keys: ["Ctrl/Cmd", "Shift", "C"], desc: "Copy polished target text" },
                  { keys: ["Ctrl/Cmd", "Shift", "D"], desc: "Clear current session workspace" },
                  { keys: ["Ctrl/Cmd", "Shift", "H"], desc: "Open transaction logs folder" },
                  { keys: ["Ctrl/Cmd", "Shift", "S"], desc: "Force secure vault backup sync" },
                  { keys: ["Esc"], desc: "Close current settings container" }
                ].map((s, idx) => (
                  <div key={idx} className="flex items-center justify-between text-xs py-2 border-b border-slate-900/35">
                    <span className="text-slate-400">{s.desc}</span>
                    <div className="flex items-center gap-1">
                      {s.keys.map((k, keyIdx) => (
                        <kbd key={keyIdx} className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-[10px] font-mono text-slate-300 lowercase">
                          {k}
                        </kbd>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <button 
                id="btn-dismiss-shortcuts"
                onClick={() => setShowShortcuts(false)}
                className="w-full mt-6 py-3 bg-slate-900 hover:bg-slate-800 border border-slate-850 rounded-xl font-semibold text-xs text-slate-300 transition"
              >
                Dismiss
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* FIXED TOAST NOTIFICATION CONTAINER */}
      <AnimatePresence>
        {notification && (
          <motion.div 
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.95 }}
            className="fixed bottom-6 right-6 z-50 max-w-sm"
          >
            <div 
              className={`p-4 rounded-2xl border backdrop-blur-md flex items-center gap-3 shadow-lg ${
                notification.type === 'success' 
                  ? 'bg-emerald-950/80 border-emerald-500/30 text-emerald-300' 
                  : notification.type === 'warning' 
                  ? 'bg-amber-950/80 border-amber-500/30 text-amber-300' 
                  : notification.type === 'error' 
                  ? 'bg-red-950/80 border-red-500/30 text-red-300' 
                  : 'bg-slate-900/90 border-slate-820 text-slate-200'
              }`}
            >
              {notification.type === 'success' && <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />}
              {notification.type === 'warning' && <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />}
              {notification.type === 'error' && <Flame className="w-5 h-5 text-red-400 shrink-0" />}
              {notification.type === 'info' && <Info className="w-5 h-5 text-cyan-400 shrink-0" />}
              
              <span className="text-xs leading-normal font-medium">{notification.message}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FOOTER METADATA DESCRIPTOR BANNER */}
      <footer className="relative z-10 py-6 px-4 md:px-8 border-t border-slate-900 text-center text-[10px] font-mono text-slate-600 bg-slate-950/40">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>&copy; 2026 SmartReply-AI Corp. Zero-Knowledge Cryptographic Workspace.</p>
          <p className="flex items-center gap-2">
            <span>Powered by 9,000 AI Diplomats</span>
            <span>•</span>
            <span className="text-cyan-500/60 hover:text-cyan-400 transition cursor-default">Use responsibly. Or don’t.</span>
          </p>
        </div>
      </footer>
    </div>
  );
}

// Separate component for input box in Cloud synchronization container for easy state management
function RestoreDeviceVaultForm({ onRestore }: { onRestore: (id: string, passWord: string) => void }) {
  const [targetId, setTargetId] = useState("");
  const [targetPass, setTargetPass] = useState("");
  const [showPass, setShowPass] = useState(false);

  return (
    <div className="bg-slate-900/40 border border-slate-900 p-4 rounded-xl space-y-3">
      <div>
        <label className="text-[9px] uppercase font-mono tracking-widest text-slate-500 block mb-1">Vault Key</label>
        <input 
          id="input-restore-vault-id"
          type="text"
          placeholder="E.g., VLT_XXXXXX"
          value={targetId}
          onChange={(e) => setTargetId(e.target.value.trim().toUpperCase())}
          className="w-full bg-slate-950 border border-slate-850 rounded-lg py-1.5 px-3 text-xs text-slate-300 font-mono focus:outline-none focus:border-cyan-500"
        />
      </div>

      <div>
        <label className="text-[9px] uppercase font-mono tracking-widest text-slate-500 block mb-1">Secret Keyphrase</label>
        <div className="relative">
          <input 
            id="input-restore-vault-passphrase"
            type={showPass ? "text" : "password"}
            placeholder="Passphrase used to encrypt the source vault"
            value={targetPass}
            onChange={(e) => setTargetPass(e.target.value)}
            className="w-full bg-slate-950 border border-slate-850 rounded-lg py-1.5 px-3 text-xs text-slate-300 font-mono pr-8 focus:outline-none focus:border-cyan-500"
          />
          <button
            id="btn-toggle-restore-vault-pass"
            type="button"
            onClick={() => setShowPass(!showPass)}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
          >
            {showPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      <button
        id="btn-trigger-vault-pull-check"
        type="button"
        onClick={() => onRestore(targetId, targetPass)}
        className="w-full py-2 bg-cyan-950/40 hover:bg-cyan-950/60 border border-cyan-500/20 rounded-lg text-[10px] font-semibold text-cyan-400 mt-2 transition"
      >
        Decrypt & Sync Vault
      </button>
    </div>
  );
}
