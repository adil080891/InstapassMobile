// const API_BASE_URL = 'http://localhost:4000';
// const API_BASE_URL = 'http://10.0.2.2:4000';
const API_BASE_URL = 'http://54.161.20.193:5000/api';
// const API_BASE_URL = 'http://192.168.1.110:4000/api';
// const API_BASE_URLForMedia = 'http://192.168.10.25:4000';
const API_BASE_URLForMedia = 'http://54.161.20.193:5000';
const API_BASE_URLForMediaLocal = 'http://54.161.20.193:5000';

// Stripe publishable key (user-created events). Replace via env in production.
const STRIPE_PUBLISHABLE_KEY =
  'pk_test_51IvpzsDKWU615ePrVlLtZUomjPHsxo8u4TibaznMheUFDbffajfAbeRomw73u7lvVkGBxgMrrsC96OXxXz9LPy3t003IWT5SaC';

export { API_BASE_URLForMedia, API_BASE_URLForMediaLocal, STRIPE_PUBLISHABLE_KEY };
export default API_BASE_URL;