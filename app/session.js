(() => {
  const get = id => document.getElementById(id);
  const home = document.body.dataset.page === 'home';
  const dashboard = !!get('management');
  const channel = 'BroadcastChannel' in window ? new BroadcastChannel('callsafe-session') : null;
  const box = document.createElement('section');
  box.id = 'identity';
  box.className = 'access';
  box.hidden = true;
  box.innerHTML = `
    <div class="identity-info"><strong id="account"></strong>
    <details id="permissions"><summary></summary><p></p></details></div>
    <button type="button" id="sign-in" class="primary" hidden></button>
    <button type="button" id="exit" class="btn-secondary" hidden></button>
    <form id="login" class="login-form" method="post" hidden>
      <label><span></span><input id="name" required autocomplete="username" maxlength="40"></label>
      <label><span></span><input id="password" type="password" required autocomplete="current-password" maxlength="128"></label>
      <button class="primary"></button>
    </form>
    <div id="auth-error" role="alert"></div>`;
  document.querySelector('.page-header').after(box);
  const words = {
    pt: ['Visitante','Operador','Administrador','Permissões','Visitantes podem ligar para a IA. Operadores assumem e movem seus chamados no Kanban. Administradores também acessam o Monitoramento, a equipe e a auditoria.','Entrar','Sair','Usuário','Senha','Monitoramento exclusivo de administradores.'],
    en: ['Visitor','Operator','Administrator','Permissions','Visitors can call the AI. Operators claim and move their own tickets. Administrators also access monitoring, users and audit logs.','Sign in','Sign out','Username','Password','Monitoring is restricted to administrators.'],
    it: ['Visitatore','Operatore','Amministratore','Permessi','I visitatori possono chiamare l’IA. Gli operatori gestiscono i propri ticket. Gli amministratori accedono anche a monitoraggio, utenti e registro.','Accedi','Esci','Utente','Password','Monitoraggio riservato agli amministratori.'],
  };
  let identity;
  const alert = error => { get('auth-error').textContent = error.message; };
  async function api(path, payload) {
    const options = { cache: 'no-store', credentials: 'same-origin' };
    if (payload) Object.assign(options, {
      method: 'POST', headers: {'X-CallSafe':'console','Content-Type':'application/json'},
      body: JSON.stringify(payload),
    });
    const response = await fetch('/team/' + path, options);
    const data = await response.json();
    if (response.status === 401 && path !== 'login') location.reload();
    if (!response.ok) throw Error(data.detail || 'HTTP ' + response.status);
    return data;
  }
  function translate() {
    if (!identity) return;
    const w = words[document.documentElement.lang.slice(0,2)] || words.pt;
    const role = {visitor:w[0],operator:w[1],admin:w[2]}[identity.role];
    get('account').textContent = identity.name ? identity.name + ' · ' + role : role;
    get('permissions').querySelector('summary').textContent = w[3];
    get('permissions').querySelector('p').textContent = w[4];
    get('sign-in').textContent = get('login').querySelector('button').textContent = w[5];
    get('exit').textContent = w[6];
    get('login').querySelectorAll('span').forEach((span,i) => span.textContent = w[i+7]);
    if (dashboard && identity.role === 'operator') get('auth-error').textContent = w[9];
  }
  get('lang-switch')?.addEventListener('click', translate);
  get('sign-in').onclick = () => {
    get('sign-in').hidden = true;
    get('login').hidden = false;
    get('name').focus();
  };
  async function submit(path, payload) {
    const button = path === 'login' ? get('login').querySelector('button') : get('exit');
    if (button.disabled) return;
    button.disabled = true;
    try {
      await api(path, payload);
      channel?.postMessage('changed');
      location.reload();
    } catch (error) { alert(error); button.disabled = false; }
    finally { get('password').value = ''; }
  }
  get('login').onsubmit = event => {
    event.preventDefault();
    submit('login',{name:get('name').value.trim(),password:get('password').value});
  };
  get('exit').onclick = () => submit('logout',{});
  if (channel) channel.onmessage = () => location.reload();
  window.addEventListener('pageshow', event => { if (event.persisted) location.reload(); });
  async function verify() {
    if (!identity || document.hidden) return;
    const fresh = await api('session');
    if (fresh.name !== identity.name || fresh.role !== identity.role || fresh.expiry !== identity.expiry) location.reload();
  }
  document.addEventListener('visibilitychange', () => verify().catch(alert));
  async function start() {
    identity = await api('session');
    const guest = identity.role === 'visitor';
    get('sign-in').hidden = !guest || !home;
    get('login').hidden = !guest || home;
    get('exit').hidden = guest;
    translate();
    box.hidden = false;
    if (!guest) setTimeout(() => location.reload(), Math.max(1000, identity.expiry * 1000 - Date.now() + 100));
    if (dashboard && identity.role === 'admin') setupManagement();
    document.dispatchEvent(new CustomEvent('callsafe:ready',{detail:identity}));
  }
  function setupManagement() {
    const panel = get('management');
    panel.hidden = false;
    const status = get('manage-status');
    const fail = error => { status.textContent = error.message; };
    const actions = {admin:'Tornar administrador',operator:'Tornar operador',revoke:'Encerrar sessões',create_admin:'Criar administrador',create_operator:'Criar operador'};
    function history(id, entries, description) {
      get(id).replaceChildren(...entries.map(entry => {
        const li = document.createElement('li');
        li.textContent = entry.created_at + ' · ' + entry.actor + ' · ' + description(entry);
        return li;
      }));
    }
    async function load() {
      const data = await api('users');
      get('accounts').replaceChildren(...data.users.map(user => {
        const row = document.createElement('div');
        row.textContent = user.name + (user.administrator ? ' · Administrador' : ' · Operador');
        if (identity.name !== user.name) {
          for (const action of [user.administrator ? 'operator' : 'admin','revoke']) {
            const button = document.createElement('button');
            button.className = 'btn-secondary';
            button.textContent = actions[action];
            button.onclick = async () => {
              if (!confirm(actions[action] + ' — ' + user.name + '? As sessões serão encerradas.')) return;
              button.disabled = true;
              try {
                await api('users/access',{name:user.name,action});
                await load();
              } catch (error) { fail(error); button.disabled = false; }
            };
            row.append(button);
          }
        }
        return row;
      }));
      history('access-history', data.audit, item => actions[item.action] + ' · ' + item.target);
      history('move-history', data.moves, item => item.protocol + ' · ' + item.previous + ' → ' + item.status);
    }
    panel.ontoggle = () => { if (panel.open) load().catch(fail); };
    get('create-user').onsubmit = async event => {
      event.preventDefault();
      const form = event.currentTarget;
      try {
        await api('users',{name:get('new-name').value.trim(),password:get('new-password').value});
        form.reset();
        status.textContent = 'Operador criado.';
        await load();
      } catch (error) { fail(error); }
      finally { get('new-password').value = ''; }
    };
  }
  start().catch(error => { box.hidden = false; alert(error); });
})();
