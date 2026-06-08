import React, { useEffect, useMemo, useState } from "react";
import {
  User,
  Phone,
  MapPin,
  Wrench,
  DollarSign,
  Users,
  Calendar,
  ClipboardList,
  Truck,
  Building2,
  MessageCircle,
  Settings,
  Lock,
  Send,
  Edit,
  Trash2,
  XCircle,
  Save,
} from "lucide-react";
import "./index.css";

const DEFAULT_USERS = {
  colaborador: {
    label: "Colaborador",
    role: "colaborador",
    password: "ads123",
    nickname: "Colaborador",
  },
  gerencia: {
    label: "Gerência",
    role: "gerencia",
    password: "ger123",
    nickname: "Gerência",
  },
  direcao: {
    label: "Direção",
    role: "direcao",
    password: "dir123",
    nickname: "Direção",
  },
  frota: {
    label: "Controle de Frota",
    role: "frota",
    password: "frota123",
    nickname: "Frota",
  },
  facilities: {
    label: "Facilities",
    role: "facilities",
    password: "fac123",
    nickname: "Facilities",
  },
};

const initialService = {
  client: "",
  phone: "",
  address: "",
  niche: "Marido de aluguel",
  service: "",
  responsible: "",
  budget: "",
  costs: "",
  productionCost: "",
  executionCost: "",
  people: "",
  start: "",
  end: "",
  stage: "Novo orçamento",
  notes: "",
};

const initialFleet = {
  vehicle: "",
  plate: "",
  driver: "",
  km: "",
  nextPreventiveKm: "",
  maintenanceType: "Preventiva",
  service: "",
  cost: "",
  checklist: "",
  notes: "",
};

const initialFacilities = {
  location: "",
  type: "Manutenção predial",
  responsible: "",
  task: "",
  priority: "Normal",
  status: "Pendente",
  checklist: "",
  notes: "",
};

const initialMessage = {
  to: "",
  subject: "",
  message: "",
};

function loadData(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

function App() {
  const [users, setUsers] = useState(() => loadData("ads_users", DEFAULT_USERS));

  const [session, setSession] = useState(null);
  const [loginType, setLoginType] = useState("colaborador");
  const [password, setPassword] = useState("");
  const [view, setView] = useState("operacional");

  const [services, setServices] = useState(() => loadData("ads_services", []));
  const [serviceForm, setServiceForm] = useState(initialService);
  const [editingServiceId, setEditingServiceId] = useState(null);
  const [searchService, setSearchService] = useState("");

  const [fleet, setFleet] = useState(() => loadData("ads_fleet", []));
  const [fleetForm, setFleetForm] = useState(initialFleet);

  const [facilities, setFacilities] = useState(() => loadData("ads_facilities", []));
  const [facilitiesForm, setFacilitiesForm] = useState(initialFacilities);

  const [messages, setMessages] = useState(() => loadData("ads_messages", []));
  const [messageForm, setMessageForm] = useState(initialMessage);

  const [profileForm, setProfileForm] = useState({
    label: "",
    nickname: "",
    password: "",
  });

  useEffect(() => localStorage.setItem("ads_users", JSON.stringify(users)), [users]);
  useEffect(() => localStorage.setItem("ads_services", JSON.stringify(services)), [services]);
  useEffect(() => localStorage.setItem("ads_fleet", JSON.stringify(fleet)), [fleet]);
  useEffect(() => localStorage.setItem("ads_facilities", JSON.stringify(facilities)), [facilities]);
  useEffect(() => localStorage.setItem("ads_messages", JSON.stringify(messages)), [messages]);

  const canSeeCosts = session?.role === "gerencia" || session?.role === "direcao";
  const canSeeProfit = session?.role === "direcao";
  const canManage = session?.role === "gerencia" || session?.role === "direcao";

  function login(e) {
    e.preventDefault();

    const selectedUser = users[loginType];

    if (password !== selectedUser.password) {
      alert("Senha incorreta");
      return;
    }

    setSession(selectedUser);
    setProfileForm({
      label: selectedUser.label,
      nickname: selectedUser.nickname || "",
      password: selectedUser.password,
    });

    setPassword("");

    if (selectedUser.role === "frota") setView("frota");
    else if (selectedUser.role === "facilities") setView("facilities");
    else setView("operacional");
  }

  function logout() {
    setSession(null);
    setView("operacional");
  }

  function saveProfile(e) {
    e.preventDefault();

    const updatedUser = {
      ...session,
      label: profileForm.label,
      nickname: profileForm.nickname,
      password: profileForm.password,
    };

    setUsers({
      ...users,
      [session.role]: updatedUser,
    });

    setSession(updatedUser);

    alert("Perfil atualizado com sucesso.");
  }

  function saveService(e) {
    e.preventDefault();

    const formatted = {
      ...serviceForm,
      budget: Number(serviceForm.budget || 0),
      costs: Number(serviceForm.costs || 0),
      productionCost: Number(serviceForm.productionCost || 0),
      executionCost: Number(serviceForm.executionCost || 0),
      people: Number(serviceForm.people || 0),
    };

    if (editingServiceId) {
      setServices(
        services.map((item) =>
          item.id === editingServiceId ? { ...item, ...formatted } : item
        )
      );

      setEditingServiceId(null);
      setServiceForm(initialService);
      return;
    }

    setServices([
      ...services,
      {
        ...formatted,
        id: Date.now(),
        cancelled: false,
        cancelReason: "",
        createdAt: new Date().toLocaleString("pt-BR"),
      },
    ]);

    setServiceForm(initialService);
  }

  function editService(service) {
    setServiceForm(service);
    setEditingServiceId(service.id);
    setView("operacional");
  }

  function updateStage(id, stage) {
    setServices(
      services.map((service) =>
        service.id === id ? { ...service, stage } : service
      )
    );
  }

  function cancelService(id) {
    const reason = prompt("Digite a justificativa do cancelamento:");

    if (!reason) {
      alert("O cancelamento precisa de justificativa.");
      return;
    }

    setServices(
      services.map((service) =>
        service.id === id
          ? {
              ...service,
              stage: "Cancelado",
              cancelled: true,
              cancelReason: reason,
            }
          : service
      )
    );
  }

  function deleteService(id) {
    if (session.role !== "direcao") {
      alert("Somente a Direção pode excluir definitivamente.");
      return;
    }

    if (window.confirm("Deseja excluir este serviço definitivamente?")) {
      setServices(services.filter((service) => service.id !== id));
    }
  }

  function saveFleet(e) {
    e.preventDefault();

    setFleet([
      ...fleet,
      {
        ...fleetForm,
        id: Date.now(),
        km: Number(fleetForm.km || 0),
        nextPreventiveKm: Number(fleetForm.nextPreventiveKm || 0),
        cost: Number(fleetForm.cost || 0),
        createdAt: new Date().toLocaleString("pt-BR"),
      },
    ]);

    setFleetForm(initialFleet);
  }

  function saveFacilities(e) {
    e.preventDefault();

    setFacilities([
      ...facilities,
      {
        ...facilitiesForm,
        id: Date.now(),
        createdAt: new Date().toLocaleString("pt-BR"),
      },
    ]);

    setFacilitiesForm(initialFacilities);
  }

  function saveMessage(e) {
    e.preventDefault();

    if (!messageForm.message.trim()) {
      alert("Digite uma mensagem.");
      return;
    }

    setMessages([
      ...messages,
      {
        ...messageForm,
        id: Date.now(),
        from: session.label,
        fromRole: session.role,
        createdAt: new Date().toLocaleString("pt-BR"),
      },
    ]);

    setMessageForm(initialMessage);
  }

  const totals = useMemo(() => {
    const budget = services.reduce((sum, item) => sum + item.budget, 0);
    const costs = services.reduce(
      (sum, item) =>
        sum + item.costs + item.productionCost + item.executionCost,
      0
    );

    return {
      total: services.length,
      budget,
      costs,
      profit: budget - costs,
      people: services.reduce((sum, item) => sum + item.people, 0),
      andamento: services.filter((item) => item.stage === "Em execução").length,
      finalizados: services.filter((item) => item.stage === "Finalizado").length,
      cancelados: services.filter((item) => item.stage === "Cancelado").length,
    };
  }, [services]);

  const fleetTotals = useMemo(() => {
    return {
      total: fleet.length,
      cost: fleet.reduce((sum, item) => sum + item.cost, 0),
      preventive: fleet.filter((item) => item.maintenanceType === "Preventiva").length,
      corrective: fleet.filter((item) => item.maintenanceType === "Corretiva").length,
    };
  }, [fleet]);

  const facilitiesTotals = useMemo(() => {
    return {
      total: facilities.length,
      pending: facilities.filter((item) => item.status === "Pendente").length,
      progress: facilities.filter((item) => item.status === "Em andamento").length,
      done: facilities.filter((item) => item.status === "Finalizado").length,
    };
  }, [facilities]);

  const filteredServices = services.filter((service) => {
    const text = `${service.client} ${service.phone} ${service.service} ${service.responsible}`.toLowerCase();
    return text.includes(searchService.toLowerCase());
  });

  if (!session) {
    return (
      <div className="app">
        <div className="login-card">
          <h1>ADS Soluções</h1>
          <p>Acesso interno do sistema</p>

          <form onSubmit={login}>
            <label>Tipo de acesso</label>
            <select value={loginType} onChange={(e) => setLoginType(e.target.value)}>
              <option value="colaborador">Colaborador</option>
              <option value="gerencia">Gerência</option>
              <option value="direcao">Direção</option>
              <option value="frota">Controle de Frota</option>
              <option value="facilities">Facilities</option>
            </select>

            <label>Senha</label>
            <input
              type="password"
              placeholder="Digite a senha"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <button type="submit">Entrar no sistema</button>
          </form>

          <p className="hint">Colaborador: ads123</p>
          <p className="hint">Gerência: ger123</p>
          <p className="hint">Direção: dir123</p>
          <p className="hint">Frota: frota123</p>
          <p className="hint">Facilities: fac123</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="header">
        <div>
          <small>Sistema interno</small>
          <h1>ADS Soluções</h1>
          <p>Serviços, frota, facilities, gestão e comunicação formal.</p>
          <span className="badge">
            Logado como: {session.nickname || session.label}
          </span>
        </div>

        <div className="header-actions">
          {(session.role === "colaborador" ||
            session.role === "gerencia" ||
            session.role === "direcao") && (
            <button onClick={() => setView("operacional")}>
              <ClipboardList size={16} /> Operacional
            </button>
          )}

          {(session.role === "gerencia" || session.role === "direcao") && (
            <button onClick={() => setView("administrativo")}>
              <Settings size={16} /> Administrativo
            </button>
          )}

          {session.role === "direcao" && (
            <>
              <button onClick={() => setView("direcao")}>
                <DollarSign size={16} /> Direção
              </button>
              <button onClick={() => setView("frota")}>
                <Truck size={16} /> Frota
              </button>
              <button onClick={() => setView("facilities")}>
                <Building2 size={16} /> Facilities
              </button>
            </>
          )}

          {session.role === "frota" && (
            <button onClick={() => setView("frota")}>
              <Truck size={16} /> Frota
            </button>
          )}

          {session.role === "facilities" && (
            <button onClick={() => setView("facilities")}>
              <Building2 size={16} /> Facilities
            </button>
          )}

          <button onClick={() => setView("mensagens")}>
            <MessageCircle size={16} /> Chat
          </button>

          <button onClick={() => setView("perfil")}>
            <User size={16} /> Perfil
          </button>

          <button className="danger" onClick={logout}>
            Sair
          </button>
        </div>
      </header>

      <section className="metrics">
        <Metric icon={<ClipboardList size={20} />} title="Total de serviços" value={totals.total} />
        <Metric icon={<Wrench size={20} />} title="Em execução" value={totals.andamento} />
        <Metric icon={<Calendar size={20} />} title="Finalizados" value={totals.finalizados} />

        {canSeeCosts && (
          <Metric
            icon={<DollarSign size={20} />}
            title="Custo total"
            value={`R$ ${totals.costs.toFixed(2)}`}
          />
        )}

        {canSeeProfit && (
          <>
            <Metric
              icon={<DollarSign size={20} />}
              title="Faturamento previsto"
              value={`R$ ${totals.budget.toFixed(2)}`}
            />
            <Metric
              icon={<DollarSign size={20} />}
              title="Lucro previsto"
              value={`R$ ${totals.profit.toFixed(2)}`}
            />
          </>
        )}
      </section>

      {view === "operacional" && (
        <section className="main-grid">
          <form className="form-card" onSubmit={saveService}>
            <h2>{editingServiceId ? "Editar serviço" : "Novo serviço"}</h2>

            <div className="form-grid">
              <Input icon={<User size={16} />} label="Cliente" name="client" form={serviceForm} setForm={setServiceForm} />
              <Input icon={<Phone size={16} />} label="Telefone" name="phone" form={serviceForm} setForm={setServiceForm} />
              <Input icon={<MapPin size={16} />} label="Endereço" name="address" form={serviceForm} setForm={setServiceForm} />
              <Input icon={<Wrench size={16} />} label="Serviço" name="service" form={serviceForm} setForm={setServiceForm} />
              <Input icon={<User size={16} />} label="Responsável técnico" name="responsible" form={serviceForm} setForm={setServiceForm} />
              <Input icon={<DollarSign size={16} />} label="Valor orçado" name="budget" type="number" form={serviceForm} setForm={setServiceForm} />
              <Input icon={<DollarSign size={16} />} label="Custos gerais" name="costs" type="number" form={serviceForm} setForm={setServiceForm} />
              <Input icon={<DollarSign size={16} />} label="Custo produção" name="productionCost" type="number" form={serviceForm} setForm={setServiceForm} />
              <Input icon={<DollarSign size={16} />} label="Custo execução" name="executionCost" type="number" form={serviceForm} setForm={setServiceForm} />
              <Input icon={<Users size={16} />} label="Funcionários envolvidos" name="people" type="number" form={serviceForm} setForm={setServiceForm} />
              <Input icon={<Calendar size={16} />} label="Início" name="start" type="date" form={serviceForm} setForm={setServiceForm} />
              <Input icon={<Calendar size={16} />} label="Fim previsto" name="end" type="date" form={serviceForm} setForm={setServiceForm} />

              <Select
                label="Nicho"
                name="niche"
                form={serviceForm}
                setForm={setServiceForm}
                options={["Marido de aluguel", "Construção e reforma", "Móveis planejados", "Industrial"]}
              />

              <Select
                label="Etapa"
                name="stage"
                form={serviceForm}
                setForm={setServiceForm}
                options={["Novo orçamento", "Em negociação", "Aprovado", "Em execução", "Finalizado"]}
              />
            </div>

            <label>Observações</label>
            <textarea
              value={serviceForm.notes}
              onChange={(e) => setServiceForm({ ...serviceForm, notes: e.target.value })}
            />

            <button type="submit">
              <Save size={16} />
              {editingServiceId ? "Salvar alteração" : "Adicionar serviço"}
            </button>

            {editingServiceId && (
              <button
                type="button"
                className="danger"
                onClick={() => {
                  setEditingServiceId(null);
                  setServiceForm(initialService);
                }}
              >
                <XCircle size={16} /> Cancelar edição
              </button>
            )}
          </form>

          <ServiceList
            session={session}
            services={filteredServices}
            canSeeCosts={canSeeCosts}
            canSeeProfit={canSeeProfit}
            canManage={canManage}
            updateStage={updateStage}
            cancelService={cancelService}
            editService={editService}
            deleteService={deleteService}
            searchService={searchService}
            setSearchService={setSearchService}
          />
        </section>
      )}

      {view === "administrativo" && (
        <section className="dashboard">
          <Panel title="Área da Gerência">
            <p>Pessoas envolvidas: {totals.people}</p>
            <p>Serviços em andamento: {totals.andamento}</p>
            <p>Serviços finalizados: {totals.finalizados}</p>
            <p>Serviços cancelados: {totals.cancelados}</p>
            <p>Custo total: R$ {totals.costs.toFixed(2)}</p>
          </Panel>

          <ServiceList
            session={session}
            services={filteredServices}
            canSeeCosts={canSeeCosts}
            canSeeProfit={canSeeProfit}
            canManage={canManage}
            updateStage={updateStage}
            cancelService={cancelService}
            editService={editService}
            deleteService={deleteService}
            searchService={searchService}
            setSearchService={setSearchService}
          />
        </section>
      )}

      {view === "direcao" && (
        <section className="dashboard">
          <Panel title="Dashboard da Direção">
            <p>Total de serviços: {totals.total}</p>
            <p>Faturamento previsto: R$ {totals.budget.toFixed(2)}</p>
            <p>Custo total: R$ {totals.costs.toFixed(2)}</p>
            <p>Lucro previsto: R$ {totals.profit.toFixed(2)}</p>
            <p>Cancelamentos: {totals.cancelados}</p>
          </Panel>

          <Panel title="Resumo Frota">
            <p>Registros: {fleetTotals.total}</p>
            <p>Preventivas: {fleetTotals.preventive}</p>
            <p>Corretivas: {fleetTotals.corrective}</p>
            <p>Custo frota: R$ {fleetTotals.cost.toFixed(2)}</p>
          </Panel>

          <Panel title="Resumo Facilities">
            <p>Demandas: {facilitiesTotals.total}</p>
            <p>Pendentes: {facilitiesTotals.pending}</p>
            <p>Em andamento: {facilitiesTotals.progress}</p>
            <p>Finalizadas: {facilitiesTotals.done}</p>
          </Panel>

          <Panel title="Comunicação formal">
            <p>Mensagens registradas: {messages.length}</p>
          </Panel>
        </section>
      )}

      {view === "frota" && (
        <section className="main-grid">
          <form className="form-card" onSubmit={saveFleet}>
            <h2>Controle de Frota</h2>

            <div className="form-grid">
              <Input icon={<Truck size={16} />} label="Veículo" name="vehicle" form={fleetForm} setForm={setFleetForm} />
              <Input icon={<ClipboardList size={16} />} label="Placa" name="plate" form={fleetForm} setForm={setFleetForm} />
              <Input icon={<User size={16} />} label="Motorista / Responsável" name="driver" form={fleetForm} setForm={setFleetForm} />
              <Input icon={<Calendar size={16} />} label="Quilometragem atual" name="km" type="number" form={fleetForm} setForm={setFleetForm} />
              <Input icon={<Calendar size={16} />} label="Próxima preventiva em KM" name="nextPreventiveKm" type="number" form={fleetForm} setForm={setFleetForm} />
              <Input icon={<Wrench size={16} />} label="Serviço / Manutenção" name="service" form={fleetForm} setForm={setFleetForm} />
              <Input icon={<DollarSign size={16} />} label="Custo" name="cost" type="number" form={fleetForm} setForm={setFleetForm} />

              <Select
                label="Tipo de manutenção"
                name="maintenanceType"
                form={fleetForm}
                setForm={setFleetForm}
                options={["Preventiva", "Corretiva", "Checklist", "Abastecimento", "Documentação"]}
              />
            </div>

            <label>Checklist da frota</label>
            <textarea
              placeholder="Óleo, pneus, freios, luzes, documentos, limpeza..."
              value={fleetForm.checklist}
              onChange={(e) => setFleetForm({ ...fleetForm, checklist: e.target.value })}
            />

            <label>Observações</label>
            <textarea
              value={fleetForm.notes}
              onChange={(e) => setFleetForm({ ...fleetForm, notes: e.target.value })}
            />

            <button type="submit">
              <Save size={16} /> Adicionar registro da frota
            </button>
          </form>

          <Panel title="Histórico da Frota">
            {fleet.length === 0 ? (
              <p>Nenhum registro cadastrado.</p>
            ) : (
              fleet.map((item) => (
                <div className="service-item" key={item.id}>
                  <strong>{item.vehicle} - {item.plate}</strong>
                  <p>Responsável: {item.driver}</p>
                  <p>KM atual: {item.km}</p>
                  <p>Próxima preventiva: {item.nextPreventiveKm} km</p>
                  <p>Tipo: {item.maintenanceType}</p>
                  <p>Manutenção: {item.service}</p>
                  <p>Custo: R$ {item.cost.toFixed(2)}</p>
                  <p>Checklist: {item.checklist}</p>
                  <p>Observações: {item.notes}</p>
                  <span>{item.createdAt}</span>
                </div>
              ))
            )}
          </Panel>
        </section>
      )}

      {view === "facilities" && (
        <section className="main-grid">
          <form className="form-card" onSubmit={saveFacilities}>
            <h2>Facilities / Manutenção Predial</h2>

            <div className="form-grid">
              <Input icon={<Building2 size={16} />} label="Local / Setor" name="location" form={facilitiesForm} setForm={setFacilitiesForm} />
              <Input icon={<User size={16} />} label="Responsável" name="responsible" form={facilitiesForm} setForm={setFacilitiesForm} />
              <Input icon={<Wrench size={16} />} label="Tarefa" name="task" form={facilitiesForm} setForm={setFacilitiesForm} />

              <Select
                label="Tipo"
                name="type"
                form={facilitiesForm}
                setForm={setFacilitiesForm}
                options={["Manutenção predial", "Elétrica", "Hidráulica", "Limpeza", "Segurança", "Organização interna", "Estrutura física"]}
              />

              <Select
                label="Prioridade"
                name="priority"
                form={facilitiesForm}
                setForm={setFacilitiesForm}
                options={["Baixa", "Normal", "Alta", "Urgente"]}
              />

              <Select
                label="Status"
                name="status"
                form={facilitiesForm}
                setForm={setFacilitiesForm}
                options={["Pendente", "Em andamento", "Finalizado"]}
              />
            </div>

            <label>Checklist</label>
            <textarea
              placeholder="Verificar local, materiais, segurança, conclusão..."
              value={facilitiesForm.checklist}
              onChange={(e) => setFacilitiesForm({ ...facilitiesForm, checklist: e.target.value })}
            />

            <label>Observações</label>
            <textarea
              value={facilitiesForm.notes}
              onChange={(e) => setFacilitiesForm({ ...facilitiesForm, notes: e.target.value })}
            />

            <button type="submit">
              <Save size={16} /> Adicionar demanda
            </button>
          </form>

          <Panel title="Histórico Facilities">
            {facilities.length === 0 ? (
              <p>Nenhuma demanda cadastrada.</p>
            ) : (
              facilities.map((item) => (
                <div className="service-item" key={item.id}>
                  <strong>{item.location}</strong>
                  <p>Tipo: {item.type}</p>
                  <p>Tarefa: {item.task}</p>
                  <p>Responsável: {item.responsible}</p>
                  <p>Prioridade: {item.priority}</p>
                  <p>Status: {item.status}</p>
                  <p>Checklist: {item.checklist}</p>
                  <p>Observações: {item.notes}</p>
                  <span>{item.createdAt}</span>
                </div>
              ))
            )}
          </Panel>
        </section>
      )}

      {view === "mensagens" && (
        <section className="main-grid">
          <form className="form-card" onSubmit={saveMessage}>
            <h2>Chat Interno / Comunicação Formal</h2>

            <Input icon={<User size={16} />} label="Destinatário" name="to" form={messageForm} setForm={setMessageForm} />
            <Input icon={<ClipboardList size={16} />} label="Assunto" name="subject" form={messageForm} setForm={setMessageForm} />

            <label>Mensagem</label>
            <textarea
              value={messageForm.message}
              onChange={(e) => setMessageForm({ ...messageForm, message: e.target.value })}
            />

            <button type="submit">
              <Send size={16} /> Enviar mensagem
            </button>
          </form>

          <Panel title="Histórico de Comunicação">
            <div className="chat-box">
              {messages.length === 0 ? (
                <p>Nenhuma mensagem registrada.</p>
              ) : (
                messages.map((message) => (
                  <div
                    className={
                      message.fromRole === session.role
                        ? "chat-message mine"
                        : "chat-message"
                    }
                    key={message.id}
                  >
                    <strong>{message.from}</strong>
                    <small>Para: {message.to}</small>
                    {message.subject && <p className="chat-subject">{message.subject}</p>}
                    <p>{message.message}</p>
                    <span>{message.createdAt}</span>
                  </div>
                ))
              )}
            </div>
          </Panel>
        </section>
      )}

      {view === "perfil" && (
        <section className="main-grid">
          <form className="form-card" onSubmit={saveProfile}>
            <h2>Editar Perfil</h2>

            <Input icon={<User size={16} />} label="Nome de exibição" name="label" form={profileForm} setForm={setProfileForm} />
            <Input icon={<User size={16} />} label="Apelido" name="nickname" form={profileForm} setForm={setProfileForm} />
            <Input icon={<Lock size={16} />} label="Nova senha" name="password" type="password" form={profileForm} setForm={setProfileForm} />

            <button type="submit">
              <Save size={16} /> Salvar perfil
            </button>
          </form>

          <Panel title="Dados do usuário">
            <p>Perfil atual: {session.role}</p>
            <p>Nome: {session.label}</p>
            <p>Apelido: {session.nickname}</p>
            <p>Permissões: {session.role}</p>
          </Panel>
        </section>
      )}
    </div>
  );
}

function Metric({ icon, title, value }) {
  return (
    <div className="metric">
      <span>{icon} {title}</span>
      <strong>{value}</strong>
    </div>
  );
}

function Panel({ title, children }) {
  return (
    <div className="panel">
      <h2>{title}</h2>
      {children}
    </div>
  );
}

function Input({ icon, label, name, type = "text", form, setForm }) {
  return (
    <div>
      <label>
        {icon} {label}
      </label>
      <input
        type={type}
        value={form[name]}
        onChange={(e) => setForm({ ...form, [name]: e.target.value })}
      />
    </div>
  );
}

function Select({ label, name, form, setForm, options }) {
  return (
    <div>
      <label>{label}</label>
      <select
        value={form[name]}
        onChange={(e) => setForm({ ...form, [name]: e.target.value })}
      >
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </div>
  );
}

function ServiceList({
  session,
  services,
  canSeeCosts,
  canSeeProfit,
  canManage,
  updateStage,
  cancelService,
  editService,
  deleteService,
  searchService,
  setSearchService,
}) {
  return (
    <div className="panel">
      <h2>Serviços cadastrados</h2>

      <input
        placeholder="Pesquisar por cliente, telefone, serviço ou responsável..."
        value={searchService}
        onChange={(e) => setSearchService(e.target.value)}
      />

      {services.length === 0 ? (
        <p>Nenhum serviço encontrado.</p>
      ) : (
        services.map((service) => (
          <div className="service-item" key={service.id}>
            <strong>{service.client}</strong>
            <p>{service.service}</p>
            <p>Telefone: {service.phone}</p>
            <p>Endereço: {service.address}</p>
            <p>Nicho: {service.niche}</p>
            <p>Responsável: {service.responsible}</p>
            <p>Etapa: {service.stage}</p>
            <p>Cadastrado em: {service.createdAt}</p>

            {canSeeCosts && (
              <p>
                Custos: R$ {(service.costs + service.productionCost + service.executionCost).toFixed(2)}
              </p>
            )}

            {canSeeProfit && (
              <>
                <p>Faturamento: R$ {service.budget.toFixed(2)}</p>
                <p>
                  Lucro previsto: R${" "}
                  {(service.budget - service.costs - service.productionCost - service.executionCost).toFixed(2)}
                </p>
              </>
            )}

            {service.cancelled && (
              <p>
                <strong>Justificativa do cancelamento:</strong> {service.cancelReason}
              </p>
            )}

            {canManage && (
              <div className="header-actions">
                <select
                  value={service.stage}
                  onChange={(e) => updateStage(service.id, e.target.value)}
                >
                  <option>Novo orçamento</option>
                  <option>Em negociação</option>
                  <option>Aprovado</option>
                  <option>Em execução</option>
                  <option>Finalizado</option>
                  <option>Cancelado</option>
                </select>

                <button type="button" onClick={() => editService(service)}>
                  <Edit size={16} /> Editar
                </button>

                <button type="button" className="danger" onClick={() => cancelService(service.id)}>
                  <XCircle size={16} /> Cancelar
                </button>

                {session.role === "direcao" && (
                  <button type="button" className="danger" onClick={() => deleteService(service.id)}>
                    <Trash2 size={16} /> Excluir
                  </button>
                )}
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}

export default App;
