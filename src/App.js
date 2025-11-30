import React, { useState, useEffect, useMemo, useRef } from "react";
import { initializeApp } from "firebase/app";
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged,
  updateProfile,
} from "firebase/auth";
import {
  getFirestore,
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  Timestamp,
} from "firebase/firestore";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import {
  Trophy,
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
  TrendingUp,
  Users,
  User,
  Target,
  Medal,
  Activity,
  Shield,
  Unlock,
  Lock,
  Globe,
  ArrowDownCircle,
  Sparkles,
  BookOpen,
  MessageSquare,
  Send,
  Link as LinkIcon,
  FileText,
  HelpCircle,
  BrainCircuit,
  Clock,
  UserCog,
  BadgeCheck,
  Sun,
  Moon,
  Upload,
  AlertTriangle,
  Copy,
} from "lucide-react";

// --- Firebase Configuration ---
// Your actual configuration keys
const firebaseConfig = {
  apiKey: "AIzaSyCs-5ilYLAUM-dxDNJrFUwjCALbHK7A3AE",
  authDomain: "dreamteam-tracker.firebaseapp.com",
  projectId: "dreamteam-tracker",
  storageBucket: "dreamteam-tracker.firebasestorage.app",
  messagingSenderId: "136648099510",
  appId: "1:136648099510:web:312dac6feddb6047ae4817",
  measurementId: "G-NECGKZFDDG",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

// Use a static ID for your app so data stays consistent across users
const appId = "dreamteam-tracker";

// Key for AI Features
const apiKey = "AIzaSyCs-5ilYLAUM-dxDNJrFUwjCALbHK7A3AE";

// --- Components ---

// Setup Instructions Component (Shown on Permission Error)
const PermissionErrorHelp = () => {
  const rules = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /artifacts/dreamteam-tracker/{document=**} {
      allow read, write: if true;
    }
  }
}`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(rules);
    alert("Rules copied to clipboard!");
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full overflow-hidden border border-red-200 animate-in fade-in zoom-in duration-300">
        <div className="bg-red-600 p-6 text-white flex items-center gap-4">
          <AlertTriangle className="w-10 h-10" />
          <div>
            <h2 className="text-xl font-bold">Database Setup Required</h2>
            <p className="text-red-100 text-sm">
              Your app is online, but the database is locked.
            </p>
          </div>
        </div>
        <div className="p-8 space-y-6">
          <p className="text-slate-700">
            To fix the{" "}
            <span className="font-mono bg-slate-100 px-1 rounded text-red-500 font-bold">
              permission-denied
            </span>{" "}
            error, you need to allow access in your Firebase Console.
          </p>

          <ol className="list-decimal list-inside space-y-2 text-slate-700 font-medium">
            <li>
              Go to the{" "}
              <a
                href="https://console.firebase.google.com/"
                target="_blank"
                rel="noreferrer"
                className="text-indigo-600 underline"
              >
                Firebase Console
              </a>
              .
            </li>
            <li>
              Click <strong>Build</strong> &gt;{" "}
              <strong>Firestore Database</strong> &gt; <strong>Rules</strong>{" "}
              tab.
            </li>
            <li>Delete the existing code and paste the code below:</li>
          </ol>

          <div className="relative">
            <pre className="bg-slate-900 text-slate-300 p-4 rounded-lg text-sm font-mono overflow-x-auto">
              {rules}
            </pre>
            <button
              onClick={copyToClipboard}
              className="absolute top-2 right-2 bg-white text-slate-900 p-2 rounded hover:bg-slate-100 transition-colors shadow-sm font-bold text-xs flex items-center gap-1"
              title="Copy Code"
            >
              <Copy className="w-3 h-3" /> Copy
            </button>
          </div>

          <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 text-sm text-blue-800">
            <strong>Why is this happening?</strong> New databases are locked by
            default ("allow read, write: if false"). The rule above unlocks
            specifically the folder your app uses.
          </div>

          <button
            onClick={() => window.location.reload()}
            className="w-full bg-slate-900 text-white font-bold py-3 rounded-lg hover:bg-slate-800 transition-colors"
          >
            I've Updated the Rules, Try Again
          </button>
        </div>
      </div>
    </div>
  );
};

// Simple Modal for User Setup
const UserSetupModal = ({ isOpen, onSubmit, initialName, isDarkMode }) => {
  const [name, setName] = useState(initialName || "");

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <div
        className={`rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-300 ${
          isDarkMode ? "bg-slate-900" : "bg-white"
        }`}
      >
        <div className="bg-indigo-600 p-6 text-white text-center">
          <User className="w-12 h-12 mx-auto mb-2" />
          <h2 className="text-xl font-bold">Join the DreamTeam</h2>
          <p className="text-indigo-100 text-sm">
            Set your display name to start tracking
          </p>
        </div>
        <div className="p-6">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your name (e.g., Alex)"
            className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none mb-4 ${
              isDarkMode
                ? "bg-slate-800 border-slate-700 text-white placeholder-slate-500"
                : "bg-white border-gray-300 text-slate-800"
            }`}
          />
          <button
            onClick={() => name.trim() && onSubmit(name)}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-lg transition-colors"
          >
            Start Tracking
          </button>
        </div>
      </div>
    </div>
  );
};

// Admin Login Modal
const AdminLoginModal = ({ isOpen, onClose, onLogin, isDarkMode }) => {
  const [pin, setPin] = useState("");

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <div
        className={`rounded-xl shadow-2xl w-full max-w-xs overflow-hidden animate-in fade-in zoom-in duration-300 ${
          isDarkMode ? "bg-slate-900" : "bg-white"
        }`}
      >
        <div
          className={`p-4 text-center ${
            isDarkMode ? "bg-slate-800 text-white" : "bg-slate-800 text-white"
          }`}
        >
          <Shield className="w-8 h-8 mx-auto mb-2" />
          <h2 className="text-lg font-bold">Manager Access</h2>
        </div>
        <div className="p-6">
          <p
            className={`text-sm mb-3 text-center ${
              isDarkMode ? "text-slate-400" : "text-slate-500"
            }`}
          >
            Enter PIN (6 digits)
          </p>
          <input
            type="password"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-slate-500 outline-none mb-4 text-center tracking-widest text-xl ${
              isDarkMode
                ? "bg-slate-800 border-slate-700 text-white"
                : "bg-white border-gray-300"
            }`}
            maxLength={6}
          />
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className={`flex-1 font-bold py-2 rounded-lg transition-colors ${
                isDarkMode
                  ? "bg-slate-800 text-slate-300 hover:bg-slate-700"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              Cancel
            </button>
            <button
              onClick={() => {
                if (pin === "000266") {
                  onLogin();
                  setPin("");
                } else {
                  alert("Incorrect PIN");
                }
              }}
              className="flex-1 bg-slate-800 hover:bg-slate-900 text-white font-bold py-2 rounded-lg transition-colors"
            >
              Unlock
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Main Application Component ---
export default function App() {
  const [user, setUser] = useState(null);

  // Data States
  const [tasks, setTasks] = useState([]);
  const [globalTasks, setGlobalTasks] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [libraryItems, setLibraryItems] = useState([]);
  const [chatMessages, setChatMessages] = useState([]);
  const [permissionError, setPermissionError] = useState(false);

  // UI States
  const [activeTab, setActiveTab] = useState("tracker");
  const [newTaskText, setNewTaskText] = useState("");
  const [loading, setLoading] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Feature Specific States
  const [chatInput, setChatInput] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [generatedQuestion, setGeneratedQuestion] = useState(null);

  // AI Tutor States
  const [tutorQuestion, setTutorQuestion] = useState("");
  const [tutorAnswer, setTutorAnswer] = useState(null);
  const [tutorLoading, setTutorLoading] = useState(false);

  const chatEndRef = useRef(null);

  // Admin Form States
  const [libraryTitle, setLibraryTitle] = useState("");
  const [libraryLink, setLibraryLink] = useState("");
  const [libraryType, setLibraryType] = useState("book");
  const [taskDuration, setTaskDuration] = useState("infinity");
  const [libraryFile, setLibraryFile] = useState(null);
  const [uploadingFile, setUploadingFile] = useState(false);

  // Admin Mode
  const [hasPinAccess, setHasPinAccess] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [isSetupOpen, setIsSetupOpen] = useState(false);

  // 1. Authentication
  useEffect(() => {
    const initAuth = async () => {
      try {
        await signInAnonymously(auth);
      } catch (error) {
        console.warn("Authentication failed, retrying...", error);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser && !currentUser.displayName) {
        setIsSetupOpen(true);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // 2. Data Sync
  useEffect(() => {
    if (!user) return;

    const handleError = (error) => {
      if (error.code === "permission-denied") {
        console.error("Critical: Permission Denied. Database is locked.");
        setPermissionError(true);
      }
    };

    const tasksRef = collection(
      db,
      "artifacts",
      appId,
      "users",
      user.uid,
      "tasks"
    );
    const unsubscribeTasks = onSnapshot(
      tasksRef,
      (snapshot) => {
        const loadedTasks = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        loadedTasks.sort((a, b) =>
          a.completed === b.completed ? 0 : a.completed ? 1 : -1
        );
        setTasks(loadedTasks);
        updatePublicStats(loadedTasks);
      },
      handleError
    );

    const profilesRef = collection(
      db,
      "artifacts",
      appId,
      "public",
      "data",
      "profiles"
    );
    const unsubscribeLeaderboard = onSnapshot(
      profilesRef,
      (snapshot) => {
        const profiles = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        profiles.sort((a, b) => (b.xp || 0) - (a.xp || 0));
        setLeaderboard(profiles);
      },
      handleError
    );

    const globalTasksRef = collection(
      db,
      "artifacts",
      appId,
      "public",
      "data",
      "global_tasks"
    );
    const unsubscribeGlobal = onSnapshot(
      globalTasksRef,
      (snapshot) => {
        const now = new Date();
        const loadedGlobal = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
          expiresAtDate: doc.data().expiresAt
            ? doc.data().expiresAt.toDate()
            : null,
        }));
        // Filter out expired tasks
        const validTasks = loadedGlobal.filter((task) => {
          if (!task.expiresAtDate) return true;
          return task.expiresAtDate > now;
        });
        validTasks.sort(
          (a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)
        );
        setGlobalTasks(validTasks);
      },
      handleError
    );

    const libraryRef = collection(
      db,
      "artifacts",
      appId,
      "public",
      "data",
      "library"
    );
    const unsubscribeLibrary = onSnapshot(
      libraryRef,
      (snapshot) => {
        const loadedLib = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        loadedLib.sort(
          (a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)
        );
        setLibraryItems(loadedLib);
      },
      handleError
    );

    const chatRef = collection(
      db,
      "artifacts",
      appId,
      "public",
      "data",
      "messages"
    );
    const unsubscribeChat = onSnapshot(
      chatRef,
      (snapshot) => {
        const msgs = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        msgs.sort(
          (a, b) => (a.createdAt?.seconds || 0) - (b.createdAt?.seconds || 0)
        );
        setChatMessages(msgs.slice(-50));
      },
      handleError
    );

    return () => {
      unsubscribeTasks();
      unsubscribeLeaderboard();
      unsubscribeGlobal();
      unsubscribeLibrary();
      unsubscribeChat();
    };
  }, [user]);

  useEffect(() => {
    if (activeTab === "chat")
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, activeTab]);

  const currentUserProfile = useMemo(
    () => leaderboard.find((p) => p.id === user?.uid) || {},
    [leaderboard, user]
  );

  // Access Control Logic
  const isAdmin = useMemo(
    () =>
      hasPinAccess ||
      ["manager", "moderator"].includes(currentUserProfile.role),
    [hasPinAccess, currentUserProfile]
  );
  const isSuperAdmin = useMemo(
    () => hasPinAccess || currentUserProfile.role === "manager",
    [hasPinAccess, currentUserProfile]
  );

  const updatePublicStats = async (currentTasks) => {
    if (!user) return;
    const completedCount = currentTasks.filter((t) => t.completed).length;
    const profileRef = doc(
      db,
      "artifacts",
      appId,
      "public",
      "data",
      "profiles",
      user.uid
    );
    try {
      await setDoc(
        profileRef,
        {
          displayName: user.displayName || "Anonymous",
          xp: completedCount * 100,
          tasksCompleted: completedCount,
          progress:
            currentTasks.length > 0
              ? Math.round((completedCount / currentTasks.length) * 100)
              : 0,
          lastActive: serverTimestamp(),
        },
        { merge: true }
      );
    } catch (e) {
      // Silent catch for stats updates to prevent console spam
    }
  };

  // --- Feature Logic ---

  const generateAIQuestion = async () => {
    setAiLoading(true);
    setGeneratedQuestion(null);
    try {
      const prompt =
        "Generate a single, short, engaging daily challenge or question specifically about Mindset Growth, Leadership, or Personal Finance for a student. Keep it actionable and under 25 words.";
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
        }
      );
      const data = await response.json();
      setGeneratedQuestion(
        data.candidates?.[0]?.content?.parts?.[0]?.text ||
          "Read 5 pages of a finance book today!"
      );
    } catch (error) {
      console.error("AI Error:", error);
      setGeneratedQuestion(
        "Reflect on a recent leadership moment you observed."
      );
    } finally {
      setAiLoading(false);
    }
  };

  const askDreamBot = async (e) => {
    e.preventDefault();
    if (!tutorQuestion.trim()) return;
    setTutorLoading(true);
    setTutorAnswer(null);
    try {
      const prompt = `You are a friendly mentor for the DreamTeam community. Focus on Mindset, Leadership, and Finance. Answer this: "${tutorQuestion}"`;
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
        }
      );
      const data = await response.json();
      setTutorAnswer(
        data.candidates?.[0]?.content?.parts?.[0]?.text ||
          "I'm thinking... please try again!"
      );
    } catch (error) {
      setTutorAnswer("Connection issue. Try again later.");
    } finally {
      setTutorLoading(false);
    }
  };

  const acceptAiChallenge = async () => {
    if (!generatedQuestion || !user) return;
    try {
      await addDoc(
        collection(db, "artifacts", appId, "users", user.uid, "tasks"),
        {
          text: generatedQuestion,
          completed: false,
          isAi: true,
          createdAt: serverTimestamp(),
        }
      );
      setGeneratedQuestion(null);
    } catch (e) {
      if (e.code === "permission-denied") setPermissionError(true);
    }
  };

  // Library Upload Logic
  const addLibraryItem = async () => {
    if (!libraryTitle.trim() || (!libraryLink && !libraryFile) || !user) return;

    setUploadingFile(true);
    let finalLink = libraryLink;

    try {
      if (libraryFile) {
        const fileRef = ref(
          storage,
          `library/${Date.now()}_${libraryFile.name}`
        );
        const snapshot = await uploadBytes(fileRef, libraryFile);
        finalLink = await getDownloadURL(snapshot.ref);
      }

      await addDoc(
        collection(db, "artifacts", appId, "public", "data", "library"),
        {
          title: libraryTitle,
          link: finalLink,
          type: libraryType,
          addedBy: user.displayName,
          createdAt: serverTimestamp(),
        }
      );
      setLibraryTitle("");
      setLibraryLink("");
      setLibraryFile(null);
    } catch (e) {
      console.error("Library add failed", e);
      if (e.code === "permission-denied") setPermissionError(true);
      else alert("Upload failed: " + e.message);
    } finally {
      setUploadingFile(false);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!chatInput.trim() || !user) return;
    try {
      await addDoc(
        collection(db, "artifacts", appId, "public", "data", "messages"),
        {
          text: chatInput,
          sender: user.displayName,
          senderId: user.uid,
          createdAt: serverTimestamp(),
        }
      );
      setChatInput("");
    } catch (e) {
      if (e.code === "permission-denied") setPermissionError(true);
    }
  };

  const handleSetupSubmit = async (inputName) => {
    if (!user) return;
    const cleanName = inputName.trim();
    const displayName = cleanName.toLowerCase().startsWith("dreamer ")
      ? cleanName
      : `Dreamer ${cleanName}`;
    try {
      await updateProfile(user, { displayName });
      await setDoc(
        doc(db, "artifacts", appId, "public", "data", "profiles", user.uid),
        { displayName, role: "member" },
        { merge: true }
      );
      setIsSetupOpen(false);
      setUser({ ...user, displayName });
    } catch (e) {
      if (e.code === "permission-denied") setPermissionError(true);
      else console.error("Setup error", e);
    }
  };

  const addTask = async (e) => {
    e.preventDefault();
    if (!newTaskText.trim() || !user) return;
    try {
      await addDoc(
        collection(db, "artifacts", appId, "users", user.uid, "tasks"),
        {
          text: newTaskText,
          completed: false,
          createdAt: serverTimestamp(),
        }
      );
      setNewTaskText("");
    } catch (e) {
      if (e.code === "permission-denied") setPermissionError(true);
    }
  };

  const toggleTask = async (task) => {
    if (!user) return;
    try {
      await updateDoc(
        doc(db, "artifacts", appId, "users", user.uid, "tasks", task.id),
        { completed: !task.completed }
      );
    } catch (e) {
      if (e.code === "permission-denied") setPermissionError(true);
    }
  };

  const deleteTask = (taskId) => {
    try {
      deleteDoc(
        doc(db, "artifacts", appId, "users", user.uid, "tasks", taskId)
      );
    } catch (e) {
      if (e.code === "permission-denied") setPermissionError(true);
    }
  };
  const deleteGlobalTask = (id) => {
    try {
      deleteDoc(
        doc(db, "artifacts", appId, "public", "data", "global_tasks", id)
      );
    } catch (e) {
      if (e.code === "permission-denied") setPermissionError(true);
    }
  };
  const deleteLibraryItem = (id) => {
    try {
      deleteDoc(doc(db, "artifacts", appId, "public", "data", "library", id));
    } catch (e) {
      if (e.code === "permission-denied") setPermissionError(true);
    }
  };

  // Admin: Add Global Task with Timer
  const addGlobalTask = async () => {
    if (!newTaskText.trim() || !user) return;
    let expiresAt = null;
    if (taskDuration !== "infinity") {
      const date = new Date();
      if (taskDuration === "1h") date.setHours(date.getHours() + 1);
      if (taskDuration === "24h") date.setHours(date.getHours() + 24);
      if (taskDuration === "7d") date.setDate(date.getDate() + 7);
      expiresAt = Timestamp.fromDate(date);
    }
    try {
      await addDoc(
        collection(db, "artifacts", appId, "public", "data", "global_tasks"),
        {
          text: newTaskText,
          createdAt: serverTimestamp(),
          createdBy: user.displayName,
          expiresAt,
          durationLabel: taskDuration,
        }
      );
      setNewTaskText("");
    } catch (e) {
      if (e.code === "permission-denied") setPermissionError(true);
    }
  };

  // Admin: Update User Role
  const updateUserRole = async (userId, newRole) => {
    try {
      await updateDoc(
        doc(db, "artifacts", appId, "public", "data", "profiles", userId),
        { role: newRole }
      );
    } catch (e) {
      if (e.code === "permission-denied") setPermissionError(true);
    }
  };

  const acceptChallenge = async (globalTask) => {
    if (!user) return;
    if (tasks.some((t) => t.text === globalTask.text)) {
      alert("Already added!");
      return;
    }
    try {
      await addDoc(
        collection(db, "artifacts", appId, "users", user.uid, "tasks"),
        {
          text: globalTask.text,
          completed: false,
          isChallenge: true,
          createdAt: serverTimestamp(),
        }
      );
    } catch (e) {
      if (e.code === "permission-denied") setPermissionError(true);
    }
  };

  const myStats = useMemo(() => {
    const completed = tasks.filter((t) => t.completed).length;
    const total = tasks.length;
    return {
      completed,
      total,
      percentage: total === 0 ? 0 : Math.round((completed / total) * 100),
    };
  }, [tasks]);

  if (permissionError) {
    return <PermissionErrorHelp />;
  }

  if (loading)
    return (
      <div
        className={`min-h-screen flex items-center justify-center ${
          isDarkMode
            ? "bg-slate-900 text-indigo-400"
            : "bg-slate-50 text-indigo-600"
        }`}
      >
        <Activity className="animate-spin w-8 h-8" />
      </div>
    );

  // --- THEME CLASSES ---
  const bgMain = isDarkMode
    ? "bg-slate-950 text-slate-100"
    : "bg-slate-50 text-slate-800";
  const cardBg = isDarkMode
    ? "bg-slate-900 border-slate-800 text-slate-100"
    : "bg-white border-slate-200 text-slate-800";
  const headerBg = isDarkMode
    ? "bg-slate-900 border-slate-800"
    : "bg-white border-slate-200";
  const inputBg = isDarkMode
    ? "bg-slate-800 border-slate-700 text-white placeholder-slate-500"
    : "bg-white border-slate-200 text-slate-700";
  const subCardBg = isDarkMode
    ? "bg-slate-800 border-slate-700"
    : "bg-white border-slate-200";
  const secondaryText = isDarkMode ? "text-slate-400" : "text-slate-500";

  return (
    <div
      className={`min-h-screen font-sans pb-24 md:pb-10 transition-colors duration-300 ${bgMain}`}
    >
      {/* Header */}
      <header
        className={`${headerBg} border-b sticky top-0 z-30 px-4 py-3 flex items-center justify-between shadow-sm transition-colors`}
      >
        <div className="flex items-center gap-2 text-indigo-600">
          <Target className="w-6 h-6" />
          <h1 className={`text-lg font-bold tracking-tight hidden sm:block`}>
            DreamTeam{" "}
            <span className={isDarkMode ? "text-slate-200" : "text-slate-800"}>
              Tracker
            </span>
          </h1>
          <h1 className="text-lg font-bold tracking-tight sm:hidden">
            DreamTeam
          </h1>
        </div>
        <div className="flex items-center gap-3">
          {/* Dark Mode Toggle */}
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className={`p-2 rounded-full transition-colors ${
              isDarkMode
                ? "bg-slate-800 text-yellow-400 hover:bg-slate-700"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            {isDarkMode ? (
              <Sun className="w-4 h-4" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>

          <button
            onClick={() => {
              if (isAdmin && hasPinAccess) setHasPinAccess(false);
              else if (!isAdmin) setShowAdminLogin(true);
            }}
            className={`p-2 rounded-full transition-colors ${
              isAdmin
                ? "bg-red-100 text-red-600"
                : isDarkMode
                ? "bg-slate-800 text-slate-400"
                : "bg-slate-100 text-slate-400"
            }`}
          >
            {isAdmin ? (
              <Unlock className="w-4 h-4" />
            ) : (
              <Lock className="w-4 h-4" />
            )}
          </button>

          <div className="h-8 w-8 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-700 font-bold border border-indigo-200">
            {user?.displayName ? user.displayName[0].toUpperCase() : "?"}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-3xl mx-auto p-4">
        {/* Navigation Tabs */}
        <div
          className={`fixed bottom-0 left-0 right-0 border-t p-2 z-20 md:static md:border-0 md:rounded-xl md:mb-6 md:p-1 transition-colors ${
            isDarkMode
              ? "bg-slate-900 border-slate-800 md:bg-slate-800"
              : "bg-white border-slate-200 md:bg-slate-200"
          }`}
        >
          <div className="flex justify-around md:gap-2">
            {[
              { id: "tracker", icon: CheckCircle2, label: "Goals" },
              { id: "community", icon: Trophy, label: "Leaders" },
              { id: "chat", icon: MessageSquare, label: "Chat" },
              { id: "library", icon: BookOpen, label: "Library" },
              isAdmin ? { id: "admin", icon: Shield, label: "Manager" } : null,
            ]
              .filter(Boolean)
              .map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 flex flex-col md:flex-row items-center justify-center gap-1 md:gap-2 py-2 px-3 rounded-lg text-xs md:text-sm font-semibold transition-all ${
                    activeTab === tab.id
                      ? "text-indigo-600 md:shadow-sm " +
                        (isDarkMode ? "md:bg-slate-700" : "md:bg-white")
                      : secondaryText + " hover:text-indigo-500"
                  }`}
                >
                  <tab.icon
                    className={`w-6 h-6 md:w-4 md:h-4 ${
                      activeTab === tab.id ? "scale-110" : ""
                    }`}
                  />
                  <span>{tab.label}</span>
                </button>
              ))}
          </div>
        </div>

        {/* --- GOALS TAB --- */}
        {activeTab === "tracker" && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-300 space-y-6">
            {/* Stats Card */}
            <div className="bg-indigo-600 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <TrendingUp className="w-32 h-32 transform translate-x-8 -translate-y-8" />
              </div>
              <div className="relative z-10">
                <h2 className="text-indigo-100 text-sm font-medium mb-1">
                  My Weekly Progress
                </h2>
                <div className="flex items-end gap-2 mb-4">
                  <span className="text-4xl font-bold">
                    {myStats.percentage}%
                  </span>
                  <span className="text-indigo-200 mb-1.5 text-sm">
                    completed
                  </span>
                </div>
                <div className="w-full bg-indigo-900/30 rounded-full h-2.5 mb-2">
                  <div
                    className="bg-white h-2.5 rounded-full transition-all duration-500"
                    style={{ width: `${myStats.percentage}%` }}
                  ></div>
                </div>
                <div className="flex justify-between text-xs text-indigo-200">
                  <span>{myStats.completed} tasks done</span>
                  <span>{myStats.completed * 100} XP Earned</span>
                </div>
              </div>
            </div>

            {/* AI SECTIONS */}
            <div className="grid grid-cols-1 gap-4">
              {/* 1. Challenge Generator */}
              <div
                className={`rounded-xl p-4 border ${
                  isDarkMode
                    ? "bg-purple-900/20 border-purple-800"
                    : "bg-purple-50 border-purple-100"
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <h3
                    className={`text-sm font-bold flex items-center gap-2 ${
                      isDarkMode ? "text-purple-300" : "text-purple-900"
                    }`}
                  >
                    <Sparkles className="w-4 h-4 text-purple-500" />
                    Growth Challenge (Mindset, Leadership, Finance)
                  </h3>
                </div>

                {!generatedQuestion ? (
                  <button
                    onClick={generateAIQuestion}
                    disabled={aiLoading}
                    className={`w-full py-2 border font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 text-sm ${
                      isDarkMode
                        ? "bg-slate-800 border-purple-800 text-purple-300 hover:bg-slate-700"
                        : "bg-white border-purple-200 text-purple-700 hover:bg-purple-100"
                    }`}
                  >
                    {aiLoading ? (
                      <Activity className="w-4 h-4 animate-spin" />
                    ) : (
                      <Sparkles className="w-4 h-4" />
                    )}
                    {aiLoading ? "Generating..." : "Get Random Challenge"}
                  </button>
                ) : (
                  <div
                    className={`p-3 rounded-lg border ${
                      isDarkMode
                        ? "bg-slate-800 border-purple-800"
                        : "bg-white border-purple-200"
                    }`}
                  >
                    <p
                      className={`mb-3 text-sm italic ${
                        isDarkMode ? "text-slate-300" : "text-slate-800"
                      }`}
                    >
                      "{generatedQuestion}"
                    </p>
                    <div className="flex gap-2">
                      <button
                        onClick={generateAIQuestion}
                        className={`flex-1 py-1.5 text-xs rounded-lg ${
                          isDarkMode
                            ? "text-slate-400 hover:bg-slate-700"
                            : "text-slate-500 hover:bg-slate-50"
                        }`}
                      >
                        Try Another
                      </button>
                      <button
                        onClick={acceptAiChallenge}
                        className="flex-1 py-1.5 text-xs bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-bold"
                      >
                        Accept
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* 2. DreamBot Tutor (Q&A) */}
              <div
                className={`rounded-xl p-4 border ${
                  isDarkMode
                    ? "bg-indigo-900/20 border-indigo-800"
                    : "bg-indigo-50 border-indigo-100"
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <h3
                    className={`text-sm font-bold flex items-center gap-2 ${
                      isDarkMode ? "text-indigo-300" : "text-indigo-900"
                    }`}
                  >
                    <BrainCircuit className="w-4 h-4 text-indigo-500" />
                    Ask DreamBot
                  </h3>
                </div>

                <form onSubmit={askDreamBot} className="space-y-2">
                  <input
                    type="text"
                    value={tutorQuestion}
                    onChange={(e) => setTutorQuestion(e.target.value)}
                    placeholder="Ask about Leadership, Finance..."
                    className={`w-full p-2 text-sm border rounded-lg outline-none ${inputBg} focus:ring-2 focus:ring-indigo-500`}
                  />
                  <button
                    type="submit"
                    disabled={tutorLoading || !tutorQuestion.trim()}
                    className="w-full py-2 bg-indigo-600 text-white text-sm font-semibold rounded-lg hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2"
                  >
                    {tutorLoading ? (
                      <Activity className="w-4 h-4 animate-spin" />
                    ) : (
                      <HelpCircle className="w-4 h-4" />
                    )}
                    {tutorLoading ? "Thinking..." : "Ask Question"}
                  </button>
                </form>

                {tutorAnswer && (
                  <div
                    className={`mt-3 p-3 rounded-lg border animate-in fade-in slide-in-from-top-2 ${
                      isDarkMode
                        ? "bg-slate-800 border-indigo-900 text-slate-300"
                        : "bg-white border-indigo-200 text-slate-800"
                    }`}
                  >
                    <p className="text-sm leading-relaxed">
                      <span className="font-bold text-indigo-500">Answer:</span>{" "}
                      {tutorAnswer}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Add Task Form */}
            <form onSubmit={addTask} className="relative mt-2">
              <input
                type="text"
                value={newTaskText}
                onChange={(e) => setNewTaskText(e.target.value)}
                placeholder="What's your next goal?"
                className={`w-full pl-4 pr-12 py-4 border rounded-xl shadow-sm outline-none ${inputBg} focus:ring-2 focus:ring-indigo-500`}
              />
              <button
                type="submit"
                disabled={!newTaskText.trim()}
                className="absolute right-2 top-2 bottom-2 bg-indigo-600 text-white rounded-lg px-3 hover:bg-indigo-700 disabled:opacity-50 transition-colors"
              >
                <Plus className="w-5 h-5" />
              </button>
            </form>

            {/* Global Challenges Section */}
            {globalTasks.length > 0 && (
              <div>
                <h3
                  className={`text-xs font-bold uppercase tracking-wider mb-2 flex items-center gap-2 ${secondaryText}`}
                >
                  <Globe className="w-3 h-3" /> Community Challenges
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {globalTasks.map((gTask) => {
                    const isAccepted = tasks.some((t) => t.text === gTask.text);
                    let timeLabel = "";
                    if (gTask.expiresAtDate) {
                      const hoursLeft = Math.ceil(
                        (gTask.expiresAtDate - new Date()) / (1000 * 60 * 60)
                      );
                      if (hoursLeft < 1) timeLabel = "< 1h left";
                      else if (hoursLeft < 24) timeLabel = `${hoursLeft}h left`;
                      else timeLabel = `${Math.ceil(hoursLeft / 24)}d left`;
                    }

                    return (
                      <div
                        key={gTask.id}
                        className={`${subCardBg} p-3 rounded-xl border flex flex-col gap-2 relative`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">
                            {gTask.text}
                          </span>
                          {isAccepted ? (
                            <span className="text-green-500">
                              <CheckCircle2 className="w-5 h-5" />
                            </span>
                          ) : (
                            <button
                              onClick={() => acceptChallenge(gTask)}
                              className="text-indigo-600 bg-indigo-50 p-1.5 rounded-lg hover:bg-indigo-100"
                            >
                              <ArrowDownCircle className="w-5 h-5" />
                            </button>
                          )}
                        </div>
                        {timeLabel && (
                          <div
                            className={`text-[10px] flex items-center gap-1 font-medium px-2 py-0.5 rounded-full self-start ${
                              isDarkMode
                                ? "bg-amber-900/50 text-amber-500"
                                : "bg-amber-50 text-amber-600"
                            }`}
                          >
                            <Clock className="w-3 h-3" /> {timeLabel}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Tasks List */}
            <div className="space-y-3">
              <h3
                className={`text-xs font-bold uppercase tracking-wider ${secondaryText}`}
              >
                My List
              </h3>
              {tasks.length === 0 ? (
                <div
                  className={`text-center py-8 rounded-xl border border-dashed ${
                    isDarkMode
                      ? "border-slate-700 text-slate-500"
                      : "border-slate-200 text-slate-400 bg-white"
                  }`}
                >
                  <Target className="w-10 h-10 mx-auto mb-2 opacity-30" />
                  <p className="text-sm">No goals yet.</p>
                </div>
              ) : (
                tasks.map((task) => (
                  <div
                    key={task.id}
                    className={`group flex items-center gap-3 p-4 rounded-xl border transition-all ${
                      task.completed
                        ? isDarkMode
                          ? "border-slate-800 bg-slate-900/50 opacity-60"
                          : "border-slate-100 bg-slate-50"
                        : isDarkMode
                        ? "bg-slate-800 border-slate-700"
                        : "bg-white border-slate-200 shadow-sm"
                    }`}
                  >
                    <button
                      onClick={() => toggleTask(task)}
                      className={`flex-shrink-0 ${
                        task.completed
                          ? "text-green-500"
                          : isDarkMode
                          ? "text-slate-600 hover:text-indigo-400"
                          : "text-slate-300 hover:text-indigo-500"
                      }`}
                    >
                      {task.completed ? (
                        <CheckCircle2 className="w-6 h-6" />
                      ) : (
                        <Circle className="w-6 h-6" />
                      )}
                    </button>
                    <div className="flex-grow">
                      <span
                        className={`block font-medium text-sm ${
                          task.completed
                            ? "text-slate-500 line-through"
                            : isDarkMode
                            ? "text-slate-200"
                            : "text-slate-700"
                        }`}
                      >
                        {task.text}
                      </span>
                      <div className="flex gap-2">
                        {task.isChallenge && (
                          <span className="text-[10px] font-bold text-indigo-500 uppercase">
                            Challenge
                          </span>
                        )}
                        {task.isAi && (
                          <span className="text-[10px] font-bold text-purple-500 uppercase">
                            AI Generated
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => deleteTask(task.id)}
                      className={`opacity-0 group-hover:opacity-100 p-2 ${
                        isDarkMode
                          ? "text-slate-600 hover:text-red-400"
                          : "text-slate-300 hover:text-red-500"
                      }`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* --- LIBRARY TAB --- */}
        {activeTab === "library" && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div
              className={`rounded-xl p-6 mb-6 ${
                isDarkMode
                  ? "bg-amber-900/30 text-amber-200"
                  : "bg-amber-100 text-amber-900"
              }`}
            >
              <h2 className="text-xl font-bold flex items-center gap-2">
                <BookOpen className="w-6 h-6" /> Dream Library
              </h2>
              <p className="text-sm opacity-80">
                Resources, books, and assignments shared by the manager.
              </p>
            </div>

            <div className="space-y-3">
              {libraryItems.length === 0 ? (
                <div className={`text-center py-12 ${secondaryText}`}>
                  <BookOpen className="w-12 h-12 mx-auto mb-2 opacity-20" />
                  <p>Library is empty right now.</p>
                </div>
              ) : (
                libraryItems.map((item) => (
                  <div
                    key={item.id}
                    className={`${cardBg} p-4 rounded-xl shadow-sm border flex items-start gap-4`}
                  >
                    <div
                      className={`p-3 rounded-lg ${
                        item.type === "book"
                          ? isDarkMode
                            ? "bg-amber-900/50 text-amber-400"
                            : "bg-amber-50 text-amber-600"
                          : isDarkMode
                          ? "bg-blue-900/50 text-blue-400"
                          : "bg-blue-50 text-blue-600"
                      }`}
                    >
                      {item.type === "book" ? (
                        <BookOpen className="w-6 h-6" />
                      ) : (
                        <FileText className="w-6 h-6" />
                      )}
                    </div>
                    <div className="flex-grow">
                      <h3
                        className={`font-bold ${
                          isDarkMode ? "text-slate-200" : "text-slate-800"
                        }`}
                      >
                        {item.title}
                      </h3>
                      <div
                        className={`flex items-center gap-2 text-xs mt-1 ${secondaryText}`}
                      >
                        <span
                          className={`capitalize px-2 py-0.5 rounded ${
                            isDarkMode
                              ? "bg-slate-700 text-slate-300"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {item.type}
                        </span>
                        <span>Added by {item.addedBy}</span>
                      </div>
                    </div>
                    {item.link && (
                      <a
                        href={item.link}
                        target="_blank"
                        rel="noreferrer"
                        className={`px-4 py-2 text-sm font-medium rounded-lg flex items-center gap-2 ${
                          isDarkMode
                            ? "bg-slate-700 hover:bg-slate-600 text-white"
                            : "bg-slate-900 hover:bg-slate-800 text-white"
                        }`}
                      >
                        <LinkIcon className="w-4 h-4" /> Open
                      </a>
                    )}
                    {isAdmin && (
                      <button
                        onClick={() => deleteLibraryItem(item.id)}
                        className={`p-2 ${
                          isDarkMode
                            ? "text-slate-600 hover:text-red-400"
                            : "text-slate-300 hover:text-red-500"
                        }`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* --- CHAT TAB --- */}
        {activeTab === "chat" && (
          <div
            className={`animate-in fade-in slide-in-from-bottom-4 duration-300 flex flex-col h-[calc(100vh-180px)] md:h-[600px] rounded-2xl border shadow-sm overflow-hidden ${cardBg}`}
          >
            <div
              className={`p-4 border-b flex justify-between items-center ${headerBg}`}
            >
              <h3
                className={`font-bold flex items-center gap-2 ${
                  isDarkMode ? "text-slate-200" : "text-slate-700"
                }`}
              >
                <MessageSquare className="w-5 h-5 text-indigo-500" /> Community
                Chat
              </h3>
              <span className={`text-xs ${secondaryText}`}>Public Room</span>
            </div>

            <div className="flex-grow overflow-y-auto p-4 space-y-4">
              {chatMessages.map((msg) => {
                const isMe = msg.senderId === user.uid;
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      isMe ? "items-end" : "items-start"
                    }`}
                  >
                    <div
                      className={`max-w-[80%] p-3 rounded-2xl text-sm ${
                        isMe
                          ? "bg-indigo-600 text-white rounded-br-none"
                          : (isDarkMode
                              ? "bg-slate-800 text-slate-200"
                              : "bg-slate-100 text-slate-700") +
                            " rounded-bl-none"
                      }`}
                    >
                      <p>{msg.text}</p>
                    </div>
                    <span className={`text-[10px] mt-1 px-1 ${secondaryText}`}>
                      {msg.sender}
                    </span>
                  </div>
                );
              })}
              <div ref={chatEndRef} />
            </div>

            <form
              onSubmit={sendMessage}
              className={`p-3 border-t ${headerBg} flex gap-2`}
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Say hello to the dreamers..."
                className={`flex-grow p-3 border rounded-xl outline-none text-sm ${inputBg} focus:ring-2 focus:ring-indigo-500`}
              />
              <button
                type="submit"
                disabled={!chatInput.trim()}
                className="bg-indigo-600 text-white p-3 rounded-xl hover:bg-indigo-700 disabled:opacity-50"
              >
                <Send className="w-5 h-5" />
              </button>
            </form>
          </div>
        )}

        {/* --- LEADERBOARD TAB --- */}
        {activeTab === "community" && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div className="bg-gradient-to-br from-purple-600 to-indigo-700 rounded-2xl p-6 text-white shadow-lg mb-6">
              <h2 className="text-xl font-bold mb-2 flex items-center gap-2">
                <Trophy className="w-6 h-6 text-yellow-300" />
                Community Leaders
              </h2>
              <p className="text-purple-100 text-sm">
                Competing for glory and productivity.
              </p>
            </div>
            <div
              className={`rounded-xl shadow-sm border overflow-hidden ${cardBg}`}
            >
              {leaderboard.map((profile, index) => {
                const isMe = profile.id === user?.uid;
                let roleBadge = null;
                if (profile.role === "manager")
                  roleBadge = (
                    <Shield className="w-4 h-4 text-indigo-500 inline ml-1" />
                  );
                if (profile.role === "moderator")
                  roleBadge = (
                    <BadgeCheck className="w-4 h-4 text-blue-500 inline ml-1" />
                  );

                return (
                  <div
                    key={profile.id}
                    className={`flex items-center gap-4 p-4 border-b last:border-0 ${
                      isDarkMode ? "border-slate-800" : "border-slate-100"
                    } ${
                      isMe
                        ? isDarkMode
                          ? "bg-indigo-900/20"
                          : "bg-indigo-50"
                        : ""
                    }`}
                  >
                    <div
                      className={`w-8 font-bold text-center flex justify-center ${secondaryText}`}
                    >
                      {index < 3 ? (
                        <Medal
                          className={`w-5 h-5 ${
                            index === 0
                              ? "text-yellow-500"
                              : index === 1
                              ? "text-slate-400"
                              : "text-amber-600"
                          }`}
                        />
                      ) : (
                        <span className="text-sm">#{index + 1}</span>
                      )}
                    </div>
                    <div
                      className={`h-10 w-10 rounded-full flex items-center justify-center font-bold text-sm ${
                        isDarkMode
                          ? "bg-slate-800 text-slate-300"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {profile.displayName
                        ? profile.displayName[0].toUpperCase()
                        : "U"}
                    </div>
                    <div className="flex-grow">
                      <h3
                        className={`font-semibold text-sm ${
                          isMe
                            ? "text-indigo-500"
                            : isDarkMode
                            ? "text-slate-200"
                            : "text-slate-700"
                        }`}
                      >
                        {profile.displayName} {isMe && "(You)"} {roleBadge}
                      </h3>
                      <div
                        className={`flex items-center gap-3 text-xs ${secondaryText}`}
                      >
                        <span>{profile.tasksCompleted || 0} tasks done</span>
                        <span
                          className={`w-1 h-1 rounded-full ${
                            isDarkMode ? "bg-slate-600" : "bg-slate-300"
                          }`}
                        ></span>
                        <span>{profile.progress || 0}% rate</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="block font-bold text-indigo-600">
                        {profile.xp || 0}
                      </span>
                      <span className={`text-xs font-medium ${secondaryText}`}>
                        XP
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* --- ADMIN MANAGER TAB --- */}
        {activeTab === "admin" && isAdmin && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-300 space-y-6">
            <div
              className={`rounded-2xl p-6 shadow-lg ${
                isDarkMode
                  ? "bg-slate-800 text-white"
                  : "bg-slate-800 text-white"
              }`}
            >
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Shield className="w-6 h-6" /> Manager Dashboard
              </h2>
              <p className="text-slate-400 text-sm mt-1">
                Logged in as {currentUserProfile.role || "Guest Admin"}
              </p>
            </div>

            {/* Global Challenge Form */}
            <div className={`${cardBg} rounded-xl shadow-sm border p-6`}>
              <h3
                className={`font-bold mb-4 ${
                  isDarkMode ? "text-slate-200" : "text-slate-700"
                }`}
              >
                Post Global Challenge
              </h3>
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={newTaskText}
                  onChange={(e) => setNewTaskText(e.target.value)}
                  placeholder="E.g., Complete a 5k Run"
                  className={`flex-grow p-3 border rounded-lg outline-none ${inputBg} focus:ring-2 focus:ring-indigo-500`}
                />
                <select
                  value={taskDuration}
                  onChange={(e) => setTaskDuration(e.target.value)}
                  className={`p-3 border rounded-lg ${inputBg}`}
                >
                  <option value="infinity">No Time Limit</option>
                  <option value="1h">1 Hour</option>
                  <option value="24h">24 Hours</option>
                  <option value="7d">7 Days</option>
                </select>
                <button
                  onClick={addGlobalTask}
                  className="bg-slate-800 text-white font-bold px-4 rounded-lg hover:bg-slate-900 transition-colors"
                >
                  Post
                </button>
              </div>
              <div className="mt-4 space-y-2">
                {globalTasks.map((task) => (
                  <div
                    key={task.id}
                    className={`flex items-center justify-between p-2 rounded border text-sm ${
                      isDarkMode
                        ? "bg-slate-800 border-slate-700"
                        : "bg-slate-50 border-slate-100"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span>{task.text}</span>
                      {task.durationLabel &&
                        task.durationLabel !== "infinity" && (
                          <span
                            className={`text-[10px] px-1.5 py-0.5 rounded-full flex items-center gap-1 ${
                              isDarkMode
                                ? "bg-amber-900/50 text-amber-500"
                                : "bg-amber-100 text-amber-700"
                            }`}
                          >
                            <Clock className="w-3 h-3" /> {task.durationLabel}
                          </span>
                        )}
                    </div>
                    <button
                      onClick={() => deleteGlobalTask(task.id)}
                      className="text-red-400 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Library Upload Form */}
            <div className={`${cardBg} rounded-xl shadow-sm border p-6`}>
              <h3
                className={`font-bold mb-4 ${
                  isDarkMode ? "text-slate-200" : "text-slate-700"
                }`}
              >
                Upload to Library
              </h3>
              <div className="space-y-3">
                <input
                  type="text"
                  value={libraryTitle}
                  onChange={(e) => setLibraryTitle(e.target.value)}
                  placeholder="Book Title or Assignment Name"
                  className={`w-full p-3 border rounded-lg outline-none ${inputBg} focus:ring-2 focus:ring-slate-500`}
                />

                {/* File Upload Section */}
                <div
                  className={`border-2 border-dashed rounded-lg p-4 text-center ${
                    isDarkMode
                      ? "border-slate-700 bg-slate-800"
                      : "border-slate-300 bg-slate-50"
                  }`}
                >
                  <input
                    type="file"
                    id="libFile"
                    className="hidden"
                    onChange={(e) => setLibraryFile(e.target.files[0])}
                  />
                  <label htmlFor="libFile" className="cursor-pointer block">
                    <div className="flex flex-col items-center gap-2">
                      <Upload
                        className={`w-8 h-8 ${
                          isDarkMode ? "text-slate-500" : "text-slate-400"
                        }`}
                      />
                      <span className={`text-sm ${secondaryText}`}>
                        {libraryFile
                          ? libraryFile.name
                          : "Click to upload a book file (PDF/Doc)"}
                      </span>
                    </div>
                  </label>
                </div>

                <div className="text-center text-xs text-slate-500 font-bold">
                  - OR -
                </div>

                <input
                  type="text"
                  value={libraryLink}
                  onChange={(e) => setLibraryLink(e.target.value)}
                  placeholder="Paste external Link URL (optional)"
                  className={`w-full p-3 border rounded-lg outline-none ${inputBg} focus:ring-2 focus:ring-slate-500`}
                />

                <div className="flex gap-2">
                  <select
                    value={libraryType}
                    onChange={(e) => setLibraryType(e.target.value)}
                    className={`p-3 border rounded-lg ${inputBg}`}
                  >
                    <option value="book">Book</option>
                    <option value="assignment">Assignment</option>
                  </select>
                  <button
                    onClick={addLibraryItem}
                    disabled={uploadingFile}
                    className="flex-grow bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {uploadingFile ? (
                      <Activity className="w-4 h-4 animate-spin" />
                    ) : null}
                    {uploadingFile ? "Uploading..." : "Add to Library"}
                  </button>
                </div>
              </div>
            </div>

            {/* Role Management (Only for Super Admin/Managers) */}
            {isSuperAdmin && (
              <div className={`${cardBg} rounded-xl shadow-sm border p-6`}>
                <h3
                  className={`font-bold mb-4 flex items-center gap-2 ${
                    isDarkMode ? "text-slate-200" : "text-slate-700"
                  }`}
                >
                  <UserCog className="w-5 h-5" /> User Roles
                </h3>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {leaderboard.map((profile) => (
                    <div
                      key={profile.id}
                      className={`flex items-center justify-between p-2 rounded ${
                        isDarkMode ? "hover:bg-slate-800" : "hover:bg-slate-50"
                      }`}
                    >
                      <span className="text-sm font-medium">
                        {profile.displayName}
                      </span>
                      <div className="flex gap-1">
                        <button
                          onClick={() => updateUserRole(profile.id, "member")}
                          className={`px-2 py-1 text-xs rounded ${
                            !profile.role || profile.role === "member"
                              ? "bg-slate-800 text-white"
                              : "bg-slate-200 text-slate-500"
                          }`}
                        >
                          Member
                        </button>
                        <button
                          onClick={() =>
                            updateUserRole(profile.id, "moderator")
                          }
                          className={`px-2 py-1 text-xs rounded ${
                            profile.role === "moderator"
                              ? "bg-blue-600 text-white"
                              : "bg-slate-200 text-slate-500"
                          }`}
                        >
                          Mod
                        </button>
                        <button
                          onClick={() => updateUserRole(profile.id, "manager")}
                          className={`px-2 py-1 text-xs rounded ${
                            profile.role === "manager"
                              ? "bg-indigo-600 text-white"
                              : "bg-slate-200 text-slate-500"
                          }`}
                        >
                          Manager
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      <UserSetupModal
        isOpen={isSetupOpen}
        onSubmit={handleSetupSubmit}
        initialName={user?.displayName}
        isDarkMode={isDarkMode}
      />
      <AdminLoginModal
        isOpen={showAdminLogin}
        onClose={() => setShowAdminLogin(false)}
        onLogin={() => {
          setHasPinAccess(true);
          setShowAdminLogin(false);
          setActiveTab("admin");
        }}
        isDarkMode={isDarkMode}
      />
    </div>
  );
}
