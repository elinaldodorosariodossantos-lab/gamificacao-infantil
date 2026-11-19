import { brand, avatars } from './config.js';
import { games, demoJourney } from './data.js';
import { icon, logo, button, mascot, art, gameCard, demoBadge, escapeHTML } from './components.js';

const app = document.querySelector('#app');
const modal = document.querySelector('#modal');
const state = { name: '', age: 5, avatar: 'explorador', muted: true, filter: 'Todos' };
let previousFocus;
document.title = `${brand.name} — ${brand.tagline}`;
const selectedColor = () => avatars.find(a => a.id === state.avatar).color;
const route = () => decodeURIComponent(location.hash.slice(1) || 'apresentacao');

function header(current) {
  const links = [['inicio', 'home', 'Meu universo'], ['biblioteca', 'games', 'Jogos'], ['evolucao', 'map', 'Minha evolução']];
  return `<header class="header"><div class="header-inner">${logo()}<nav class="desktop-nav" aria-label="Navegação principal">${links.map(([id, symbol, label]) => `<a href="#${id}" ${current === id ? 'aria-current="page"' : ''}>${icon(symbol)}${label}</a>`).join('')}</nav><div class="header-actions"><button class="icon-button audio-toggle" data-action="audio" aria-label="${state.muted ? 'Ativar prévia de som' : 'Silenciar prévia de som'}" aria-pressed="${!state.muted}">${icon(state.muted ? 'mute' : 'sound')}</button><a class="profile-button" href="#perfil" aria-label="Editar perfil">${mascot({ color: selectedColor(), decorative: true })}<span>${escapeHTML(state.name || 'Explorador')}</span></a></div></div></header><nav class="mobile-nav" aria-label="Navegação para celular">${links.map(([id, symbol, label]) => `<a href="#${id}" ${current === id ? 'aria-current="page"' : ''}>${icon(symbol)}<span>${label}</span></a>`).join('')}</nav>`;
}
function footer() { return `<footer class="footer"><span>${brand.name} <span class="footer-star">✦</span> Pequenas descobertas, grandes aventuras.</span><button data-action="about">Sobre esta prévia</button></footer>`; }
function stars() { return `<span class="space-star s1">✦</span><span class="space-star s2">✧</span><span class="space-star s3">✦</span><span class="space-star s4">✧</span><span class="space-dot d1"></span><span class="space-dot d2"></span><span class="space-dot d3"></span>`; }
function welcome() {
  return `<main id="main" class="welcome page" tabindex="-1"><div class="welcome-top">${demoBadge()}<span class="age-note">Feito para pequenos exploradores de 3 a 8 anos</span></div><section class="welcome-hero"><div class="welcome-copy"><span class="overline"><span></span> A CURIOSIDADE É SÓ O COMEÇO</span><h1>Um universo<br>inteiro para<br><em>descobrir.</em><span class="heading-star">✦</span></h1><p>Brincar, imaginar e aprender.<br>Cada aventura é uma nova descoberta!</p>${button('Começar a aventura', { href: '#perfil', symbol: 'play' })}<span class="welcome-caption">Pequenos passos. Infinitas possibilidades.</span></div><div class="welcome-scene" aria-label="Nilo em um planeta roxo, cercado por letras, formas e estrelas" role="img"><div class="orbit-ring"></div><div class="scene-glow"></div>${stars()}<div class="floating-tile tile-a">A</div><div class="floating-tile tile-number">1 2 3</div><div class="floating-tile tile-shapes"><i></i><b></b><i></i></div><div class="planet"><div class="planet-crater c1"></div><div class="planet-crater c2"></div><div class="planet-crater c3"></div></div><div class="scene-mascot">${mascot({ decorative: true })}</div><div class="speech-bubble">Oi! Eu sou o ${brand.mascot}.<br><strong>Vamos explorar?</strong><span>✦</span></div><div class="small-planet"></div></div></section><div class="welcome-bottom"><div><span class="mini-icon blue">${icon('games')}</span><span><strong>Aprender brincando</strong><small>A curiosidade ganha vida</small></span></div><div><span class="mini-icon pink">${icon('sparkle')}</span><span><strong>Um mundo de imaginação</strong><small>Novas aventuras a cada clique</small></span></div><div><span class="mini-icon yellow">${icon('map')}</span><span><strong>Cada um no seu caminho</strong><small>Uma jornada de descobertas</small></span></div></div></main>`;
}
function profile() {
  return `<main id="main" class="page profile-page" tabindex="-1"><div class="section-intro"><span class="eyebrow">VAMOS NOS CONHECER</span><h1>Quem vai nessa aventura?</h1><p>Seu universo fica ainda mais legal com a sua cara.</p></div><div class="profile-layout"><aside class="profile-companion"><div class="companion-orbit">${stars()}${mascot({ color: selectedColor(), expression: 'excited' })}</div><div class="companion-message"><h2>Oi, novo amigo!</h2><p>Escolha seu companheiro e vamos descobrir um mundo de possibilidades.</p><span>Com carinho, ${brand.mascot}</span></div></aside><form id="profile-form" class="profile-form"><div class="form-heading"><span class="step-dot">1</span><h2>Um pouquinho sobre você</h2></div><label for="nickname">Como podemos chamar você?</label><input id="nickname" name="nickname" maxlength="20" autocomplete="off" placeholder="Seu nome ou apelido" value="${escapeHTML(state.name)}" required aria-describedby="nickname-help"><small id="nickname-help">Pode ser um apelido bem divertido!</small><fieldset><legend>Quantos anos você tem?</legend><div class="age-options">${[3,4,5,6,7,8].map(age => `<label class="age-option"><input type="radio" name="age" value="${age}" ${state.age === age ? 'checked' : ''}><span>${age}<small>anos</small></span></label>`).join('')}</div></fieldset><fieldset><legend>Escolha seu companheiro</legend><div class="avatar-options">${avatars.map(a => `<label class="avatar-option ${a.color}"><input type="radio" name="avatar" value="${a.id}" ${state.avatar === a.id ? 'checked' : ''}><span class="avatar-picture">${mascot({ color: a.color, decorative: true })}<i>${icon('check')}</i></span><strong>${a.label}</strong></label>`).join('')}</div></fieldset>${button('Continuar', { symbol: 'sparkle', extra: 'type="submit"' })}<p class="form-note">Perfil de demonstração. As escolhas ficam apenas nesta sessão, sem armazenamento.</p></form></div></main>`;
}
function home() {
  return `<main id="main" class="page dashboard" tabindex="-1"><div class="page-heading"><div><span class="eyebrow">SEU PRÓXIMO MUNDO FAVORITO</span><h1>Olá, ${escapeHTML(state.name || 'explorador')}<span class="title-spark">✦</span></h1><p>Que tal uma nova descoberta hoje?</p></div>${demoBadge()}</div><section class="home-hero"><div class="home-hero-copy"><span class="light-eyebrow">A DIVERSÃO COMEÇA AQUI</span><h2>Grandes aventuras.<br>Pequenas descobertas.</h2><p>Um universo de jogos para soltar a imaginação.<br>O ${brand.mascot} vai com você!</p>${button('Vamos explorar', { href: '#biblioteca', symbol: 'games' })}</div><div class="home-robot">${stars()}${mascot({ color: selectedColor(), decorative: true })}<span class="robot-greeting">Vamos nessa!</span></div></section><div class="home-columns"><section class="featured-section"><div class="section-heading"><h2>Uma aventura em destaque</h2><span class="pill">Escolha do ${brand.mascot}</span></div><article class="featured-card"><div class="featured-art green">${art('football')}<span class="feature-label">PRONTO PARA EXPLORAR?</span></div><div class="featured-copy"><span class="eyebrow">LETRAS + DIVERSÃO</span><h3>Fut-Letras</h3><p>Um estádio cheio de letras e novas descobertas. A próxima aventura começa em campo!</p>${button('Jogar', { href: '#jogo/fut-letras', symbol: 'play' })}<small>Prévia do jogo · Em breve</small></div></article></section><aside class="journey-preview"><div class="section-heading"><h2>Seu caminho</h2>${icon('map')}</div><a class="journey-mini" href="#evolucao"><div class="mini-trail"><span>${icon('check')}</span><i></i><span>${icon('check')}</span><i></i><span class="current">3</span></div><h3>Cada descoberta conta!</h3><p>Conheça o mapa da sua próxima grande aventura.</p><span class="card-link">Explorar meu mapa</span><small>Exemplo ilustrativo de evolução</small></a></aside></div><section><div class="section-heading"><div><span class="eyebrow">UM POUCO DE TUDO</span><h2>Qual vai ser a aventura?</h2></div><a class="text-link" href="#biblioteca">Ver todos os jogos</a></div><div class="game-grid home-games">${games.slice(1,4).map(gameCard).join('')}</div></section></main>`;
}
function library() {
  const filtered = state.filter === 'Todos' ? games : games.filter(g => g.category === state.filter);
  return `<main id="main" class="page library" tabindex="-1"><div class="library-banner"><div><span class="eyebrow">ESCOLHA SUA PRÓXIMA DESCOBERTA</span><h1>Um mundo de jogos<span class="title-spark">✦</span></h1><p>Tem letras, números, cores e muita imaginação. Vamos explorar?</p></div><div class="library-mascot">${mascot({ expression: 'excited', decorative: true })}</div></div><div class="library-toolbar"><div class="filters" role="group" aria-label="Filtrar jogos por tema">${['Todos','Letras','Números','Cores e formas','Memória e lógica'].map(f=>`<button data-filter="${f}" aria-pressed="${state.filter === f}">${f === 'Todos' ? icon('games') : ''}${f}</button>`).join('')}</div><span class="game-count" aria-live="polite">${filtered.length} ${filtered.length === 1 ? 'aventura' : 'aventuras'}</span></div><div class="game-grid">${filtered.map(gameCard).join('')}</div><div class="library-note">${icon('sparkle')}<p><strong>A imaginação está só começando.</strong> Nesta prévia, os jogos apresentam seus universos visuais. As atividades chegam nas próximas etapas.</p></div></main>`;
}
function evolution() {
  return `<main id="main" class="page evolution" tabindex="-1"><div class="page-heading"><div><span class="eyebrow">UMA DESCOBERTA DE CADA VEZ</span><h1>Minha jornada<span class="title-spark">✦</span></h1><p>Todo grande explorador começa com um pequeno passo.</p></div>${demoBadge()}</div><div class="demo-notice">${icon('sparkle')}<span><strong>Mapa demonstrativo.</strong> Fases, medalhas e estados são exemplos visuais. Nenhum progresso real foi registrado.</span></div><div class="journey-layout"><section class="journey-map" aria-label="Exemplo de trilha com cinco fases"><div class="map-title"><span class="pill">MUNDO 01</span><h2>Ilha das descobertas</h2></div><div class="map-cloud cloud-one"></div><div class="map-cloud cloud-two"></div><div class="map-hill hill-one"></div><div class="map-hill hill-two"></div><svg class="trail-path" viewBox="0 0 600 720" preserveAspectRatio="none" aria-hidden="true"><path d="M190 625C50 500 455 570 405 425S65 395 170 270 453 283 385 100"/><path d="M190 625C50 500 455 570 405 425S65 395 170 270 453 283 385 100"/></svg><ol class="phase-list">${demoJourney.map((p, i)=>`<li class="phase phase-${i+1} ${p.state}"><button data-phase="${p.number}" aria-label="Fase ${p.number}: ${p.name}. ${p.state === 'done' ? 'Concluída, exemplo' : p.state === 'current' ? 'Atual, exemplo' : 'Bloqueada, exemplo'}">${p.state === 'locked' ? icon('lock') : p.state === 'done' ? icon('check') : p.number}</button><span>${p.state === 'current' ? '<strong>VOCÊ ESTÁ AQUI · EXEMPLO</strong>' : ''}${p.name}</span>${p.state === 'done' ? `<div class="phase-stars">${icon('star')}${icon('star')}${icon('star')}</div>` : ''}</li>`).join('')}</ol><div class="map-robot">${mascot({ decorative: true })}</div><div class="map-flower f1">✦</div><div class="map-flower f2">✦</div><div class="map-flower f3">✦</div></section><aside class="journey-sidebar"><div class="journey-motivation">${icon('sparkle')}<h2>Seu ritmo.<br>Seu universo.</h2><p>Cada nova aventura abre espaço para uma descoberta!</p>${button('Explorar os jogos', { href: '#biblioteca', symbol: 'games' })}</div><section class="medals"><span class="eyebrow">GALERIA ILUSTRATIVA</span><h2>Pequenas grandes conquistas</h2><div class="medal-grid"><div><span class="medal yellow">${icon('star')}</span><strong>Curiosidade</strong></div><div><span class="medal blue">${icon('sparkle')}</span><strong>Imaginação</strong></div><div><span class="medal pink">${icon('trophy')}</span><strong>Descoberta</strong></div></div><p>Modelos visuais de futuras medalhas.</p></section><div class="map-legend"><span><i class="done"></i>Concluída</span><span><i class="current"></i>Atual</span><span><i class="locked"></i>Bloqueada</span></div></aside></div></main>`;
}
function gamePreview(id) {
  const game = games.find(g => g.id === id);
  if (!game) return `<main id="main" class="page empty-page"><h1>Aventura não encontrada</h1>${button('Voltar aos jogos', { href: '#biblioteca' })}</main>`;
  return `<main id="main" class="page game-preview" tabindex="-1"><a class="text-link" href="#biblioteca">Biblioteca de jogos</a><div class="preview-layout"><div class="preview-art ${game.color}">${art(game.art)}<span class="pill">${game.world}</span></div><div class="preview-copy">${demoBadge()}<span class="eyebrow">${game.category}</span><h1>${game.name}</h1><p class="preview-description">${game.description}</p><div class="coming-soon">${icon('sparkle')}<div><h2>Uma nova aventura está chegando!</h2><p>Este é um primeiro olhar para o universo do jogo. As atividades serão desenvolvidas nas próximas etapas.</p></div></div>${button('Escolher outra aventura', { href: '#biblioteca', symbol: 'games' })}<a class="text-link" href="#inicio">Ir para meu universo</a></div></div><div class="preview-companion">${mascot({ decorative: true })}<p>“A curiosidade já pode embarcar.<br><strong>A diversão vem aí!</strong>”<span>— ${brand.mascot}</span></p></div></main>`;
}
function render({ focus = false } = {}) {
  const current = route();
  let content;
  if (current === 'apresentacao') content = welcome();
  else if (current === 'perfil') content = profile();
  else if (current === 'inicio') content = home();
  else if (current === 'biblioteca') content = library();
  else if (current === 'evolucao') content = evolution();
  else if (current.startsWith('jogo/')) content = gamePreview(current.split('/')[1]);
  else content = `<main id="main" class="page empty-page" tabindex="-1"><h1>Vamos voltar ao nosso universo?</h1>${button('Ir para o início', {href:'#inicio'})}</main>`;
  document.body.dataset.screen = current.split('/')[0];
  app.innerHTML = header(current.startsWith('jogo/') ? 'biblioteca' : current) + content + footer();
  if (focus) { window.scrollTo({ top: 0, behavior: 'instant' }); document.querySelector('#main').focus({ preventScroll: true }); }
}
function openModal(title, content) {
  previousFocus = document.activeElement;
  modal.innerHTML = `<button class="icon-button modal-close" data-action="close-modal" aria-label="Fechar janela">${icon('close')}</button><div class="modal-symbol">${icon('sparkle')}</div><h2 id="modal-title">${title}</h2><div class="modal-copy">${content}</div>${button('Entendi', { action: 'close-modal' })}`;
  modal.showModal();
}
function closeModal() { modal.close(); previousFocus?.focus(); }
app.addEventListener('submit', e => {
  if (e.target.id !== 'profile-form') return;
  e.preventDefault();
  const data = new FormData(e.target);
  const input = document.querySelector('#nickname');
  const name = String(data.get('nickname')).trim();
  if (!name) { input.setCustomValidity('Digite seu nome ou um apelido.'); input.reportValidity(); return; }
  state.name = name; state.age = Number(data.get('age')); state.avatar = data.get('avatar');
  location.hash = 'inicio';
});
app.addEventListener('input', e => { if (e.target.id === 'nickname') e.target.setCustomValidity(''); });
app.addEventListener('change', e => {
  if (e.target.name === 'avatar') {
    state.avatar = e.target.value;
    document.querySelector('.companion-orbit .mascot').outerHTML = mascot({ color: selectedColor(), expression: 'excited' });
  }
});
app.addEventListener('click', e => {
  const filter = e.target.closest('[data-filter]');
  if (filter) {
    const scroll = window.scrollY; state.filter = filter.dataset.filter; render();
    [...document.querySelectorAll('[data-filter]')].find(el => el.dataset.filter === state.filter)?.focus({ preventScroll: true });
    window.scrollTo(0, scroll);
  }
  const phase = e.target.closest('[data-phase]');
  if (phase) { const p = demoJourney.find(p => p.number === Number(phase.dataset.phase)); openModal(`Fase ${p.number} · ${p.name}`, `<p>Esta fase mostra o estado <strong>${{done:'concluído',current:'atual',locked:'bloqueado'}[p.state]}</strong> como exemplo de interface.</p><p>O mapa é ilustrativo. Nenhuma atividade foi realizada e nenhum progresso foi registrado.</p>`); }
  const action = e.target.closest('[data-action]')?.dataset.action;
  if (action === 'about') openModal('Um universo em construção', `<p>${brand.name} é o nome provisório desta plataforma para crianças de 3 a 8 anos, acompanhadas por ${brand.mascot}, nosso robô explorador.</p><p>Esta é a Etapa 01: identidade visual e navegação. Jogos, pontuação, conquistas e adaptação por idade ainda não estão disponíveis.</p><p>O perfil fica apenas na memória desta aba. Não há banco de dados nem coleta de informações.</p>`);
  if (action === 'audio') {
    state.muted = !state.muted;
    const el = e.target.closest('button');
    el.innerHTML = icon(state.muted ? 'mute' : 'sound');
    el.setAttribute('aria-pressed', String(!state.muted));
    el.setAttribute('aria-label', state.muted ? 'Ativar prévia de som' : 'Silenciar prévia de som');
    if (!state.muted) playChime();
  }
});
function playChime() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  try {
    const context = new Audio();
    [523.25,659.25,783.99].forEach((note,i) => {
      const oscillator = context.createOscillator(); const gain = context.createGain();
      oscillator.connect(gain); gain.connect(context.destination); oscillator.type = 'sine'; oscillator.frequency.value = note;
      const t = context.currentTime + i * .13;
      gain.gain.setValueAtTime(0, t); gain.gain.linearRampToValueAtTime(.055, t+.02); gain.gain.exponentialRampToValueAtTime(.001, t+.35);
      oscillator.start(t); oscillator.stop(t+.36);
    });
    setTimeout(() => context.close(), 1000);
  } catch { /* A navegação permanece disponível se o dispositivo não reproduzir áudio. */ }
}
modal.addEventListener('click', e => { if (e.target === modal || e.target.closest('[data-action="close-modal"]')) closeModal(); });
modal.addEventListener('close', () => previousFocus?.focus());
window.addEventListener('hashchange', () => { if(modal.open) modal.close(); render({ focus: true }); });
render();
