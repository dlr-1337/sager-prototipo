// Shared icons + components for SAGER
const Icon = ({ name, className = "ico" }) => {
  const paths = {
    home: "M3 12l9-9 9 9M5 10v10a1 1 0 001 1h12a1 1 0 001-1V10",
    users: "M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2 M9 11a4 4 0 100-8 4 4 0 000 8 M22 21v-2a4 4 0 00-3-3.87 M16 3.13a4 4 0 010 7.75",
    user: "M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2 M12 11a4 4 0 100-8 4 4 0 000 8z",
    bed: "M3 18v-6a2 2 0 012-2h14a2 2 0 012 2v6 M3 18h18 M3 12V8a2 2 0 012-2h6 M11 12V9a1 1 0 011-1h2a2 2 0 012 2v2",
    moon: "M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z",
    door: "M9 21V3h12v18 M9 21H3 M9 12h.01",
    sparkles: "M5 3v4 M3 5h4 M6 17v4 M4 19h4 M13 3l2.5 6.5L22 12l-6.5 2.5L13 21l-2.5-6.5L4 12l6.5-2.5L13 3z",
    trophy: "M6 9H4.5a2.5 2.5 0 010-5H6 M18 9h1.5a2.5 2.5 0 000-5H18 M4 22h16 M10 14.66V17a2 2 0 01-2 2H6 M14 14.66V17a2 2 0 002 2h2 M18 2H6v7a6 6 0 1012 0V2z",
    bell: "M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9 M13.73 21a2 2 0 01-3.46 0",
    chart: "M3 3v18h18 M7 16V8 M12 16v-5 M17 16v-9",
    file: "M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z M14 2v6h6 M16 13H8 M16 17H8 M10 9H8",
    settings: "M12 15a3 3 0 100-6 3 3 0 000 6z M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09a1.65 1.65 0 00-1-1.51 1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09a1.65 1.65 0 001.51-1 1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06a1.65 1.65 0 001.82.33h0a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51h0a1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82v0a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z",
    plus: "M12 5v14 M5 12h14",
    check: "M20 6L9 17l-5-5",
    x: "M18 6L6 18 M6 6l12 12",
    search: "M21 21l-4.35-4.35 M11 19a8 8 0 100-16 8 8 0 000 16z",
    clock: "M12 22a10 10 0 100-20 10 10 0 000 20z M12 6v6l4 2",
    calendar: "M19 4H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V6a2 2 0 00-2-2z M16 2v4 M8 2v4 M3 10h18",
    edit: "M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7 M18.5 2.5a2.12 2.12 0 113 3L12 15l-4 1 1-4 9.5-9.5z",
    download: "M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4 M7 10l5 5 5-5 M12 15V3",
    logout: "M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4 M16 17l5-5-5-5 M21 12H9",
    eye: "M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z M12 15a3 3 0 100-6 3 3 0 000 6z",
    chevronRight: "M9 18l6-6-6-6",
    chevronLeft: "M15 18l-6-6 6-6",
    chevronDown: "M6 9l6 6 6-6",
    arrowRight: "M5 12h14 M12 5l7 7-7 7",
    warning: "M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z M12 9v4 M12 17h.01",
    info: "M12 22a10 10 0 100-20 10 10 0 000 20z M12 16v-4 M12 8h.01",
    filter: "M22 3H2l8 9.46V19l4 2v-8.54L22 3z",
    trash: "M3 6h18 M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2",
    print: "M6 9V2h12v7 M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2 M6 14h12v8H6z",
    mail: "M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z M22 6l-10 7L2 6",
    phone: "M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z",
    map: "M1 6v16l7-4 8 4 7-4V2l-7 4-8-4-7 4z M8 2v16 M16 6v16",
    star: "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z",
    refresh: "M23 4v6h-6 M1 20v-6h6 M3.51 9a9 9 0 0114.85-3.36L23 10 M1 14l4.64 4.36A9 9 0 0020.49 15",
    menu: "M3 12h18 M3 6h18 M3 18h18",
  };
  const d = paths[name] || paths.home;
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      {d.split(" M").map((p, i) => (
        <path key={i} d={(i === 0 ? "" : "M") + p} />
      ))}
    </svg>
  );
};

const Avatar = ({ initials, size = 40, color = "var(--primary-soft)", textColor = "var(--primary)" }) => (
  <div className="avatar" style={{ width: size, height: size, fontSize: size * 0.38, background: color, color: textColor }}>
    {initials}
  </div>
);

const Badge = ({ children, kind = "default", dot }) => (
  <span className={`badge ${kind !== "default" ? "badge-" + kind : ""} ${dot ? "badge-dot" : ""}`}>{children}</span>
);

const FilterPanel = ({ title = "Filtros", resultText, children, actions, compact = false }) => (
  <div className={`filter-panel ${compact ? "filter-panel-compact" : ""}`}>
    <div className="filter-panel-header">
      <div className="filter-panel-title">
        <Icon name="filter" />
        <span>{title}</span>
      </div>
      {resultText && <div className="filter-panel-count">{resultText}</div>}
    </div>
    <div className="filter-panel-controls">
      <div className="filter-panel-fields">{children}</div>
      {actions && <div className="filter-panel-actions">{actions}</div>}
    </div>
  </div>
);

const FilterField = ({ label, children, wide = false }) => (
  <label className={`filter-field ${wide ? "filter-field-wide" : ""}`}>
    <span>{label}</span>
    {children}
  </label>
);

const ClearFiltersButton = ({ onClick, label = "Limpar filtros" }) => (
  <button type="button" className="btn btn-outline btn-sm filter-clear" onClick={onClick}>
    <Icon name="refresh" /> {label}
  </button>
);

const StatusBadge = ({ status }) => {
  const map = {
    "Pendente": "warning",
    "Aprovada": "success",
    "Rejeitada": "danger",
    "Expirada": "default",
    "Presente": "success",
    "Ausente justificado": "warning",
    "Ausente sem justificativa": "danger",
  };
  return <Badge kind={map[status] || "default"} dot>{status}</Badge>;
};

const Stat = ({ label, value, trend, trendDir }) => (
  <div className="stat">
    <div className="stat-label">{label}</div>
    <div className="stat-value">{value}</div>
    {trend && <div className={`stat-trend ${trendDir === "down" ? "down" : ""}`}>{trend}</div>}
  </div>
);

const Modal = ({ open, onClose, title, children, footer, maxWidth = 560 }) => {
  if (!open) return null;
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" style={{ maxWidth }} onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3 style={{ margin: 0, fontSize: "var(--font-lg)", fontWeight: 700 }}>{title}</h3>
          <button className="btn btn-ghost btn-sm" onClick={onClose}><Icon name="x" /></button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  );
};

const Toast = ({ message, onDone }) => {
  React.useEffect(() => {
    if (!message) return;
    const t = setTimeout(onDone, 2400);
    return () => clearTimeout(t);
  }, [message]);
  if (!message) return null;
  return <div className="toast"><Icon name="check" /> {message}</div>;
};

Object.assign(window, { Icon, Avatar, Badge, FilterPanel, FilterField, ClearFiltersButton, StatusBadge, Stat, Modal, Toast });
