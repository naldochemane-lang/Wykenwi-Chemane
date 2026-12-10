import './styles/main.css'

type Round = { letter: string; word: string; emoji: string; alt: string; options: string[] }
type Settings = { sound: boolean; animations: boolean }

const rounds: Round[] = [
  { letter: 'N', word: 'nuvem', emoji: '☁️', alt: 'uma nuvem', options: ['N', 'P', 'T'] },
  { letter: 'S', word: 'sapo', emoji: '🐸', alt: 'um sapo', options: ['S', 'M', 'T'] },
  { letter: 'B', word: 'bola', emoji: '⚽', alt: 'uma bola', options: ['B', 'G', 'T'] },
  { letter: 'L', word: 'lua', emoji: '🌙', alt: 'a lua', options: ['L', 'F', 'S'] },
  { letter: 'C', word: 'casa', emoji: '🏠', alt: 'uma casa', options: ['C', 'M', 'P'] },
]

const root = document.querySelector<HTMLDivElement>('#ui')!
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
let settings: Settings = { sound: true, animations: !reduced }
let roundIndex = 0
let stars = Number(localStorage.getItem('wykenwi_stars') || 0)
let feedback: { kind: 'good' | 'bad'; title: string; text: string } | null = null
let wrong = new Set<string>()
let lockedUntil = 0
let settingsOpen = false
let exitOpen = false

const speak = (text: string) => {
  if (!settings.sound || !('speechSynthesis' in window)) return
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'pt-PT'
  utterance.rate = 0.82
  window.speechSynthesis.speak(utterance)
}
const vibrate = (pattern: number | number[]) => navigator.vibrate?.(pattern)
const esc = (value: string) => value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]!))
const current = () => rounds[roundIndex]

function render(): void {
  const game = location.hash === '#jogo'
  root.innerHTML = game ? renderGame() : renderHome()
  if (settingsOpen) root.insertAdjacentHTML('beforeend', renderSettings())
  if (exitOpen) root.insertAdjacentHTML('beforeend', renderExit())
  bind()
  if (game && !feedback) window.setTimeout(() => speak(`${current().word}. Qual é a primeira letra?`), 100)
}

function renderHome(): string {
  return `<main class="view home" aria-labelledby="home-title">
    <header class="topbar"><div class="profile"><div class="avatar" aria-hidden="true">🐣</div><div><strong>Kenny</strong><small>4–6 anos · Perfil infantil</small></div></div><button class="icon-btn" data-action="settings" aria-label="Abrir definições de som e animação">⚙️</button></header>
    <section class="hero"><div class="eyebrow">A tua próxima aventura</div><h1 id="home-title" tabindex="-1">Olá, Kenny!</h1><p>Vamos continuar a aprender sem complicar.</p><div class="continue-card"><div class="activity-icon">🔤</div><div><h2>Continuar o ABC</h2><p>Já tens ${Math.min(stars, 15)} de 15 estrelas</p></div><button class="primary" data-action="start">Continuar</button></div></section>
    <div class="section-head"><h2>Escolher outra actividade</h2><span>4 actividades</span></div>
    <ul class="activities"><li><button class="activity" data-action="start"><span class="activity-icon">🔤</span><span><strong>ABC</strong><small>Letras e sons · ${Math.min(stars, 15)}/15 estrelas</small></span><span class="arrow">›</span></button></li><li><button class="activity" data-action="soon"><span class="activity-icon">🔵</span><span><strong>Vogais</strong><small>Ouve e escolhe · Começar</small></span><span class="arrow">›</span></button></li><li><button class="activity" data-action="soon"><span class="activity-icon">🐊</span><span><strong>Jacaré Guloso</strong><small>Quem tem mais? · Começar</small></span><span class="arrow">›</span></button></li><li><button class="activity" data-action="soon"><span class="activity-icon">🧠</span><span><strong>Memória</strong><small>Encontra os pares · Começar</small></span><span class="arrow">›</span></button></li></ul>
    <div class="summary"><div class="stat"><strong>⭐ ${stars}</strong><small>estrelas</small></div><div class="stat"><strong>🏅 1</strong><small>nível</small></div><div class="stat"><strong>🔥 1</strong><small>dias seguidos</small></div></div>
    <div class="footer-actions"><button class="secondary" data-action="adult">🔐 Área dos pais</button><button class="secondary" data-action="adult">↩ Trocar criança</button></div>
    <p id="toast" class="toast" role="status" aria-live="polite"></p>
  </main>`
}

function renderGame(): string {
  const item = current()
  return `<main class="view game-view ${settings.animations ? '' : 'reduced-motion'}" aria-labelledby="game-title"><div class="game-top"><button class="icon-btn" data-action="exit" aria-label="Sair da actividade">←</button><div class="game-title"><h1 id="game-title" tabindex="-1">Aprende o ABC</h1><div class="dots" aria-label="Ronda ${roundIndex + 1} de ${rounds.length}" role="img">${rounds.map((_, i) => `<i class="${i < roundIndex || (feedback?.kind === 'good' && i === roundIndex) ? 'done' : i === roundIndex ? 'now' : ''}"></i>`).join('')}</div></div></div><div class="stage"><div class="slot">${feedback ? `<div class="feedback ${feedback.kind}"><span class="feedback-icon">${feedback.kind === 'good' ? '🌟' : '💡'}</span><div><strong>${feedback.title}</strong><p>${feedback.text}</p></div>${feedback.kind === 'good' ? `<button class="next" data-action="next">${roundIndex === rounds.length - 1 ? 'Terminar' : 'Próxima'}</button>` : ''}</div>` : '<p class="instruction">Qual é a primeira letra?</p>'}<p class="sr-only" role="status" aria-live="polite">${feedback ? `${feedback.title} ${feedback.text}` : ''}</p></div><button class="picture-card" data-action="listen" aria-label="Ouvir a palavra. Imagem de ${esc(item.alt)}"><span class="picture">${item.emoji}</span><span class="badge">🔊</span></button></div><div class="answers" role="group" aria-label="Escolhe uma letra">${item.options.map(option => `<button class="answer ${feedback?.kind === 'good' && option === item.letter ? 'correct' : wrong.has(option) ? 'wrong' : ''}" data-answer="${option}" ${wrong.has(option) || feedback?.kind === 'good' ? 'disabled' : ''}>${option} ${option.toLowerCase()}</button>`).join('')}</div></main>`
}

function renderSettings(): string { return `<dialog open class="sheet"><h2>Definições rápidas</h2><div class="setting"><span>Som e voz</span><button class="toggle ${settings.sound ? 'on' : ''}" data-action="sound" aria-pressed="${settings.sound}"><span></span></button></div><div class="setting"><span>Animações</span><button class="toggle ${settings.animations ? 'on' : ''}" data-action="animations" aria-pressed="${settings.animations}"><span></span></button></div><button class="secondary wide" data-action="close-settings">Fechar</button></dialog>` }
function renderExit(): string { return `<dialog open class="sheet"><h2>Sair da actividade?</h2><p>Voltas ao menu. As estrelas ganhas ficam guardadas.</p><div class="row"><button class="secondary" data-action="close-exit">Continuar a jogar</button><button class="solid" data-action="confirm-exit">Sair</button></div></dialog>` }

function bind(): void {
  root.querySelectorAll<HTMLElement>('[data-action]').forEach(element => element.addEventListener('click', () => action(element.dataset.action!)))
  root.querySelectorAll<HTMLButtonElement>('[data-answer]').forEach(button => button.addEventListener('click', () => answer(button.dataset.answer!)))
}
function action(name: string): void {
  if (name === 'start') { roundIndex = 0; feedback = null; wrong.clear(); location.hash = 'jogo'; return }
  if (name === 'settings') { settingsOpen = true; render(); return }
  if (name === 'close-settings') { settingsOpen = false; render(); return }
  if (name === 'sound') { settings.sound = !settings.sound; render(); return }
  if (name === 'animations') { settings.animations = !settings.animations; render(); return }
  if (name === 'soon') { const toast = document.querySelector('#toast'); if (toast) toast.textContent = 'Esta actividade ainda não está disponível.'; return }
  if (name === 'listen') { speak(current().word); return }
  if (name === 'exit') { exitOpen = true; render(); return }
  if (name === 'close-exit') { exitOpen = false; render(); return }
  if (name === 'confirm-exit') { exitOpen = false; feedback = null; location.hash = 'inicio'; return }
  if (name === 'next') { if (roundIndex === rounds.length - 1) { location.hash = 'inicio'; feedback = null; return } roundIndex++; feedback = null; wrong.clear(); render() }
}
function answer(letter: string): void {
  if (Date.now() < lockedUntil || feedback?.kind === 'good' || wrong.has(letter)) return
  lockedUntil = Date.now() + 500
  const item = current()
  if (letter !== item.letter) { wrong.add(letter); feedback = { kind: 'bad', title: 'Quase!', text: 'Ouve a palavra outra vez e repara no primeiro som.' }; vibrate([30, 50, 30]); speak(feedback.text); render(); return }
  stars = Math.min(15, stars + 1); localStorage.setItem('wykenwi_stars', String(stars)); feedback = { kind: 'good', title: 'Muito bem!', text: `${item.word[0].toUpperCase()}${item.word.slice(1)} começa com a letra ${item.letter}.` }; vibrate(40); speak(feedback.text); render()
}
window.addEventListener('hashchange', () => { settingsOpen = false; exitOpen = false; render() })
window.addEventListener('popstate', () => render())
if (!location.hash) location.hash = 'inicio'
render()
