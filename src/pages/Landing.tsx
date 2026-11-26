import { useState } from 'react';
import { Icon, type IconName } from '../components/WayIcons';

/**
 * Página inicial pública (antes do login), trazida do protótipo do Figma Make.
 * `enter(tab?, destino?)` leva para o cadastro (sem perfil) ou para o painel (com perfil).
 */
export function Landing({ enter, logged }: { enter: (tab?: string, destino?: string) => void; logged: boolean }) {
  const [menu, setMenu] = useState(false);

  const primary =
    'inline-flex min-h-12 items-center justify-center gap-2 rounded-sm bg-blue-700 px-7 text-sm font-medium text-white transition hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400';
  const ghost =
    'inline-flex min-h-12 items-center justify-center gap-2 rounded-sm border border-white/70 px-6 text-sm font-medium text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white';
  const kicker = 'text-xs font-semibold tracking-[0.2em] text-brand';
  const line = <span className="mx-auto mt-5 block h-[3px] w-16 rounded-full bg-brand" />;
  const startLabel = logged ? 'Ir para meu painel' : 'Começar minha jornada';

  const destinos = [
    { code: 'PT', nome: 'Portugal', title: 'Portugal, um novo capítulo', text: 'Cidades cheias de história, novos encontros e um idioma que já é de casa.', image: '/images/lisbon.jpg', tag: 'CULTURA & NOVOS COMEÇOS' },
    { code: 'CL', nome: 'Chile', title: 'Chile, além do horizonte', text: 'Entre montanhas e possibilidades, encontre um caminho com a sua cara.', image: '/images/adventure-explore.jpg', tag: 'NATUREZA & DESCOBERTAS' },
  ];

  const passos: { n: string; icon: IconName; title: string; text: string; tab: string }[] = [
    { n: '01', icon: 'globe', title: 'Encontre seu destino', text: 'Explore possibilidades e descubra o que faz sentido para o seu momento.', tab: 'hub' },
    { n: '02', icon: 'wallet', title: 'Prepare suas finanças', text: 'Defina sua meta, simule o câmbio e acompanhe cada conquista.', tab: 'financas' },
    { n: '03', icon: 'file', title: 'Organize os documentos', text: 'Seu checklist de viagem, com prazos e validades sempre à mão.', tab: 'documentos' },
    { n: '04', icon: 'plane', title: 'Embarque com confiança', text: 'Conheça as orientações do destino e prepare seu novo começo.', tab: 'guia' },
  ];

  const paisagens = [
    { src: '/images/mountain-snow.jpg', title: 'Para ir além', text: 'Novos horizontes', tab: 'hub' },
    { src: '/images/adventure-hero.jpg', title: 'Para desacelerar', text: 'Mais espaço para descobrir', tab: 'guia' },
    { src: '/images/lisbon.jpg', title: 'Para recomeçar', text: 'Um novo jeito de chamar de casa', tab: 'financas' },
  ];

  const navLinks = [
    { label: 'Início', href: '#inicio' },
    { label: 'Como funciona', href: '#como-funciona' },
    { label: 'Destinos', href: '#destinos' },
  ];

  return (
    <div className="overflow-x-hidden bg-surface text-ink">
      <main>
        {/* Hero */}
        <section id="inicio" className="relative flex min-h-[690px] flex-col bg-slate-800 text-white md:min-h-[770px]">
          <Photo src="/images/mountain-horizon.jpg" alt="Cordilheira azul sob um céu aberto, com montanhas até o horizonte" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-[#102C46]/45" />

          <header className="relative z-20 mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-6 py-6 md:px-10">
            <a href="#inicio" aria-label="WayFinder, início" className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/70">
                <svg aria-hidden="true" viewBox="0 0 32 32" className="h-8 w-8">
                  <path d="m16 3 5 13-5-2-5 2z" fill="#EF4444" />
                  <path d="m16 29-5-13 5 2 5-2z" fill="white" />
                </svg>
              </span>
              <span>
                <span className="block font-heading text-2xl font-extrabold tracking-[-0.05em]">wayfinder.</span>
                <span className="block text-[12px] tracking-[0.19em]">SEU MUNDO, MAIS PERTO</span>
              </span>
            </a>

            <nav aria-label="Navegação da página inicial" className="hidden items-center gap-7 text-sm lg:flex">
              {navLinks.map((l) => (
                <a key={l.href} href={l.href} className="flex min-h-11 items-center hover:underline">{l.label}</a>
              ))}
              <button onClick={() => enter('guia')} className="min-h-11 hover:underline">Guia de viagem</button>
              {!logged && <button onClick={() => enter()} className="min-h-11 hover:underline">Entrar</button>}
              <button onClick={() => enter()} className={ghost}>
                {logged ? 'Meu painel' : 'Começar meu plano'} <Icon name="arrow" className="h-4 w-4" />
              </button>
            </nav>

            <button aria-label="Abrir menu" aria-expanded={menu} onClick={() => setMenu(!menu)} className={`${ghost} lg:hidden`}>
              {menu ? 'Fechar' : 'Menu'} <Icon name="chevron" />
            </button>
            {menu && (
              <nav aria-label="Menu mobile" className="absolute inset-x-5 top-24 flex flex-col rounded-xl bg-slate-900 p-5 text-sm shadow-xl lg:hidden">
                {navLinks.map((l) => (
                  <a key={l.href} href={l.href} onClick={() => setMenu(false)} className="flex min-h-12 items-center">{l.label}</a>
                ))}
                <button onClick={() => enter()} className={primary}>{startLabel} <Icon name="arrow" /></button>
              </nav>
            )}
          </header>

          <div className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center px-6 pb-20 pt-16 text-center">
            <p className="text-xs font-semibold tracking-[0.25em] md:text-sm">NOVOS HORIZONTES. NOVAS POSSIBILIDADES.</p>
            <span className="mt-6 block h-px w-12 bg-white" />
            <h1 className="mt-7 font-heading text-[42px] font-semibold leading-[1.08] tracking-[-0.03em] sm:text-[56px] md:text-[80px]">
              O mundo é grande.
              <br />
              Seu próximo passo, simples.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7">
              Existe uma vida inteira além do que você conhece. Planeje sua jornada com clareza, no seu tempo e do seu jeito.
            </p>
            <div className="mt-9 flex flex-wrap justify-center gap-4">
              <button onClick={() => enter()} className={primary}>{startLabel} <Icon name="arrow" className="h-4 w-4" /></button>
              <a href="#destinos" className={ghost}>Explorar destinos</a>
            </div>
          </div>
          <a href="#destinos" className="relative mx-auto mb-7 flex min-h-11 items-center gap-2 text-xs tracking-[0.16em]">
            O PRÓXIMO CAPÍTULO É SEU <Icon name="chevron" className="h-4 w-4" />
          </a>
        </section>

        {/* Boas-vindas */}
        <section className="bg-bg px-6 py-16 md:py-20">
          <div className="mx-auto grid max-w-6xl gap-8 md:grid-cols-[1fr_1.2fr] md:gap-20 md:px-12">
            <div>
              <p className={kicker}>BEM-VINDO AO SEU NOVO COMEÇO</p>
              <h2 className="mt-4 font-heading text-3xl font-semibold leading-tight tracking-[-0.03em] md:text-4xl">Grandes mudanças.<br />Um caminho mais leve.</h2>
            </div>
            <div>
              <p className="text-base leading-8 text-muted">Mudar de paisagem pode mudar tudo. Seja para descobrir uma nova cultura, estudar ou começar de novo, o WayFinder ajuda você a transformar vontade em direção.</p>
              <p className="mt-3 text-sm leading-7 text-muted">Finanças, documentos e orientações juntos. Para você passar menos tempo entre dúvidas e mais tempo imaginando o que vem pela frente.</p>
              <button onClick={() => enter('guia')} className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-sm border border-brand px-6 text-sm font-medium text-brand">
                Conheça seu caminho <Icon name="arrow" className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>

        {/* Destinos em destaque */}
        <section id="destinos" className="mx-auto max-w-6xl scroll-mt-16 px-6 py-20 md:px-12 md:py-24">
          <div className="text-center">
            <p className={kicker}>SEU PRÓXIMO HORIZONTE</p>
            <h2 className="mt-3 font-heading text-3xl font-bold tracking-[-0.03em] md:text-4xl">Grandes histórias começam com um destino.</h2>
            {line}
            <p className="mt-5 text-sm leading-6 text-muted">Novas culturas, novos caminhos. Encontre a inspiração para dar o primeiro passo.</p>
          </div>
          <div className="mt-12 grid gap-10 md:grid-cols-2">
            {destinos.map((d) => (
              <article key={d.code} className="min-w-0 text-center">
                <button aria-label={`Explorar ${d.nome}`} onClick={() => enter('hub', d.code)} className="group block w-full overflow-hidden rounded-sm focus-visible:ring-2 focus-visible:ring-brand">
                  <Photo src={d.image} alt={`Paisagem de ${d.nome}`} className="h-64 w-full object-cover transition duration-500 group-hover:scale-105 md:h-72" />
                </button>
                <p className="mt-6 text-xs font-semibold tracking-[0.14em] text-brand">{d.tag}</p>
                <h3 className="mt-2 font-heading text-xl font-bold tracking-[-0.03em]">{d.title}</h3>
                <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-muted">{d.text}</p>
                <button onClick={() => enter('hub', d.code)} className="mt-3 inline-flex min-h-12 items-center gap-2 text-sm font-medium text-brand">
                  Explorar destino <Icon name="arrow" className="h-4 w-4" />
                </button>
              </article>
            ))}
          </div>
        </section>

        {/* Faixa com foto */}
        <section className="relative overflow-hidden bg-slate-800 text-white">
          <Photo src="/images/mountain-forest.jpg" alt="Floresta verde cercada por montanhas e névoa" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-slate-950/60" />
          <div className="relative mx-auto grid min-h-[460px] max-w-6xl items-center gap-10 px-6 py-20 md:grid-cols-2 md:px-12">
            <div className="hidden md:block" />
            <div>
              <p className="text-xs font-medium tracking-[0.2em]">MAIS LIBERDADE. MENOS IMPREVISTOS.</p>
              <h2 className="mt-4 font-heading text-4xl font-bold leading-tight tracking-[-0.03em] md:text-5xl">Explore o mundo.<br />A gente ajuda<br />com o caminho.</h2>
              <span className="mt-6 block h-[3px] w-16 bg-blue-500" />
              <p className="mt-6 max-w-md text-sm leading-7">Seu sonho não precisa ficar só nos planos. Tenha clareza sobre quanto guardar, o que preparar e quais passos dar antes de partir.</p>
              <button onClick={() => enter()} className={`${primary} mt-7`}>Tirar meu sonho do papel <Icon name="arrow" className="h-4 w-4" /></button>
            </div>
          </div>
        </section>

        {/* Como funciona */}
        <section id="como-funciona" className="mx-auto max-w-6xl scroll-mt-16 px-6 py-20 md:px-12 md:py-24">
          <div className="grid gap-12 lg:grid-cols-[0.85fr_1.4fr]">
            <div>
              <p className={kicker}>DO SONHO AO EMBARQUE</p>
              <h2 className="mt-4 font-heading text-3xl font-bold leading-tight tracking-[-0.03em] md:text-4xl">Um grande plano.<br />Pequenos passos.</h2>
              <span className="mt-6 block h-[3px] w-16 bg-brand" />
              <p className="mt-6 text-sm leading-7 text-muted">Tudo o que importa para sua próxima jornada, organizado de um jeito simples e no seu ritmo.</p>
              <button onClick={() => enter()} className={`${primary} mt-7`}>Criar meu planejamento <Icon name="arrow" className="h-4 w-4" /></button>
            </div>
            <div className="grid gap-8 sm:grid-cols-2">
              {passos.map((s) => (
                <button key={s.n} onClick={() => enter(s.tab)} className="min-w-0 rounded-xl bg-bg p-5 text-left transition hover:-translate-y-1 focus-visible:ring-2 focus-visible:ring-brand">
                  <div className="flex items-center justify-between">
                    <Icon name={s.icon} className="h-6 w-6 text-brand" />
                    <span className="font-mono text-xs text-muted">{s.n}</span>
                  </div>
                  <h3 className="mt-5 font-heading text-base font-bold tracking-[-0.03em]">{s.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted">{s.text}</p>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Paisagens */}
        <section className="bg-bg px-6 py-16 md:py-20">
          <div className="mx-auto max-w-6xl md:px-12">
            <div className="mb-9 flex flex-wrap items-end justify-between gap-5">
              <div>
                <p className={kicker}>UM MUNDO DE POSSIBILIDADES</p>
                <h2 className="mt-3 font-heading text-3xl font-semibold tracking-[-0.03em] md:text-4xl">Qual paisagem vai fazer parte da sua história?</h2>
              </div>
              <button onClick={() => enter()} className="inline-flex min-h-12 items-center gap-2 text-sm font-medium text-brand">
                Encontrar meu destino <Icon name="arrow" className="h-4 w-4" />
              </button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {paisagens.map((p, i) => (
                <button key={p.title} onClick={() => enter(p.tab)} className={`group relative min-h-72 overflow-hidden bg-slate-800 text-left text-white focus-visible:ring-2 focus-visible:ring-brand ${i === 2 ? 'sm:col-span-2 lg:col-span-1' : ''}`}>
                  <Photo src={p.src} alt={p.text} className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                  <span className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/15 to-transparent" />
                  <span className="absolute inset-x-6 bottom-6">
                    <span className="block text-xs tracking-[0.12em]">{p.text}</span>
                    <span className="mt-2 flex items-center justify-between font-heading text-2xl font-semibold tracking-[-0.03em]">{p.title} <Icon name="arrow" /></span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-[#101A29] px-6 py-10 text-slate-300">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6">
          <div>
            <p className="font-heading text-2xl font-bold tracking-[-0.05em] text-white">wayfinder.</p>
            <p className="mt-2 text-sm">Feito para quem sonha além das fronteiras.</p>
          </div>
          <div className="flex flex-wrap gap-6 text-sm">
            <button onClick={() => enter('guia')} className="min-h-11 hover:text-white">Guia de viagem</button>
            <button onClick={() => enter('leis')} className="min-h-11 hover:text-white">Regras e orientações</button>
            <a href="#inicio" className="flex min-h-11 items-center hover:text-white">Voltar ao topo ↑</a>
          </div>
        </div>
        <div className="mx-auto mt-8 flex max-w-6xl flex-wrap justify-between gap-3 border-t border-slate-700 pt-6 text-xs">
          <span>© {new Date().getFullYear()} WayFinder. Seu mundo, mais perto.</span>
          <span>Crie seu perfil e continue seu planejamento de onde parou.</span>
        </div>
      </footer>
    </div>
  );
}

/** Imagem com fallback: se não carregar, mostra um bloco com ícone de globo. */
function Photo({ src, alt, className }: { src: string; alt: string; className: string }) {
  const [error, setError] = useState(false);
  if (error) {
    return (
      <div role="img" aria-label={alt} className={`${className} flex items-center justify-center bg-blue-100 text-blue-800`}>
        <Icon name="globe" className="h-12 w-12" />
      </div>
    );
  }
  return <img src={src} alt={alt} loading="lazy" onError={() => setError(true)} className={className} />;
}
