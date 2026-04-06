const config = {
  API_URL: 'http://localhost:5000',
  TOKEN_KEY: 'token',
  USER_KEY: 'user',
  JWT_EXPIRY_DAYS: 30,
  MAX_LOGIN_ATTEMPTS: 5,
  LOCKOUT_TIME: 30 * 60 * 1000, // 30 minutes
  PASSWORD_MIN_LENGTH: 6
};

export default config;