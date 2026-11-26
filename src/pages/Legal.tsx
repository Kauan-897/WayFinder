import { useState } from 'react';
import { LEGAL_BASE, LEIS_REPO, normasUrl } from '../data/legal';
import { Card } from '../components/ui';

const TAGS = ['todas', 'passaporte', 'documentos', 'obrigacoes', 'menores', 'emigrante'] as const;

/** Base legal brasileira (dados extraídos de github.com/ctresb/leis). */
export function Legal() {
  const [tag, setTag] = useState<(typeof TAGS)[number]>('todas');
  const list = LEGAL_BASE.filter((l) => tag === 'todas' || l.tags.includes(tag));

  return (
    <div className="space-y-4">
      <Card>
        <h1 className="text-2xl font-bold">O que a lei brasileira exige para sair do país</h1>
        <p className="mt-2 text-sm text-muted">
          Trechos de leis e decretos federais, com link para o texto integral e para a publicação oficial. Conteúdo informativo, que não substitui o Diário Oficial nem orientação jurídica.
        </p>
        <div className="mt-4 flex flex-wrap gap-2" role="tablist">
          {TAGS.map((t) => (
            <button key={t} role="tab" aria-selected={tag === t} onClick={() => setTag(t)} className={`tap rounded-full px-4 text-sm font-semibold capitalize ${tag === t ? 'bg-brand text-white' : 'border border-line'}`}>
              {t === 'obrigacoes' ? 'obrigações' : t}
            </button>
          ))}
        </div>
      </Card>

      {list.map((l) => (
        <Card key={l.id} title={l.titulo}>
          <p className="mb-3 rounded-xl bg-brand/10 p-3 text-sm"><strong>Na prática:</strong> {l.impacto}</p>
          {l.artigos.map((a) => (
            <blockquote key={a.ref} className="mb-2 border-l-4 border-brand pl-3 text-sm">
              <strong>{a.ref}.</strong> {a.texto}
            </blockquote>
          ))}
          <div className="mt-3 flex flex-wrap gap-4 text-sm">
            <a className="font-semibold text-brand underline" href={normasUrl(l.urn)} target="_blank" rel="noreferrer">Publicação oficial (normas.leg.br) ↗</a>
            <a className="font-semibold text-brand underline" href={LEIS_REPO + l.arquivo} target="_blank" rel="noreferrer">Texto integral (GitHub) ↗</a>
          </div>
        </Card>
      ))}
    </div>
  );
}
