import { useEffect, useState } from 'react';
import { InstallButton } from './InstallButton';

/** Barra fixa superior: A− / 100% / A+, leitura em voz alta e tema claro/escuro. */
export function AccessibilityBar() {
  const [scale, setScale] = useState(() => Number(safeGet('wf:scale') ?? 100));
  const [dark, setDark] = useState(() => {
    const saved = safeGet('wf:theme');
    return saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
  });
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    document.documentElement.style.setProperty('--wf-font-scale', `${scale}%`);
    safeSet('wf:scale', String(scale));
  }, [scale]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    safeSet('wf:theme', dark ? 'dark' : 'light');
  }, [dark]);

  const tts = 'speechSynthesis' in window;

  function toggleSpeech() {
    if (!tts) return;
    if (speaking) {
      speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const text = document.querySelector('main')?.innerText ?? '';
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'pt-BR';
    u.onend = () => setSpeaking(false);
    speechSynthesis.speak(u);
    setSpeaking(true);
  }

  const btn = 'tap rounded-lg px-3 font-semibold hover:bg-line focus-visible:outline-2 focus-visible:outline-brand';

  return (
    <div className="sticky top-0 z-30 flex flex-wrap items-center justify-end gap-1 border-b border-line bg-surface/95 px-4 backdrop-blur" role="toolbar" aria-label="Acessibilidade">
      <button className={btn} onClick={() => setScale((s) => Math.max(80, s - 10))} aria-label="Diminuir texto">A−</button>
      <button className={btn} onClick={() => setScale(100)} aria-label="Tamanho padrão do texto">{scale}%</button>
      <button className={btn} onClick={() => setScale((s) => Math.min(160, s + 10))} aria-label="Aumentar texto">A+</button>
      {tts && (
        <button className={btn} onClick={toggleSpeech} aria-pressed={speaking}>
          {speaking ? '■ Parar leitura' : '🔊 Ouvir'}
        </button>
      )}
      <InstallButton className={btn} />
      <button className={btn} onClick={() => setDark((d) => !d)} aria-label="Alternar tema">
        {dark ? '☀️ Claro' : '🌙 Escuro'}
      </button>
    </div>
  );
}

function safeGet(k: string) {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
}
function safeSet(k: string, v: string) {
  try {
    localStorage.setItem(k, v);
  } catch {
    /* ignore */
  }
}
