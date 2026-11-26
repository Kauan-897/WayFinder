import type { ObjetivoViagem } from '../hooks/state';

/**
 * Onde ficar: plataformas de hospedagem/aluguel por destino.
 *
 * - "curta": dias ou semanas (turismo, primeiras semanas da mudança).
 * - "media": 1 a 12 meses mobiliado (intercâmbio, chegada de quem vai morar).
 * - "longa": contrato de aluguel tradicional no país.
 *
 * Links apontam para a página inicial / busca pública de cada site (sem dados do usuário).
 * Revisar a lista de tempos em tempos: sites mudam de nome ou de domínio.
 */

export type StayKind = 'curta' | 'media' | 'longa';

export interface HousingSite {
  nome: string;
  url: string;
  tipo: StayKind;
  nota: string;
}

const LOCAL: Record<string, HousingSite[]> = {
  PT: [
    { nome: 'Idealista', url: 'https://www.idealista.pt/arrendar-casas/', tipo: 'longa', nota: 'Maior portal de aluguel de Portugal' },
    { nome: 'Imovirtual', url: 'https://www.imovirtual.com/', tipo: 'longa', nota: 'Apartamentos e quartos' },
    { nome: 'Uniplaces', url: 'https://www.uniplaces.com/pt', tipo: 'media', nota: 'Quartos para estudantes e jovens' },
  ],
  ES: [
    { nome: 'Idealista', url: 'https://www.idealista.com/alquiler-viviendas/', tipo: 'longa', nota: 'Maior portal da Espanha' },
    { nome: 'Fotocasa', url: 'https://www.fotocasa.es/', tipo: 'longa', nota: 'Apartamentos para alugar' },
    { nome: 'Spotahome', url: 'https://www.spotahome.com/', tipo: 'media', nota: 'Média duração, com vídeo do imóvel' },
  ],
  IT: [
    { nome: 'Immobiliare.it', url: 'https://www.immobiliare.it/', tipo: 'longa', nota: 'Maior portal da Itália' },
    { nome: 'Idealista', url: 'https://www.idealista.it/', tipo: 'longa', nota: 'Aluguel de apartamentos e quartos' },
  ],
  DE: [
    { nome: 'ImmobilienScout24', url: 'https://www.immobilienscout24.de/', tipo: 'longa', nota: 'Maior portal da Alemanha' },
    { nome: 'WG-Gesucht', url: 'https://www.wg-gesucht.de/', tipo: 'media', nota: 'Quartos em apartamentos compartilhados (WG)' },
  ],
  IE: [
    { nome: 'Daft.ie', url: 'https://www.daft.ie/', tipo: 'longa', nota: 'Principal site de aluguel da Irlanda' },
    { nome: 'MyHome.ie', url: 'https://www.myhome.ie/', tipo: 'longa', nota: 'Apartamentos e casas' },
  ],
  FR: [
    { nome: 'SeLoger', url: 'https://www.seloger.com/', tipo: 'longa', nota: 'Maior portal da França' },
    { nome: 'Leboncoin', url: 'https://www.leboncoin.fr/', tipo: 'longa', nota: 'Classificados (cuidado com golpes)' },
  ],
  NL: [
    { nome: 'Pararius', url: 'https://www.pararius.com/', tipo: 'longa', nota: 'Aluguel, com versão em inglês' },
    { nome: 'Funda', url: 'https://www.funda.nl/', tipo: 'longa', nota: 'Maior portal da Holanda' },
  ],
  CH: [
    { nome: 'Homegate', url: 'https://www.homegate.ch/', tipo: 'longa', nota: 'Maior portal da Suíça' },
    { nome: 'ImmoScout24', url: 'https://www.immoscout24.ch/', tipo: 'longa', nota: 'Apartamentos para alugar' },
  ],
  SE: [
    { nome: 'Qasa', url: 'https://qasa.se/', tipo: 'longa', nota: 'Aluguel com contrato e pagamento seguro' },
    { nome: 'Blocket', url: 'https://www.blocket.se/', tipo: 'longa', nota: 'Classificados (inclui moradia)' },
  ],
  NO: [{ nome: 'Finn.no', url: 'https://www.finn.no/', tipo: 'longa', nota: 'Principal site de classificados e aluguel' }],
  AR: [
    { nome: 'Zonaprop', url: 'https://www.zonaprop.com.ar/', tipo: 'longa', nota: 'Maior portal da Argentina' },
    { nome: 'Argenprop', url: 'https://www.argenprop.com/', tipo: 'longa', nota: 'Apartamentos para alugar' },
  ],
  UY: [
    { nome: 'Gallito', url: 'https://www.gallito.com.uy/', tipo: 'longa', nota: 'Classificados de imóveis do Uruguai' },
    { nome: 'Mercado Libre Inmuebles', url: 'https://inmuebles.mercadolibre.com.uy/', tipo: 'longa', nota: 'Aluguel no Uruguai' },
  ],
  CL: [
    { nome: 'Portal Inmobiliario', url: 'https://www.portalinmobiliario.com/', tipo: 'longa', nota: 'Maior portal do Chile' },
    { nome: 'TOCTOC', url: 'https://www.toctoc.com/', tipo: 'longa', nota: 'Apartamentos e casas' },
  ],
  CO: [
    { nome: 'Finca Raíz', url: 'https://www.fincaraiz.com.co/', tipo: 'longa', nota: 'Maior portal da Colômbia' },
    { nome: 'Metrocuadrado', url: 'https://www.metrocuadrado.com/', tipo: 'longa', nota: 'Apartamentos para alugar' },
  ],
  MX: [
    { nome: 'Inmuebles24', url: 'https://www.inmuebles24.com/', tipo: 'longa', nota: 'Maior portal do México' },
    { nome: 'Lamudi', url: 'https://www.lamudi.com.mx/', tipo: 'longa', nota: 'Aluguel e venda' },
  ],
  JP: [
    { nome: 'GaijinPot Apartments', url: 'https://apartments.gaijinpot.com/', tipo: 'longa', nota: 'Em inglês, aceita estrangeiros' },
    { nome: 'Oakhouse', url: 'https://www.oakhouse.jp/eng/', tipo: 'media', nota: 'Share houses sem fiador' },
    { nome: 'SUUMO', url: 'https://suumo.jp/', tipo: 'longa', nota: 'Maior portal do Japão (em japonês)' },
  ],
  KR: [
    { nome: 'Zigbang', url: 'https://www.zigbang.com/', tipo: 'longa', nota: 'Principal app de aluguel (coreano)' },
    { nome: 'Dabang', url: 'https://www.dabangapp.com/', tipo: 'longa', nota: 'Apartamentos e quitinetes' },
  ],
  AE: [
    { nome: 'Bayut', url: 'https://www.bayut.com/', tipo: 'longa', nota: 'Maior portal dos Emirados' },
    { nome: 'Property Finder', url: 'https://www.propertyfinder.ae/', tipo: 'longa', nota: 'Aluguel em Dubai e Abu Dhabi' },
  ],
  GB: [
    { nome: 'Rightmove', url: 'https://www.rightmove.co.uk/', tipo: 'longa', nota: 'Maior portal do Reino Unido' },
    { nome: 'Zoopla', url: 'https://www.zoopla.co.uk/', tipo: 'longa', nota: 'Apartamentos e casas' },
    { nome: 'SpareRoom', url: 'https://www.spareroom.co.uk/', tipo: 'media', nota: 'Quartos em casas compartilhadas' },
  ],
  CA: [
    { nome: 'Rentals.ca', url: 'https://rentals.ca/', tipo: 'longa', nota: 'Aluguel em todo o Canadá' },
    { nome: 'Kijiji', url: 'https://www.kijiji.ca/', tipo: 'longa', nota: 'Classificados (cuidado com golpes)' },
  ],
  US: [
    { nome: 'Zillow', url: 'https://www.zillow.com/', tipo: 'longa', nota: 'Maior portal dos EUA' },
    { nome: 'Apartments.com', url: 'https://www.apartments.com/', tipo: 'longa', nota: 'Apartamentos para alugar' },
  ],
  AU: [
    { nome: 'realestate.com.au', url: 'https://www.realestate.com.au/rent/', tipo: 'longa', nota: 'Maior portal da Austrália' },
    { nome: 'Domain', url: 'https://www.domain.com.au/', tipo: 'longa', nota: 'Apartamentos e casas' },
    { nome: 'Flatmates', url: 'https://flatmates.com.au/', tipo: 'media', nota: 'Quartos compartilhados' },
  ],
};

function globalSites(destinoNome: string): HousingSite[] {
  const q = encodeURIComponent(destinoNome);
  return [
    { nome: 'Airbnb', url: `https://www.airbnb.com.br/s/${q}/homes`, tipo: 'curta', nota: 'Casas e quartos; tem desconto para estadias mensais' },
    { nome: 'Booking.com', url: `https://www.booking.com/searchresults.pt-br.html?ss=${q}`, tipo: 'curta', nota: 'Hotéis e apartamentos, muitos com cancelamento grátis' },
    { nome: 'Hostelworld', url: 'https://www.hostelworld.com/', tipo: 'curta', nota: 'Hostels para quem quer economizar' },
    { nome: 'HousingAnywhere', url: 'https://housinganywhere.com/', tipo: 'media', nota: 'Aluguel mobiliado de 1 a 12 meses, reserva online' },
  ];
}

/** Sites recomendados para o destino, na ordem que faz sentido para o objetivo. */
export function housingFor(destCode: string, destinoNome: string, objetivo: ObjetivoViagem): HousingSite[] {
  const all = [...globalSites(destinoNome), ...(LOCAL[destCode] ?? [])];
  const order: Record<ObjetivoViagem, StayKind[]> = {
    turismo: ['curta'],
    temporario: ['media', 'curta', 'longa'],
    morar: ['curta', 'media', 'longa'],
  };
  const wanted = order[objetivo];
  return all
    .filter((s) => wanted.includes(s.tipo))
    .sort((a, b) => wanted.indexOf(a.tipo) - wanted.indexOf(b.tipo));
}

/** Quando começar a mostrar o lembrete de moradia na Visão Geral (dias antes do embarque). */
export const HOUSING_WINDOW_DAYS = 90;

export const HOUSING_TIPS = [
  'Nunca pague caução ou aluguel por transferência antes de ver o imóvel (ou fazer visita por vídeo) e assinar contrato.',
  'Prefira pagar pela própria plataforma: ela segura o dinheiro e ajuda se o anúncio for falso.',
  'Desconfie de preço muito abaixo do mercado e de "proprietário que está fora do país".',
  'Quem vai morar: reserve 2 a 4 semanas em estadia curta e procure o aluguel longo já no país, visitando pessoalmente.',
];
