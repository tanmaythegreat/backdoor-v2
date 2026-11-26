import { Submission, SubmissionResp } from '@/lib/types';
import {
  CHALLENGE_SUBMISSIONS_TABLE_PAGE_LIMIT,
  SUBMISSIONS_TABLE_PAGE_LIMIT,
} from '@/lib/constants';
import { getAuthenticatedAxios } from '../axios';

const mapSubmission = (submission: SubmissionResp): Submission => ({
  userId: submission.user_id,
  username: submission.username,
  challId: submission.chall_id,
  name: submission.name,
  solvedAt: new Date(submission.solvedAt),
  flag: submission.flag,
  correct: Boolean(submission.success),
  cheating: Boolean(submission.cheating),
});

const fetchSubmissions = async ({
  page,
  limit,
}: {
  page: number;
  limit: number;
}): Promise<{ data: Submission[]; total: number }> => {
  const axios = await getAuthenticatedAxios();
  const response = await axios.get<SubmissionResp[]>('/admin/submissions', {
    params: { page },
  });
  const submissions = response.data || [];

  const skip = (page - 1) * limit;
  const isServerPaginated =
    submissions.length <= limit && (page > 1 || submissions.length === limit);
  const pageItems = isServerPaginated
    ? submissions
    : submissions.slice(skip, skip + limit);

  const filteredData = pageItems.map(mapSubmission);
  const total = isServerPaginated
    ? (page - 1) * limit +
      submissions.length +
      (submissions.length === limit ? 1 : 0)
    : submissions.length;

  return { data: filteredData, total };
};

const fetchSubmissionsByChallenge = async ({
  challengeId,
  page,
  limit,
}: {
  challengeId: string;
  page: number;
  limit: number;
}): Promise<{ data: Submission[]; total: number }> => {
  const axios = await getAuthenticatedAxios();
  const response = await axios.get<SubmissionResp[]>(
    `/info/submissions/challenge/${encodeURIComponent(challengeId)}`
  );
  const submissions = response.data || [];

  const skip = (page - 1) * limit;
  const data = submissions.slice(skip, skip + limit);

  const filteredData = data.map(mapSubmission);
  const total = submissions.length;
  return { data: filteredData, total };
};

export const submissionsTableQuery = ({
  page = 1,
  limit = SUBMISSIONS_TABLE_PAGE_LIMIT,
}: {
  page?: number;
  limit?: number;
} = {}) => {
  return {
    queryKey: ['submissions', { page, limit }],
    queryFn: () => fetchSubmissions({ page, limit }),
    refetchInterval: 1000 * 60 * 2, // refetch every 2 minutes
  };
};

export const submissionsByChallengeTableQuery = ({
  challengeId = '',
  page = 1,
  limit = CHALLENGE_SUBMISSIONS_TABLE_PAGE_LIMIT,
}: {
  challengeId?: string | number;
  page?: number;
  limit?: number;
} = {}) => {
  const challIdStr = String(challengeId);
  return {
    queryKey: ['submissions', challIdStr, { page, limit }],
    queryFn: () =>
      fetchSubmissionsByChallenge({ challengeId: challIdStr, page, limit }),
    refetchInterval: 1000 * 60 * 2, // refetch every 2 minutes
  };
};

// For backward compatibility
export const submissionsTableServerQuery = submissionsTableQuery;
export const submissionsByChallengeTableServerQuery =
  submissionsByChallengeTableQuery;
