// Baixa do repositório ctresb/leis o texto integral das normas usadas em src/data/legal.ts
// e salva em public/leis/, para o site servir sem depender do GitHub.
// Uso: npm run sync:leis
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const RAW = 'https://raw.githubusercontent.com/ctresb/leis/master/';
const src = await readFile(new URL('../src/data/legal.ts', import.meta.url), 'utf8');
const files = [...src.matchAll(/arquivo:\s*'([^']+)'/g)].map((m) => m[1]);

await mkdir(new URL('../public/leis/', import.meta.url), { recursive: true });
const index = [];
for (const f of files) {
  const res = await fetch(RAW + f);
  if (!res.ok) { console.error('falhou', f, res.status); continue; }
  const text = await res.text();
  const meta = Object.fromEntries(
    [...(text.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '').matchAll(/^(\w+):\s*"?(.*?)"?$/gm)].map((m) => [m[1], m[2]]),
  );
  const name = f.split('/').pop();
  await writeFile(new URL(`../public/leis/${name}`, import.meta.url), text);
  index.push({ arquivo: f, local: `/leis/${name}`, ...meta });
  console.log('ok', f);
}
await writeFile(new URL('../public/leis/index.json', import.meta.url), JSON.stringify(index, null, 2));
