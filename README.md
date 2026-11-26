# WayFinder · Move with clarity

Aplicativo web que ajuda quem quer **viajar, fazer intercâmbio ou morar fora do Brasil**. Ele reúne em um só lugar a documentação necessária, as regras de visto, os prazos, a base legal brasileira e um planejador financeiro na moeda do destino.

Funciona no navegador e pode ser **instalado como app** no celular ou no computador (PWA).

## Como rodar

Requisitos: [Node.js](https://nodejs.org) 18 ou mais novo.

```bash
npm install
npm run dev        # ambiente de desenvolvimento em http://localhost:5173
npm test           # testes das regras (simulador, validades, lembretes, moradia)
npm run build      # checa os tipos e gera a pasta dist/ para publicar
npm run preview    # serve o build localmente (é onde o app instalável funciona)
npm run sync:leis  # baixa o texto integral das leis usadas (ctresb/leis) para public/leis/
```

Stack: React 18, TypeScript, Tailwind CSS v4, Vite 6, Recharts e Vitest.

## Funcionalidades

- **Página inicial pública** com destinos em destaque e "Como funciona".
- **Cadastro** com nacionalidade, cidadanias, idiomas, objetivo (turismo, intercâmbio ou morar) e data de embarque.
- **Visão Geral:** contagem regressiva, progresso dos documentos e da poupança, e "Seus próximos passos" adaptados ao perfil.
- **Finanças:** simulador de poupança na **moeda do destino** (CAD para o Canadá, JPY para o Japão etc.) com câmbio ao vivo e conversão para reais.
- **Documentos:** checklist por destino com validades e status ("Pendente", "Válido", "Atenção", "Vencido"), incluindo a regra dos 6 meses do passaporte.
- **Guia do destino:** dados do país, clima, feriados, custo de vida e **onde ficar** (Airbnb, Booking, Hostelworld, HousingAnywhere e sites locais de aluguel), com dicas contra golpes.
- **Leis:** normas brasileiras relevantes para quem vai sair do país.
- **Central de alertas (🔔):** passaporte, documentos vencendo, ritmo da poupança, moradia perto do embarque e tarefas pendentes.
- **Avisos no aparelho:** notificação quando um documento entra em "Atenção" ou vence.
- **Lembretes na agenda:** cada documento com validade gera um lembrete 30 dias antes no Google Agenda, em Apple/Outlook (.ics) ou como tarefa para o Notion.
- **App instalável:** botão "📲 Instalar app", funcionamento offline com a última versão salva e atalhos para Documentos e Finanças.
- **Acessibilidade:** tamanho da fonte, leitura em voz alta, tema claro/escuro e áreas de toque de 48 px.

O app cobre 22 destinos, definidos em `src/data/destinations.ts`.

## Estrutura

| Pasta / arquivo | Conteúdo |
| --- | --- |
| `src/pages/` | Telas: `Landing`, `Onboarding`, `Hub`, `Finance`, `Documents`, `Guide`, `Legal` |
| `src/components/` | Barra de acessibilidade, alertas, botão de instalar, card de moradia, menu de lembretes |
| `src/lib/planner.ts` | Regras: status dos documentos, simulador, recomendações |
| `src/lib/reminders.ts` | Lembretes (Google Agenda, .ics, Notion) e regra das notificações |
| `src/hooks/` | Perfil salvo no navegador (`state.ts`) e notificações (`notifications.ts`) |
| `src/data/` | Destinos e vistos, sites de moradia, trechos das leis |
| `src/services/` | Uma integração por arquivo, todas via `http.ts` (timeout e cache) |
| `public/` | Imagens, ícones, `manifest.webmanifest` e o service worker `sw.js` |

## APIs integradas

Todas são gratuitas e não exigem chave, então **o projeto não tem nenhum segredo nem arquivo `.env`**.

| API | Para quê | Arquivo |
| --- | --- | --- |
| [ExchangeRate-API (open.er-api.com)](https://www.exchangerate-api.com/docs/free) | Câmbio entre moedas. Se falhar, usa taxas de referência embutidas | `exchange.ts` |
| [REST Countries](https://restcountries.com) | Capital, idiomas, moeda, fuso | `countries.ts` |
| [FlagCDN](https://flagcdn.com) | Bandeiras | `countries.ts` |
| [Banco Mundial](https://datahelpdesk.worldbank.org/knowledgebase/topics/125589) | Nível de preços (custo de vida relativo), PIB, inflação, desemprego | `economy.ts` |
| [Nager.Date](https://date.nager.at) | Feriados | `misc.ts` |
| [Open-Meteo](https://open-meteo.com) | Clima na capital (⚠ plano grátis **não comercial**) | `misc.ts` |
| [Wikipedia REST](https://pt.wikipedia.org/api/rest_v1/) | Resumo do país | `misc.ts` |

**Vistos:** não existe API de vistos confiável, gratuita e sem chave. As regras ficam em uma base editável em `src/data/destinations.ts`, e cada destino tem a data da última revisão (`revisadoEm`).

**Base legal:** os trechos vêm do repositório [ctresb/leis](https://github.com/ctresb/leis), com link para o texto integral e para a publicação oficial. Os textos **não substituem o Diário Oficial**, e o site repete esse aviso.

## Dados e privacidade

O perfil fica salvo só no navegador da pessoa (`localStorage`). Não existe servidor nem banco de dados, e a senha do cadastro não é guardada.

## Limitações conhecidas

- **Notificações:** sem um servidor de push, os avisos só aparecem quando a pessoa abre o site ou o app. No iPhone, precisam do app instalado na Tela de Início (iOS 16.4 ou mais novo). Os lembretes na agenda funcionam mesmo com o WayFinder fechado.
- **App instalável:** só funciona no build publicado (`npm run build` ou `npm run preview`), não no `npm run dev`. Online, exige **HTTPS**.

## Publicar

Rode `npm run build` e publique a pasta `dist/` na Vercel, Netlify ou Cloudflare Pages. O plano grátis delas atende o projeto e já vem com HTTPS.

## Próximos passos para virar produto por assinatura

1. **Backend** com autenticação e banco de dados (por exemplo PostgreSQL) para salvar perfil e documentos. O tipo `Profile` em `src/hooks/state.ts` já serve de contrato para a API.
2. **Notificações de verdade** por e-mail ou Web Push, para avisar com o app fechado.
3. **Pagamento:** Stripe, Mercado Pago ou Pagar.me, com Pix e cartão.
4. **Licenças:** trocar a Open-Meteo pelo plano comercial e revisar os termos das outras APIs antes de cobrar.
5. **LGPD:** documentos pessoais são dados sensíveis. Precisa de política de privacidade, consentimento, criptografia e exclusão de conta.
6. **Revisão de conteúdo:** regras de visto mudam com frequência. Definam uma rotina de revisão por destino.
