import { useMemo, useState } from 'react';
import { getDestination } from '../data/destinations';
import type { Profile } from '../hooks/state';
import { CHECKLISTS, docStatus, requiredMonthly, simScale } from '../lib/planner';
import { formatMoney } from '../services/exchange';
import { HOUSING_WINDOW_DAYS } from '../data/housing';
import { useDocNotifications } from '../hooks/notifications';

export interface SmartAlert {
  id: string;
  level: 'danger' | 'warn' | 'info';
  title: string;
  detail: string;
  targetTab: string;
  actionLabel: string;
}

export function useSmartAlerts(profile: Profile): SmartAlert[] {
  return useMemo(() => {
    const alerts: SmartAlert[] = [];
    const now = new Date();
    const departure = new Date(profile.embarque + 'T00:00:00');
    const daysToGo = Math.ceil((departure.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    const dest = getDestination(profile.destino);

    // 1. Checagem do Passaporte cruzada com a data de embarque
    const passport = profile.docs.find((d) => /passaporte/i.test(d.nome));
    if (!passport || !passport.possui) {
      alerts.push({
        id: 'passport-missing',
        level: 'danger',
        title: 'Passaporte ainda não marcado como obtido',
        detail: 'Sem passaporte válido não é possível concluir o embarque internacional.',
        targetTab: 'documentos',
        actionLabel: 'Ir para Documentos',
      });
    } else if (passport.validade) {
      const exp = new Date(passport.validade + 'T00:00:00');
      const sixMonthsAfterDeparture = new Date(departure);
      sixMonthsAfterDeparture.setMonth(sixMonthsAfterDeparture.getMonth() + 6);

      if (exp < departure) {
        alerts.push({
          id: 'passport-expired-trip',
          level: 'danger',
          title: 'Passaporte estará vencido no embarque!',
          detail: `Seu passaporte vence antes da data prevista (${profile.embarque}). Renove com urgência.`,
          targetTab: 'documentos',
          actionLabel: 'Atualizar validade',
        });
      } else if (exp < sixMonthsAfterDeparture) {
        alerts.push({
          id: 'passport-6m-rule',
          level: 'warn',
          title: 'Regra dos 6 meses no passaporte',
          detail: 'Na data do embarque, seu passaporte terá menos de 6 meses de validade.',
          targetTab: 'documentos',
          actionLabel: 'Revisar passaporte',
        });
      }
    }

    // 2. Outros documentos vencidos ou vencendo em breve
    for (const doc of profile.docs) {
      if (/passaporte/i.test(doc.nome)) continue;
      const st = docStatus(doc, departure, now);
      if (st === 'Vencido') {
        alerts.push({
          id: `doc-exp-${doc.id}`,
          level: 'danger',
          title: `Documento vencido: ${doc.nome}`,
          detail: 'Providencie a renovação ou atualização deste item.',
          targetTab: 'documentos',
          actionLabel: 'Ver documentos',
        });
      } else if (st === 'Atenção') {
        alerts.push({
          id: `doc-warn-${doc.id}`,
          level: 'warn',
          title: `Vence em breve: ${doc.nome}`,
          detail: 'Menos de 90 dias para o vencimento.',
          targetTab: 'documentos',
          actionLabel: 'Conferir data',
        });
      }
    }

    // 3. Documentos específicos do destino ainda pendentes
    const destPending = profile.docs.filter((d) => d.origemDestino === profile.destino && !d.possui);
    if (destPending.length > 0) {
      alerts.push({
        id: 'dest-docs-pending',
        level: 'info',
        title: `${destPending.length} ${destPending.length === 1 ? 'exigência específica' : 'exigências específicas'} de ${dest?.nome ?? profile.destino}`,
        detail: `Pendente: ${destPending.map((d) => d.nome).join(', ')}.`,
        targetTab: 'documentos',
        actionLabel: 'Abrir checklist',
      });
    }

    // 4. Ritmo financeiro vs. Data de embarque
    const neededPerMonth = requiredMonthly(profile.sim, departure, now);
    if (neededPerMonth !== null && neededPerMonth > profile.sim.aporte && profile.sim.inicial < profile.sim.meta) {
      alerts.push({
        id: 'finance-pace',
        level: 'warn',
        title: 'Aporte mensal abaixo do ritmo para o embarque',
        detail: `Para atingir a meta até ${new Date(profile.embarque + 'T00:00:00').toLocaleDateString('pt-BR')}, o ideal seria guardar cerca de ${
          dest ? formatMoney(neededPerMonth * simScale(dest.moeda), dest.moeda, 0) : neededPerMonth
        } por mês.`,
        targetTab: 'financas',
        actionLabel: 'Ajustar simulação',
      });
    }

    // 5. Moradia: perto do embarque, lembrar de garantir onde ficar
    if (daysToGo > 0 && daysToGo <= HOUSING_WINDOW_DAYS) {
      alerts.push({
        id: 'housing',
        level: daysToGo <= 30 ? 'warn' : 'info',
        title: `Faltam ${daysToGo} dias: já tem onde ficar?`,
        detail: `Veja sites de hospedagem e aluguel em ${dest?.nome ?? profile.destino} e dicas para não cair em golpe.`,
        targetTab: 'guia',
        actionLabel: 'Ver onde ficar',
      });
    }

    // 6. Marcos de contagem regressiva (30 dias e 7 dias)
    const allTasks = Object.values(CHECKLISTS).flat();
    const pendingTasks = allTasks.filter((t) => !profile.checklist[t]).length;
    if (daysToGo > 0 && daysToGo <= 30 && pendingTasks > 0) {
      alerts.push({
        id: 'countdown-tasks',
        level: daysToGo <= 7 ? 'danger' : 'warn',
        title: `Faltam ${daysToGo} dias para o embarque!`,
        detail: `Você ainda tem ${pendingTasks} itens pendentes no checklist de viagem.`,
        targetTab: 'guia',
        actionLabel: 'Abrir checklist',
      });
    }

    return alerts;
  }, [profile]);
}

const LEVEL_STYLE: Record<SmartAlert['level'], string> = {
  danger: 'border-danger/40 bg-danger/10 text-danger',
  warn: 'border-warn/40 bg-warn/10 text-warn',
  info: 'border-brand/30 bg-brand/10 text-brand',
};

export function AlertsBell({ profile, go }: { profile: Profile; go: (tab: string) => void }) {
  const [open, setOpen] = useState(false);
  const alerts = useSmartAlerts(profile);
  // Fica sempre montado no cabeçalho, então as notificações do aparelho rodam mesmo com o painel fechado.
  const notif = useDocNotifications(profile.docs, profile.embarque);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={`Notificações e alertas (${alerts.length})`}
        className="tap relative flex items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2 text-sm font-semibold text-ink hover:border-brand"
      >
        <span aria-hidden>🔔</span>
        <span className="hidden sm:inline">Alertas</span>
        {alerts.length > 0 && (
          <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1.5 text-xs font-bold text-white">
            {alerts.length}
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} aria-hidden />
          <div className="absolute right-0 z-50 mt-2 w-80 max-w-[90vw] rounded-2xl border border-line bg-surface p-4 shadow-xl sm:w-96">
            <div className="flex items-center justify-between border-b border-line pb-2.5">
              <div>
                <h2 className="text-sm font-bold text-ink">Central de Alertas Inteligentes</h2>
                <p className="text-[11px] text-muted">
                  {profile.notificacoesEmail && profile.email
                    ? `Sincronizado com ${profile.email}`
                    : 'Monitoramento automático do seu plano'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg px-2 py-1 text-xs text-muted hover:bg-line"
              >
                Fechar
              </button>
            </div>

            {alerts.length === 0 ? (
              <div className="py-6 text-center text-sm text-muted">
                Tudo em dia! Nenhum alerta pendente no momento.
              </div>
            ) : (
              <ul className="mt-3 max-h-80 space-y-2.5 overflow-y-auto pr-1">
                {alerts.map((a) => (
                  <li key={a.id} className="rounded-xl border border-line p-3">
                    <div className="flex items-start justify-between gap-2">
                      <span className={`rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase ${LEVEL_STYLE[a.level]}`}>
                        {a.level === 'danger' ? 'Urgente' : a.level === 'warn' ? 'Atenção' : 'Dica'}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs font-bold text-ink">{a.title}</p>
                    <p className="mt-0.5 text-xs text-muted">{a.detail}</p>
                    <button
                      type="button"
                      onClick={() => {
                        go(a.targetTab);
                        setOpen(false);
                      }}
                      className="mt-2 text-xs font-bold text-brand hover:underline"
                    >
                      {a.actionLabel} →
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-3 border-t border-line pt-3">
              <p className="text-xs font-bold text-ink">Avisos no aparelho</p>
              {notif.state === 'on' && (
                <>
                  <p className="mt-1 text-[11px] text-muted">Ativado. Avisamos quando um documento entrar em "Atenção" ou vencer.</p>
                  <button type="button" onClick={notif.disable} className="mt-1.5 text-xs font-bold text-muted hover:underline">
                    Desativar avisos
                  </button>
                </>
              )}
              {notif.state === 'off' && (
                <>
                  <p className="mt-1 text-[11px] text-muted">Receba uma notificação quando um documento estiver perto de vencer.</p>
                  <button type="button" onClick={notif.enable} className="tap mt-1.5 w-full rounded-lg bg-brand text-xs font-semibold text-white">
                    🔔 Ativar avisos
                  </button>
                </>
              )}
              {notif.state === 'blocked' && (
                <p className="mt-1 text-[11px] text-muted">
                  As notificações estão bloqueadas para este site. Libere nas configurações do navegador (ícone de cadeado ao lado do endereço).
                </p>
              )}
              {notif.state === 'unsupported' && (
                <p className="mt-1 text-[11px] text-muted">
                  Este navegador não aceita notificações. No iPhone, instale o app na Tela de Início para receber avisos.
                </p>
              )}
              <p className="mt-2 text-[11px] text-muted">
                Os avisos aparecem quando você abre o WayFinder. Prefere a agenda?{' '}
                <button
                  type="button"
                  onClick={() => {
                    go('documentos');
                    setOpen(false);
                  }}
                  className="font-bold text-brand hover:underline"
                >
                  Crie lembretes no Google Agenda ou Notion
                </button>
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}