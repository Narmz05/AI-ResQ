import Config from 'react-native-config';

/** Set false for production (real SMS, device GPS, live /predict). */
export const DEMO_MODE = false; // Always false as per user request

export const API_URL = Config.API_URL ?? 'http://10.0.2.2:5000';

export const CONFIDENCE_THRESHOLD = 0.40;
export const SOS_COUNTDOWN_SECS = 15;
export const SHAKE_COUNT_REQUIRED = 3;
export const SHAKE_THRESHOLD = 20;
export const AUDIO_CHUNK_SECS = 3;
export const MAX_CONTACTS = 5;
export const APP_VERSION = '1.1.0';

/** MSG91 — set in `.env` (see `.env.example`). */
export const MSG91_AUTH_KEY = Config.MSG91_AUTH_KEY ?? '';
export const MSG91_OTP_TEMPLATE_ID = Config.MSG91_OTP_TEMPLATE_ID ?? '';
export const MSG91_SOS_TEMPLATE_ID = Config.MSG91_SOS_TEMPLATE_ID ?? '';
export const MSG91_SENDER_ID = Config.MSG91_SENDER_ID ?? '';
export const MSG91_ROUTE = Config.MSG91_ROUTE ?? '4';
export const MSG91_COUNTRY_CODE = Config.MSG91_COUNTRY_CODE ?? '91';

/** SMS Gateway for Android / SMSGate. */
export const SMS_GATE_BASE_URL = Config.SMS_GATE_BASE_URL ?? 'https://api.sms-gate.app';
export const SMS_GATE_USERNAME = Config.SMS_GATE_USERNAME ?? '';
export const SMS_GATE_PASSWORD = Config.SMS_GATE_PASSWORD ?? '';
export const SMS_GATE_DEVICE_ID = Config.SMS_GATE_DEVICE_ID ?? '';
export const SMS_GATE_SIM_NUMBER = Number(Config.SMS_GATE_SIM_NUMBER ?? '1');

/** Google OAuth browser flow. */
export const GOOGLE_CLIENT_ID = Config.GOOGLE_CLIENT_ID ?? '';
export const GOOGLE_REDIRECT_URI = Config.GOOGLE_REDIRECT_URI ?? 'com.zyla.resqmobile:/oauth2redirect/google';
