// Supervisor views: dashboard, chamada noturna por blocos, avaliar limpeza, aprovar saídas, advertências (notificar), notificações
const SD = window.SAGER_DATA;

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
                  <div className="notif-meta">Hoje, 20:44 · Saída longa (final de semana)</div>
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
  const [openBlocks, setOpenBlocks] = React.useState(() => {
    const o = {};
    (SD.blocks || []).forEach(b => { o[b.id] = true; });
    return o;
  });
  const set = (id, s) => setStatuses(prev => ({ ...prev, [id]: s }));
  const total = SD.rollCallToday.length;
  const filled = Object.values(statuses).filter(Boolean).length;

  // Agrupar por bloco
  const byBlock = (SD.blocks || []).map(b => ({
    block: b,
    residents: SD.rollCallToday.filter(r => r.block === b.id),
  })).filter(g => g.residents.length > 0);

  const blockStats = (residents) => {
    const presente = residents.filter(r => statuses[r.residentId] === "presente").length;
    const justif = residents.filter(r => statuses[r.residentId] === "justificado").length;
    const ausente = residents.filter(r => statuses[r.residentId] === "ausente").length;
    const pend = residents.length - (presente + justif + ausente);
    return { presente, justif, ausente, pend, total: residents.length };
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
            <div className="text-muted">{filled} de {total} marcados</div>
            <button className="btn btn-primary btn-lg" onClick={() => onToast("Chamada registrada com sucesso")}><Icon name="check" /> Confirmar chamada</button>
          </div>
        </div>
      </div>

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
                <span className="block-stat block-stat-just" title="Justificados">{stats.justif}</span>
                <span className="block-stat block-stat-aus" title="Ausentes">{stats.ausente}</span>
                <span className="block-stat block-stat-pend" title="Pendentes">{stats.pend}</span>
                <Icon name="chevronRight" className="ico" style={{ transform: isOpen ? "rotate(90deg)" : "rotate(0)", transition: "transform 0.15s" }} />
              </div>
            </button>
            {isOpen && (
              <div className="block-body">
                {residents.map(r => {
                  const cur = statuses[r.residentId];
                  return (
                    <div key={r.residentId} className="rollcall-row">
                      <Avatar initials={r.name.split(" ").map(n => n[0]).slice(0, 2).join("")} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div className="font-semibold" style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.name}</div>
                        <div className="text-subtle" style={{ fontSize: 13 }}>Quarto {r.room}</div>
                      </div>
                      <div className="rollcall-actions">
                        <button className={`presence-btn present ${cur === "presente" ? "active" : ""}`} onClick={() => set(r.residentId, "presente")}>Presente</button>
                        <button className={`presence-btn justified ${cur === "justificado" ? "active" : ""}`} onClick={() => set(r.residentId, "justificado")}>Justificado</button>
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
  const [tab, setTab] = React.useState("pendentes");
  const [rejecting, setRejecting] = React.useState(null);

  const filter = {
    pendentes: r => r.status === "Pendente",
    historico: r => r.status !== "Pendente",
  };

  const approve = (id) => {
    setRequests(rs => rs.map(r => r.id === id ? { ...r, status: "Aprovada" } : r));
    onToast("Saída aprovada — residente notificado");
  };
  const reject = (id, reason) => {
    setRequests(rs => rs.map(r => r.id === id ? { ...r, status: "Rejeitada", reasonReject: reason } : r));
    setRejecting(null);
    onToast("Saída rejeitada — residente notificado");
  };

  return (
    <>
      <div className="section-tabs">
        <button className={`section-tab ${tab === "pendentes" ? "active" : ""}`} onClick={() => setTab("pendentes")}>
          Pendentes ({requests.filter(filter.pendentes).length})
        </button>
        <button className={`section-tab ${tab === "historico" ? "active" : ""}`} onClick={() => setTab("historico")}>Histórico</button>
      </div>

      <div className="flex flex-col gap-3">
        {requests.filter(filter[tab]).map(r => (
          <div key={r.id} className="card">
            <div className="card-body">
              <div className="flex items-center gap-4 mb-3">
                <Avatar initials={r.residentName.split(" ").map(n => n[0]).slice(0, 2).join("")} />
                <div style={{ flex: 1 }}>
                  <div className="font-semibold" style={{ fontSize: "var(--font-lg)" }}>{r.residentName}</div>
                  <div className="text-muted">Quarto {r.room} · Solicitado em {r.created}</div>
                </div>
                <Badge kind={r.type === "Longa" ? "info" : "default"}>{r.type}</Badge>
                <StatusBadge status={r.status} />
              </div>
              <div className="grid-3 mb-3">
                <div><div className="text-subtle" style={{ fontSize: 12, fontWeight: 600 }}>SAÍDA</div><div className="font-semibold">{r.out}</div></div>
                <div><div className="text-subtle" style={{ fontSize: 12, fontWeight: 600 }}>RETORNO PREVISTO</div><div className="font-semibold">{r.back}</div></div>
                <div><div className="text-subtle" style={{ fontSize: 12, fontWeight: 600 }}>RESPONSÁVEL</div><div className="font-semibold">{r.responsibleConfirmed ? <Badge kind="success">Confirmado</Badge> : <Badge kind="warning">Pendente</Badge>}</div></div>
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
                  <button className="btn btn-ghost"><Icon name="phone" /> Contatar responsável</button>
                </div>
              )}
              {r.decidedBy && <div className="text-subtle" style={{ fontSize: 13 }}>Decidido por {r.decidedBy} em {r.decidedAt}</div>}
            </div>
          </div>
        ))}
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
  const [scores, setScores] = React.useState({ organization: 0, hygiene: 0, beds: 0 });
  const [note, setNote] = React.useState("");

  const total = ((scores.organization + scores.hygiene + scores.beds) / 3).toFixed(1);
  const setScore = (key, v) => setScores(s => ({ ...s, [key]: v }));

  return (
    <>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.5fr", gap: "var(--space-5)" }}>
        <div className="card">
          <div className="card-header"><h3 className="card-title">Selecione um quarto</h3></div>
          <div style={{ maxHeight: 600, overflowY: "auto" }}>
            {SD.rooms.map(rm => (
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

      <div className="toolbar">
        <input className="search-input" placeholder="Buscar por residente..." />
        <select className="select" style={{ width: 180 }}>
          <option>Todos os blocos</option>
          {(SD.blocks || []).map(b => <option key={b.id}>{b.label}</option>)}
        </select>
        <select className="select" style={{ width: 160 }}><option>Todas as gravidades</option><option>Leve</option><option>Média</option><option>Grave</option></select>
      </div>

      <div className="card">
        <table className="table">
          <thead><tr><th>Residente</th><th>Data</th><th>Motivo</th><th>Gravidade sugerida</th><th>Detectado por</th></tr></thead>
          <tbody>
            {SD.warnings.map(w => (
              <tr key={w.id}>
                <td className="font-semibold">{w.residentName}</td>
                <td data-label="Data">{new Date(w.date).toLocaleDateString("pt-BR")}</td>
                <td data-label="Motivo">{w.reason}</td>
                <td data-label="Gravidade"><Badge kind={w.level === "Grave" ? "danger" : w.level === "Média" ? "warning" : "default"}>{w.level}</Badge></td>
                <td data-label="Detectado por" className="text-muted">{w.supervisor}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
};

Object.assign(window, { SupervisorDashboard, RollCall, ExitApproval, CleaningEval, WarningsPanel });
