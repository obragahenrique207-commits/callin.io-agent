const byId = id => document.getElementById(id);

let controller = null;
let latestData = null;
let searchTimer = null;
const urlParams = new URLSearchParams(location.search);
let currentLang = ['pt', 'en', 'it'].includes(urlParams.get('lang')) ? urlParams.get('lang') : 'pt';

const DASH_I18N = {
  pt: {
    navHome: 'Início & Voz',
    navDashboard: 'Monitoramento',
    navServices: 'Serviços',
    navTickets: 'Chamados',
    navEvents: 'Eventos pós-chamada',
    navKanban: 'Quadro Kanban',
    eyebrow: 'OPERAÇÕES / MONITORAMENTO',
    title: 'Visão geral',
    subtitle: 'Telemetria operacional do atendimento técnico por voz integrado à Callin.io.',
    locked: 'Sessão bloqueada',
    unlocked: 'Sessão ativa',
    refresh: 'Atualizar',
    accessTitle: 'Acesso administrativo',
    keyLabel: 'Chave administrativa',
    keyPlaceholder: 'Insira a chave administrativa',
    submit: 'Consultar',
    clear: 'Limpar',
    waiting: 'Aguardando autenticação.',
    cleared: 'Sessão local limpa.',
    updated: 'Dados atualizados.',
    kpiTitle: 'Indicadores operacionais',
    servicesTitle: 'Serviços monitorados',
    ticketsTitle: 'Chamados recentes',
    eventsTitle: 'Eventos pós-chamada',
    openKanban: 'Abrir fila no Kanban',
    tabAll: 'Visão completa',
    sideVoice: 'Atendimento por voz →',
  },
  en: {
    navHome: 'Home & Voice',
    navDashboard: 'Monitoring',
    navServices: 'Services',
    navTickets: 'Tickets',
    navEvents: 'Post-call events',
    navKanban: 'Kanban Board',
    eyebrow: 'OPERATIONS / MONITORING',
    title: 'Overview',
    subtitle: 'Operational telemetry for voice technical support integrated with Callin.io.',
    locked: 'Session locked',
    unlocked: 'Session active',
    refresh: 'Refresh',
    accessTitle: 'Administrative access',
    keyLabel: 'Admin key',
    keyPlaceholder: 'Enter administrative key',
    submit: 'Query',
    clear: 'Clear',
    waiting: 'Awaiting authentication.',
    cleared: 'Local session cleared.',
    updated: 'Data updated.',
    kpiTitle: 'Operational metrics',
    servicesTitle: 'Monitored services',
    ticketsTitle: 'Recent tickets',
    eventsTitle: 'Post-call events',
    openKanban: 'Open queue in Kanban',
    tabAll: 'Full overview',
    sideVoice: 'Voice support →',
  },
  it: {
    navHome: 'Home & Voce',
    navDashboard: 'Monitoraggio',
    navServices: 'Servizi',
    navTickets: 'Ticket',
    navEvents: 'Eventi post-chiamata',
    navKanban: 'Bacheca Kanban',
    eyebrow: 'OPERAZIONI / MONITORAGGIO',
    title: 'Panoramica',
    subtitle: 'Telemetria operativa del supporto tecnico vocale integrato con Callin.io.',
    locked: 'Sessione bloccata',
    unlocked: 'Sessione attiva',
    refresh: 'Aggiorna',
    accessTitle: 'Accesso amministrativo',
    keyLabel: 'Chiave amministrativa',
    keyPlaceholder: 'Inserisci la chiave amministrativa',
    submit: 'Consulta',
    clear: 'Pulisci',
    waiting: 'In attesa di autenticazione.',
    cleared: 'Sessione locale pulita.',
    updated: 'Dati aggiornati.',
    kpiTitle: 'Indicatori operativi',
    servicesTitle: 'Servizi monitorati',
    ticketsTitle: 'Ticket recenti',
    eventsTitle: 'Eventi post-chiamata',
    openKanban: 'Apri coda su Kanban',
    tabAll: 'Vista completa',
    sideVoice: 'Supporto vocale →',
  },
};

function updateDashLinkLangParams() {
  document.querySelectorAll('a[href^="/"]').forEach(link => {
    const url = new URL(link.getAttribute('href'), location.origin);
    if (currentLang === 'pt') {
      url.searchParams.delete('lang');
    } else {
      url.searchParams.set('lang', currentLang);
    }
    link.setAttribute('href', url.pathname + url.search + url.hash);
  });
}

function applyDashLanguage(code) {
  if (!DASH_I18N[code]) return;
  currentLang = code;
  const d = DASH_I18N[code];
  document.documentElement.lang = code === 'pt' ? 'pt-BR' : code;
  const q = sel => document.querySelector(sel);
  if (q('[data-nav="home"] span')) q('[data-nav="home"] span').textContent = d.navHome;
  if (q('[data-nav="dashboard"] span')) q('[data-nav="dashboard"] span').textContent = d.navDashboard;
  if (q('[data-section="services-section"] span')) q('[data-section="services-section"] span').textContent = d.navServices;
  if (q('[data-section="tickets-section"] span')) q('[data-section="tickets-section"] span').textContent = d.navTickets;
  if (q('[data-section="events-section"] span')) q('[data-section="events-section"] span').textContent = d.navEvents;
  if (q('[data-nav="kanban"] span')) q('[data-nav="kanban"] span').textContent = d.navKanban;
  if (q('.eyebrow')) q('.eyebrow').textContent = d.eyebrow;
  if (q('h1')) q('h1').textContent = d.title;
  if (q('.subtitle')) q('.subtitle').textContent = d.subtitle;
  if (byId('access-title')) byId('access-title').textContent = d.accessTitle;
  if (q('label[for="key"]')) q('label[for="key"]').textContent = d.keyLabel;
  if (byId('key')) byId('key').placeholder = d.keyPlaceholder;
  if (byId('submit-btn')) byId('submit-btn').textContent = d.submit;
  if (byId('lock')) byId('lock').textContent = d.clear;
  if (q('#refresh-btn span')) q('#refresh-btn span').textContent = d.refresh;
  if (q('.section-head h2')) q('.section-head h2').textContent = d.kpiTitle;
  if (q('#services-section h2')) q('#services-section h2').textContent = d.servicesTitle;
  if (q('#tickets-section h2')) q('#tickets-section h2').textContent = d.ticketsTitle;
  if (q('#events-section h2')) q('#events-section h2').textContent = d.eventsTitle;
  if (byId('open-unassigned')) byId('open-unassigned').textContent = d.openKanban;
  if (byId('side-voice-cta')) byId('side-voice-cta').textContent = d.sideVoice;
  const tabLabels = {
    all: d.tabAll,
    'services-section': d.navServices,
    'tickets-section': d.navTickets,
    'events-section': d.navEvents,
  };
  document.querySelectorAll('#dash-tabs .tab-btn').forEach(btn => {
    const lbl = tabLabels[btn.dataset.tab];
    if (lbl) btn.textContent = lbl;
  });
  if (byId('session-badge')) {
    byId('session-badge').textContent = latestData ? d.unlocked : d.locked;
  }
  if (!latestData && byId('message').classList.contains('is-idle')) {
    byId('message').textContent = d.waiting;
  }
  document.querySelectorAll('#lang-switch .lang-btn').forEach(btn => {
    btn.classList.toggle('is-active', btn.dataset.lang === code);
  });
  updateDashLinkLangParams();
}

const SERVICE_STATUS = {
  operational: { label: 'Operacional', cls: 'badge-ok', dot: true },
  degraded: { label: 'Degradado', cls: 'badge-warn', dot: true },
  outage: { label: 'Indisponível', cls: 'badge-err', dot: true },
};

const PRIORITY_BADGE = {
  P1: { label: 'P1 • Crítica', cls: 'badge-err' },
  P2: { label: 'P2 • Alta', cls: 'badge-warn' },
  P3: { label: 'P3 • Média', cls: 'badge-info' },
  P4: { label: 'P4 • Baixa', cls: 'badge-neutral' },
};

const TICKET_STATUS = {
  open: { label: 'Aberto', cls: 'badge-info' },
  escalated: { label: 'Escalado', cls: 'badge-warn' },
  resolved: { label: 'Resolvido', cls: 'badge-ok' },
  closed: { label: 'Fechado', cls: 'badge-neutral' },
};

const EVENT_TYPE = {
  post_call: 'Pós-chamada',
};

const EVENT_STATE = {
  received: { label: 'Recebido', cls: 'badge-ok', dot: true },
};

const DATE_FORMAT = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
});

function formatTimestamp(raw) {
  if (!raw) return '—';
  const text = String(raw);
  const normalized = text.includes('T') ? text : text.replace(' ', 'T') + 'Z';
  const parsed = new Date(normalized);
  return Number.isNaN(parsed.getTime()) ? text : DATE_FORMAT.format(parsed);
}

function createBadge(text, cls, withDot = false) {
  const span = document.createElement('span');
  span.className = 'badge ' + cls;
  if (withDot) {
    const dot = document.createElement('span');
    dot.className = 'badge-dot';
    dot.setAttribute('aria-hidden', 'true');
    span.append(dot);
  }
  span.append(document.createTextNode(text));
  return span;
}

function setMessage(text, state) {
  const msg = byId('message');
  msg.textContent = text;
  msg.className = 'status-banner ' + state;
}

function setSessionState(unlocked) {
  const badge = byId('session-badge');
  const refreshBtn = byId('refresh-btn');
  const lastUpdated = byId('last-updated');
  const lockedGuide = byId('locked-guide');
  const accessCard = byId('access-card');

  if (unlocked) {
    badge.textContent = 'Sessão ativa';
    badge.className = 'session-badge is-unlocked';
    refreshBtn.hidden = false;
    lastUpdated.hidden = false;
    if (lockedGuide) lockedGuide.hidden = true;
    if (accessCard) accessCard.classList.add('is-compact');
  } else {
    badge.textContent = 'Sessão bloqueada';
    badge.className = 'session-badge is-locked';
    refreshBtn.hidden = true;
    lastUpdated.hidden = true;
    lastUpdated.textContent = '';
    if (lockedGuide) lockedGuide.hidden = false;
    if (accessCard) accessCard.classList.remove('is-compact');
  }
}

function setLoading(loading) {
  const submitBtn = byId('submit-btn');
  const refreshBtn = byId('refresh-btn');
  submitBtn.disabled = loading;
  submitBtn.textContent = loading ? 'Consultando…' : 'Consultar';
  if (refreshBtn) {
    refreshBtn.disabled = loading;
  }
}

function renderEmpty(root, title, description) {
  const box = document.createElement('div');
  box.className = 'empty-state';
  const strong = document.createElement('strong');
  strong.textContent = title;
  const p = document.createElement('p');
  p.textContent = description;
  box.append(strong, p);
  root.append(box);
}

function renderTable(targetId, rows, columns, emptyTitle, emptyDesc) {
  const root = byId(targetId);
  root.replaceChildren();
  if (!rows.length) {
    renderEmpty(root, emptyTitle, emptyDesc);
    return;
  }
  const table = document.createElement('table');
  const headRow = table.createTHead().insertRow();
  columns.forEach(col => {
    const th = document.createElement('th');
    th.scope = 'col';
    th.textContent = col.label;
    headRow.append(th);
  });
  const body = table.createTBody();
  const frag = document.createDocumentFragment();
  rows.forEach(row => {
    const tr = document.createElement('tr');
    columns.forEach(col => {
      const td = tr.insertCell();
      if (col.className) td.className = col.className;
      if (col.render) {
        const rendered = col.render(row);
        if (rendered instanceof Node) {
          td.append(rendered);
        } else {
          td.textContent = rendered ?? '—';
        }
      } else {
        td.textContent = row[col.key] ?? '—';
      }
      if (col.titleKey && row[col.titleKey]) {
        td.title = String(row[col.titleKey]);
      }
    });
    frag.append(tr);
  });
  body.append(frag);
  root.append(table);
}

function updateCountPill(id, visibleCount, totalCount) {
  const el = byId(id);
  if (!el) return;
  if (visibleCount === totalCount) {
    el.textContent = totalCount === 1 ? '1 registro' : totalCount + ' registros';
  } else {
    el.textContent = visibleCount + ' de ' + totalCount;
  }
}

function renderCounts(counts) {
  const root = byId('counts');
  const frag = document.createDocumentFragment();
  const defs = [
    { key: 'tickets', label: 'Chamados', meta: 'Protocolos registrados', cls: 'is-accent' },
    { key: 'webhook_events', label: 'Eventos pós-chamada', meta: 'Webhooks recebidos', cls: '' },
    { key: 'audit_events', label: 'Requisições', meta: 'Operações auditadas', cls: '' },
    {
      key: 'errors',
      label: 'Erros',
      meta: Number(counts.errors) > 0 ? 'Respostas fora de 2xx' : 'Sem falhas registradas',
      cls: Number(counts.errors) > 0 ? 'is-danger' : 'is-ok',
    },
  ];
  defs.forEach(def => {
    const card = document.createElement('div');
    card.className = 'card ' + def.cls;
    const label = document.createElement('span');
    label.className = 'card-label';
    label.textContent = def.label;
    const value = document.createElement('strong');
    value.textContent = counts[def.key] ?? 0;
    const meta = document.createElement('span');
    meta.className = 'card-meta';
    meta.textContent = def.meta;
    card.append(label, value, meta);
    frag.append(card);
  });
  root.replaceChildren(frag);
}

function renderServices(services) {
  updateCountPill('services-count', services.length, services.length);
  renderTable(
    'services',
    services,
    [
      { label: 'Código', key: 'id', className: 'mono' },
      { label: 'Serviço', key: 'name' },
      {
        label: 'Estado',
        render: row => {
          const info = SERVICE_STATUS[row.status] || {
            label: row.status || 'Desconhecido',
            cls: 'badge-neutral',
            dot: false,
          };
          return createBadge(info.label, info.cls, info.dot);
        },
      },
      {
        label: 'Atualizado',
        className: 'date-cell',
        titleKey: 'updated_at',
        render: row => formatTimestamp(row.updated_at),
      },
    ],
    'Nenhum serviço cadastrado.',
    'Os serviços monitorados aparecerão aqui após a inicialização do catálogo.'
  );
}

function renderTickets() {
  if (!latestData) return;
  const allTickets = latestData.tickets || [];
  const query = (byId('ticket-search').value || '').trim().toLowerCase();
  const priorityFilter = byId('ticket-priority').value || '';

  const filtered = allTickets.filter(ticket => {
    if (priorityFilter && ticket.priority !== priorityFilter) return false;
    if (!query) return true;
    const haystack = [ticket.protocol, ticket.service_id, ticket.status, ticket.priority]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return haystack.includes(query);
  });

  updateCountPill('tickets-count', filtered.length, allTickets.length);
  const isFiltered = Boolean(query || priorityFilter);
  renderTable(
    'tickets',
    filtered,
    [
      { label: 'Protocolo', key: 'protocol', className: 'mono' },
      { label: 'Serviço', key: 'service_id', className: 'mono' },
      {
        label: 'Prioridade',
        render: row => {
          const info = PRIORITY_BADGE[row.priority] || {
            label: row.priority || '—',
            cls: 'badge-neutral',
          };
          return createBadge(info.label, info.cls);
        },
      },
      {
        label: 'Estado',
        render: row => {
          const info = TICKET_STATUS[row.status] || {
            label: row.status || '—',
            cls: 'badge-neutral',
          };
          return createBadge(info.label, info.cls);
        },
      },
      {
        label: 'Criado em',
        className: 'date-cell',
        titleKey: 'created_at',
        render: row => formatTimestamp(row.created_at),
      },
    ],
    isFiltered ? 'Nenhum chamado corresponde ao filtro.' : 'Nenhum chamado registrado.',
    isFiltered
      ? 'Ajuste a busca ou a prioridade selecionada para visualizar outros registros.'
      : 'Os chamados confirmados pelo atendimento por voz aparecerão aqui.'
  );
}

function renderEvents() {
  if (!latestData) return;
  const allEvents = latestData.events || [];
  const stateFilter = byId('event-state').value || '';
  const filtered = allEvents.filter(ev => !stateFilter || ev.state === stateFilter);

  updateCountPill('events-count', filtered.length, allEvents.length);
  renderTable(
    'events',
    filtered,
    [
      {
        label: 'Tipo',
        render: row => EVENT_TYPE[row.type] || row.type || '—',
      },
      {
        label: 'Estado',
        render: row => {
          const info = EVENT_STATE[row.state] || {
            label: row.state || '—',
            cls: 'badge-neutral',
            dot: false,
          };
          return createBadge(info.label, info.cls, info.dot);
        },
      },
      {
        label: 'Recebido em',
        className: 'date-cell',
        titleKey: 'received_at',
        render: row => formatTimestamp(row.received_at),
      },
    ],
    stateFilter ? 'Nenhum evento corresponde ao filtro.' : 'Nenhum evento pós-chamada.',
    stateFilter
      ? 'Altere o filtro de estado para visualizar outros eventos.'
      : 'Eventos autenticados enviados pela Callin.io serão listados aqui.'
  );
}

function clearData() {
  latestData = null;
  byId('data').hidden = true;
  ['counts', 'services', 'tickets', 'events'].forEach(id => byId(id).replaceChildren());
  ['services-count', 'tickets-count', 'events-count'].forEach(id => {
    const el = byId(id);
    if (el) el.textContent = '';
  });
  setSessionState(false);
}

async function fetchDashboard() {
  const apiKey = byId('key').value;
  if (!apiKey) {
    setMessage('Informe a chave administrativa para consultar.', 'is-error');
    byId('key').focus();
    return;
  }

  if (controller) controller.abort();
  const current = new AbortController();
  controller = current;

  setLoading(true);
  clearData();
  setMessage('Consultando…', 'is-loading');

  try {
    const response = await fetch('/api/v1/dashboard', {
      headers: { Authorization: 'Bearer ' + apiKey },
      cache: 'no-store',
      signal: current.signal,
    });
    if (!response.ok) {
      throw new Error(
        response.status === 401
          ? 'Chave inválida.'
          : 'Falha ao consultar a API (HTTP ' + response.status + ').'
      );
    }
    const data = await response.json();
    if (current.signal.aborted) return;

    latestData = data;
    renderCounts(data.counts || {});
    renderServices(data.services || []);
    renderTickets();
    renderEvents();

    byId('data').hidden = false;
    byId('last-updated').textContent = 'Atualizado às ' + DATE_FORMAT.format(new Date());
    setSessionState(true);
    setMessage('Dados atualizados.', 'is-success');
  } catch (error) {
    if (!current.signal.aborted) {
      setSessionState(false);
      setMessage(error.message || 'Falha de conexão.', 'is-error');
    }
  } finally {
    if (controller === current) {
      setLoading(false);
    }
  }
}

let activeDashTab = 'all';

function setDashboardTab(tab) {
  activeDashTab = tab;
  const sections = ['services-section', 'tickets-section', 'events-section'];
  sections.forEach(id => {
    const sec = byId(id);
    if (!sec) return;
    sec.hidden = tab !== 'all' && tab !== id;
  });
  document.querySelectorAll('#dash-tabs .tab-btn').forEach(btn => {
    const isActive = btn.dataset.tab === tab;
    btn.classList.toggle('is-active', isActive);
    btn.setAttribute('aria-selected', String(isActive));
  });
  document.querySelectorAll('#sidebar-nav .nav-link').forEach(link => {
    const sec = link.dataset.section;
    if (!sec) return;
    if (tab === 'all') {
      link.classList.toggle('active', sec === 'overview');
    } else {
      link.classList.toggle('active', sec === tab);
    }
  });
}

function setupNavigation() {
  document.querySelectorAll('#dash-tabs .tab-btn').forEach(btn => {
    btn.addEventListener('click', () => setDashboardTab(btn.dataset.tab));
  });

  document.querySelectorAll('#sidebar-nav .nav-link').forEach(link => {
    link.addEventListener('click', event => {
      const href = link.getAttribute('href') || '';
      if (href.startsWith('#')) {
        event.preventDefault();
        const target = href.slice(1);
        setDashboardTab(target);
      }
    });
  });
}

byId('lock').addEventListener('click', () => {
  if (controller) controller.abort();
  byId('key').value = '';
  byId('ticket-search').value = '';
  byId('ticket-priority').value = '';
  byId('event-state').value = '';
  setLoading(false);
  clearData();
  setMessage('Sessão local limpa.', 'is-idle');
});

byId('login').addEventListener('submit', event => {
  event.preventDefault();
  fetchDashboard();
});

byId('refresh-btn').addEventListener('click', () => {
  fetchDashboard();
});

byId('toggle-key').addEventListener('click', () => {
  const input = byId('key');
  const btn = byId('toggle-key');
  const show = input.type === 'password';
  input.type = show ? 'text' : 'password';
  btn.setAttribute('aria-label', show ? 'Ocultar chave' : 'Mostrar chave');
  btn.setAttribute('aria-pressed', String(show));
});

byId('ticket-search').addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(renderTickets, 120);
});
byId('ticket-priority').addEventListener('change', renderTickets);
byId('event-state').addEventListener('change', renderEvents);

document.querySelectorAll('#lang-switch .lang-btn').forEach(btn => {
  btn.addEventListener('click', () => applyDashLanguage(btn.dataset.lang));
});

applyDashLanguage(currentLang);
setupNavigation();
