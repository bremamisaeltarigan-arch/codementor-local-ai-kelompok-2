// Mengatur landing page, autentikasi, dan navigasi dashboard.
import { useEffect, useState } from "react";
import { BookOpen, Bot, ChevronDown, Code2, LogOut, Menu, Moon, PanelsTopLeft, Sun, WandSparkles } from "lucide-react";
import { api, clearToken } from "./api/client";
import type { Module, PromptTemplate, User } from "./types";
import { AuthScreen } from "./components/AuthScreen";
import { ChatPanel } from "./components/ChatPanel";
import { LandingPage } from "./components/LandingPage";
import { LibraryPanel } from "./components/LibraryPanel";

type View = "chat" | "modules" | "prompts" | "scratch" | "admin";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [showAuth, setShowAuth] = useState(false);
  const [pendingPrompt, setPendingPrompt] = useState("");
  const [view, setView] = useState<View>("chat");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [libraryExpanded, setLibraryExpanded] = useState(false);
  const [selectedModuleId, setSelectedModuleId] = useState<number | null>(null);
  const [theme, setTheme] = useState(localStorage.getItem("cm_theme") || "light");
  const [modules, setModules] = useState<Module[]>([]);
  const [prompts, setPrompts] = useState<PromptTemplate[]>([]);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("cm_theme", theme);
  }, [theme]);

  useEffect(() => {
    if (!localStorage.getItem("cm_token")) return;
    api<{ user: User }>("/auth/me").then(result => setUser(result.user)).catch(() => clearToken());
  }, []);

  useEffect(() => {
    if (!user) return;
    Promise.all([api<Module[]>("/modules"), api<PromptTemplate[]>("/prompts")])
      .then(([moduleData, promptData]) => { setModules(moduleData); setPrompts(promptData); })
      .catch(error => setAuthError(error.message));
  }, [user]);

  useEffect(() => {
    if (selectedModuleId !== null && !modules.some(module => module.id === selectedModuleId)) {
      setSelectedModuleId(modules[0]?.id ?? null);
    }
  }, [modules, selectedModuleId]);

  useEffect(() => {
    const openChat = () => setView("chat");
    window.addEventListener("codementor-prompt", openChat);
    return () => window.removeEventListener("codementor-prompt", openChat);
  }, []);

  function finishLogin(nextUser: User) {
    setUser(nextUser);
    setShowAuth(false);
    if (pendingPrompt) localStorage.setItem("cm_prompt", pendingPrompt);
    setPendingPrompt("");
  }

  if (!user) {
    if (showAuth) return <AuthScreen onLogin={finishLogin} onBack={() => setShowAuth(false)} error={authError} setError={setAuthError} />;
    return <LandingPage onLogin={() => setShowAuth(true)} onAsk={prompt => { setPendingPrompt(prompt); setShowAuth(true); }} />;
  }

  const nav = [
    { id: "chat" as View, label: "Asisten Belajar", icon: Bot },
    { id: "modules" as View, label: "Pustaka Materi", icon: BookOpen },
    { id: "prompts" as View, label: "Ringkasan Prompt", icon: WandSparkles },
    { id: "scratch" as View, label: "Code Scratchpad", icon: Code2 },
    ...(user.role === "admin" ? [{ id: "admin" as View, label: "Panel Admin", icon: PanelsTopLeft }] : [])
  ];

  return <div className={sidebarOpen ? "app-shell" : "app-shell sidebar-collapsed"}>
    <button className="sidebar-toggle" type="button" onClick={() => setSidebarOpen(open => !open)} aria-label={sidebarOpen ? "Sembunyikan menu" : "Tampilkan menu"} aria-expanded={sidebarOpen} title={sidebarOpen ? "Sembunyikan menu" : "Tampilkan menu"}><Menu size={19}/></button>
    <aside className="sidebar">
      <div className="brand"><span className="dashboard-logo"><Code2 size={19}/></span><span>CodeMentor <b>AI</b></span></div>
      <div className="profile"><div className="avatar">{user.name.charAt(0).toUpperCase()}</div><div className="profile-copy"><strong>{user.name}</strong><small>{user.role}</small></div></div>
      <nav>{nav.map(item => <div className="nav-entry" key={item.id}>
        <button className={view === item.id ? "nav-item active" : "nav-item"} aria-expanded={item.id === "modules" ? libraryExpanded : undefined} onClick={() => {
          setView(item.id);
          if (item.id === "modules") {
            setLibraryExpanded(open => !open);
            setSelectedModuleId(current => current ?? modules[0]?.id ?? null);
          }
        }}><item.icon size={18}/><span>{item.label}</span>{item.id === "modules" && <ChevronDown className={libraryExpanded ? "submenu-chevron expanded" : "submenu-chevron"} size={16}/>}</button>
        {item.id === "modules" && libraryExpanded && <div className="sidebar-submenu" aria-label="Daftar materi">
          {modules.map(module => <button type="button" key={module.id} className={selectedModuleId === module.id ? "sidebar-subitem active" : "sidebar-subitem"} title={module.title} onClick={() => { setSelectedModuleId(module.id); setView("modules"); }}><span>{module.title}</span></button>)}
          {modules.length === 0 && <span className="sidebar-empty">Belum ada materi.</span>}
        </div>}
      </div>)}</nav>
      <div className="sidebar-actions">
        <button className="nav-item" onClick={() => setTheme(theme === "light" ? "dark" : "light")}>{theme === "light" ? <Moon size={18}/> : <Sun size={18}/>}<span>Ganti tema</span></button>
        <button className="nav-item" onClick={() => { clearToken(); setUser(null); setShowAuth(false); }}><LogOut size={18}/><span>Keluar</span></button>
      </div>
    </aside>
    <main className="main">
      <header className="topbar"><div><p className="eyebrow">ASISTEN BELAJAR PEMROGRAMAN LOKAL</p><h1>{view === "chat" ? "Asisten Belajar Pemrograman" : nav.find(item => item.id === view)?.label}</h1></div><span className="user-chip">{user.name}</span></header>
      {authError && <div className="notice">{authError}</div>}
      {view === "chat" && <ChatPanel/>}
      {view === "modules" && <LibraryPanel modules={modules} selectedModuleId={selectedModuleId} onSelectModule={setSelectedModuleId}/>}
      {view === "prompts" && <LibraryPanel prompts={prompts}/>}
      {view === "scratch" && <ChatPanel scratchMode/>}
      {view === "admin" && <LibraryPanel admin modules={modules} prompts={prompts} refresh={() => Promise.all([api<Module[]>("/modules"), api<PromptTemplate[]>("/prompts")]).then(([m,p]) => { setModules(m); setPrompts(p); })}/>}
    </main>
  </div>;
}
