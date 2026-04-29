// Main app: login, role switcher, layouts, routing
const { useState, useEffect } = React;

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "primary": "green",
  "theme": "light",
  "density": "comfortable",
  "navStyle": "sidebar"
}/*EDITMODE-END*/;

const PRIMARY_COLORS = {
  green:  { soft: "#f0f7f0", border: "#b8dcb8", main: "#256628", hover: "#1b4d1e" },
  blue:   { soft: "#eef3f9", border: "#c5d6ec", main: "#1565c0", hover: "#0d47a1" },
  teal:   { soft: "#e6f4f3", border: "#b2dfdb", main: "#00796b", hover: "#004d40" },
  indigo: { soft: "#eef0f9", border: "#c5cae9", main: "#3f51b5", hover: "#283593" },
};

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  // Mapeamento de e-mails institucionais → papel no sistema
  const accounts = {
    "ana.coordenadora@ifgoiano.edu.br": { role: "gestor", name: "Ana Coordenadora" },
    "lucia.pacheco@ifgoiano.edu.br": { role: "supervisor", name: "Lúcia Pacheco" },
    "ana.silva@estudante.ifgoiano.edu.br": { role: "residente", name: "Ana Silva" },
  };

  const submit = (e) => {
    e.preventDefault();
    if (!email || !password) { setError("Preencha e-mail e senha para continuar."); return; }
    const acc = accounts[email.trim().toLowerCase()];
    if (!acc) { setError("E-mail não cadastrado no sistema."); return; }
    onLogin(acc.role);
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <div className="logo-mark">SG</div>
          <div className="logo-text">
            <div className="logo-name">SAGER</div>
            <div className="logo-sub">IF Goiano · Campus Urutaí</div>
          </div>
        </div>
        <h2 className="login-title">Bem-vindo</h2>
        <p className="login-sub">Sistema de Apoio à Gestão de Residentes</p>

        <form onSubmit={submit}>
          <div className="field">
            <label className="label">E-mail institucional</label>
            <input className="input" type="email" value={email} onChange={e => { setEmail(e.target.value); setError(""); }} placeholder="seu.email@ifgoiano.edu.br" autoFocus />
          </div>
          <div className="field">
            <label className="label">Senha</label>
            <input className="input" type="password" value={password} onChange={e => { setPassword(e.target.value); setError(""); }} placeholder="••••••••" />
          </div>

          {error && <div style={{ color: "var(--red-600)", fontSize: 14, marginBottom: 12 }}>{error}</div>}

          <button type="submit" className="btn btn-primary btn-block btn-lg">Entrar</button>

          <div className="login-help">
            <div className="login-help-title">Contas de demonstração</div>
            <button type="button" className="login-help-item" onClick={() => { setEmail("ana.coordenadora@ifgoiano.edu.br"); setPassword("demo"); setError(""); }}>
              <span className="login-help-role">Gestor</span>
              <span className="login-help-email">ana.coordenadora@ifgoiano.edu.br</span>
            </button>
            <button type="button" className="login-help-item" onClick={() => { setEmail("lucia.pacheco@ifgoiano.edu.br"); setPassword("demo"); setError(""); }}>
              <span className="login-help-role">Supervisor</span>
              <span className="login-help-email">lucia.pacheco@ifgoiano.edu.br</span>
            </button>
            <button type="button" className="login-help-item" onClick={() => { setEmail("ana.silva@estudante.ifgoiano.edu.br"); setPassword("demo"); setError(""); }}>
              <span className="login-help-role">Residente</span>
              <span className="login-help-email">ana.silva@estudante.ifgoiano.edu.br</span>
            </button>
            <div className="login-help-note">Use qualquer senha — protótipo demonstrativo.</div>
          </div>
        </form>
      </div>
    </div>
  );
}

function GestorApp({ onLogout, navStyle, onToast }) {
  const [page, setPage] = useState("dashboard");
  const items = [
    { id: "dashboard", label: "Dashboard", icon: "home" },
    { id: "residents", label: "Residentes", icon: "users" },
    { id: "supervisors", label: "Supervisores", icon: "user" },
    { id: "rooms", label: "Quartos", icon: "bed" },
    { id: "reports", label: "Relatórios", icon: "chart" },
  ];
  const titles = {
    dashboard: ["Painel do Gestor", "Visão geral da Assistência Estudantil"],
    residents: ["Gerenciar Residentes", "Cadastro, edição e dados pessoais"],
    supervisors: ["Gerenciar Supervisores", "Equipe de Assistência Estudantil"],
    rooms: ["Gerenciar Quartos", "Dormitórios e ocupação"],
    reports: ["Relatórios", "Presença, limpeza e saídas"],
  };
  const View = { dashboard: GestorDashboard, residents: GestorResidents, supervisors: GestorSupervisors, rooms: GestorRooms, reports: GestorReports }[page];

  return (
    <Layout navStyle={navStyle} items={items} active={page} onNav={setPage} title={titles[page][0]} subtitle={titles[page][1]} userName="Ana Coordenadora" userRole="Gestor · AE" onLogout={onLogout}>
      <View onNav={setPage} onToast={onToast} />
    </Layout>
  );
}

function SupervisorApp({ onLogout, navStyle, onToast }) {
  const [page, setPage] = useState("dashboard");
  const items = [
    { id: "dashboard", label: "Início", icon: "home" },
    { id: "rollcall", label: "Chamada noturna", icon: "moon" },
    { id: "exits", label: "Saídas", icon: "door", badge: SD.exitRequests.filter(e => e.status === "Pendente").length },
    { id: "cleaning", label: "Limpeza", icon: "sparkles" },
    { id: "warnings", label: "Notificar advertência", icon: "warning" },
    { id: "residents", label: "Residentes", icon: "users" },
    { id: "reports", label: "Relatórios", icon: "chart" },
  ];
  const titles = {
    dashboard: ["Painel do Supervisor", "Bem-vinda, Lúcia · " + new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })],
    rollcall: ["Chamada Noturna", "22:30 — Verificação de presença dos menores de idade"],
    exits: ["Autorizações de Saída", "Aprovar ou rejeitar solicitações"],
    cleaning: ["Avaliação de Limpeza", "Registrar avaliação dos dormitórios"],
    warnings: ["Notificações de Advertência", "Ocorrências detectadas — supervisor decide se aplica"],
    residents: ["Residentes", "Consulta de dados e histórico"],
    reports: ["Relatórios", "Presença, limpeza e ocorrências"],
  };
  const View = { dashboard: SupervisorDashboard, rollcall: RollCall, exits: ExitApproval, cleaning: CleaningEval, warnings: WarningsPanel, residents: GestorResidents, reports: GestorReports }[page];

  return (
    <Layout navStyle={navStyle} items={items} active={page} onNav={setPage} title={titles[page][0]} subtitle={titles[page][1]} userName="Lúcia Pacheco" userRole="Supervisor · Diurno" onLogout={onLogout}>
      <View onNav={setPage} onToast={onToast} />
    </Layout>
  );
}

function ResidentApp({ onLogout, onToast }) {
  const [tab, setTab] = useState("home");
  const [isDesktop, setIsDesktop] = useState(() => typeof window !== "undefined" && window.innerWidth >= 900);
  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth >= 900);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  const titles = {
    home: "SAGER",
    exits: "Solicitações de Saída",
    notices: "Avisos e Advertências",
    ranking: "Ranking de Organização",
    profile: "Meu Perfil",
  };
  const View = { home: ResidentHome, exits: ResidentExits, notices: ResidentNotices, ranking: ResidentRanking, profile: ResidentProfile }[tab];
  const tabs = [
    { id: "home", label: "Início", icon: "home" },
    { id: "exits", label: "Saídas", icon: "door" },
    { id: "notices", label: "Avisos", icon: "bell" },
    { id: "ranking", label: "Ranking", icon: "trophy" },
    { id: "profile", label: "Meu perfil", icon: "user" },
  ];

  return (
    <div className={`resident-shell-wrap ${isDesktop ? "desktop" : ""}`}>
      <div className="phone-shell">
        <div className="phone-header">
          {!isDesktop && tab !== "home" && <button className="btn btn-ghost btn-sm" onClick={() => setTab("home")}><Icon name="chevronLeft" /></button>}
          {isDesktop && <div className="logo-mark" style={{ width: 32, height: 32, fontSize: 13 }}>SG</div>}
          <div className="phone-title">{titles[tab]}</div>
          <button className="btn btn-ghost btn-sm" onClick={onLogout} title="Sair"><Icon name="logout" /></button>
        </div>
        <div className="phone-tabbar">
          {(isDesktop ? tabs : tabs.slice(0, 4)).map(t => (
            <button key={t.id} className={`tabbar-item ${tab === t.id ? "active" : ""}`} onClick={() => setTab(t.id)}>
              <Icon name={t.icon} className="ico tabbar-icon" />
              {t.label}
            </button>
          ))}
        </div>
        <div className="phone-content">
          <View onTab={setTab} onToast={onToast} onLogout={onLogout} />
        </div>
      </div>
    </div>
  );
}

function Layout({ navStyle, items, active, onNav, title, subtitle, userName, userRole, onLogout, children }) {
  const [open, setOpen] = useState(false);
  const navTo = (id) => { onNav(id); setOpen(false); };

  const sidebar = (
    <aside className={`sidebar ${open ? "open" : ""}`}>
      <div className="sidebar-header">
        <div className="logo-mark">SG</div>
        <div className="logo-text">
          <div className="logo-name">SAGER</div>
          <div className="logo-sub">IF Goiano · Urutaí</div>
        </div>
      </div>
      <nav className="sidebar-nav">
        {items.map(i => (
          <button key={i.id} className={`nav-item ${active === i.id ? "active" : ""}`} onClick={() => navTo(i.id)}>
            <span className="icon"><Icon name={i.icon} /></span>
            <span>{i.label}</span>
            {i.badge ? <span className="badge">{i.badge}</span> : null}
          </button>
        ))}
      </nav>
      <div className="sidebar-user">
        <Avatar initials={userName.split(" ").map(n => n[0]).slice(0, 2).join("")} />
        <div className="user-info">
          <div className="user-name">{userName}</div>
          <div className="user-role">{userRole}</div>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={onLogout} title="Sair"><Icon name="logout" /></button>
      </div>
    </aside>
  );

  const overlay = <div className="sidebar-overlay" onClick={() => setOpen(false)} />;
  const menuBtn = <button className="mobile-menu-btn" onClick={() => setOpen(true)} aria-label="Menu"><Icon name="menu" /></button>;

  if (navStyle === "topbar") {
    return (
      <div className="app topbar-layout">
        <div className="topbar">
          {menuBtn}
          <div className="logo-mark" style={{ width: 36, height: 36 }}>SG</div>
          <div className="logo-text">
            <div className="logo-name" style={{ fontSize: 16 }}>SAGER</div>
          </div>
          <nav className="topbar-nav">
            {items.map(i => (
              <button key={i.id} className={`nav-item ${active === i.id ? "active" : ""}`} onClick={() => onNav(i.id)}>
                <span className="icon"><Icon name={i.icon} /></span>
                <span>{i.label}</span>
                {i.badge ? <span className="badge">{i.badge}</span> : null}
              </button>
            ))}
          </nav>
          <Avatar initials={userName.split(" ").map(n => n[0]).slice(0, 2).join("")} />
          <button className="btn btn-ghost btn-sm" onClick={onLogout}><Icon name="logout" /></button>
        </div>
        {sidebar}
        {overlay}
        <main className="main">
          <div className="page-header">
            <div><h1 className="page-title">{title}</h1><div className="page-subtitle">{subtitle}</div></div>
          </div>
          <div className="page-content">{children}</div>
        </main>
      </div>
    );
  }

  return (
    <div className="app">
      {sidebar}
      {overlay}
      <main className="main">
        <div className="page-header">
          {menuBtn}
          <div style={{ flex: 1, minWidth: 0 }}><h1 className="page-title">{title}</h1><div className="page-subtitle">{subtitle}</div></div>
        </div>
        <div className="page-content">{children}</div>
      </main>
    </div>
  );
}

function RoleSwitcher({ role, setRole }) {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <div className={`role-switcher ${collapsed ? "collapsed" : ""}`}>
      <span className="role-switcher-label">Ver como:</span>
      <button className={role === "gestor" ? "active" : ""} onClick={() => setRole("gestor")}>Gestor</button>
      <button className={role === "supervisor" ? "active" : ""} onClick={() => setRole("supervisor")}>Supervisor</button>
      <button className={role === "residente" ? "active" : ""} onClick={() => setRole("residente")}>Residente</button>
      <button className="role-switcher-toggle" onClick={() => setCollapsed(c => !c)} title={collapsed ? "Expandir" : "Recolher"}>
        {collapsed ? "👥" : "×"}
      </button>
    </div>
  );
}

function App() {
  const [tweaks, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [role, setRole] = useState(null);
  const [toast, setToast] = useState("");

  // Apply tweaks to :root
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = tweaks.theme;
    root.dataset.density = tweaks.density;
    const c = PRIMARY_COLORS[tweaks.primary] || PRIMARY_COLORS.green;
    root.style.setProperty("--primary", c.main);
    root.style.setProperty("--primary-hover", c.hover);
    root.style.setProperty("--primary-soft", c.soft);
    root.style.setProperty("--primary-border", c.border);
  }, [tweaks]);

  if (!role) return (
    <>
      <Login onLogin={setRole} />
      <TweaksUI tweaks={tweaks} setTweak={setTweak} />
    </>
  );

  const App = role === "gestor" ? GestorApp : role === "supervisor" ? SupervisorApp : ResidentApp;

  return (
    <>
      <RoleSwitcher role={role} setRole={setRole} />
      <App onLogout={() => setRole(null)} navStyle={tweaks.navStyle} onToast={setToast} />
      <Toast message={toast} onDone={() => setToast("")} />
      <TweaksUI tweaks={tweaks} setTweak={setTweak} />
    </>
  );
}

function TweaksUI({ tweaks, setTweak }) {
  return (
    <TweaksPanel title="Tweaks">
      <TweakSection title="Tema">
        <TweakRadio label="Cor primária" value={tweaks.primary} onChange={v => setTweak("primary", v)}
          options={[
            { value: "green", label: "Verde IF" },
            { value: "blue", label: "Azul" },
            { value: "teal", label: "Turquesa" },
            { value: "indigo", label: "Índigo" },
          ]} />
        <TweakRadio label="Modo" value={tweaks.theme} onChange={v => setTweak("theme", v)}
          options={[{ value: "light", label: "Claro" }, { value: "dark", label: "Escuro" }]} />
      </TweakSection>
      <TweakSection title="Layout">
        <TweakRadio label="Navegação (desktop)" value={tweaks.navStyle} onChange={v => setTweak("navStyle", v)}
          options={[{ value: "sidebar", label: "Lateral" }, { value: "topbar", label: "Superior" }]} />
        <TweakRadio label="Densidade" value={tweaks.density} onChange={v => setTweak("density", v)}
          options={[{ value: "comfortable", label: "Confortável" }, { value: "compact", label: "Compacto" }]} />
      </TweakSection>
    </TweaksPanel>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
