export const steps = ['email', 'otp', 'newPassword'] as const;
export type StepKey = (typeof steps)[number];

export type FormState = {
  step: number;
  email?: string;
  token?: string;
  message?: string;
  errors?: Record<string, string[]>;
};

export const initialState: FormState = { step: 0 };
