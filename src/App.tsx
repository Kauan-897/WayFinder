import { useState } from 'react';
import { AccessibilityBar } from './components/AccessibilityBar';
import { AlertsBell } from './components/AlertsBell';
import { Icon, IconName } from './components/WayIcons';
import { useProfile } from './hooks/state';
import { Documents } from './pages/Documents';
import { Finance } from './pages/Finance';
import { Guide } from './pages/Guide';
import { Hub } from './pages/Hub';
import { Landing } from './pages/Landing';
import { Legal } from './pages/Legal';
import { Onboarding } from './pages/Onboarding';

const TABS: {
  id: string;
  label: string;
  icon: IconName;
  heading: string;
  subtitle: (name: string, dest: string) => string;
}[] = [
  {
    id: 'hub',
    label: 'Visão Geral',
    icon: 'grid',
    heading: 'Seu próximo capítulo começa aqui.',
    subtitle: (name) => `Olá${name ? `, ${name}` : ''}. Vamos transformar seu sonho em um plano?`,
  },
  {
    id: 'financas',
    label: 'Finanças',
    icon: 'wallet',
    heading: 'Planos grandes. Contas no lugar.',
    subtitle: (_, dest) => `Seu planejamento financeiro para ${dest}, em um só lugar.`,
  },
  {
    id: 'documentos',
    label: 'Documentos',
    icon: 'file',
    heading: 'Tudo pronto para ir mais longe.',
    subtitle: (_, dest) => `Checklist e validades para viajar para ${dest}.`,
  },
  {
    id: 'guia',
    label: 'Guia',
    icon: 'book',
    heading: 'Sinta-se em casa, antes de chegar.',
    subtitle: (_, dest) => `Primeiros passos, moradia e saúde em ${dest}.`,
  },
  {
    id: 'leis',
    label: 'Leis',
    icon: 'law',
    heading: 'Informação para viajar com confiança.',
    subtitle: (_, dest) => `Regras de entrada, reciprocidade e prazos em ${dest}.`,
  },
];

export default function App() {
  const { profile, setProfile, update } = useProfile();
  // ?tab=documentos abre direto na aba (atalhos do app instalado e clique nas notificações)
  const [tab, setTab] = useState(() => {
    const t = new URLSearchParams(window.location.search).get('tab');
    return TABS.some((x) => x.id === t) ? t! : 'hub';
  });
  // Página inicial pública: aparece primeiro para quem ainda não tem perfil,
  // e pode ser reaberta pelo logo da barra lateral.
  const [landing, setLanding] = useState(!profile);

  const enter = (nextTab = 'hub', destino?: string) => {
    window.speechSynthesis?.cancel();
    if (profile) {
      if (destino) update({ destino });
      setTab(TABS.some((t) => t.id === nextTab) ? nextTab : 'hub');
    }
    setLanding(false);
    window.scrollTo(0, 0);
  };

  if (landing) {
    return (
      <>
        <AccessibilityBar />
        <Landing enter={enter} logged={!!profile} />
      </>
    );
  }

  if (!profile) {
    return (
      <>
        <AccessibilityBar />
        <div className="mx-auto max-w-lg px-4 pt-4">
          <button onClick={() => setLanding(true)} className="tap inline-flex items-center gap-2 text-sm text-muted hover:text-brand">
            ← Voltar ao início
          </button>
        </div>
        <main>
          <Onboarding onDone={setProfile} />
        </main>
      </>
    );
  }

  const currentTab = TABS.find((t) => t.id === tab) || TABS[0];
  const userName = (profile as { name?: string }).name || 'Explorador(a)';
  const userDest =
    (profile as { destination?: string; country?: string }).destination ||
    (profile as { country?: string }).country ||
    'seu destino';
  const initials =
    userName
      .split(' ')
      .slice(0, 2)
      .map((n) => n[0]?.toUpperCase())
      .join('') || 'WF';

  const page = {
    hub: <Hub profile={profile} update={update} go={setTab} />,
    financas: <Finance profile={profile} update={update} />,
    documentos: <Documents profile={profile} update={update} />,
    guia: <Guide profile={profile} update={update} />,
    leis: <Legal />,
  }[tab];

  return (
    <div className="min-h-screen bg-bg text-ink md:flex">
      {/* Sidebar editorial no desktop */}
      <aside
        className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-line bg-surface px-5 py-4 md:flex"
        aria-label="Navegação principal"
      >
        <a
          href="#inicio"
          aria-label="Voltar à página inicial"
          onClick={(e) => {
            e.preventDefault();
            setLanding(true);
            window.scrollTo(0, 0);
          }}
          className="mb-6 flex items-center gap-3 px-2 py-2"
        >
          <span className="relative flex h-9 w-9 items-center justify-center rounded-full border-[1.5px] border-brand">
            <svg aria-hidden="true" viewBox="0 0 32 32" className="h-7 w-7">
              <path d="m16 3 5 13-5-2-5 2z" fill="#EF4444" />
              <path d="m16 29-5-13 5 2 5-2z" fill="currentColor" className="text-brand" />
            </svg>
          </span>
          <span className="font-heading text-[24px] font-extrabold tracking-[-0.05em]">
            wayfinder<span className="text-brand">.</span>
          </span>
        </a>

        <p className="mb-2 px-3 text-[11px] font-semibold tracking-[0.13em] text-muted uppercase">
          Seu planejamento
        </p>

        <nav className="space-y-1.5">
          {TABS.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                aria-current={active ? 'page' : undefined}
                className={`tap flex w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-medium transition ${
                  active
                    ? 'bg-brand/10 font-semibold text-brand'
                    : 'text-muted hover:bg-line/60 hover:text-ink'
                }`}
              >
                <Icon name={t.icon} />
                <span>{t.label}</span>
                {active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-brand" />}
              </button>
            );
          })}
        </nav>

        {/* Card de apoio + perfil no rodapé da sidebar */}
        <div className="mt-auto pt-4">
          <div className="mb-4 rounded-xl border border-line bg-bg p-4">
            <span className="mb-2 inline-flex rounded-lg bg-surface p-2 text-brand shadow-2xs">
              <Icon name="globe" />
            </span>
            <h3 className="font-heading text-sm font-semibold">O mundo é seu.</h3>
            <p className="mt-1 text-xs leading-5 text-muted">
              Um passo de cada vez, a gente chega lá.
            </p>
            <button
              onClick={() => setTab('guia')}
              className="tap mt-2 flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline"
            >
              Explore seu guia <Icon name="arrow" className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-line pt-4">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand/15 font-heading text-xs font-bold text-brand">
                {initials}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{userName}</p>
                <p className="truncate text-xs text-muted">{userDest}</p>
              </div>
            </div>

            <button
              title="Sair / refazer cadastro"
              aria-label="Sair ou refazer cadastro"
              onClick={() => confirm('Apagar perfil local e recomeçar?') && setProfile(null)}
              className="tap flex items-center justify-center rounded-lg text-muted hover:bg-line/60 hover:text-danger"
            >
              <Icon name="out" />
            </button>
          </div>
        </div>
      </aside>

      {/* Área principal */}
      <div className="min-w-0 flex-1">
        <AccessibilityBar />

        <main className="mx-auto max-w-[1320px] px-4 pb-28 pt-6 md:px-8 md:pb-12">
          {/* Cabeçalho editorial dinâmico por aba */}
          <header className="mb-7 border-b border-line pb-5">
            <div className="mb-1.5 flex items-center justify-between gap-2 text-xs text-muted">
              <span className="flex items-center gap-2">
                <span>Seu espaço</span>
                <span>/</span>
                <span className="font-medium text-ink">{currentTab.label}</span>
              </span>
              <AlertsBell profile={profile} go={setTab} />
            </div>
            <h1 className="font-heading text-2xl font-bold tracking-[-0.03em] sm:text-[30px]">
              {currentTab.heading}
            </h1>
            <p className="mt-1.5 text-sm text-muted">
              {currentTab.subtitle(userName, userDest)}
            </p>
          </header>

          {/* Conteúdo real da sua página */}
          {page}

          <footer className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5 text-xs text-muted">
            <span className="flex items-center gap-2">
              <Icon name="globe" className="h-4 w-4 text-brand" />
              Feito para quem sonha além das fronteiras.
            </span>
            <span>WayFinder © {new Date().getFullYear()}</span>
          </footer>
        </main>
      </div>

      {/* Barra inferior no mobile */}
      <nav
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-surface md:hidden"
        aria-label="Navegação principal"
      >
        {TABS.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              aria-current={active ? 'page' : undefined}
              className={`tap flex flex-col items-center justify-center gap-1 py-2 text-xs ${
                active ? 'font-bold text-brand' : 'text-muted'
              }`}
            >
              <Icon name={t.icon} />
              <span>{t.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}