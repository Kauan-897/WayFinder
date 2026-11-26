import { useMemo, useState } from 'react';
import { DESTINATIONS, NATIONALITIES } from '../data/destinations';
import {
  defaultProfile,
  type NivelIdioma,
  type ObjetivoViagem,
  type Profile,
} from '../hooks/state';

const EU_CODES = ['PT', 'ES', 'IT', 'DE', 'FR', 'IE', 'NL'];

export function Onboarding({ onDone }: { onDone: (p: Profile) => void }) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [p, setP] = useState<Profile>(defaultProfile());
  const [senha, setSenha] = useState('');

  const field =
    'tap w-full rounded-xl border border-line bg-surface px-4 text-ink';

  const toggleCidadania = (code: string) => {
    const exists = p.cidadanias.includes(code);
    const updated = exists
      ? p.cidadanias.filter((c) => c !== code)
      : [...p.cidadanias, code];
    const finalList = updated.length > 0 ? updated : ['BR'];
    setP({
      ...p,
      cidadanias: finalList,
      nacionalidade: finalList[0],
    });
  };

  const recommendations = useMemo(() => {
    const hasEuPassport = p.cidadanias.some((c) => EU_CODES.includes(c));
    const speaksSpanish =
      p.outrosIdiomas.toLowerCase().includes('espanhol') ||
      p.idiomaNativo === 'Espanhol';

    return DESTINATIONS.map((dest) => {
      let score = 50;
      const reasons: string[] = [];

      if (p.cidadanias.includes(dest.code)) {
        score += 40;
        reasons.push('Você já tem cidadania deste país');
      } else if (hasEuPassport && EU_CODES.includes(dest.code)) {
        score += 35;
        reasons.push('Livre circulação com seu passaporte europeu');
      } else if (dest.code === 'PT' && p.cidadanias.includes('BR')) {
        score += 20;
        reasons.push('Acordos facilitados para brasileiros (CPLP)');
      }

      if (dest.code === 'PT' && p.idiomaNativo === 'Português') {
        score += 25;
        reasons.push('Mesmo idioma, adaptação imediata');
      }
      if (
        dest.code === 'ES' &&
        (speaksSpanish || p.idiomaNativo === 'Português')
      ) {
        score += 15;
        reasons.push('Idioma próximo e fácil adaptação');
      }
      if (['US', 'CA', 'IE', 'UK', 'AU', 'DE', 'NL'].includes(dest.code)) {
        if (p.nivelIngles === 'avancado' || p.nivelIngles === 'fluente') {
          score += 25;
          reasons.push('Seu nível de inglês abre boas oportunidades aqui');
        } else if (p.nivelIngles === 'basico') {
          score -= 10;
        }
      }

      if (p.objetivo === 'turismo') {
        reasons.push('Ótimo roteiro e entrada simplificada para turismo');
      } else if (p.objetivo === 'temporario') {
        reasons.push('Boa estrutura para intercâmbio e estadias médias');
      } else {
        reasons.push('Planejamento completo de residência e custo de vida');
      }

      return {
        ...dest,
        score: Math.min(99, Math.max(40, score)),
        reason: reasons[0] || 'Compatível com o seu perfil de viagem',
      };
    }).sort((a, b) => b.score - a.score);
  }, [
    p.cidadanias,
    p.idiomaNativo,
    p.nivelIngles,
    p.outrosIdiomas,
    p.objetivo,
  ]);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fallbackName = p.nome.trim() || p.email.split('@')[0] || 'Viajante';
    setP({ ...p, nome: fallbackName });
    setStep(2);
  };

  return (
    <div className="mx-auto flex min-h-[90vh] max-w-lg flex-col justify-center gap-6 px-4 py-8">
      <div className="text-center">
        <img
          src="/logo.jpg"
          alt="Logotipo Wayfinder"
          className="compass-spin mx-auto h-20 w-20 rounded-full object-cover"
          style={{ objectPosition: '50% 38%' }}
        />
        <h1 className="mt-3 text-2xl font-bold">
          Way<span className="text-brand">Finder</span>
        </h1>
        <p className="text-xs text-muted">
          Passo {step} de 3 ·{' '}
          {step === 1
            ? 'Acesso rápido'
            : step === 2
            ? 'Seu perfil e idiomas'
            : 'Seu destino ideal'}
        </p>

        <div className="mx-auto mt-4 flex max-w-xs gap-2">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className={`h-1.5 flex-1 rounded-full transition-all ${
                n <= step ? 'bg-brand' : 'bg-line'
              }`}
            />
          ))}
        </div>
      </div>

      {step === 1 && (
        <form
          onSubmit={handleLoginSubmit}
          className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6 shadow-sm"
        >
          <div>
            <h2 className="text-lg font-bold text-ink">
              Entre sem complicação
            </h2>
            <p className="text-xs text-muted">
              Use seu e-mail e uma senha padrão para salvar seu guia e receber
              alertas.
            </p>
          </div>

          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium">Seu e-mail *</span>
            <input
              type="email"
              placeholder="voce@email.com"
              className={field}
              required
              value={p.email}
              onChange={(e) => setP({ ...p, email: e.target.value })}
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium">Senha *</span>
            <input
              type="password"
              placeholder="••••••••"
              className={field}
              required
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium">
              Como quer ser chamado? (opcional)
            </span>
            <input
              type="text"
              placeholder="Ex: João"
              className={field}
              value={p.nome}
              onChange={(e) => setP({ ...p, nome: e.target.value })}
            />
          </label>

          <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-line p-3 text-xs text-muted">
            <input
              type="checkbox"
              className="mt-0.5 accent-brand"
              checked={p.notificacoesEmail}
              onChange={(e) =>
                setP({ ...p, notificacoesEmail: e.target.checked })
              }
            />
            <span>
              Quero receber avisos por e-mail e notificações sobre regras de
              visto, validade de passaporte e câmbio.
            </span>
          </label>

          <button
            type="submit"
            className="tap rounded-xl bg-brand font-semibold text-white hover:opacity-90"
          >
            Continuar para o guia →
          </button>
        </form>
      )}

      {step === 2 && (
        <div className="flex flex-col gap-5 rounded-2xl border border-line bg-surface p-6 shadow-sm">
          <div>
            <h2 className="text-lg font-bold text-ink">
              Conte sobre seus planos, {p.nome}
            </h2>
            <p className="text-xs text-muted">
              Isso define os vistos exigidos e os melhores países para você.
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium">Qual é o seu objetivo?</span>
            <div className="grid grid-cols-3 gap-2">
              {[
                {
                  id: 'turismo',
                  label: '✈️ Viajar',
                  desc: 'Férias / curto prazo',
                },
                {
                  id: 'temporario',
                  label: '🎒 Temporada',
                  desc: 'Estudo / meses',
                },
                { id: 'morar', label: '🏠 Morar', desc: 'Mudança de vida' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    setP({ ...p, objetivo: item.id as ObjetivoViagem })
                  }
                  className={`flex flex-col items-center rounded-xl border p-3 text-center transition ${
                    p.objetivo === item.id
                      ? 'border-brand bg-brand/10 font-bold text-brand'
                      : 'border-line text-ink hover:border-brand/50'
                  }`}
                >
                  <span className="text-sm">{item.label}</span>
                  <span className="mt-1 text-[10px] text-muted">
                    {item.desc}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium">
              Quais passaportes / cidadanias você tem?
            </span>
            <div className="flex flex-wrap gap-2">
              {NATIONALITIES.map((n) => {
                const active = p.cidadanias.includes(n.code);
                return (
                  <button
                    key={n.code}
                    type="button"
                    onClick={() => toggleCidadania(n.code)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'border-brand bg-brand text-white'
                        : 'border-line bg-surface text-ink hover:border-brand'
                    }`}
                  >
                    {active ? '✓ ' : ''}
                    {n.code} · {n.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1">
              <span className="text-sm font-medium">Idioma nativo</span>
              <select
                className={field}
                value={p.idiomaNativo}
                onChange={(e) => setP({ ...p, idiomaNativo: e.target.value })}
              >
                <option value="Português">Português</option>
                <option value="Espanhol">Espanhol</option>
                <option value="Inglês">Inglês</option>
                <option value="Outro">Outro</option>
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-sm font-medium">Nível de Inglês</span>
              <select
                className={field}
                value={p.nivelIngles}
                onChange={(e) =>
                  setP({ ...p, nivelIngles: e.target.value as NivelIdioma })
                }
              >
                <option value="basico">Básico / Iniciante</option>
                <option value="intermediario">Intermediário</option>
                <option value="avancado">Avançado</option>
                <option value="fluente">Fluente / Bilíngue</option>
              </select>
            </label>
          </div>

          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium">
              Fala outro idioma? (opcional)
            </span>
            <input
              type="text"
              placeholder="Ex: Espanhol intermediário, Francês..."
              className={field}
              value={p.outrosIdiomas}
              onChange={(e) => setP({ ...p, outrosIdiomas: e.target.value })}
            />
          </label>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="tap rounded-xl border border-line px-4 text-sm font-semibold text-muted hover:text-ink"
            >
              ← Voltar
            </button>
            <button
              type="button"
              onClick={() => {
                if (recommendations.length > 0) {
                  setP({ ...p, destino: recommendations[0].code });
                }
                setStep(3);
              }}
              className="tap flex-1 rounded-xl bg-brand font-semibold text-white hover:opacity-90"
            >
              Ver melhores países →
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6 shadow-sm">
          <div>
            <h2 className="text-lg font-bold text-ink">
              Melhores destinos para você
            </h2>
            <p className="text-xs text-muted">
              Baseado em passaporte ({p.cidadanias.join(', ')}), inglês (
              {p.nivelIngles}) e objetivo.
            </p>
          </div>

          <div className="flex flex-col gap-2.5">
            {recommendations.slice(0, 3).map((rec, idx) => {
              const selected = p.destino === rec.code;
              return (
                <button
                  key={rec.code}
                  type="button"
                  onClick={() => setP({ ...p, destino: rec.code })}
                  className={`flex items-start justify-between rounded-xl border p-3.5 text-left transition ${
                    selected
                      ? 'border-brand bg-brand/10'
                      : 'border-line hover:border-brand/50'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-ink">
                        {rec.code} · {rec.nome}
                      </span>
                      {idx === 0 && (
                        <span className="rounded-full bg-brand px-2 py-0.5 text-[10px] font-bold text-white">
                          Mais indicado
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-muted">{rec.reason}</p>
                  </div>
                  <span className="text-xs font-extrabold text-brand">
                    {rec.score}%
                  </span>
                </button>
              );
            })}
          </div>

          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-muted">
              Ou escolha outro destino da lista:
            </span>
            <select
              className={field}
              value={p.destino}
              onChange={(e) => setP({ ...p, destino: e.target.value })}
            >
              {DESTINATIONS.map((d) => (
                <option key={d.code} value={d.code}>
                  {d.code} · {d.nome}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium">
              Data prevista de embarque
            </span>
            <input
              type="date"
              className={field}
              value={p.embarque}
              onChange={(e) => setP({ ...p, embarque: e.target.value })}
            />
          </label>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="tap rounded-xl border border-line px-4 text-sm font-semibold text-muted hover:text-ink"
            >
              ← Voltar
            </button>
            <button
              type="button"
              onClick={() => onDone(p)}
              className="tap flex-1 rounded-xl bg-brand font-semibold text-white hover:opacity-90"
            >
              Concluir e abrir meu guia
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
