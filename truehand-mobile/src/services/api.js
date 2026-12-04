import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { auth } from '../config/firebase';
import { guardApiSession } from '../../../shared/api-session';

// Production: Render cloud backend. Override via EXPO_PUBLIC_API_URL in .env.local for local dev.
const configuredUrl = (process.env.EXPO_PUBLIC_API_URL || 'https://truehand.onrender.com').replace(
  /\/$/,
  '',
);
const API_URL = configuredUrl.endsWith('/api') ? configuredUrl : `${configuredUrl}/api`;

const api = axios.create({
  baseURL: API_URL,
  timeout: 25000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  if (config.url?.startsWith('/api/')) {
    config.url = config.url.slice(4);
  }
  return config;
});

// Reconnection / Retry constants
const MAX_RETRIES = 2;
const RETRYABLE_STATUS_CODES = new Set([408, 429, 500, 502, 503, 504]);
const RETRYABLE_METHODS = new Set(['get', 'head', 'options', 'put', 'delete']);

export const isNetworkError = (error) => {
  if (!error) return false;
  if (Boolean(error.response)) return false;
  return (
    error.code === 'ERR_NETWORK' ||
    error.code === 'ECONNABORTED' ||
    error.code === 'ETIMEDOUT' ||
    error.message === 'Network Error' ||
    Boolean(error.message?.includes('Network')) ||
    Boolean(error.message?.includes('timeout'))
  );
};

export const isRetryableError = (error) => {
  if (axios.isCancel(error)) return false;
  if (isNetworkError(error)) return true;
  if (error.response && RETRYABLE_STATUS_CODES.has(error.response.status)) return true;
  return false;
};

// Response interceptor for automatic retry on network disconnects & 5xx gateway/server blips
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config;
    if (!config || config.retry === false) {
      return Promise.reject(error);
    }

    // Never retry canceled requests
    if (axios.isCancel(error)) {
      return Promise.reject(error);
    }

    // Do not retry 4xx errors (auth errors, bad requests, missing entities) except 408/429
    if (error.response && error.response.status >= 400 && error.response.status < 500) {
      if (!RETRYABLE_STATUS_CODES.has(error.response.status)) {
        return Promise.reject(error);
      }
    }

    const method = (config.method || 'get').toLowerCase();
    const canRetryMethod = RETRYABLE_METHODS.has(method) || Boolean(config.forceRetry);
    if (!canRetryMethod) {
      return Promise.reject(error);
    }

    // Only retry if it is a network error or a transient 5xx/gateway error
    if (!isRetryableError(error)) {
      return Promise.reject(error);
    }

    config.__retryCount = config.__retryCount || 0;
    const maxRetries = config.maxRetries ?? MAX_RETRIES;

    if (config.__retryCount >= maxRetries) {
      return Promise.reject(error);
    }

    config.__retryCount += 1;
    // Exponential backoff with jitter: attempt 1 ~200-300ms, attempt 2 ~400-500ms
    const delay = Math.pow(2, config.__retryCount) * 100 + Math.floor(Math.random() * 100);
    await new Promise((resolve) => setTimeout(resolve, delay));

    return api.request(config);
  },
);

let onUnauthorized = () => {};
export const setUnauthorizedHandler = (handler) => {
  onUnauthorized = handler;
};

const sessionApi = guardApiSession(
  api,
  auth,
  (message) => new axios.CanceledError(message),
  async () => {
    onUnauthorized();
    await AsyncStorage.multiRemove(['token', 'user']);
  },
);

export default sessionApi;
