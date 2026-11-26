import { InstanceResponse, AdminInstanceResponse } from '@/lib/types/instance';
import { getAuthenticatedAxios } from '../axios';
import { AxiosError } from 'axios';

/**
 * Get active instance for a specific challenge for the authenticated user
 */
export const fetchUserInstanceByChallenge = async (
  challengeName: string
): Promise<InstanceResponse | null> => {
  try {
    const axios = await getAuthenticatedAxios();
    const res = await axios.get<InstanceResponse>(
      `/instances/${challengeName}`
    );
    return res.data;
  } catch (err: unknown) {
    if (err instanceof AxiosError && err.response?.status === 404) {
      // 404 indicates user has no active instance for this challenge
      return null;
    }
    console.error('Error fetching user instance by challenge:', err);
    throw err;
  }
};

/**
 * Get all active instances for the authenticated user
 */
export const fetchUserInstances = async (): Promise<InstanceResponse[]> => {
  try {
    const axios = await getAuthenticatedAxios();
    const res = await axios.get<InstanceResponse[]>('/instances');
    return res.data || [];
  } catch (err) {
    console.error('Error fetching user instances:', err);
    throw err;
  }
};

/**
 * Get all active instances across all users (admin only)
 */
export const fetchAllAdminInstances = async (): Promise<
  AdminInstanceResponse[]
> => {
  try {
    const axios = await getAuthenticatedAxios();
    const res = await axios.get<AdminInstanceResponse[]>('/admin/instances');
    return res.data || [];
  } catch (err) {
    console.error('Error fetching all instances (admin):', err);
    throw err;
  }
};

/**
 * Get a specific instance by 12-char ID (admin only)
 */
export const fetchAdminInstanceById = async (
  instanceId: string
): Promise<AdminInstanceResponse | null> => {
  try {
    const axios = await getAuthenticatedAxios();
    const res = await axios.get<AdminInstanceResponse>(
      `/admin/instances/${instanceId}`
    );
    return res.data;
  } catch (err: unknown) {
    if (err instanceof AxiosError && err.response?.status === 404) {
      return null;
    }
    console.error('Error fetching instance by ID (admin):', err);
    throw err;
  }
};

// React Query query object creators

export const userInstanceByChallengeQuery = (challengeName: string) => ({
  queryKey: ['user-instance', challengeName],
  queryFn: () => fetchUserInstanceByChallenge(challengeName),
  enabled: !!challengeName,
  refetchInterval: 15000,
});

export const allUserInstancesQuery = () => ({
  queryKey: ['user-instances'],
  queryFn: fetchUserInstances,
  refetchInterval: 30000,
});

export const adminAllInstancesQuery = () => ({
  queryKey: ['admin-instances'],
  queryFn: fetchAllAdminInstances,
  refetchInterval: 15000,
});

export const adminInstanceByIdQuery = (instanceId: string) => ({
  queryKey: ['admin-instance', instanceId],
  queryFn: () => fetchAdminInstanceById(instanceId),
});
