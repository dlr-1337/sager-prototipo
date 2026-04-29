// Gestor (admin) views: dashboard, residentes, supervisores, quartos, relatórios
const D = window.SAGER_DATA;

const GestorDashboard = ({ onNav, onToast }) => {
  const totalResidents = D.residents.length;
  const minors = D.residents.filter(r => r.minor).length;
  const totalRooms = D.rooms.length;
  const pendingExits = D.exitRequests.filter(e => e.status === "Pendente").length;
  const avgScore = (D.residents.reduce((s, r) => s + r.score, 0) / D.residents.length).toFixed(1);

  return (
    <>
      <div className="stats-grid">
        <Stat label="Residentes ativos" value={totalResidents} trend={`${minors} menores de idade`} />
        <Stat label="Quartos ocupados" value={`${totalRooms}/${totalRooms}`} trend="100% de ocupação" />
        <Stat label="Saídas pendentes" value={pendingExits} trend="Requer aprovação" trendDir="down" />
        <Stat label="Média de organização" value={avgScore} trend="+0.3 esta semana" />
      </div>

      <div className="card">
        <div className="card-header"><h3 className="card-title">Atalhos</h3></div>
        <div className="card-body" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10 }}>
          <button className="btn btn-outline btn-block" onClick={() => onNav("residents")}><Icon name="users" /> Gerenciar residentes</button>
          <button className="btn btn-outline btn-block" onClick={() => onNav("supervisors")}><Icon name="user" /> Gerenciar supervisores</button>
          <button className="btn btn-outline btn-block" onClick={() => onNav("rooms")}><Icon name="bed" /> Gerenciar quartos</button>
          <button className="btn btn-outline btn-block" onClick={() => onNav("reports")}><Icon name="chart" /> Gerar relatórios</button>
        </div>
      </div>
    </>
  );
};

const GestorResidents = ({ onToast }) => {
  const [search, setSearch] = React.useState("");
  const [editing, setEditing] = React.useState(null);
  const filtered = D.residents.filter(r =>
    r.name.toLowerCase().includes(search.toLowerCase()) ||
    r.room.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <div className="toolbar">
        <input className="search-input" placeholder="Buscar por nome ou quarto..." value={search} onChange={e => setSearch(e.target.value)} />
        <button className="btn btn-outline"><Icon name="filter" /> Filtros</button>
        <button className="btn btn-primary" onClick={() => setEditing({ new: true })}><Icon name="plus" /> Novo residente</button>
      </div>

      <div className="card">
        <table className="table">
          <thead>
            <tr><th>Residente</th><th>Quarto</th><th>Curso</th><th>Idade</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>
            {filtered.map(r => (
              <tr key={r.id}>
                <td>
                  <div className="flex items-center gap-3">
                    <Avatar initials={r.photo} />
                    <div>
                      <div className="font-semibold">{r.name}</div>
                      <div className="text-subtle" style={{ fontSize: 13 }}>{r.email}</div>
                    </div>
                  </div>
                </td>
                <td data-label="Quarto">{r.room}</td>
                <td data-label="Curso">{r.course} · {r.year}</td>
                <td data-label="Idade">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{r.age}</span>
                    <Badge kind={r.minor ? "warning" : "default"}>{r.minor ? "Menor de idade" : "Maior de idade"}</Badge>
                  </div>
                </td>
                <td data-label="Status"><StatusBadge status={r.status} /></td>
                <td>
                  <div className="flex gap-2">
                    <button className="btn btn-ghost btn-sm" onClick={() => setEditing(r)}><Icon name="edit" /></button>
                    <button className="btn btn-ghost btn-sm"><Icon name="eye" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={editing?.new ? "Cadastrar novo residente" : `Editar ${editing?.name || ""}`}
        maxWidth={680}
        footer={
          <>
            <button className="btn btn-outline" onClick={() => setEditing(null)}>Cancelar</button>
            <button className="btn btn-primary" onClick={() => { setEditing(null); onToast("Residente salvo com sucesso"); }}>Salvar</button>
          </>
        }
      >
        <div className="grid-2">
          <div className="field"><label className="label">Nome completo</label><input className="input" defaultValue={editing?.name} placeholder="Ex.: Maria Silva" /></div>
          <div className="field"><label className="label">CPF</label><input className="input" placeholder="000.000.000-00" /></div>
          <div className="field"><label className="label">Data de nascimento</label><input className="input" type="date" /></div>
          <div className="field"><label className="label">Quarto</label>
            <select className="select" defaultValue={editing?.room}>
              {D.rooms.map(rm => <option key={rm.id}>{rm.number}</option>)}
            </select>
          </div>
          <div className="field"><label className="label">Curso</label><input className="input" defaultValue={editing?.course} /></div>
          <div className="field"><label className="label">Ano</label><input className="input" defaultValue={editing?.year} /></div>
          <div className="field"><label className="label">E-mail</label><input className="input" defaultValue={editing?.email} type="email" /></div>
          <div className="field"><label className="label">Telefone</label><input className="input" defaultValue={editing?.phone} /></div>
        </div>
        <div className="field"><label className="label">Responsável (se menor)</label><input className="input" defaultValue={editing?.responsible} /></div>
        <div className="field">
          <label className="label">Informações médicas</label>
          <textarea className="textarea" defaultValue={editing?.medical} placeholder="Alergias, medicamentos, observações..."></textarea>
          <span className="help">Dado sensível — tratado conforme LGPD.</span>
        </div>
      </Modal>
    </>
  );
};

const GestorSupervisors = ({ onToast }) => {
  const [editing, setEditing] = React.useState(null);
  return (
    <>
      <div className="toolbar">
        <input className="search-input" placeholder="Buscar supervisor..." />
        <button className="btn btn-primary" onClick={() => setEditing({ new: true })}><Icon name="plus" /> Novo supervisor</button>
      </div>
      <div className="card">
        <table className="table">
          <thead><tr><th>Nome</th><th>E-mail</th><th>Telefone</th><th>Turno</th><th>Desde</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {D.supervisors.map(s => (
              <tr key={s.id}>
                <td>
                  <div className="flex items-center gap-3">
                    <Avatar initials={s.name.split(" ").map(n => n[0]).slice(0, 2).join("")} color="var(--blue-50)" textColor="var(--blue-600)" />
                    <span className="font-semibold">{s.name}</span>
                  </div>
                </td>
                <td data-label="E-mail" className="text-muted">{s.email}</td>
                <td data-label="Telefone">{s.phone}</td>
                <td data-label="Turno"><Badge kind={s.shift === "Noturno" ? "info" : "default"}>{s.shift}</Badge></td>
                <td data-label="Desde">{new Date(s.since).toLocaleDateString("pt-BR")}</td>
                <td data-label="Status">{s.active ? <Badge kind="success" dot>Ativo</Badge> : <Badge>Inativo</Badge>}</td>
                <td><button className="btn btn-ghost btn-sm" onClick={() => setEditing(s)}><Icon name="edit" /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={editing?.new ? "Cadastrar supervisor" : `Editar ${editing?.name || ""}`}
        footer={
          <>
            <button className="btn btn-outline" onClick={() => setEditing(null)}>Cancelar</button>
            <button className="btn btn-primary" onClick={() => { setEditing(null); onToast("Supervisor salvo"); }}>Salvar</button>
          </>
        }
      >
        <div className="grid-2">
          <div className="field"><label className="label">Nome completo</label><input className="input" defaultValue={editing?.name} /></div>
          <div className="field"><label className="label">CPF</label><input className="input" /></div>
          <div className="field"><label className="label">E-mail institucional</label><input className="input" defaultValue={editing?.email} type="email" /></div>
          <div className="field"><label className="label">Telefone</label><input className="input" defaultValue={editing?.phone} /></div>
          <div className="field">
            <label className="label">Turno</label>
            <select className="select" defaultValue={editing?.shift}>
              <option>Diurno</option><option>Noturno</option><option>Integral</option>
            </select>
          </div>
          <div className="field">
            <label className="label">Status</label>
            <select className="select" defaultValue={editing?.active ? "Ativo" : "Inativo"}><option>Ativo</option><option>Inativo</option></select>
          </div>
        </div>
      </Modal>
    </>
  );
};

const GestorRooms = ({ onToast }) => {
  const [editing, setEditing] = React.useState(null);
  return (
    <>
      <div className="toolbar">
        <input className="search-input" placeholder="Buscar quarto..." />
        <select className="select" style={{ width: 180 }}><option>Todos os blocos</option>{(D.blocks || []).map(b => <option key={b.id}>{b.label}</option>)}</select>
        <button className="btn btn-primary" onClick={() => setEditing({ new: true })}><Icon name="plus" /> Novo quarto</button>
      </div>
      <div className="card">
        <table className="table">
          <thead><tr><th>Quarto</th><th>Bloco</th><th>Andar</th><th>Capacidade</th><th>Ocupação</th><th></th></tr></thead>
          <tbody>
            {D.rooms.map(rm => (
              <tr key={rm.id}>
                <td className="font-semibold">{rm.number}</td>
                <td data-label="Bloco">{rm.block}</td>
                <td data-label="Andar">{rm.floor}</td>
                <td data-label="Capacidade">{rm.capacity} camas</td>
                <td data-label="Ocupação">{rm.occupants}/{rm.capacity}</td>
                <td><button className="btn btn-ghost btn-sm" onClick={() => setEditing(rm)}><Icon name="edit" /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={editing?.new ? "Cadastrar quarto" : `Editar ${editing?.number || ""}`}
        footer={
          <>
            <button className="btn btn-outline" onClick={() => setEditing(null)}>Cancelar</button>
            <button className="btn btn-primary" onClick={() => { setEditing(null); onToast("Quarto salvo"); }}>Salvar</button>
          </>
        }
      >
        <div className="grid-2">
          <div className="field"><label className="label">Número</label><input className="input" defaultValue={editing?.number} placeholder="Ex.: A-101" /></div>
          <div className="field">
            <label className="label">Bloco</label>
            <select className="select" defaultValue={editing?.block}>{(D.blocks || []).map(b => <option key={b.id} value={b.id}>{b.label}</option>)}</select>
          </div>
          <div className="field"><label className="label">Andar</label><input className="input" defaultValue={editing?.floor} /></div>
          <div className="field"><label className="label">Capacidade</label><input className="input" type="number" defaultValue={editing?.capacity || 4} /></div>
        </div>
      </Modal>
    </>
  );
};

const GestorReports = ({ onToast }) => {
  const [type, setType] = React.useState("presenca");
  const reports = [
    { id: "presenca", title: "Relatório de Presença", desc: "Chamadas noturnas e ausências por período", icon: "moon" },
    { id: "limpeza", title: "Relatório de Limpeza", desc: "Avaliações de organização e ranking", icon: "sparkles" },
    { id: "saidas", title: "Relatório de Saídas", desc: "Solicitações, aprovações e rejeições", icon: "door" },
  ];
  return (
    <>
      <div className="grid-3 mb-5">
        {reports.map(r => (
          <button
            key={r.id}
            onClick={() => setType(r.id)}
            className="card"
            style={{ padding: "var(--space-5)", textAlign: "left", cursor: "pointer", borderColor: type === r.id ? "var(--primary)" : "var(--border)", borderWidth: 2, background: type === r.id ? "var(--primary-soft)" : "var(--bg-card)" }}
          >
            <div style={{ width: 44, height: 44, borderRadius: 10, background: type === r.id ? "var(--primary)" : "var(--primary-soft)", color: type === r.id ? "white" : "var(--primary)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 10 }}>
              <Icon name={r.icon} className="ico ico-lg" />
            </div>
            <div className="font-semibold" style={{ fontSize: "var(--font-lg)" }}>{r.title}</div>
            <div className="text-muted" style={{ fontSize: 13, marginTop: 2 }}>{r.desc}</div>
          </button>
        ))}
      </div>

      <div className="card">
        <div className="card-header"><h3 className="card-title">Parâmetros do relatório</h3></div>
        <div className="card-body">
          <div className="grid-3 mb-4">
            <div className="field"><label className="label">Data inicial</label><input className="input" type="date" defaultValue="2026-04-01" /></div>
            <div className="field"><label className="label">Data final</label><input className="input" type="date" defaultValue="2026-04-26" /></div>
            <div className="field">
              <label className="label">Formato</label>
              <select className="select"><option>PDF</option><option>Excel (XLSX)</option><option>CSV</option></select>
            </div>
          </div>
          <div className="grid-2 mb-4">
            <div className="field">
              <label className="label">Filtrar por bloco</label>
              <select className="select"><option>Todos</option>{(D.blocks || []).map(b => <option key={b.id}>{b.label}</option>)}</select>
            </div>
            <div className="field">
              <label className="label">Agrupar por</label>
              <select className="select"><option>Residente</option><option>Quarto</option><option>Bloco</option><option>Data</option></select>
            </div>
          </div>
          <div className="flex gap-3">
            <button className="btn btn-primary" onClick={() => onToast("Relatório gerado e baixado")}>
              <Icon name="download" /> Gerar relatório
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

Object.assign(window, { GestorDashboard, GestorResidents, GestorSupervisors, GestorRooms, GestorReports });
