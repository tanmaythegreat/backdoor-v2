export type ChallengeDifficulty = 'easy' | 'medium' | 'hard';
export type ChallengeDifficultyFilter = ChallengeDifficulty | 'all' | '';

export const ChallengeDifficultyValue: Record<ChallengeDifficulty, number> = {
  easy: 1,
  medium: 2,
  hard: 3,
};

export type ChallengeTag =
  | 'all'
  | 'general'
  | 'web'
  | 'forensics'
  | 'pwn'
  | 'rev'
  | 'crypto'
  | 'osint';
export const ChallengeTagValues: ChallengeTag[] = [
  'general',
  'web',
  'forensics',
  'pwn',
  'rev',
  'crypto',
  'osint',
];

export type ChallengeCategory = 'static' | 'bare' | 'web' | 'service';

export const ChallengeCategoryValuesWithDescription: Record<
  ChallengeCategory,
  string
> = {
  static: 'Static challenges with no infrastructure requirements',
  bare: 'Bare metal challenges requiring infrastructure',
  web: 'Web-based challenges with HTTP endpoints',
  service: 'Network service based challenges',
};

export type ChallengeDeployedStatus = 'deployed' | 'undeployed';

export type ChallengeSolveStatus = 'solved' | 'unsolved' | 'all';

export interface ChallengeMetadata {
  id: string;
  name: string;
  tags: ChallengeTag[] | string[]; // 'pwn', 'web' etc.
  points: number;
  difficulty: ChallengeDifficulty; // easy, medium, hard
  solvesNumber: number;
  solveStatus: ChallengeSolveStatus;
  deployedStatus: ChallengeDeployedStatus | string;
  createdAt: Date | string;
  instanced?: boolean;
  instanceExpiration?: number;
  preRequisite?: string[];
}

export interface TagInfoResp {
  tags: string[];
}

export interface HintInfo {
  id: number;
  points: number;
  description?: string;
}

// Keep hint alias for backward compatibility
export type hint = HintInfo;

export interface Challenge {
  id: number | string;
  name: string;
  tags: ChallengeTag[] | string[];
  points: number;
  difficulty: ChallengeDifficulty;
  solvesNumber: number;
  solveStatus: boolean;
  createdAt: Date | string;
  description: string;
  hints: HintInfo[];
  category: ChallengeCategory | string;
  assets: string[]; // asset names, will generate download link on frontend
  additionalLinks: string[]; // external reference links
  previousTries: number;
  maxAttemptLimit: number; // 0 = unlimited

  // Deployment & Container info
  deployedStatus: ChallengeDeployedStatus | string;
  deployedLink: string; // Host or IP where service is hosted (e.g., "beast.sdslabs.co")
  ports: number[]; // Allocated port(s)
  instanced: boolean; // true = on-demand container per user; false = shared container
  instanceExpiration: number; // Instance lifetime in seconds (e.g. 300 = 5 minutes)
  preRequisite: string[];
}

export interface ChallengeDetails extends Challenge {
  // for admin / manager
  dynamicFlag?: boolean;
  flag?: string;
}

export type ChallengeInfoResponse = ChallengeDetails;

export interface ChallengeSolveResp {
  id: number;
  name: string;
  category: string;
  tags: string[];
  solvedAt: Date;
  points: number;
}
