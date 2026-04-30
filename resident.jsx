// Residente (mobile-first) views: home, ranking, avisos+advertências, solicitar saída, perfil
const RD = window.SAGER_DATA;
const ME = RD.residents[0]; // Ana Carolina Silva
const RES_EXIT_TYPES = window.SAGER_EXIT_TYPES || Object.keys(RD.exitTypeRules || {});
const resExitRuleFor = (type) => (RD.exitTypeRules || {})[type] || { summary: "", authorization: "Notificação operacional", channels: ["WhatsApp"] };
const resTextMatch = (value, query) => String(value || "").toLowerCase().includes(String(query || "").toLowerCase());

const ResidentHome = ({ onTab, onToast }) => {
  const myWarnings = RD.warnings.filter(w => w.residentId === ME.id);
  const unreadWarnings = myWarnings.filter(w => !w.read).length;
  const myExits = RD.exitRequests.filter(e => e.residentId === ME.id);
  const lastExit = myExits[0];

  return (
    <>
      <div className="phone-card hero-card" style={{ background: "linear-gradient(135deg, var(--green-600), var(--green-700))", color: "white", border: "none" }}>
        <div className="text-subtle" style={{ color: "rgba(255,255,255,0.8)", fontSize: 13 }}>Olá,</div>
        <div className="font-bold" style={{ fontSize: "var(--font-xl)" }}>Ana Carolina</div>
        <div style={{ marginTop: 12, fontSize: 14, opacity: 0.9 }}>Quarto {ME.room} · {ME.course}</div>
        <div style={{ display: "flex", gap: 16, marginTop: 16, paddingTop: 16, borderTop: "1px solid rgba(255,255,255,0.2)" }}>
          <div><div style={{ fontSize: 12, opacity: 0.8 }}>Posição no ranking</div><div className="font-bold" style={{ fontSize: 22 }}>#{ME.rank}</div></div>
          <div><div style={{ fontSize: 12, opacity: 0.8 }}>Nota atual</div><div className="font-bold" style={{ fontSize: 22 }}>{ME.score}</div></div>
        </div>
      </div>

      <div className="phone-section-title">Acesso rápido</div>
      <div className="resident-quick-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <button className="phone-card" style={{ textAlign: "center", padding: 18, cursor: "pointer" }} onClick={() => onTab("exits")}>
          <Icon name="door" className="ico ico-xl" />
          <div className="font-semibold mt-2">Solicitar saída</div>
        </button>
        <button className="phone-card" style={{ textAlign: "center", padding: 18, cursor: "pointer", position: "relative" }} onClick={() => onTab("notices")}>
          {unreadWarnings > 0 && <span style={{ position: "absolute", top: 8, right: 8, background: "var(--red-500)", color: "white", borderRadius: 10, padding: "2px 7px", fontSize: 11, fontWeight: 700 }}>{unreadWarnings}</span>}
          <Icon name="bell" className="ico ico-xl" />
          <div className="font-semibold mt-2">Avisos</div>
        </button>
        <button className="phone-card" style={{ textAlign: "center", padding: 18, cursor: "pointer" }} onClick={() => onTab("ranking")}>
          <Icon name="trophy" className="ico ico-xl" />
          <div className="font-semibold mt-2">Ranking</div>
        </button>
        <button className="phone-card" style={{ textAlign: "center", padding: 18, cursor: "pointer" }} onClick={() => onTab("profile")}>
          <Icon name="user" className="ico ico-xl" />
          <div className="font-semibold mt-2">Meu perfil</div>
        </button>
      </div>

      {lastExit && (
        <>
          <div className="phone-section-title">Minhas saídas</div>
          <div className="phone-card">
            <div className="flex justify-between items-center mb-2">
              <div className="font-semibold">{lastExit.type} — {lastExit.reason.split(" — ")[0]}</div>
              <StatusBadge status={lastExit.status} />
            </div>
            <div className="text-muted" style={{ fontSize: 14 }}>Saída: {lastExit.out}</div>
            <div className="text-muted" style={{ fontSize: 14 }}>Retorno: {lastExit.back}</div>
          </div>
        </>
      )}

      <div className="phone-section-title">Últimos avisos</div>
      {RD.notices.slice(0, 2).map(n => (
        <div key={n.id} className="phone-card" onClick={() => onTab("notices")}>
          <div className="flex justify-between items-center mb-2">
            <Badge kind="info">{n.category}</Badge>
            <span className="text-subtle" style={{ fontSize: 12 }}>{new Date(n.date).toLocaleDateString("pt-BR")}</span>
          </div>
          <div className="font-semibold">{n.title}</div>
          <div className="text-muted" style={{ fontSize: 14, marginTop: 4 }}>{n.body.substring(0, 90)}...</div>
        </div>
      ))}
    </>
  );
};

const ResidentExits = ({ onToast }) => {
  const [showNew, setShowNew] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const [status, setStatus] = React.useState("Todos");
  const [type, setType] = React.useState("Todos");
  const [newType, setNewType] = React.useState(RES_EXIT_TYPES[0] || "Curta");
  const currentRule = resExitRuleFor(newType);
  const myExits = RD.exitRequests
    .filter(e => e.residentId === ME.id)
    .filter(e =>
      (resTextMatch(e.reason, search) || resTextMatch(e.type, search)) &&
      (status === "Todos" || e.status === status) &&
      (type === "Todos" || e.type === type)
    );
  const resetFilters = () => {
    setSearch("");
    setStatus("Todos");
    setType("Todos");
  };

  return (
    <>
      <button className="btn btn-primary btn-block btn-lg mb-4" onClick={() => setShowNew(true)}>
        <Icon name="plus" /> Nova solicitação
      </button>

      <FilterPanel compact resultText={`${myExits.length} de ${RD.exitRequests.filter(e => e.residentId === ME.id).length} saídas`} actions={<ClearFiltersButton onClick={resetFilters} />}>
        <FilterField label="Buscar">
          <input className="search-input" placeholder="Motivo ou tipo..." value={search} onChange={e => setSearch(e.target.value)} />
        </FilterField>
        <FilterField label="Status">
          <select className="select" value={status} onChange={e => setStatus(e.target.value)}>
            <option>Todos</option><option>Pendente</option><option>Aprovada</option><option>Rejeitada</option><option>Expirada</option>
          </select>
        </FilterField>
        <FilterField label="Tipo">
          <select className="select" value={type} onChange={e => setType(e.target.value)}>
            <option>Todos</option>
            {RES_EXIT_TYPES.map(t => <option key={t}>{t}</option>)}
          </select>
        </FilterField>
      </FilterPanel>

      {myExits.length === 0 && <div className="text-center text-muted mt-4">Nenhuma solicitação ainda.</div>}

      {myExits.map(r => (
        <div key={r.id} className="phone-card">
          <div className="flex justify-between items-center mb-2">
            <Badge kind={resExitRuleFor(r.type).needsFamilyAuthorization ? "info" : "default"}>{r.type}</Badge>
            <StatusBadge status={r.status} />
          </div>
          <div className="font-semibold mb-2">{r.reason}</div>
          <div className="text-muted mb-2" style={{ fontSize: 13 }}>{resExitRuleFor(r.type).authorization}</div>
          <div style={{ fontSize: 14 }}>
            <div className="text-subtle">SAÍDA</div>
            <div>{r.out}</div>
            <div className="text-subtle mt-2">RETORNO</div>
            <div>{r.back}</div>
          </div>
          {r.reasonReject && <div className="mt-3" style={{ padding: 10, background: "var(--red-50)", borderRadius: 8, color: "var(--red-600)", fontSize: 13 }}><strong>Motivo:</strong> {r.reasonReject}</div>}
          {r.status === "Pendente" && <div className="text-subtle mt-3" style={{ fontSize: 13 }}>Aguardando aprovação do supervisor.</div>}
        </div>
      ))}

      <Modal
        open={showNew}
        onClose={() => setShowNew(false)}
        title="Nova solicitação de saída"
        footer={
          <>
            <button className="btn btn-outline" onClick={() => setShowNew(false)}>Cancelar</button>
            <button className="btn btn-primary" onClick={() => { setShowNew(false); onToast("Solicitação enviada"); }}>Enviar solicitação</button>
          </>
        }
      >
        <div className="field">
          <label className="label">Tipo de saída</label>
          <select className="select" value={newType} onChange={e => setNewType(e.target.value)}>
            {RES_EXIT_TYPES.map(t => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div className="field"><label className="label">Data e hora de saída</label><input className="input" type="datetime-local" /></div>
        <div className="field"><label className="label">Data e hora de retorno</label><input className="input" type="datetime-local" /></div>
        <div className="field"><label className="label">Motivo</label><textarea className="textarea" placeholder="Ex.: Consulta médica, visita à família..."></textarea></div>
        <div className="field" style={{ background: "var(--amber-50)", padding: 12, borderRadius: 8 }}>
          <div className="flex items-center gap-2"><Icon name="info" /> <strong>Atenção:</strong></div>
          <div style={{ fontSize: 14, color: "var(--gray-700)", marginTop: 4 }}>{currentRule.summary}. {currentRule.authorization}.</div>
          <div className="flex gap-2 mt-3" style={{ flexWrap: "wrap" }}>
            {(currentRule.channels || []).map(channel => <Badge key={channel} kind={channel === "Documento" ? "warning" : channel === "Ligação" || channel === "Responsáveis" ? "info" : "default"}>{channel}</Badge>)}
          </div>
        </div>
      </Modal>
    </>
  );
};

const ResidentNotices = ({ onToast }) => {
  const [tab, setTab] = React.useState("avisos");
  const [search, setSearch] = React.useState("");
  const [category, setCategory] = React.useState("Todas");
  const [level, setLevel] = React.useState("Todas");
  const [read, setRead] = React.useState("Todas");
  const myWarnings = RD.warnings.filter(w => w.residentId === ME.id);
  const categories = [...new Set(RD.notices.map(n => n.category))];
  const filteredNotices = RD.notices.filter(n =>
    (resTextMatch(n.title, search) || resTextMatch(n.body, search) || resTextMatch(n.category, search)) &&
    (category === "Todas" || n.category === category)
  );
  const filteredWarnings = myWarnings.filter(w =>
    (resTextMatch(w.reason, search) || resTextMatch(w.description, search)) &&
    (level === "Todas" || w.level === level) &&
    (read === "Todas" || (read === "Lidas" ? w.read : !w.read))
  );
  const resetFilters = () => {
    setSearch("");
    setCategory("Todas");
    setLevel("Todas");
    setRead("Todas");
  };
  const resultText = tab === "avisos"
    ? `${filteredNotices.length} de ${RD.notices.length} avisos`
    : `${filteredWarnings.length} de ${myWarnings.length} advertências`;

  return (
    <>
      <div className="section-tabs">
        <button className={`section-tab ${tab === "avisos" ? "active" : ""}`} onClick={() => setTab("avisos")}>Avisos ({RD.notices.length})</button>
        <button className={`section-tab ${tab === "advertencias" ? "active" : ""}`} onClick={() => setTab("advertencias")}>Advertências ({myWarnings.length})</button>
      </div>

      <FilterPanel compact resultText={resultText} actions={<ClearFiltersButton onClick={resetFilters} />}>
        <FilterField label="Buscar">
          <input className="search-input" placeholder="Título, texto ou motivo..." value={search} onChange={e => setSearch(e.target.value)} />
        </FilterField>
        {tab === "avisos" ? (
          <FilterField label="Categoria">
            <select className="select" value={category} onChange={e => setCategory(e.target.value)}>
              <option>Todas</option>
              {categories.map(c => <option key={c}>{c}</option>)}
            </select>
          </FilterField>
        ) : (
          <>
            <FilterField label="Gravidade">
              <select className="select" value={level} onChange={e => setLevel(e.target.value)}>
                <option>Todas</option><option>Leve</option><option>Média</option><option>Grave</option>
              </select>
            </FilterField>
            <FilterField label="Leitura">
              <select className="select" value={read} onChange={e => setRead(e.target.value)}>
                <option>Todas</option><option>Não lidas</option><option>Lidas</option>
              </select>
            </FilterField>
          </>
        )}
      </FilterPanel>

      {tab === "avisos" && filteredNotices.map(n => (
        <div key={n.id} className="phone-card">
          <div className="flex justify-between items-center mb-2">
            <Badge kind="info">{n.category}</Badge>
            <span className="text-subtle" style={{ fontSize: 12 }}>{new Date(n.date).toLocaleDateString("pt-BR")}</span>
          </div>
          <div className="font-semibold mb-2">{n.title}</div>
          <div style={{ fontSize: 14 }}>{n.body}</div>
        </div>
      ))}

      {tab === "advertencias" && (
        filteredWarnings.length === 0 ? (
          <div className="phone-card text-center" style={{ padding: 32 }}>
            <Icon name="check" className="ico ico-xl" />
            <div className="font-semibold mt-2">Nenhuma advertência!</div>
            <div className="text-muted">Continue assim. 👏</div>
          </div>
        ) : filteredWarnings.map(w => (
          <div key={w.id} className="phone-card">
            <div className="flex justify-between items-center mb-2">
              <Badge kind={w.level === "Grave" ? "danger" : w.level === "Média" ? "warning" : "default"}>{w.level}</Badge>
              <span className="text-subtle" style={{ fontSize: 12 }}>{new Date(w.date).toLocaleDateString("pt-BR")}</span>
            </div>
            <div className="font-semibold mb-1">{w.reason}</div>
            <div style={{ fontSize: 14 }} className="text-muted">{w.description}</div>
            <div className="text-subtle mt-3" style={{ fontSize: 12 }}>Registrado por {w.supervisor}</div>
          </div>
        ))
      )}
    </>
  );
};

const ResidentRanking = () => {
  const [period, setPeriod] = React.useState("Semanal");
  const [search, setSearch] = React.useState("");
  const [block, setBlock] = React.useState("Todos");
  const ranked = [...RD.residents]
    .filter(r =>
      (resTextMatch(r.name, search) || resTextMatch(r.room, search) || resTextMatch(r.course, search)) &&
      (block === "Todos" || r.block === block)
    )
    .sort((a, b) => b.score - a.score);
  const resetFilters = () => {
    setSearch("");
    setBlock("Todos");
  };

  return (
    <>
      <div className="phone-card text-center" style={{ background: "var(--primary-soft)", border: "1px solid var(--primary-border)" }}>
        <div className="text-muted" style={{ fontSize: 13 }}>Sua posição</div>
        <div className="font-bold" style={{ fontSize: 40, color: "var(--primary)" }}>#{ME.rank}</div>
        <div className="font-semibold">Quarto {ME.room} — Nota {ME.score}</div>
      </div>

      <div className="flex gap-2 mb-4" style={{ marginTop: 16 }}>
        {["Semanal", "Mensal", "Semestral"].map(p => (
          <button key={p} onClick={() => setPeriod(p)}
            className="btn btn-sm"
            style={{
              flex: 1,
              background: period === p ? "var(--primary)" : "var(--bg-card)",
              color: period === p ? "white" : "var(--text-muted)",
              border: "1px solid " + (period === p ? "var(--primary)" : "var(--border-strong)"),
            }}>
            {p}
          </button>
        ))}
      </div>

      <FilterPanel compact resultText={`${ranked.length} de ${RD.residents.length} residentes`} actions={<ClearFiltersButton onClick={resetFilters} />}>
        <FilterField label="Buscar">
          <input className="search-input" placeholder="Nome, quarto ou curso..." value={search} onChange={e => setSearch(e.target.value)} />
        </FilterField>
        <FilterField label="Bloco">
          <select className="select" value={block} onChange={e => setBlock(e.target.value)}>
            <option>Todos</option>
            {(RD.blocks || []).map(b => <option key={b.id} value={b.id}>{b.label}</option>)}
          </select>
        </FilterField>
      </FilterPanel>

      <div className="phone-section-title">Top quartos — {period}</div>
      {ranked.map((r, i) => {
        const isMe = r.id === ME.id;
        const pos = i + 1;
        const cls = pos === 1 ? "gold" : pos === 2 ? "silver" : pos === 3 ? "bronze" : "";
        return (
          <div key={r.id} className="rank-row" style={isMe ? { borderColor: "var(--primary)", borderWidth: 2, background: "var(--primary-soft)" } : {}}>
            <div className={`rank-position ${cls}`}>{pos}</div>
            <div className="rank-info">
              <div className="font-semibold">{r.room} {isMe && <Badge kind="success">Você</Badge>}</div>
              <div className="text-subtle" style={{ fontSize: 13 }}>{isMe ? r.name : "—"}</div>
            </div>
            <div className="rank-score">{r.score}</div>
          </div>
        );
      })}
    </>
  );
};

const ResidentProfile = ({ onLogout }) => {
  return (
    <>
      <div className="phone-card text-center">
        <Avatar initials={ME.photo} size={80} />
        <div className="font-bold mt-3" style={{ fontSize: "var(--font-xl)" }}>{ME.name}</div>
        <div className="text-muted">{ME.course} · {ME.year}</div>
        <Badge kind="warning" style={{ marginTop: 8 }}>Menor de idade</Badge>
      </div>

      <div className="phone-section-title">Informações pessoais</div>
      <div className="phone-card">
        <div className="mb-3">
          <div className="text-subtle" style={{ fontSize: 12 }}>QUARTO</div>
          <div className="font-semibold">{ME.room}</div>
        </div>
        <div className="mb-3">
          <div className="text-subtle" style={{ fontSize: 12 }}>E-MAIL</div>
          <div>{ME.email}</div>
        </div>
        <div className="mb-3">
          <div className="text-subtle" style={{ fontSize: 12 }}>TELEFONE</div>
          <div>{ME.phone}</div>
        </div>
        <div className="mb-3">
          <div className="text-subtle" style={{ fontSize: 12 }}>RESPONSÁVEL</div>
          <div>{ME.responsible}</div>
        </div>
        <div>
          <div className="text-subtle" style={{ fontSize: 12 }}>RESIDENTE DESDE</div>
          <div>{new Date(ME.since).toLocaleDateString("pt-BR")}</div>
        </div>
      </div>

      <div className="phone-section-title">Configurações</div>
      <div className="phone-card" style={{ padding: 0 }}>
        <button style={{ width: "100%", padding: 16, textAlign: "left", borderBottom: "1px solid var(--border)", background: "transparent", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span>Notificações por e-mail</span><Icon name="chevronRight" />
        </button>
        <button style={{ width: "100%", padding: 16, textAlign: "left", borderBottom: "1px solid var(--border)", background: "transparent", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span>Ajuda e FAQ</span><Icon name="chevronRight" />
        </button>
        <button onClick={onLogout} style={{ width: "100%", padding: 16, textAlign: "left", background: "transparent", display: "flex", justifyContent: "space-between", alignItems: "center", color: "var(--red-500)" }}>
          <span>Sair</span><Icon name="logout" />
        </button>
      </div>
    </>
  );
};

Object.assign(window, { ResidentHome, ResidentExits, ResidentNotices, ResidentRanking, ResidentProfile });
