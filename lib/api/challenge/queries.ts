import {
  Challenge,
  ChallengeDetails,
  ChallengeDifficulty,
  ChallengeMetadata,
  TagInfoResp,
} from '@/lib/types';
import { getAuthenticatedAxios, getUnauthenticatedAxios } from '../axios';
import { API_BASE_URL } from '@/lib/constants';

// Real fetcher functions using unified axios
const fetchAllChallengesMetadata = async (): Promise<ChallengeMetadata[]> => {
  try {
    const axios = await getAuthenticatedAxios();
    const res = await axios.get('/info/challenges');

    const transformedData: ChallengeMetadata[] = (res.data || []).map(
      (challenge: unknown) => {
        const challengeData = challenge as Record<string, unknown>;
        const rawDeployedStatus =
          (challengeData.deployedStatus as string | undefined) ??
          (challengeData.status as string | undefined) ??
          'undeployed';

        return {
          id: challengeData.id?.toString() || '',
          name: (challengeData.name as string) || '',
          tags: (challengeData.tags as string[]) || [],
          points: (challengeData.points as number) || 0,
          difficulty:
            (challengeData.difficulty as ChallengeDifficulty) || 'medium',
          solvesNumber: (challengeData.solvesNumber as number) || 0,
          solveStatus: challengeData.solveStatus ? 'solved' : 'unsolved',
          deployedStatus:
            rawDeployedStatus.toLowerCase() === 'deployed'
              ? 'deployed'
              : 'undeployed',
          createdAt: (challengeData.createdAt as string) || '',
          instanced: Boolean(challengeData.instanced),
          instanceExpiration: (challengeData.instanceExpiration as number) ?? 0,
          preRequisite: (challengeData.preRequisite as string[]) || [],
        };
      }
    );

    return transformedData;
  } catch (err) {
    console.error('Error fetching challenges metadata:', err);
    throw err;
  }
};

const fetchChallenge = async (name: string): Promise<Challenge> => {
  try {
    const axios = await getAuthenticatedAxios();
    const res = await axios.get(`/info/challenge/${encodeURIComponent(name)}`);
    return res.data;
  } catch (err) {
    console.error('Error fetching challenge:', err);
    throw err;
  }
};

const fetchChallengeDetails = async (
  name: string
): Promise<ChallengeDetails> => {
  try {
    const axios = await getAuthenticatedAxios();
    const res = await axios.get(`/info/challenge/${encodeURIComponent(name)}`);
    return res.data;
  } catch (err) {
    console.error('Error fetching challenge details:', err);
    throw err;
  }
};

const fetchChallengeTags = async (): Promise<string[]> => {
  try {
    const axios = await getAuthenticatedAxios();
    const res = await axios.get<TagInfoResp>('/info/tags');
    return res.data?.tags || [];
  } catch (err) {
    console.error('Error fetching challenge tags:', err);
    return [];
  }
};

export const manageChallengeByName = async (vars: {
  name: string;
  action: string;
}): Promise<{ message: string }> => {
  try {
    const axios = await getAuthenticatedAxios();
    axios.defaults.headers['Content-Type'] = 'multipart/form-data';

    const res = await axios.post(`/manage/challenge/`, {
      name: vars.name,
      action: vars.action,
    });
    return res.data;
  } catch (err) {
    console.error(
      `Error performing action(${vars.action}) on ${vars.name}:`,
      err
    );
    throw err;
  }
};

export const uploadChallengeZip = async (file: File) => {
  const axios = await getAuthenticatedAxios();
  const formData = new FormData();
  formData.append('file', file);

  const res = await axios.post('/manage/challenge/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return res.data;
};

export const updateChallengeInfo = async (params: {
  name: string;
  desc?: string;
  points?: number;
  flag?: string;
  tags?: string;
  ports?: string;
  assets?: string;
  additionalLinks?: string;
}): Promise<{ message: string }> => {
  const axios = await getAuthenticatedAxios();
  const formData = new FormData();
  formData.append('name', params.name);
  if (params.desc !== undefined) formData.append('desc', params.desc);
  if (params.points !== undefined)
    formData.append('points', String(params.points));
  if (params.flag !== undefined) formData.append('flag', params.flag);
  if (params.tags !== undefined) formData.append('tags', params.tags);
  if (params.ports !== undefined) formData.append('ports', params.ports);
  if (params.assets !== undefined) formData.append('assets', params.assets);
  if (params.additionalLinks !== undefined) {
    formData.append('additionalLinks', params.additionalLinks);
  }

  const res = await axios.post<{ message: string }>(
    '/config/challenge-info',
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }
  );
  return res.data;
};

// Query functions
export const allChallengesMetadataQuery = () => ({
  queryKey: ['challenges'],
  queryFn: fetchAllChallengesMetadata,
});

export const challengeQuery = (name: string) => ({
  queryKey: ['challenge', name],
  queryFn: () => fetchChallenge(name),
  refetchOnWindowFocus: false,
});

export const challengeDetailsQuery = (name: string) => ({
  queryKey: ['challenge-details', name],
  queryFn: () => fetchChallengeDetails(name),
});

export const challengeTagsQuery = () => ({
  queryKey: ['challenge-tags'],
  queryFn: fetchChallengeTags,
});

export async function challengeDownloadAssets(
  challengeName: string,
  asset: string
) {
  const axios = getUnauthenticatedAxios();
  const url = `${API_BASE_URL}/info/download?challenge=${encodeURIComponent(
    challengeName
  )}&asset=${encodeURIComponent(asset)}`;
  const response = await axios({
    url,
    method: 'GET',
    responseType: 'blob',
  });
  const blobUrl = window.URL.createObjectURL(response.data);
  const link = document.createElement('a');
  link.href = blobUrl;
  link.setAttribute('download', asset);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(blobUrl);
}
