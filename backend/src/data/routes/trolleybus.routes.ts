import { RouteDefinition } from '../odessa-routes';

const S = {
  privoz:        { name: 'Ринок "Привоз"',           lat: 46.4696, lng: 30.7367 },
  derybasivska:  { name: 'вул. Дерибасівська',       lat: 46.4843, lng: 30.7357 },
  soborna:       { name: 'пл. Соборна',               lat: 46.4836, lng: 30.7315 },
  kanatna:       { name: 'вул. Канатна',              lat: 46.4785, lng: 30.7481 },
  mayakovsky:    { name: 'пров. Маяковського',        lat: 46.4870, lng: 30.7330 },
  morska:        { name: 'вул. Морська',              lat: 46.4664, lng: 30.7578 },
  primorska:     { name: 'вул. Приморська',           lat: 46.4866, lng: 30.7454 },
  pushkinska:    { name: 'вул. Пушкінська',           lat: 46.4843, lng: 30.7431 },
  novoselskogo:  { name: 'вул. Новосельського',       lat: 46.4872, lng: 30.7208 },
  preobrazh:     { name: 'вул. Преображенська',       lat: 46.4862, lng: 30.7329 },
  sadovy:        { name: 'Садовий спуск',             lat: 46.4905, lng: 30.7360 },
  tovarny:       { name: 'Товарний порт',             lat: 46.4965, lng: 30.7230 },
  marazliivska:  { name: 'вул. Маразліївська',       lat: 46.4788, lng: 30.7502 },
  staroportofr:  { name: 'вул. Старопортофранківська',lat: 46.4866, lng: 30.7197 },
  langueron:     { name: 'Ланжерон',                 lat: 46.4747, lng: 30.7652 },
  fontan5:       { name: '5-та ст. Великого Фонтану', lat: 46.4642, lng: 30.7125 },
  fontan10:      { name: '10-та ст. Великого Фонтану',lat: 46.4600, lng: 30.7095 },
  krasnova:      { name: 'вул. Краснова',             lat: 46.4311, lng: 30.7295 },
  avtovokzal:    { name: 'Автовокзал',               lat: 46.4755, lng: 30.7070 },
  novoshchip:    { name: 'вул. Новощіпний ряд',       lat: 46.4687, lng: 30.7318 },
  dachi:         { name: 'Дачі Ковалевського',        lat: 46.3723, lng: 30.7275 },
  peresip:       { name: 'Пересип',                   lat: 46.5120, lng: 30.7233 },
  chornomorka:   { name: 'Чорноморка',               lat: 46.3557, lng: 30.7038 },
  architect:     { name: 'вул. Архітекторська',       lat: 46.3841, lng: 30.7197 },
};

const p = (s: {lat:number,lng:number}[]) => s.map(x => [x.lat, x.lng] as [number, number]);

export const TROLLEYBUS_ROUTES: RouteDefinition[] = [
  {
    id: 'trolley-1', number: '1', type: 'trolleybus',
    name: 'Привоз — Ст. Пересип', color: '#7b1fa2',
    path: p([S.privoz, S.preobrazh, S.sadovy, S.peresip]),
    stops: [S.privoz, S.preobrazh, S.sadovy, S.peresip],
  },
  {
    id: 'trolley-2', number: '2', type: 'trolleybus',
    name: 'Привоз — Товарний порт', color: '#4a148c',
    path: p([S.privoz, S.kanatna, S.mayakovsky, S.morska, S.primorska, S.tovarny]),
    stops: [S.privoz, S.kanatna, S.mayakovsky, S.morska, S.primorska, S.tovarny],
  },
  {
    id: 'trolley-3', number: '3', type: 'trolleybus',
    name: 'пл. Соборна — Черемушки', color: '#1a237e',
    path: p([S.soborna, S.novoselskogo, S.architect, { name: 'Черемушки', lat: 46.3841, lng: 30.7197 }]),
    stops: [S.soborna, S.novoselskogo, S.architect, { name: 'Черемушки', lat: 46.3841, lng: 30.7197 }],
  },
  {
    id: 'trolley-5', number: '5', type: 'trolleybus',
    name: 'пл. Соборна — Чорноморка', color: '#7b1fa2',
    path: p([S.soborna, S.pushkinska, S.marazliivska, S.staroportofr, S.chornomorka]),
    stops: [S.soborna, S.pushkinska, S.marazliivska, S.staroportofr, S.chornomorka],
  },
  {
    id: 'trolley-7', number: '7', type: 'trolleybus',
    name: 'Автовокзал — Аркадія', color: '#311b92',
    path: p([S.avtovokzal, S.novoshchip, S.soborna, { name: 'Аркадія', lat: 46.4318, lng: 30.7608 }]),
    stops: [S.avtovokzal, S.novoshchip, S.soborna, { name: 'Аркадія', lat: 46.4318, lng: 30.7608 }],
  },
  {
    id: 'trolley-9', number: '9', type: 'trolleybus',
    name: 'Привоз — Великий Фонтан', color: '#4527a0',
    path: p([S.privoz, S.derybasivska, S.langueron, S.krasnova, { name: 'Великий Фонтан', lat: 46.3947, lng: 30.7461 }]),
    stops: [S.privoz, S.derybasivska, S.langueron, S.krasnova, { name: 'Великий Фонтан', lat: 46.3947, lng: 30.7461 }],
  },
  {
    id: 'trolley-10', number: '10', type: 'trolleybus',
    name: 'Привоз — 5-та ст. Великого Фонтану', color: '#5c6bc0',
    path: p([S.privoz, S.derybasivska, S.krasnova, S.langueron, S.fontan5]),
    stops: [S.privoz, S.derybasivska, S.krasnova, S.langueron, S.fontan5],
  },
  {
    id: 'trolley-11', number: '11', type: 'trolleybus',
    name: 'Привоз — Дачі Ковалевського', color: '#283593',
    path: p([S.privoz, S.kanatna, S.mayakovsky, S.morska, S.dachi]),
    stops: [S.privoz, S.kanatna, S.mayakovsky, S.morska, S.dachi],
  },
  {
    id: 'trolley-12', number: '12', type: 'trolleybus',
    name: 'пл. Соборна — 10-та ст. Великого Фонтану', color: '#1565c0',
    path: p([S.soborna, S.pushkinska, S.krasnova, S.langueron, S.fontan10]),
    stops: [S.soborna, S.pushkinska, S.krasnova, S.langueron, S.fontan10],
  },
  {
    id: 'trolley-13', number: '13', type: 'trolleybus',
    name: 'Автовокзал — Товарний порт', color: '#0d47a1',
    path: p([S.avtovokzal, S.soborna, S.kanatna, S.tovarny]),
    stops: [S.avtovokzal, S.soborna, S.kanatna, S.tovarny],
  },
];
