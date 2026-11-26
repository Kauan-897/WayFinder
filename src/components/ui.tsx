import { useEffect, useState, type ReactNode } from 'react';
import type { VisaStatus } from '../data/destinations';

export function Card({
  title,
  children,
  className = '',
}: {
  title?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-2xl border border-line bg-surface p-5 shadow-sm ${className}`}
    >
      {title && <h2 className="mb-3 text-lg font-semibold">{title}</h2>}
      {children}
    </section>
  );
}

function FlagSvg({ code, className }: { code: string; className: string }) {
  const c = code.trim().toUpperCase();

  switch (c) {
    case 'BR':
      return (
        <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
          <rect width="28" height="20" fill="#009c3b" />
          <polygon points="14,2 25,10 14,18 3,10" fill="#ffdf00" />
          <circle cx="14" cy="10" r="4.5" fill="#002776" />
          <path
            d="M9.7,9.2 Q14,7.8 18.3,10.5"
            fill="none"
            stroke="#fff"
            strokeWidth="0.9"
          />
        </svg>
      );
    case 'PT':
      return (
        <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
          <rect width="11" height="20" fill="#006600" />
          <rect x="11" width="17" height="20" fill="#ff0000" />
          <circle cx="11" cy="10" r="3.6" fill="#ffcc00" />
          <circle
            cx="11"
            cy="10"
            r="2.3"
            fill="#ffffff"
            stroke="#d00"
            strokeWidth="0.7"
          />
        </svg>
      );
    case 'ES':
      return (
        <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
          <rect width="28" height="20" fill="#aa151b" />
          <rect y="5" width="28" height="10" fill="#f1bf00" />
          <rect
            x="7"
            y="7.5"
            width="2.5"
            height="4.5"
            rx="0.5"
            fill="#aa151b"
          />
        </svg>
      );
    case 'IT':
      return (
        <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
          <rect width="9.33" height="20" fill="#009246" />
          <rect x="9.33" width="9.34" height="20" fill="#ffffff" />
          <rect x="18.67" width="9.33" height="20" fill="#ce2b37" />
        </svg>
      );
    case 'DE':
      return (
        <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
          <rect width="28" height="6.67" fill="#000000" />
          <rect y="6.67" width="28" height="6.67" fill="#dd0000" />
          <rect y="13.34" width="28" height="6.66" fill="#ffce00" />
        </svg>
      );
    case 'FR':
      return (
        <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
          <rect width="9.33" height="20" fill="#002395" />
          <rect x="9.33" width="9.34" height="20" fill="#ffffff" />
          <rect x="18.67" width="9.33" height="20" fill="#ed2939" />
        </svg>
      );
    case 'IE':
      return (
        <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
          <rect width="9.33" height="20" fill="#169b62" />
          <rect x="9.33" width="9.34" height="20" fill="#ffffff" />
          <rect x="18.67" width="9.33" height="20" fill="#ff883e" />
        </svg>
      );
    case 'NL':
      return (
        <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
          <rect width="28" height="6.67" fill="#ae1c28" />
          <rect y="6.67" width="28" height="6.67" fill="#ffffff" />
          <rect y="13.34" width="28" height="6.66" fill="#21468b" />
        </svg>
      );
    case 'CH':
      return (
        <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
          <rect width="28" height="20" fill="#d52b1e" />
          <rect x="12" y="4" width="4" height="12" fill="#ffffff" />
          <rect x="8" y="8" width="12" height="4" fill="#ffffff" />
        </svg>
      );
    case 'SE':
      return (
        <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
          <rect width="28" height="20" fill="#006aa7" />
          <rect x="8" width="3.5" height="20" fill="#fecc02" />
          <rect y="8.25" width="28" height="3.5" fill="#fecc02" />
        </svg>
      );
    case 'NO':
      return (
        <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
          <rect width="28" height="20" fill="#ba0c2f" />
          <rect x="7.5" width="4.5" height="20" fill="#ffffff" />
          <rect y="7.75" width="28" height="4.5" fill="#ffffff" />
          <rect x="8.6" width="2.3" height="20" fill="#00205b" />
          <rect y="8.85" width="28" height="2.3" fill="#00205b" />
        </svg>
      );
    case 'US':
      return (
        <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
          <rect width="28" height="20" fill="#ffffff" />
          {[0, 4, 8, 12, 16].map((y) => (
            <rect key={y} y={y} width="28" height="2" fill="#b22234" />
          ))}
          <rect width="12" height="11" fill="#3c3b6e" />
        </svg>
      );
    case 'CA':
      return (
        <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
          <rect width="7" height="20" fill="#ff0000" />
          <rect x="7" width="14" height="20" fill="#ffffff" />
          <rect x="21" width="7" height="20" fill="#ff0000" />
          <polygon
            points="14,4.5 15.5,8.5 18.5,8.5 16,11 17,14.5 14,12.5 11,14.5 12,11 9.5,8.5 12.5,8.5"
            fill="#ff0000"
          />
        </svg>
      );
    case 'UK':
    case 'GB':
      return (
        <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
          <rect width="28" height="20" fill="#012169" />
          <path
            d="M0,0 L28,20 M28,0 L0,20"
            stroke="#ffffff"
            strokeWidth="3.5"
          />
          <path
            d="M0,0 L28,20 M28,0 L0,20"
            stroke="#c8102e"
            strokeWidth="1.8"
          />
          <path d="M14,0 V20 M0,10 H28" stroke="#ffffff" strokeWidth="5.5" />
          <path d="M14,0 V20 M0,10 H28" stroke="#c8102e" strokeWidth="3.2" />
        </svg>
      );
    case 'JP':
      return (
        <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
          <rect width="28" height="20" fill="#ffffff" />
          <circle cx="14" cy="10" r="5" fill="#bc002d" />
        </svg>
      );
    case 'KR':
      return (
        <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
          <rect width="28" height="20" fill="#ffffff" />
          <circle cx="14" cy="10" r="4.8" fill="#cd2e3a" />
          <path
            d="M9.2,10 A4.8,4.8 0 0,0 18.8,10 A2.4,2.4 0 0,1 14,10 A2.4,2.4 0 0,0 9.2,10 Z"
            fill="#0047a0"
          />
        </svg>
      );
    case 'AE':
      return (
        <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
          <rect x="7" width="21" height="6.67" fill="#00732f" />
          <rect x="7" y="6.67" width="21" height="6.67" fill="#ffffff" />
          <rect x="7" y="13.34" width="21" height="6.66" fill="#000000" />
          <rect width="7" height="20" fill="#ff0000" />
        </svg>
      );
    case 'AR':
      return (
        <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
          <rect width="28" height="6.67" fill="#74acdf" />
          <rect y="6.67" width="28" height="6.67" fill="#ffffff" />
          <rect y="13.34" width="28" height="6.66" fill="#74acdf" />
          <circle cx="14" cy="10" r="2.3" fill="#f6b40e" />
        </svg>
      );
    case 'UY':
      return (
        <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
          <rect width="28" height="20" fill="#ffffff" />
          {[2.5, 7, 11.5, 16].map((y) => (
            <rect key={y} y={y} width="28" height="2.2" fill="#0038a8" />
          ))}
          <rect width="11" height="10.5" fill="#ffffff" />
          <circle cx="5.5" cy="5.2" r="2.5" fill="#fcd116" />
        </svg>
      );
    case 'CL':
      return (
        <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
          <rect width="28" height="10" fill="#ffffff" />
          <rect y="10" width="28" height="10" fill="#d52b1e" />
          <rect width="10" height="10" fill="#0039a6" />
          <circle cx="5" cy="5" r="2" fill="#ffffff" />
        </svg>
      );
    case 'CO':
      return (
        <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
          <rect width="28" height="10" fill="#fcd116" />
          <rect y="10" width="28" height="5" fill="#003893" />
          <rect y="15" width="28" height="5" fill="#ce1126" />
        </svg>
      );
    case 'MX':
      return (
        <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
          <rect width="9.33" height="20" fill="#006847" />
          <rect x="9.33" width="9.34" height="20" fill="#ffffff" />
          <rect x="18.67" width="9.33" height="20" fill="#ce1126" />
          <circle cx="14" cy="10" r="2.2" fill="#8b5a2b" />
        </svg>
      );
    case 'AU':
      return (
        <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
          <rect width="28" height="20" fill="#00008b" />
          <rect width="13" height="10" fill="#012169" />
          <path d="M6.5,0 V10 M0,5 H13" stroke="#ffffff" strokeWidth="2.5" />
          <path d="M6.5,0 V10 M0,5 H13" stroke="#c8102e" strokeWidth="1.4" />
          <circle cx="21" cy="6" r="1.2" fill="#ffffff" />
          <circle cx="19" cy="13" r="1.2" fill="#ffffff" />
          <circle cx="23" cy="14" r="1.2" fill="#ffffff" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
          <rect width="28" height="20" fill="#2563eb" />
          <circle
            cx="14"
            cy="10"
            r="5.5"
            fill="none"
            stroke="#ffffff"
            strokeWidth="1.5"
          />
          <line
            x1="8.5"
            y1="10"
            x2="19.5"
            y2="10"
            stroke="#ffffff"
            strokeWidth="1.2"
          />
        </svg>
      );
  }
}

export function Flag({
  code,
  size = 'md',
}: {
  code: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const dim =
    size === 'sm' ? 'h-3.5 w-5' : size === 'lg' ? 'h-8 w-12' : 'h-5 w-7';
  return (
    <span className="inline-flex items-center gap-1.5 align-middle">
      <FlagSvg
        code={code}
        className={`${dim} shrink-0 rounded-sm border border-line`}
      />
      <span className="font-mono text-sm font-semibold">{code}</span>
    </span>
  );
}

export function Metric({
  label,
  value,
  hint,
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-line p-4">
      <div className="text-sm text-muted">{label}</div>
      <div className="mt-1 text-2xl font-bold">{value}</div>
      {hint && <div className="mt-1 text-xs text-muted">{hint}</div>}
    </div>
  );
}

export function Loading({ label = 'Carregando…' }: { label?: string }) {
  return <p className="animate-pulse text-sm text-muted">{label}</p>;
}

export function ApiFail({ msg }: { msg: string }) {
  return (
    <p className="text-sm text-muted" role="status">
      Não foi possível carregar agora.{' '}
      <span className="opacity-70">({msg})</span>
    </p>
  );
}

export function Source({ children }: { children: ReactNode }) {
  return <p className="mt-3 text-xs text-muted">Fonte: {children}</p>;
}

const VISA_STYLE: Record<VisaStatus, { label: string; cls: string }> = {
  isento: { label: 'Isento de visto', cls: 'bg-ok/15 text-ok' },
  'documento-mercosul': { label: 'Mercosul (RG)', cls: 'bg-ok/15 text-ok' },
  autorizacao: { label: 'Autorização eletrônica', cls: 'bg-warn/15 text-warn' },
  visto: { label: 'Visto obrigatório', cls: 'bg-danger/15 text-danger' },
};

export function VisaBadge({ status }: { status: VisaStatus }) {
  const s = VISA_STYLE[status];
  return (
    <span className={`rounded-full px-3 py-1 text-sm font-semibold ${s.cls}`}>
      {s.label}
    </span>
  );
}

export function Progress({ value, label }: { value: number; label: string }) {
  const pct = Math.round(Math.min(1, Math.max(0, value)) * 100);
  return (
    <div>
      <div className="mb-1 flex justify-between text-sm">
        <span>{label}</span>
        <span className="font-semibold">{pct}%</span>
      </div>
      <div
        className="h-3 overflow-hidden rounded-full bg-line"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
      >
        <div
          className="h-full rounded-full bg-brand transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function Countdown({ date }: { date: string }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(t);
  }, []);
  const diff = new Date(date + 'T00:00:00').getTime() - now;
  const days = Math.max(0, Math.ceil(diff / 86_400_000));
  return (
    <div>
      <div className="text-4xl font-bold text-brand">{days}</div>
      <div className="text-sm text-muted">
        dias para o embarque (
        {new Date(date + 'T00:00:00').toLocaleDateString('pt-BR')})
      </div>
    </div>
  );
}

export const eur = (v: number) =>
  v.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  });
export const brl = (v: number) =>
  v.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  });
