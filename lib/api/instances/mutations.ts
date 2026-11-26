import { InstanceResponse } from '@/lib/types/instance';
import { getAuthenticatedAxios } from '../axios';
import { AxiosError } from 'axios';

/**
 * Spawn a new instance for a challenge
 */
export const spawnInstance = async (
  challengeName: string
): Promise<InstanceResponse> => {
  try {
    const axios = await getAuthenticatedAxios();
    const res = await axios.post<InstanceResponse>(
      `/instances/${challengeName}/spawn`
    );
    console.log('Spawn instance response:', res.data);
    return res.data;
  } catch (err: unknown) {
    console.error('Error spawning instance:', err);
    if (err instanceof AxiosError && err.response?.data) {
      const errorMsg =
        err.response.data.error ||
        err.response.data.message ||
        'Failed to launch instance';
      throw new Error(errorMsg);
    }
    throw err;
  }
};

/**
 * Extend an instance's lifetime
 * @param challengeName - The challenge name
 * @param seconds - Number of seconds to extend (default: 300)
 */
export const extendInstance = async (
  challengeName: string,
  seconds: number = 300
): Promise<InstanceResponse> => {
  try {
    const axios = await getAuthenticatedAxios();
    const formData = new URLSearchParams();
    formData.append('seconds', seconds.toString());

    const res = await axios.post<InstanceResponse>(
      `/instances/${challengeName}/extend`,
      formData,
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      }
    );
    console.log('Extend instance response:', res.data);
    return res.data;
  } catch (err: unknown) {
    console.error('Error extending instance:', err);
    if (err instanceof AxiosError && err.response?.data) {
      const errorMsg =
        err.response.data.error ||
        err.response.data.message ||
        'Failed to extend instance';
      throw new Error(errorMsg);
    }
    throw err;
  }
};

/**
 * Kill/terminate a user's instance
 */
export const terminateInstance = async (
  challengeName: string
): Promise<{ message: string }> => {
  try {
    const axios = await getAuthenticatedAxios();
    const res = await axios.delete<{ message: string }>(
      `/instances/${challengeName}`
    );
    console.log('Terminate instance response:', res.data);
    return res.data;
  } catch (err: unknown) {
    console.error('Error terminating instance:', err);
    if (err instanceof AxiosError && err.response?.data) {
      const errorMsg =
        err.response.data.error ||
        err.response.data.message ||
        'Failed to terminate instance';
      throw new Error(errorMsg);
    }
    throw err;
  }
};

// Admin Mutations

/**
 * Force-kill a specific instance by ID (admin only)
 */
export const adminKillInstance = async (
  instanceId: string
): Promise<{ message: string }> => {
  try {
    const axios = await getAuthenticatedAxios();
    const res = await axios.delete<{ message: string }>(
      `/admin/instances/${instanceId}`
    );
    return res.data;
  } catch (err: unknown) {
    console.error('Error force-killing instance (admin):', err);
    if (err instanceof AxiosError && err.response?.data) {
      throw new Error(
        err.response.data.error ||
          err.response.data.message ||
          'Failed to kill instance'
      );
    }
    throw err;
  }
};

/**
 * Force-kill all instances for a specific user (admin only)
 */
export const adminKillUserInstances = async (
  userId: string
): Promise<{ message: string }> => {
  try {
    const axios = await getAuthenticatedAxios();
    const res = await axios.delete<{ message: string }>(
      `/admin/instances/user/${userId}`
    );
    return res.data;
  } catch (err: unknown) {
    console.error('Error killing user instances (admin):', err);
    if (err instanceof AxiosError && err.response?.data) {
      throw new Error(
        err.response.data.error ||
          err.response.data.message ||
          'Failed to kill user instances'
      );
    }
    throw err;
  }
};

/**
 * Force-kill all instances for a specific challenge (admin only)
 */
export const adminKillChallengeInstances = async (
  challengeName: string
): Promise<{ message: string }> => {
  try {
    const axios = await getAuthenticatedAxios();
    const res = await axios.delete<{ message: string }>(
      `/admin/instances/challenge/${challengeName}`
    );
    return res.data;
  } catch (err: unknown) {
    console.error('Error killing challenge instances (admin):', err);
    if (err instanceof AxiosError && err.response?.data) {
      throw new Error(
        err.response.data.error ||
          err.response.data.message ||
          'Failed to kill challenge instances'
      );
    }
    throw err;
  }
};
