import { ChallengeCategory, ChallengeTag } from './challenge';

export type UserActionType = 'ban' | 'unban' | 'hide' | 'unhide';

export interface Submission {
  userId: number;
  username: string;
  challId: number;
  name: string;
  solvedAt: Date;
  flag: string;
  correct: boolean;
  cheating: boolean;
  category?: ChallengeCategory;
  tags?: ChallengeTag[];
  points?: number;
}

export interface SubmissionResp {
  user_id: number;
  username: string;
  chall_id: number;
  name: string;
  solvedAt: string;
  flag: string;
  success: boolean;
  cheating: boolean;
}
