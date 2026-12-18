import { env } from '../config/env.js';

// Same confirmation is shown for registered and unregistered emails (no account enumeration)
export const resetRequestScenarios = [
  {
    id: 'FP_003',
    title: 'Registered email',
    email: env.username,
    // Reset request on the shared account: run after all valid sign-ins
    tag: '@smoke @account-state',
  },
  {
    id: 'FP_004',
    title: 'Unregistered email',
    email: 'abc@test.com',
    tag: '@regression',
  },
];

export const invalidEmailScenarios = [
  {
    id: 'FP_005',
    title: 'Blank email',
    email: '',
    message: 'Email address is required',
  },
  {
    id: 'FP_006',
    title: 'Invalid email format',
    email: 'abc@',
    message: 'Enter a valid email address',
  },
];
