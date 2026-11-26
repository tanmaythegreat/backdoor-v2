'use server';

import { z } from 'zod';
import { AxiosError } from 'axios';
import { EmailSchema, OtpSchema, NewPasswordSchema } from '@/lib/schemas/auth';
import { getUnauthenticatedAxios } from '@/lib/api/axios';
import { HTTPAuthorizeResp, HTTPPlainResp } from '@/lib/types';
import type { FormState } from './types';

export async function handleResetPasswordStep(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const step = prevState.step;
  const formObj = Object.fromEntries(formData.entries());
  const axiosInstance = getUnauthenticatedAxios();
  axiosInstance.defaults.headers['Content-Type'] = 'multipart/form-data';

  try {
    if (step === 0) {
      const { email } = EmailSchema.parse(formObj);
      const res = await axiosInstance.post<HTTPPlainResp>(
        '/auth/send-otp-forget',
        { email }
      );
      return {
        step: step + 1,
        email,
        message: res.data?.message || 'Recovery OTP sent successfully',
      };
    }

    if (step === 1) {
      const { otp } = OtpSchema.parse(formObj);
      const email =
        (typeof formObj.email === 'string' && formObj.email) || prevState.email;

      if (!email) {
        return {
          step: 0,
          errors: { general: ['Email is missing. Please restart recovery.'] },
        };
      }

      const res = await axiosInstance.post<HTTPAuthorizeResp>(
        '/auth/verify-otp-forget',
        { email, otp }
      );
      return {
        step: step + 1,
        email,
        token: res.data.token,
        message: res.data.message || 'OTP verified successfully',
      };
    }

    if (step === 2) {
      const { newPassword } = NewPasswordSchema.parse(formObj);
      if (!prevState.token) {
        return {
          step: 0,
          errors: {
            general: ['Recovery session expired. Please verify OTP again.'],
          },
        };
      }

      const res = await axiosInstance.post<HTTPPlainResp>(
        '/auth/reset-password',
        { new_pass: newPassword },
        {
          headers: {
            Authorization: `Bearer ${prevState.token}`,
          },
        }
      );

      return {
        step: step + 1,
        message: res.data?.message || 'Password reset successfully!',
      };
    }
  } catch (err: unknown) {
    if (err instanceof z.ZodError) {
      const errors: Record<string, string[]> = {};
      for (const issue of err.errors) {
        const key = issue.path[0] as string;
        if (!errors[key]) errors[key] = [];
        errors[key].push(issue.message);
      }
      return { ...prevState, errors };
    }
    if (err instanceof AxiosError && err.response) {
      const { data } = err.response;
      const errorMsg =
        data?.error || data?.message || 'Request failed. Please try again.';
      return {
        ...prevState,
        errors: { general: [errorMsg] },
      };
    }
    return { ...prevState, errors: { general: ['Unexpected error'] } };
  }

  return { ...prevState };
}
