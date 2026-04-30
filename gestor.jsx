// Gestor (admin) views: dashboard, residentes, supervisores, quartos, relatórios
const D = window.SAGER_DATA;
const textMatch = (value, query) => String(value || "").toLowerCase().includes(String(query || "").toLowerCase());
const uniqueValues = (items, key) => [...new Set(items.map(item => item[key]).filter(Boolean))];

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
  const [block, setBlock] = React.useState("Todos");
  const [course, setCourse] = React.useState("Todos");
  const [status, setStatus] = React.useState("Todos");
  const [ageGroup, setAgeGroup] = React.useState("Todos");
  const [editing, setEditing] = React.useState(null);
  const courses = uniqueValues(D.residents, "course");
  const statuses = uniqueValues(D.residents, "status");
  const filtered = D.residents.filter(r =>
    (textMatch(r.name, search) || textMatch(r.room, search) || textMatch(r.email, search)) &&
    (block === "Todos" || r.block === block) &&
    (course === "Todos" || r.course === course) &&
    (status === "Todos" || r.status === status) &&
    (ageGroup === "Todos" || (ageGroup === "Menores" ? r.minor : !r.minor))
  );
  const resetFilters = () => {
    setSearch("");
    setBlock("Todos");
    setCourse("Todos");
    setStatus("Todos");
    setAgeGroup("Todos");
  };

  return (
    <>
      <div className="page-actions">
        <button className="btn btn-primary" onClick={() => setEditing({ new: true })}><Icon name="plus" /> Novo residente</button>
      </div>
      <FilterPanel resultText={`${filtered.length} de ${D.residents.length} residentes`} actions={<ClearFiltersButton onClick={resetFilters} />}>
        <FilterField label="Buscar" wide>
          <input className="search-input" placeholder="Nome, quarto ou e-mail..." value={search} onChange={e => setSearch(e.target.value)} />
        </FilterField>
        <FilterField label="Bloco">
          <select className="select" value={block} onChange={e => setBlock(e.target.value)}>
            <option>Todos</option>
            {(D.blocks || []).map(b => <option key={b.id} value={b.id}>{b.label}</option>)}
          </select>
        </FilterField>
        <FilterField label="Curso">
          <select className="select" value={course} onChange={e => setCourse(e.target.value)}>
            <option>Todos</option>
            {courses.map(c => <option key={c}>{c}</option>)}
          </select>
        </FilterField>
        <FilterField label="Status">
          <select className="select" value={status} onChange={e => setStatus(e.target.value)}>
            <option>Todos</option>
            {statuses.map(s => <option key={s}>{s}</option>)}
          </select>
        </FilterField>
        <FilterField label="Faixa etária">
          <select className="select" value={ageGroup} onChange={e => setAgeGroup(e.target.value)}>
            <option>Todos</option>
            <option>Menores</option>
            <option>Maiores</option>
          </select>
        </FilterField>
      </FilterPanel>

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
  const [supervisors, setSupervisors] = React.useState(D.supervisors);
  const [search, setSearch] = React.useState("");
  const [shift, setShift] = React.useState("Todos");
  const [status, setStatus] = React.useState("Todos");
  const [editing, setEditing] = React.useState(null);
  const filtered = supervisors.filter(s =>
    (textMatch(s.name, search) || textMatch(s.email, search) || textMatch(s.phone, search)) &&
    (shift === "Todos" || s.shift === shift) &&
    (status === "Todos" || (status === "Ativo" ? s.active : !s.active))
  );
  const resetFilters = () => {
    setSearch("");
    setShift("Todos");
    setStatus("Todos");
  };
  const removeSupervisor = (supervisor) => {
    if (!window.confirm(`Remover ${supervisor.name} da lista de supervisores?`)) return;
    setSupervisors(items => items.filter(item => item.id !== supervisor.id));
    onToast("Supervisor removido");
  };

  return (
    <>
      <div className="page-actions">
        <button className="btn btn-primary" onClick={() => setEditing({ new: true })}><Icon name="plus" /> Novo supervisor</button>
      </div>
      <FilterPanel resultText={`${filtered.length} de ${supervisors.length} supervisores`} actions={<ClearFiltersButton onClick={resetFilters} />}>
        <FilterField label="Buscar" wide>
          <input className="search-input" placeholder="Nome, e-mail ou telefone..." value={search} onChange={e => setSearch(e.target.value)} />
        </FilterField>
        <FilterField label="Turno">
          <select className="select" value={shift} onChange={e => setShift(e.target.value)}>
            <option>Todos</option>
            <option>Diurno</option>
            <option>Noturno</option>
            <option>Integral</option>
          </select>
        </FilterField>
        <FilterField label="Status">
          <select className="select" value={status} onChange={e => setStatus(e.target.value)}>
            <option>Todos</option>
            <option>Ativo</option>
            <option>Inativo</option>
          </select>
        </FilterField>
      </FilterPanel>
      <div className="card">
        <table className="table">
          <thead><tr><th>Nome</th><th>E-mail</th><th>Telefone</th><th>Turno</th><th>Desde</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {filtered.map(s => (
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
                <td>
                  <div className="flex gap-2">
                    <button className="btn btn-ghost btn-sm" onClick={() => setEditing(s)} title="Editar supervisor"><Icon name="edit" /></button>
                    <button className="btn btn-ghost btn-sm" onClick={() => removeSupervisor(s)} title="Remover supervisor"><Icon name="trash" /></button>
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
  const [search, setSearch] = React.useState("");
  const [block, setBlock] = React.useState("Todos");
  const [floor, setFloor] = React.useState("Todos");
  const [occupancy, setOccupancy] = React.useState("Todos");
  const [editing, setEditing] = React.useState(null);
  const floors = uniqueValues(D.rooms, "floor");
  const filtered = D.rooms.filter(rm =>
    (textMatch(rm.number, search) || textMatch(rm.block, search) || textMatch(rm.floor, search)) &&
    (block === "Todos" || rm.block === block) &&
    (floor === "Todos" || rm.floor === floor) &&
    (occupancy === "Todos" ||
      (occupancy === "Com vagas" ? rm.occupants < rm.capacity : rm.occupants >= rm.capacity))
  );
  const resetFilters = () => {
    setSearch("");
    setBlock("Todos");
    setFloor("Todos");
    setOccupancy("Todos");
  };

  return (
    <>
      <div className="page-actions">
        <button className="btn btn-primary" onClick={() => setEditing({ new: true })}><Icon name="plus" /> Novo quarto</button>
      </div>
      <FilterPanel resultText={`${filtered.length} de ${D.rooms.length} quartos`} actions={<ClearFiltersButton onClick={resetFilters} />}>
        <FilterField label="Buscar" wide>
          <input className="search-input" placeholder="Número, bloco ou andar..." value={search} onChange={e => setSearch(e.target.value)} />
        </FilterField>
        <FilterField label="Bloco">
          <select className="select" value={block} onChange={e => setBlock(e.target.value)}><option>Todos</option>{(D.blocks || []).map(b => <option key={b.id} value={b.id}>{b.label}</option>)}</select>
        </FilterField>
        <FilterField label="Andar">
          <select className="select" value={floor} onChange={e => setFloor(e.target.value)}><option>Todos</option>{floors.map(f => <option key={f}>{f}</option>)}</select>
        </FilterField>
        <FilterField label="Ocupação">
          <select className="select" value={occupancy} onChange={e => setOccupancy(e.target.value)}><option>Todos</option><option>Com vagas</option><option>Lotados</option></select>
        </FilterField>
      </FilterPanel>
      <div className="card">
        <table className="table">
          <thead><tr><th>Quarto</th><th>Bloco</th><th>Andar</th><th>Capacidade</th><th>Ocupação</th><th></th></tr></thead>
          <tbody>
            {filtered.map(rm => (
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
  const [startDate, setStartDate] = React.useState("2026-04-01");
  const [endDate, setEndDate] = React.useState("2026-04-26");
  const [format, setFormat] = React.useState("PDF");
  const [block, setBlock] = React.useState("Todos");
  const [groupBy, setGroupBy] = React.useState("Residente");
  const reports = [
    { id: "presenca", title: "Relatório de Presença", desc: "Chamadas noturnas e ausências por período", icon: "moon" },
    { id: "limpeza", title: "Relatório de Limpeza", desc: "Avaliações de organização e ranking", icon: "sparkles" },
    { id: "saidas", title: "Relatório de Saídas", desc: "Solicitações, aprovações e rejeições", icon: "door" },
  ];
  const activeReport = reports.find(r => r.id === type);
  const resetFilters = () => {
    setStartDate("2026-04-01");
    setEndDate("2026-04-26");
    setFormat("PDF");
    setBlock("Todos");
    setGroupBy("Residente");
  };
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

      <FilterPanel title="Parâmetros do relatório" resultText={activeReport?.title} actions={<ClearFiltersButton onClick={resetFilters} />}>
        <FilterField label="Data inicial">
          <input className="input" type="date" value={startDate} onChange={e => setStartDate(e.target.value)} />
        </FilterField>
        <FilterField label="Data final">
          <input className="input" type="date" value={endDate} onChange={e => setEndDate(e.target.value)} />
        </FilterField>
        <FilterField label="Formato">
          <select className="select" value={format} onChange={e => setFormat(e.target.value)}><option>PDF</option><option>Excel (XLSX)</option><option>CSV</option></select>
        </FilterField>
        <FilterField label="Bloco">
          <select className="select" value={block} onChange={e => setBlock(e.target.value)}><option>Todos</option>{(D.blocks || []).map(b => <option key={b.id}>{b.label}</option>)}</select>
        </FilterField>
        <FilterField label="Agrupar por">
          <select className="select" value={groupBy} onChange={e => setGroupBy(e.target.value)}><option>Residente</option><option>Quarto</option><option>Bloco</option><option>Data</option></select>
        </FilterField>
      </FilterPanel>
      <div className="page-actions">
        <button className="btn btn-primary" onClick={() => onToast("Relatório gerado e baixado")}>
          <Icon name="download" /> Gerar relatório
        </button>
      </div>
    </>
  );
};

Object.assign(window, { GestorDashboard, GestorResidents, GestorSupervisors, GestorRooms, GestorReports });
