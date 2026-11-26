import { useCallback, useEffect, useState } from 'react';
import type { DocItem } from '../lib/planner';
import { dueNotifications } from '../lib/reminders';

/**
 * Notificações do aparelho para documentos perto de vencer.
 *
 * Limitação importante: sem um servidor de push, o navegador só consegue avisar
 * quando o WayFinder é aberto (no navegador ou como app instalado). A verificação
 * roda ao abrir, quando os documentos mudam e a cada hora com o site aberto.
 * No iPhone, notificações de sites só funcionam com o app instalado na Tela de Início (iOS 16.4+).
 */

const PREF = 'wf:notif';
const SENT = 'wf:notif-sent';

export type NotifState = 'unsupported' | 'blocked' | 'off' | 'on';

function read(k: string) {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
}
function write(k: string, v: string) {
  try {
    localStorage.setItem(k, v);
  } catch {
    /* modo privado: segue sem salvar */
  }
}

function currentState(): NotifState {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  if (Notification.permission === 'denied') return 'blocked';
  return Notification.permission === 'granted' && read(PREF) === 'on' ? 'on' : 'off';
}

async function show(title: string, body: string, url = '/?tab=documentos') {
  const opts: NotificationOptions = { body, icon: '/icons/icon-192.png', badge: '/icons/icon-192.png', data: { url }, tag: title };
  // No Android o construtor `new Notification` não funciona: é preciso usar o service worker.
  const reg = await navigator.serviceWorker?.getRegistration?.().catch(() => undefined);
  if (reg) return reg.showNotification(title, opts);
  new Notification(title, opts);
}

export function useDocNotifications(docs: DocItem[], embarque: string) {
  const [state, setState] = useState<NotifState>(currentState);

  const check = useCallback(() => {
    if (currentState() !== 'on') return;
    const sent = new Set<string>(JSON.parse(read(SENT) || '[]'));
    const due = dueNotifications(docs, embarque, sent);
    if (!due.length) return;
    due.forEach((n) => {
      show(n.title, n.body).catch(() => undefined);
      sent.add(n.key);
    });
    write(SENT, JSON.stringify([...sent]));
  }, [docs, embarque]);

  useEffect(() => {
    check();
    const t = setInterval(check, 60 * 60 * 1000);
    return () => clearInterval(t);
  }, [check]);

  const enable = useCallback(async () => {
    if (!('Notification' in window)) return setState('unsupported');
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') {
      setState(perm === 'denied' ? 'blocked' : 'off');
      return;
    }
    write(PREF, 'on');
    setState('on');
    await show('Avisos ativados', 'Vamos avisar quando um documento estiver perto de vencer.').catch(() => undefined);
    check();
  }, [check]);

  const disable = useCallback(() => {
    write(PREF, 'off');
    setState('off');
  }, []);

  return { state, enable, disable };
}
