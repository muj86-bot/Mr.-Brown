export enum GamePhase {
  SETUP = 'SETUP',
  REGISTRATION = 'REGISTRATION',
  PLAYING = 'PLAYING',
  GAME_OVER = 'GAME_OVER'
}

export enum Role {
  CIVILIAN = 'CIVILIAN',
  MR_WHITE = 'MR_WHITE'
}

export interface Player {
  id: number;
  name: string;
  role: Role;
  isRevealed: boolean;
}

export interface GameConfig {
  playerCount: number;
  mrWhiteCount: number;
  category: string;
}

export interface WordSet {
  category: string;
  word: string;
}

export const CATEGORIES = [
  "Animals",
  "Food",
  "Countries",
  "Movies",
  "Household Items",
  "Jobs",
  "Sports",
  "Brands",
  "Historical Figures"
];