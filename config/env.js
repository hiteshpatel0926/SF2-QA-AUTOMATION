import 'dotenv/config';

function required(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable: ${name} (check your .env file)`);
  return value;
}

export const env = {
  baseUrl: required('BASE_URL'),
  username: required('APP_USERNAME'),
  password: required('APP_PASSWORD'),
  // Optional: name shown on the profile button after sign-in (profile menu tests skip if unset)
  displayName: process.env.APP_DISPLAY_NAME,
};