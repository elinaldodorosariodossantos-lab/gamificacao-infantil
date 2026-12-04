import { brand } from './config.js';
let serial = 0;
export const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function icon(name, cls = '') {
  const paths = {
    home: '<path d="m3 11 9-8 9 8v9a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
    games: '<path d="M7 7h10c4 0 6 12 3 13-2 1-4-3-5-3H9c-1 0-3 4-5 3C1 19 3 7 7 7Z"/><path d="M7 10v6M4 13h6m6-2h.01M19 14h.01"/>',
    map: '<path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16"/>',
    sound: '<path d="M11 4 6 8H3v8h3l5 4zM15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
    mute: '<path d="M11 4 6 8H3v8h3l5 4zM16 9l6 6m0-6-6 6"/>',
    star: '<path d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/>',
    play: '<path d="m9 5 11 7-11 7z"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
    close: '<path d="m6 6 12 12M6 18 18 6"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    sparkle: '<path d="m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/>',
    trophy: '<path d="M7 3h10v7a5 5 0 0 1-10 0zM7 5H3v3a4 4 0 0 0 4 4m10-7h4v3a4 4 0 0 1-4 4m-5 3v6m-4 0h8"/>',
  };
  return `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.sparkle}</svg>`;
}
export function logo() { return `<a class="logo" href="#biblioteca" aria-label="${brand.name}, biblioteca de jogos"><svg viewBox="0 0 60 60" aria-hidden="true"><ellipse cx="30" cy="30" rx="27" ry="11" transform="rotate(-30 30 30)" fill="none" stroke="var(--yellow)" stroke-width="5"/><circle cx="30" cy="30" r="13" fill="currentColor"/><circle cx="47" cy="14" r="5" fill="var(--blue)"/></svg><span>${brand.name}<small>APRENDER É UMA AVENTURA</small></span></a>`; }
export function button(label, { href, action, variant = 'primary', symbol, extra = '' } = {}) {
  const content = `${symbol ? icon(symbol) : ''}<span>${label}</span>`;
  return href ? `<a class="button ${variant}" href="${href}" ${extra}>${content}</a>` : `<button class="button ${variant}" ${action ? `data-action="${action}"` : ''} ${extra}>${content}</button>`;
}
export function mascot({ color = 'purple', expression = 'happy', cls = '', decorative = false } = {}) {
  const id = `robot-${++serial}`;
  const accent = {purple:'var(--purple-secondary)',blue:'var(--blue)',pink:'var(--pink)'}[color] || 'var(--purple-secondary)';
  return `<svg class="mascot ${cls}" viewBox="0 0 360 400" ${decorative ? 'aria-hidden="true"' : `role="img" aria-label="${brand.mascot}, um robô explorador sorridente"`}>
  <defs><linearGradient id="${id}-shell" x2=".8" y2="1"><stop stop-color="var(--white)"/><stop offset="1" stop-color="var(--sky)"/></linearGradient><linearGradient id="${id}-accent" x2=".6" y2="1"><stop stop-color="${accent}"/><stop offset="1" stop-color="var(--purple-dark)"/></linearGradient><linearGradient id="${id}-face" x2="0" y2="1"><stop stop-color="var(--purple-deep)"/><stop offset="1" stop-color="var(--ink)"/></linearGradient></defs>
  <ellipse cx="182" cy="371" rx="88" ry="13" fill="var(--purple-deep)" opacity=".15"/>
  <g class="robot-body"><path d="M143 303 130 345q-5 22 23 19l24-9 2-49m32-3 20 40q9 23-18 23l-29-12-1-46" fill="url(#${id}-accent)"/>
  <path d="M124 223q-25 3-41 38l-5 16q-6 19 10 23 15 4 22-13l25-30" fill="url(#${id}-shell)" stroke="var(--sky)" stroke-width="3"/>
  <g class="robot-hand"><path d="M235 224q24 8 43-24l11-25q7-13 20-7 12 7 6 21l-11 29q-22 47-63 40" fill="url(#${id}-shell)" stroke="var(--sky)" stroke-width="3"/><path d="m292 174-1-18m12 18 7-14" stroke="var(--sky)" stroke-width="10" stroke-linecap="round"/></g>
  <rect x="120" y="218" width="124" height="105" rx="43" fill="url(#${id}-shell)"/>
  <path d="M137 249q45 17 90 0v38q-45 28-90 0z" fill="url(#${id}-accent)"/>
  <circle cx="182" cy="273" r="15" fill="var(--yellow)"/><path d="m183 262-9 13h8l-2 10 10-14h-8z" fill="var(--purple-dark)"/>
  <path d="M181 85V57" stroke="var(--sky)" stroke-width="9"/><circle cx="181" cy="47" r="13" fill="var(--yellow)"/><circle cx="178" cy="43" r="4" fill="var(--white)" opacity=".7"/>
  <rect x="63" y="138" width="30" height="51" rx="14" fill="url(#${id}-accent)"/><rect x="270" y="138" width="30" height="51" rx="14" fill="url(#${id}-accent)"/>
  <rect x="80" y="83" width="204" height="153" rx="61" fill="url(#${id}-shell)"/>
  <path d="M114 104q63-24 118 0" stroke="var(--white)" stroke-width="8" stroke-linecap="round" fill="none"/>
  <rect x="100" y="120" width="164" height="93" rx="37" fill="url(#${id}-face)"/>
  ${expression === 'excited' ? '<path d="m124 155 15-10 14 10m56 0 15-10 14 10" stroke="var(--blue)" stroke-width="9" fill="none" stroke-linecap="round"/>' : '<ellipse cx="140" cy="155" rx="12" ry="17" fill="var(--blue)"/><ellipse cx="224" cy="155" rx="12" ry="17" fill="var(--blue)"/><circle cx="144" cy="149" r="4" fill="var(--white)"/><circle cx="228" cy="149" r="4" fill="var(--white)"/>'}
  <path d="M167 178q15 18 30 0" fill="var(--white)"/><ellipse cx="120" cy="180" rx="9" ry="5" fill="var(--pink)" opacity=".7"/><ellipse cx="244" cy="180" rx="9" ry="5" fill="var(--pink)" opacity=".7"/></g></svg>`;
}
export function art(type, cls = '') {
  const id = `art-${++serial}`;
  const drawings = {
    football: `<path d="M0 115Q160 60 360 115v125H0" fill="var(--grass-light)"/><path d="M0 181h360M180 100v140" stroke="var(--white)" stroke-width="3" opacity=".4"/><ellipse cx="180" cy="177" rx="47" ry="28" fill="none" stroke="var(--white)" stroke-width="3" opacity=".4"/><path d="M214 142V66h99v78m-99-78 15 17h69l15-17m-84 17v57m69-57v57m-84-36h99m-99 21h99" fill="none" stroke="var(--white)" stroke-width="4"/><g transform="translate(63 63) rotate(-12)"><rect width="58" height="66" rx="13" fill="var(--yellow)"/><text x="29" y="48" text-anchor="middle" fill="var(--purple-dark)" font-size="45" font-weight="900">A</text></g><g transform="translate(125 36) rotate(10)"><rect width="48" height="57" rx="12" fill="var(--white)"/><text x="24" y="42" text-anchor="middle" fill="var(--purple)" font-size="37" font-weight="900">B</text></g><circle cx="166" cy="169" r="36" fill="var(--white)"/><path d="m157 149 21 2 6 19-17 14-18-14zM145 141l12 8m21 2 13-12m-7 31 16 8m-33 6-1 20m-17-34-17 6" fill="var(--ink)" stroke="var(--ink)" stroke-width="5"/>`,
    race: `<path d="M90 240Q105 159 215 137T260 74T150 39" fill="none" stroke="var(--purple-dark)" stroke-width="83"/><path d="M90 240Q105 159 215 137T260 74T150 39" fill="none" stroke="var(--white)" stroke-width="3" stroke-dasharray="13 15"/><g transform="translate(135 139) rotate(-20)"><rect x="0" y="0" width="86" height="48" rx="18" fill="var(--yellow)"/><rect x="22" y="-12" width="44" height="30" rx="10" fill="var(--blue)"/><rect x="4" y="33" width="20" height="22" rx="7" fill="var(--ink)"/><rect x="64" y="33" width="20" height="22" rx="7" fill="var(--ink)"/></g><text x="57" y="103" fill="var(--white)" font-size="65" font-weight="900" transform="rotate(-12 57 103)">1</text><text x="278" y="203" fill="var(--cream)" font-size="66" font-weight="900">2</text><text x="73" y="177" fill="var(--purple-dark)" font-size="38" font-weight="900">3</text>`,
    colors: `<path d="M0 199q78-65 164 0t196-4v45H0" fill="var(--pink)"/><g transform="translate(177 120) rotate(-17)"><ellipse rx="91" ry="72" fill="var(--cream)"/><ellipse cx="38" cy="13" rx="24" ry="19" fill="var(--pink-light)"/><circle cx="-50" cy="-23" r="17" fill="var(--purple-secondary)"/><circle cx="-9" cy="-45" r="17" fill="var(--blue)"/><circle cx="35" cy="-35" r="17" fill="var(--green)"/><circle cx="-51" cy="22" r="16" fill="var(--orange)"/><circle cx="-14" cy="42" r="15" fill="var(--yellow)"/></g><g transform="translate(247 133) rotate(35)"><rect x="-7" y="-75" width="14" height="123" rx="7" fill="var(--purple-dark)"/><path d="M-11-65q-9-25 11-38 20 13 11 38" fill="var(--blue)"/></g>`,
    shapes: `<path d="M0 204q100-30 180 0t180 0v36H0" fill="var(--blue)"/><rect x="65" y="103" width="86" height="86" rx="15" fill="var(--yellow)" transform="rotate(-13 108 146)"/><path d="m226 51 61 110H165z" fill="var(--pink)" stroke="var(--pink-light)" stroke-width="5" stroke-linejoin="round"/><circle cx="242" cy="177" r="39" fill="var(--purple-secondary)"/><path d="m207 67 14-24m-95 26-14-19m183 59 20-5" stroke="var(--white)" stroke-width="5" stroke-linecap="round"/>`,
    sounds: `<circle cx="180" cy="128" r="77" fill="var(--purple-secondary)"/><path d="M123 137v-23a57 57 0 0 1 114 0v23" fill="none" stroke="var(--yellow)" stroke-width="17"/><rect x="106" y="115" width="35" height="62" rx="14" fill="var(--yellow)"/><rect x="220" y="115" width="35" height="62" rx="14" fill="var(--yellow)"/><path d="M168 107v59m0-51 33-7v50" stroke="var(--white)" stroke-width="7" fill="none"/><ellipse cx="159" cy="169" rx="13" ry="9" fill="var(--white)"/><ellipse cx="192" cy="160" rx="13" ry="9" fill="var(--white)"/><path d="m64 98 9-23 22 9m196 89 11-26 20 7" stroke="var(--blue)" stroke-width="7" fill="none"/>`,
    pairs: `<g transform="translate(69 59) rotate(-12 45 60)"><rect width="91" height="122" rx="16" fill="var(--white)"/><path d="m45 25 10 21 24 3-17 17 4 25-21-12-21 12 4-25-17-17 24-3z" fill="var(--yellow)"/></g><g transform="translate(198 65) rotate(12 45 60)"><rect width="91" height="122" rx="16" fill="var(--white)"/><path d="m45 25 10 21 24 3-17 17 4 25-21-12-21 12 4-25-17-17 24-3z" fill="var(--yellow)"/></g><path d="M155 124q25-25 46 0" fill="none" stroke="var(--purple)" stroke-width="5" stroke-dasharray="5 7"/>`,
    sequence: `<path d="M40 166h280" stroke="var(--orange)" stroke-width="7" stroke-dasharray="6 10"/><circle cx="69" cy="121" r="31" fill="var(--pink)"/><rect x="120" y="90" width="62" height="62" rx="12" fill="var(--purple-secondary)" transform="rotate(8 151 121)"/><circle cx="233" cy="121" r="31" fill="var(--pink)"/><text x="294" y="144" fill="var(--purple-dark)" font-size="65" font-weight="900">?</text>`,
  };
  return `<svg class="game-art ${cls}" viewBox="0 0 360 240" aria-hidden="true"><defs><radialGradient id="${id}"><stop stop-color="var(--white)" stop-opacity=".3"/><stop offset="1" stop-color="var(--white)" stop-opacity="0"/></radialGradient></defs><rect width="360" height="240" fill="url(#${id})"/><circle cx="315" cy="33" r="41" fill="var(--white)" opacity=".1"/><circle cx="30" cy="210" r="50" fill="var(--white)" opacity=".1"/>${drawings[type] || drawings.shapes}</svg>`;
}
export function gameCard(game) { return `<article class="game-card"><button type="button" data-game="${game.id}" class="card-illustration ${game.color}" aria-label="Conhecer ${game.name}" ${game.id === 'fut-letras' ? '' : 'aria-haspopup="dialog"'}>${art(game.art)}<span class="art-spark">${icon('sparkle')}</span></button><div class="card-copy"><span class="eyebrow">${game.category}</span><h2><button type="button" data-game="${game.id}" ${game.id === 'fut-letras' ? '' : 'aria-haspopup="dialog"'}>${game.name}</button></h2><p>${game.description}</p><button type="button" class="card-link" data-game="${game.id}" aria-label="Explorar ${game.name}" ${game.id === 'fut-letras' ? '' : 'aria-haspopup="dialog"'}>${icon('play')} Explorar</button></div></article>`; }
