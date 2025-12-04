export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
}

export interface GroundingMetadata {
  groundingChunks: GroundingChunk[];
  groundingSupports?: any[];
  webSearchQueries?: string[];
}

export interface FactCheckResult {
  rawText: string;
  verdict: 'True' | 'False' | 'Misleading' | 'Unverified' | 'Mixed';
  score: number;
  sources: { title: string; url: string }[];
}

export enum AppState {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  RESULT = 'RESULT',
  ERROR = 'ERROR',
}
