export type Category = 'Letras' | 'Números' | 'Cores e formas' | 'Memória e lógica';
export type Filter = 'Todos' | Category;
export interface LibraryGame {
  readonly id: string;
  readonly name: string;
  readonly category: Category;
  readonly description: string;
  readonly illustration: string;
  readonly color: 'blue' | 'orange' | 'purple';
  readonly status: 'available' | 'development';
  readonly route?: string;
}
export const categories: readonly Filter[] = Object.freeze(['Todos', 'Letras', 'Números', 'Cores e formas', 'Memória e lógica']);
export const games: readonly LibraryGame[] = Object.freeze([
  { id: 'fut-letras', name: 'Fut-Letras', category: 'Letras', description: 'Acerte as vogais com um chute certeiro!', illustration: 'fut-letras-cover.png', color: 'blue', status: 'available', route: '#fut-letras' },
  { id: 'corrida-numeros', name: 'Corrida dos Números', category: 'Números', description: 'Chegue primeiro com os números!', illustration: 'race-cover.png', color: 'orange', status: 'available', route: '#corrida-numeros' },
  { id: 'corrida-formas', name: 'Corrida das Formas', category: 'Cores e formas', description: 'Uma nova aventura no parque!', illustration: 'colors-cover.png', color: 'purple', status: 'available', route: '#corrida-formas/personagens' },
]);
// Catálogo futuro preservado, sem atalhos para telas que ainda não existem.
export const plannedGames = Object.freeze([
  { id: 'mundo-formas', name: 'Mundo das Formas', category: 'Cores e formas' },
  { id: 'memoria-sons', name: 'Memória dos Sons', category: 'Memória e lógica' },
  { id: 'ligue-pares', name: 'Ligue os Pares', category: 'Memória e lógica' },
  { id: 'sequencia-maluca', name: 'Sequência Maluca', category: 'Memória e lógica' },
]);
export function filterGames(filter: Filter): readonly LibraryGame[] {
  return filter === 'Todos' ? games : games.filter(game => game.category === filter);
}
