import { env } from '../config/env.js';

export const invalidLoginScenarios = [
  {
    title: 'Blank email and password',
    email: '',
    password: '',
  },
  {
    title: 'Valid email and invalid password',
    email: env.username,
    password: 'Wrong@2709',
    // Wrong password on the shared account can block it briefly: run after all valid sign-ins
    tag: '@account-state',
  },
  {
    title: 'Invalid email and valid password',
    email: 'hpatel@shifox.com',
    password: env.password,
  },
  {
    title: 'Invalid email and invalid password',
    email: 'invalid@shifox.com',
    password: 'Invalid@123',
  },
];