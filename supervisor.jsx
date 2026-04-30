// Supervisor views: dashboard, chamada noturna por blocos, avaliar limpeza, aprovar saídas, advertências (notificar), notificações
const SD = window.SAGER_DATA;
const EXIT_RULES = SD.exitTypeRules || {};
const EXIT_TYPES = window.SAGER_EXIT_TYPES || Object.keys(EXIT_RULES);
const ROLLCALL_AT = new Date("2026-04-29T22:30:00");
const supTextMatch = (value, query) => String(value || "").toLowerCase().includes(String(query || "").toLowerCase());
const parseDemoDate = (value) => new Date(String(value || "").replace(" ", "T"));
const residentFor = (residentId) => SD.residents.find(r => r.id === residentId);
const exitRuleFor = (type) => EXIT_RULES[type] || { label: type, channels: ["WhatsApp"], needsFamilyAuthorization: false, authorization: "Notificação operacional" };
const hasFamilyAuthorization = (request) => !!exitRuleFor(request.type).needsFamilyAuthorization;
const coversRollCall = (request, date = ROLLCALL_AT) =>
  request.status === "Aprovada" && parseDemoDate(request.out) <= date && parseDemoDate(request.back) >= date;
const approvedExitForResident = (residentId) => SD.exitRequests.find(request => request.residentId === residentId && coversRollCall(request));

function ExitRuleBadges({ type }) {
  const rule = exitRuleFor(type);
  return (
    <div className="flex gap-2" style={{ flexWrap: "wrap" }}>
      {(rule.channels || []).map(channel => (
        <Badge key={channel} kind={channel === "Documento" ? "warning" : channel === "Ligação" || channel === "Responsáveis" ? "info" : "default"}>{channel}</Badge>
      ))}
    </div>
  );
}

const SupervisorDashboard = ({ onNav }) => {
  const pending = SD.exitRequests.filter(e => e.status === "Pendente").length;
  const minorsToday = SD.rollCallToday.length;
  const checkedIn = SD.rollCallToday.filter(r => r.status).length;
  return (
    <>
      <div className="stats-grid">
        <Stat label="Chamada noturna (22:30)" value={`${checkedIn}/${minorsToday}`} trend={`${minorsToday - checkedIn} pendentes`} trendDir="down" />
        <Stat label="Saídas a aprovar" value={pending} trend="Hoje" />
        <Stat label="Avaliações de limpeza" value="3" trend="esta semana" />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-5)" }}>
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Próximas tarefas</h3>
          </div>
          <div className="card-body" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <button className="btn btn-primary btn-block btn-lg" onClick={() => onNav("rollcall")}>
              <Icon name="moon" /> Iniciar chamada noturna
            </button>
            <button className="btn btn-outline btn-block" onClick={() => onNav("exits")}>
              <Icon name="door" /> Aprovar saídas ({pending})
            </button>
            <button className="btn btn-outline btn-block" onClick={() => onNav("cleaning")}>
              <Icon name="sparkles" /> Avaliar limpeza
            </button>
            <button className="btn btn-outline btn-block" onClick={() => onNav("warnings")}>
              <Icon name="warning" /> Notificar advertência
            </button>
          </div>
        </div>
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Notificações automáticas</h3>
            <Badge kind="danger">2 novas</Badge>
          </div>
          <div className="card-body">
            <div className="notif-list">
              <div className="notif unread">
                <div className="notif-icon danger"><Icon name="warning" /></div>
                <div className="notif-content">
                  <div className="notif-title">Diego Pereira faltou à chamada</div>
                  <div className="notif-meta">Ontem, 22:35 · R3-104 · Sem autorização registrada</div>
                </div>
              </div>
              <div className="notif unread">
                <div className="notif-icon warning"><Icon name="sparkles" /></div>
                <div className="notif-content">
                  <div className="notif-title">Limpeza R3-104 abaixo da nota mínima</div>
                  <div className="notif-meta">Ontem, 09:30 · Nota 7.2 · Sugestão de advertência ao supervisor</div>
                </div>
              </div>
              <div className="notif">
                <div className="notif-icon info"><Icon name="door" /></div>
                <div className="notif-content">
                  <div className="notif-title">Nova solicitação de saída — Gabriela Faria</div>
                  <div className="notif-meta">Hoje, 20:44 · Pernoite (final de semana)</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

// Chamada noturna agrupada por blocos
const RollCall = ({ onToast }) => {
  const [statuses, setStatuses] = React.useState(() => {
    const m = {};
    SD.rollCallToday.forEach(r => m[r.residentId] = r.status);
    return m;
  });
  const [search, setSearch] = React.useState("");
  const [blockFilter, setBlockFilter] = React.useState("Todos");
  const [statusFilter, setStatusFilter] = React.useState("Todos");
  const [openBlocks, setOpenBlocks] = React.useState(() => {
    const o = {};
    (SD.blocks || []).forEach(b => { o[b.id] = true; });
    return o;
  });
  const set = (id, s) => setStatuses(prev => ({ ...prev, [id]: s }));
  const total = SD.rollCallToday.length;
  const filled = Object.values(statuses).filter(Boolean).length;
  const authorizedAbsences = SD.rollCallToday.filter(r => statuses[r.residentId] === "ausente" && approvedExitForResident(r.residentId)).length;
  const unauthorizedAbsences = SD.rollCallToday.filter(r => statuses[r.residentId] === "ausente" && !approvedExitForResident(r.residentId)).length;

  const visibleRollCall = SD.rollCallToday.filter(r => {
    const cur = statuses[r.residentId];
    const approvedExit = approvedExitForResident(r.residentId);
    return (
      (supTextMatch(r.name, search) || supTextMatch(r.room, search)) &&
      (blockFilter === "Todos" || r.block === blockFilter) &&
      (statusFilter === "Todos" ||
        (statusFilter === "Pendentes" && !cur) ||
        (statusFilter === "Presentes" && cur === "presente") ||
        (statusFilter === "Ausentes autorizados" && cur === "ausente" && approvedExit) ||
        (statusFilter === "Ausentes sem autorização" && cur === "ausente" && !approvedExit))
    );
  });

  const byBlock = (SD.blocks || []).map(b => ({
    block: b,
    residents: visibleRollCall.filter(r => r.block === b.id),
  })).filter(g => g.residents.length > 0);

  const blockStats = (residents) => {
    const presente = residents.filter(r => statuses[r.residentId] === "presente").length;
    const ausente = residents.filter(r => statuses[r.residentId] === "ausente").length;
    const autorizado = residents.filter(r => statuses[r.residentId] === "ausente" && approvedExitForResident(r.residentId)).length;
    const pend = residents.length - (presente + ausente);
    return { presente, ausente, autorizado, pend, total: residents.length };
  };
  const resetFilters = () => {
    setSearch("");
    setBlockFilter("Todos");
    setStatusFilter("Todos");
  };

  return (
    <>
      <div className="card mb-4">
        <div className="card-body" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "var(--space-4)", flexWrap: "wrap" }}>
          <div>
            <div className="font-bold" style={{ fontSize: "var(--font-lg)" }}>Chamada noturna — 25/04/2026</div>
            <div className="text-muted">Horário programado: 22:30 · Apenas residentes menores de idade · Agrupado por bloco</div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-muted">{filled} de {total} marcados · {authorizedAbsences} ausências autorizadas · {unauthorizedAbsences} sem autorização</div>
            <button className="btn btn-primary btn-lg" onClick={() => onToast(`Chamada registrada: ${unauthorizedAbsences} ausência(s) sem autorização e ${authorizedAbsences} autorizada(s)`)}>
              <Icon name="check" /> Confirmar chamada
            </button>
          </div>
        </div>
      </div>

      <FilterPanel resultText={`${visibleRollCall.length} de ${total} residentes`} actions={<ClearFiltersButton onClick={resetFilters} />}>
        <FilterField label="Buscar" wide>
          <input className="search-input" placeholder="Residente ou quarto..." value={search} onChange={e => setSearch(e.target.value)} />
        </FilterField>
        <FilterField label="Bloco">
          <select className="select" value={blockFilter} onChange={e => setBlockFilter(e.target.value)}>
            <option>Todos</option>
            {(SD.blocks || []).map(b => <option key={b.id} value={b.id}>{b.label}</option>)}
          </select>
        </FilterField>
        <FilterField label="Situação">
          <select className="select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option>Todos</option>
            <option>Pendentes</option>
            <option>Presentes</option>
            <option>Ausentes autorizados</option>
            <option>Ausentes sem autorização</option>
          </select>
        </FilterField>
      </FilterPanel>

      {byBlock.map(({ block, residents }) => {
        const stats = blockStats(residents);
        const isOpen = openBlocks[block.id];
        return (
          <div key={block.id} className="card mb-4 block-group">
            <button
              type="button"
              className="block-header"
              onClick={() => setOpenBlocks(o => ({ ...o, [block.id]: !o[block.id] }))}
            >
              <div className="block-header-left">
                <div className={`block-badge ${block.gender === "Feminino" ? "fem" : "masc"}`}>{block.name}</div>
                <div>
                  <div className="font-bold" style={{ fontSize: "var(--font-lg)" }}>{block.label}</div>
                  <div className="text-subtle" style={{ fontSize: 13 }}>
                    {block.rooms} quartos · {residents.length} {residents.length === 1 ? "menor" : "menores"} para chamada
                  </div>
                </div>
              </div>
              <div className="block-header-right">
                <span className="block-stat block-stat-pres" title="Presentes">{stats.presente}</span>
                <span className="block-stat block-stat-just" title="Ausentes com saída aprovada">{stats.autorizado}</span>
                <span className="block-stat block-stat-aus" title="Ausentes">{stats.ausente}</span>
                <span className="block-stat block-stat-pend" title="Pendentes">{stats.pend}</span>
                <Icon name="chevronRight" className="ico" style={{ transform: isOpen ? "rotate(90deg)" : "rotate(0)", transition: "transform 0.15s" }} />
              </div>
            </button>
            {isOpen && (
              <div className="block-body">
                {residents.map(r => {
                  const cur = statuses[r.residentId];
                  const approvedExit = approvedExitForResident(r.residentId);
                  return (
                    <div key={r.residentId} className="rollcall-row">
                      <Avatar initials={r.name.split(" ").map(n => n[0]).slice(0, 2).join("")} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div className="font-semibold" style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.name}</div>
                        <div className="text-subtle" style={{ fontSize: 13 }}>Quarto {r.room}</div>
                        {cur === "ausente" && approvedExit && (
                          <div className="mt-2">
                            <Badge kind="success">Saída aprovada: {approvedExit.type}</Badge>
                          </div>
                        )}
                        {cur === "ausente" && !approvedExit && (
                          <div className="mt-2">
                            <Badge kind="danger">Sem autorização prévia</Badge>
                          </div>
                        )}
                      </div>
                      <div className="rollcall-actions">
                        <button className={`presence-btn present ${cur === "presente" ? "active" : ""}`} onClick={() => set(r.residentId, "presente")}>Presente</button>
                        <button className={`presence-btn absent ${cur === "ausente" ? "active" : ""}`} onClick={() => set(r.residentId, "ausente")}>Ausente</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </>
  );
};

const ExitApproval = ({ onToast }) => {
  const [requests, setRequests] = React.useState(SD.exitRequests);
  const [search, setSearch] = React.useState("");
  const [status, setStatus] = React.useState("Pendente");
  const [type, setType] = React.useState("Todos");
  const [block, setBlock] = React.useState("Todos");
  const [authorization, setAuthorization] = React.useState("Todos");
  const [rejecting, setRejecting] = React.useState(null);
  const filtered = requests.filter(r => {
    const resident = residentFor(r.residentId);
    return (
      (supTextMatch(r.residentName, search) || supTextMatch(r.room, search) || supTextMatch(r.reason, search)) &&
      (status === "Todos" || r.status === status) &&
      (type === "Todos" || r.type === type) &&
      (block === "Todos" || resident?.block === block) &&
      (authorization === "Todos" ||
        (authorization === "Requer autorização" && hasFamilyAuthorization(r)) ||
        (authorization === "Sem autorização dos pais" && !hasFamilyAuthorization(r)))
    );
  });

  const approve = (id) => {
    setRequests(rs => rs.map(r => r.id === id ? { ...r, status: "Aprovada", decidedBy: "Lúcia Pacheco", decidedAt: "2026-04-29 22:10" } : r));
    onToast("Saída aprovada — residente notificado");
  };
  const reject = (id, reason) => {
    setRequests(rs => rs.map(r => r.id === id ? { ...r, status: "Rejeitada", reasonReject: reason } : r));
    setRejecting(null);
    onToast("Saída rejeitada — residente notificado");
  };
  const resetFilters = () => {
    setSearch("");
    setStatus("Pendente");
    setType("Todos");
    setBlock("Todos");
    setAuthorization("Todos");
  };

  return (
    <>
      <FilterPanel resultText={`${filtered.length} de ${requests.length} solicitações`} actions={<ClearFiltersButton onClick={resetFilters} />}>
        <FilterField label="Buscar" wide>
          <input className="search-input" placeholder="Residente, quarto ou motivo..." value={search} onChange={e => setSearch(e.target.value)} />
        </FilterField>
        <FilterField label="Status">
          <select className="select" value={status} onChange={e => setStatus(e.target.value)}>
            <option>Todos</option>
            <option>Pendente</option>
            <option>Aprovada</option>
            <option>Rejeitada</option>
            <option>Expirada</option>
          </select>
        </FilterField>
        <FilterField label="Tipo de saída">
          <select className="select" value={type} onChange={e => setType(e.target.value)}>
            <option>Todos</option>
            {EXIT_TYPES.map(t => <option key={t}>{t}</option>)}
          </select>
        </FilterField>
        <FilterField label="Bloco">
          <select className="select" value={block} onChange={e => setBlock(e.target.value)}>
            <option>Todos</option>
            {(SD.blocks || []).map(b => <option key={b.id} value={b.id}>{b.label}</option>)}
          </select>
        </FilterField>
        <FilterField label="Autorização">
          <select className="select" value={authorization} onChange={e => setAuthorization(e.target.value)}>
            <option>Todos</option>
            <option>Requer autorização</option>
            <option>Sem autorização dos pais</option>
          </select>
        </FilterField>
      </FilterPanel>

      <div className="flex flex-col gap-3">
        {filtered.map(r => {
          const rule = exitRuleFor(r.type);
          const resident = residentFor(r.residentId);
          return (
          <div key={r.id} className="card">
            <div className="card-body">
              <div className="flex items-center gap-4 mb-3">
                <Avatar initials={r.residentName.split(" ").map(n => n[0]).slice(0, 2).join("")} />
                <div style={{ flex: 1 }}>
                  <div className="font-semibold" style={{ fontSize: "var(--font-lg)" }}>{r.residentName}</div>
                  <div className="text-muted">Quarto {r.room} · {resident?.block || "Sem bloco"} · Solicitado em {r.created}</div>
                </div>
                <Badge kind={hasFamilyAuthorization(r) ? "info" : "default"}>{r.type}</Badge>
                <StatusBadge status={r.status} />
              </div>
              <div className="grid-3 mb-3">
                <div><div className="text-subtle" style={{ fontSize: 12, fontWeight: 600 }}>SAÍDA</div><div className="font-semibold">{r.out}</div></div>
                <div><div className="text-subtle" style={{ fontSize: 12, fontWeight: 600 }}>RETORNO PREVISTO</div><div className="font-semibold">{r.back}</div></div>
                <div>
                  <div className="text-subtle" style={{ fontSize: 12, fontWeight: 600 }}>REGRA</div>
                  <div className="font-semibold">{rule.summary}</div>
                </div>
              </div>
              <div className="mb-3">
                <div className="text-subtle" style={{ fontSize: 12, fontWeight: 600 }}>AUTORIZAÇÃO E NOTIFICAÇÃO</div>
                <div className="text-muted mb-2">{rule.authorization}</div>
                <ExitRuleBadges type={r.type} />
              </div>
              <div className="mb-3">
                <div className="text-subtle" style={{ fontSize: 12, fontWeight: 600 }}>MOTIVO</div>
                <div>{r.reason}</div>
              </div>
              {r.reasonReject && <div className="mb-3" style={{ padding: 12, background: "var(--red-50)", borderRadius: 8, color: "var(--red-600)" }}><strong>Motivo da rejeição:</strong> {r.reasonReject}</div>}
              {r.status === "Pendente" && (
                <div className="flex gap-3">
                  <button className="btn btn-primary" onClick={() => approve(r.id)}><Icon name="check" /> Aprovar</button>
                  <button className="btn btn-outline" onClick={() => setRejecting(r)}><Icon name="x" /> Rejeitar</button>
                  {hasFamilyAuthorization(r) && <button className="btn btn-ghost"><Icon name="phone" /> Contatar responsável</button>}
                </div>
              )}
              {r.decidedBy && <div className="text-subtle" style={{ fontSize: 13 }}>Decidido por {r.decidedBy} em {r.decidedAt}</div>}
            </div>
          </div>
        );})}
      </div>

      <Modal
        open={!!rejecting}
        onClose={() => setRejecting(null)}
        title="Rejeitar solicitação"
        footer={
          <>
            <button className="btn btn-outline" onClick={() => setRejecting(null)}>Cancelar</button>
            <button className="btn btn-danger" onClick={() => reject(rejecting.id, document.getElementById("rejectReason").value || "Sem motivo informado")}>Confirmar rejeição</button>
          </>
        }
      >
        <p>Você está rejeitando a solicitação de <strong>{rejecting?.residentName}</strong>. O motivo será enviado ao residente.</p>
        <div className="field">
          <label className="label">Motivo da rejeição (obrigatório)</label>
          <textarea id="rejectReason" className="textarea" placeholder="Explique o motivo..."></textarea>
        </div>
      </Modal>
    </>
  );
};

const CleaningEval = ({ onToast }) => {
  const [room, setRoom] = React.useState(null);
  const [search, setSearch] = React.useState("");
  const [block, setBlock] = React.useState("Todos");
  const [scoreFilter, setScoreFilter] = React.useState("Todos");
  const [scores, setScores] = React.useState({ organization: 0, hygiene: 0, beds: 0 });
  const [note, setNote] = React.useState("");

  const total = ((scores.organization + scores.hygiene + scores.beds) / 3).toFixed(1);
  const setScore = (key, v) => setScores(s => ({ ...s, [key]: v }));
  const filteredRooms = SD.rooms.filter(rm =>
    (supTextMatch(rm.number, search) || supTextMatch(rm.block, search) || supTextMatch(rm.floor, search)) &&
    (block === "Todos" || rm.block === block) &&
    (scoreFilter === "Todos" ||
      (scoreFilter === "Excelente" && rm.score >= 9) ||
      (scoreFilter === "Atenção" && rm.score >= 7 && rm.score < 9) ||
      (scoreFilter === "Crítico" && rm.score < 7))
  );
  const resetFilters = () => {
    setSearch("");
    setBlock("Todos");
    setScoreFilter("Todos");
  };

  return (
    <>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.5fr", gap: "var(--space-5)" }}>
        <div className="card">
          <div className="card-header"><h3 className="card-title">Selecione um quarto</h3></div>
          <div className="card-body" style={{ paddingBottom: 0 }}>
            <FilterPanel compact resultText={`${filteredRooms.length} de ${SD.rooms.length} quartos`} actions={<ClearFiltersButton onClick={resetFilters} />}>
              <FilterField label="Buscar">
                <input className="search-input" placeholder="Quarto, bloco ou andar..." value={search} onChange={e => setSearch(e.target.value)} />
              </FilterField>
              <FilterField label="Bloco">
                <select className="select" value={block} onChange={e => setBlock(e.target.value)}>
                  <option>Todos</option>
                  {(SD.blocks || []).map(b => <option key={b.id} value={b.id}>{b.label}</option>)}
                </select>
              </FilterField>
              <FilterField label="Nota">
                <select className="select" value={scoreFilter} onChange={e => setScoreFilter(e.target.value)}>
                  <option>Todos</option>
                  <option>Excelente</option>
                  <option>Atenção</option>
                  <option>Crítico</option>
                </select>
              </FilterField>
            </FilterPanel>
          </div>
          <div style={{ maxHeight: 600, overflowY: "auto" }}>
            {filteredRooms.map(rm => (
              <button
                key={rm.id}
                onClick={() => setRoom(rm)}
                style={{
                  width: "100%", textAlign: "left", padding: "12px 16px",
                  borderBottom: "1px solid var(--border)",
                  background: room?.id === rm.id ? "var(--primary-soft)" : "transparent",
                  color: room?.id === rm.id ? "var(--primary)" : "var(--text)",
                  fontWeight: room?.id === rm.id ? 600 : 500,
                  cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center"
                }}
              >
                <span>{rm.number} — {rm.block}</span>
                <Badge kind={rm.score >= 9 ? "success" : rm.score >= 7 ? "warning" : "danger"}>{rm.score.toFixed(1)}</Badge>
              </button>
            ))}
          </div>
        </div>

        <div className="card">
          {!room ? (
            <div className="card-body text-center" style={{ padding: "var(--space-8)" }}>
              <Icon name="sparkles" className="ico ico-xl" />
              <p className="text-muted mt-3">Selecione um quarto à esquerda para iniciar a avaliação.</p>
            </div>
          ) : (
            <>
              <div className="card-header">
                <div>
                  <h3 className="card-title">Avaliar Quarto {room.number}</h3>
                  <div className="text-muted">{room.block} · {room.floor} · Última: {new Date(room.lastClean).toLocaleDateString("pt-BR")}</div>
                </div>
                <div style={{ fontSize: 28, fontWeight: 700, color: total >= 9 ? "var(--green-600)" : total >= 7 ? "var(--amber-500)" : "var(--red-500)" }}>{total}</div>
              </div>
              <div className="card-body">
                {[
                  { key: "organization", label: "Organização", desc: "Pertences arrumados, mesas livres, armário organizado" },
                  { key: "hygiene", label: "Higiene", desc: "Piso, banheiro, ausência de lixo" },
                  { key: "beds", label: "Camas", desc: "Lençóis arrumados, travesseiros no lugar" },
                ].map(c => (
                  <div key={c.key} className="mb-4" style={{ paddingBottom: 16, borderBottom: "1px solid var(--border)" }}>
                    <div className="flex justify-between mb-2">
                      <div>
                        <div className="font-semibold">{c.label}</div>
                        <div className="text-subtle" style={{ fontSize: 13 }}>{c.desc}</div>
                      </div>
                      <div className="font-bold" style={{ fontSize: 18 }}>{scores[c.key]}/10</div>
                    </div>
                    <div className="score-bar">
                      {[1,2,3,4,5,6,7,8,9,10].map(n => (
                        <button key={n} className={`score-cell ${scores[c.key] >= n ? "active" : ""}`} onClick={() => setScore(c.key, n)}>{n}</button>
                      ))}
                    </div>
                  </div>
                ))}
                <div className="field">
                  <label className="label">Observações</label>
                  <textarea className="textarea" value={note} onChange={e => setNote(e.target.value)} placeholder="Comentários, melhorias necessárias..."></textarea>
                </div>
                <div className="flex gap-3">
                  <button className="btn btn-primary" onClick={() => { onToast(`Avaliação registrada (${total})`); setScores({ organization: 0, hygiene: 0, beds: 0 }); setNote(""); }}>
                    <Icon name="check" /> Salvar avaliação
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
};

// Painel de advertências: apenas notifica. Não há "registrar nova", não persiste no sistema.
// Cada item é uma notificação que sugere ao supervisor aplicar (ou não) advertência ao aluno.
const WarningsPanel = ({ onToast }) => {
  const [warnings, setWarnings] = React.useState(SD.warnings);
  const [viewing, setViewing] = React.useState(null);
  const [search, setSearch] = React.useState("");
  const [block, setBlock] = React.useState("Todos");
  const [level, setLevel] = React.useState("Todas");
  const [read, setRead] = React.useState("Todas");
  const [supervisor, setSupervisor] = React.useState("Todos");
  const supervisors = [...new Set(SD.warnings.map(w => w.supervisor))];
  const filtered = warnings.filter(w => {
    const resident = residentFor(w.residentId);
    return (
      (supTextMatch(w.residentName, search) || supTextMatch(w.reason, search) || supTextMatch(w.description, search)) &&
      (block === "Todos" || resident?.block === block) &&
      (level === "Todas" || w.level === level) &&
      (read === "Todas" || (read === "Lidas" ? w.read : !w.read)) &&
      (supervisor === "Todos" || w.supervisor === supervisor)
    );
  });
  const openWarning = (warning) => {
    setWarnings(items => items.map(item => item.id === warning.id ? { ...item, read: true } : item));
    setViewing({ ...warning, read: true });
    onToast("Advertência marcada como lida");
  };
  const resetFilters = () => {
    setSearch("");
    setBlock("Todos");
    setLevel("Todas");
    setRead("Todas");
    setSupervisor("Todos");
  };

  return (
    <>
      <div className="card mb-4" style={{ borderColor: "var(--amber-500)", background: "var(--amber-50)" }}>
        <div className="card-body" style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
          <div className="notif-icon warning" style={{ flexShrink: 0 }}><Icon name="info" /></div>
          <div>
            <div className="font-semibold">Notificações de advertência</div>
            <div style={{ fontSize: 14, color: "var(--gray-700)" }}>
              Esta tela apenas <strong>notifica</strong> ocorrências detectadas pelo sistema. O sistema não registra advertências automaticamente — cabe ao supervisor decidir se aplica ou não a advertência ao aluno presencialmente.
            </div>
          </div>
        </div>
      </div>

      <FilterPanel resultText={`${filtered.length} de ${warnings.length} notificações`} actions={<ClearFiltersButton onClick={resetFilters} />}>
        <FilterField label="Buscar" wide>
          <input className="search-input" placeholder="Residente, motivo ou descrição..." value={search} onChange={e => setSearch(e.target.value)} />
        </FilterField>
        <FilterField label="Bloco">
          <select className="select" value={block} onChange={e => setBlock(e.target.value)}>
            <option>Todos</option>
            {(SD.blocks || []).map(b => <option key={b.id} value={b.id}>{b.label}</option>)}
          </select>
        </FilterField>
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
        <FilterField label="Supervisor">
          <select className="select" value={supervisor} onChange={e => setSupervisor(e.target.value)}>
            <option>Todos</option>
            {supervisors.map(s => <option key={s}>{s}</option>)}
          </select>
        </FilterField>
      </FilterPanel>

      <div className="card">
        <table className="table">
          <thead><tr><th>Residente</th><th>Data</th><th>Motivo</th><th>Gravidade sugerida</th><th>Leitura</th><th>Detectado por</th><th></th></tr></thead>
          <tbody>
            {filtered.map(w => (
              <tr key={w.id}>
                <td className="font-semibold">{w.residentName}</td>
                <td data-label="Data">{new Date(w.date).toLocaleDateString("pt-BR")}</td>
                <td data-label="Motivo">{w.reason}</td>
                <td data-label="Gravidade"><Badge kind={w.level === "Grave" ? "danger" : w.level === "Média" ? "warning" : "default"}>{w.level}</Badge></td>
                <td data-label="Leitura">{w.read ? <Badge kind="success">Lida</Badge> : <Badge kind="danger">Nova</Badge>}</td>
                <td data-label="Detectado por" className="text-muted">{w.supervisor}</td>
                <td><button className="btn btn-outline btn-sm" onClick={() => openWarning(w)}><Icon name="eye" /> Visualizar</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        open={!!viewing}
        onClose={() => setViewing(null)}
        title="Visualizar advertência"
        footer={<button className="btn btn-primary" onClick={() => setViewing(null)}>Fechar</button>}
      >
        <div className="grid-2">
          <div><div className="text-subtle">Residente</div><div className="font-semibold">{viewing?.residentName}</div></div>
          <div><div className="text-subtle">Data</div><div className="font-semibold">{viewing && new Date(viewing.date).toLocaleDateString("pt-BR")}</div></div>
          <div><div className="text-subtle">Gravidade</div><Badge kind={viewing?.level === "Grave" ? "danger" : viewing?.level === "Média" ? "warning" : "default"}>{viewing?.level}</Badge></div>
          <div><div className="text-subtle">Detectado por</div><div className="font-semibold">{viewing?.supervisor}</div></div>
        </div>
        <div className="field">
          <label className="label">Motivo</label>
          <div>{viewing?.reason}</div>
        </div>
        <div className="field">
          <label className="label">Descrição</label>
          <div className="text-muted">{viewing?.description}</div>
        </div>
        <Badge kind="success">Marcada como lida</Badge>
      </Modal>
    </>
  );
};

Object.assign(window, { SupervisorDashboard, RollCall, ExitApproval, CleaningEval, WarningsPanel });
