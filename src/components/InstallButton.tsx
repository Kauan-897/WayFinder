import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

/**
 * Botão "Instalar app" (PWA).
 *
 * - Chrome/Edge (Android, Windows, Mac): usa o aviso de instalação do próprio navegador.
 * - iPhone/iPad e Safari: a Apple não deixa o site abrir esse aviso, então mostramos o passo a passo.
 * - Já instalado (aberto como app): o botão some.
 */

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

// O navegador pode disparar o evento antes do React montar: guardamos aqui.
let deferred: BeforeInstallPromptEvent | null = null;
const listeners = new Set<() => void>();
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferred = e as BeforeInstallPromptEvent;
    listeners.forEach((l) => l());
  });
  window.addEventListener('appinstalled', () => {
    deferred = null;
    listeners.forEach((l) => l());
  });
}

export function isStandalone() {
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function platform(): 'ios' | 'safari' | 'firefox' | 'other' {
  const ua = navigator.userAgent;
  const iOS = /iPad|iPhone|iPod/.test(ua) || (ua.includes('Macintosh') && navigator.maxTouchPoints > 1);
  if (iOS) return 'ios';
  if (/Firefox\//.test(ua)) return 'firefox';
  if (/Safari\//.test(ua) && !/Chrome|Chromium|Edg\//.test(ua)) return 'safari';
  return 'other';
}

const STEPS: Record<ReturnType<typeof platform>, string[]> = {
  ios: ['Abra este site no Safari.', 'Toque em Compartilhar (quadrado com a seta para cima).', 'Escolha "Adicionar à Tela de Início" e confirme.'],
  safari: ['No Safari do Mac, abra o menu Arquivo.', 'Clique em "Adicionar ao Dock".'],
  firefox: ['O Firefox para computador não instala sites como app.', 'Abra no Chrome ou no Edge e use o botão Instalar, ou crie um favorito.'],
  other: ['Abra o menu do navegador (⋮ ou …).', 'Procure "Instalar WayFinder" ou "Adicionar à tela inicial".'],
};

export function InstallButton({ className = '' }: { className?: string }) {
  const [, force] = useState(0);
  const [help, setHelp] = useState(false);
  const [installed, setInstalled] = useState(() => isStandalone());

  useEffect(() => {
    const l = () => {
      force((n) => n + 1);
      setInstalled(isStandalone());
    };
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  }, []);

  if (installed) return null;

  async function install() {
    if (deferred) {
      await deferred.prompt();
      const { outcome } = await deferred.userChoice;
      if (outcome === 'accepted') deferred = null;
      force((n) => n + 1);
      return;
    }
    setHelp(true);
  }

  const p = platform();

  return (
    <>
      <button type="button" onClick={install} className={className} aria-haspopup={deferred ? undefined : 'dialog'}>
        <span aria-hidden="true">📲</span> Instalar app
      </button>
      {/* Portal no <body>: a barra de acessibilidade tem backdrop-blur, que "prende" elementos fixed dentro dela */}
      {help && createPortal(
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center" onClick={() => setHelp(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="install-title"
            className="w-full max-w-sm rounded-2xl border border-line bg-surface p-5 text-ink shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <img src="/icons/icon-192.png" alt="" className="h-12 w-12 rounded-xl" />
              <div>
                <h2 id="install-title" className="font-heading text-base font-bold">Instalar o WayFinder</h2>
                <p className="text-xs text-muted">Abre como aplicativo, com ícone na tela inicial.</p>
              </div>
            </div>
            <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm">
              {STEPS[p].map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
            <button type="button" onClick={() => setHelp(false)} className="tap mt-5 w-full rounded-lg bg-brand text-sm font-semibold text-white">
              Entendi
            </button>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
