import { v4 as uuidv4 } from 'uuid';

// In-memory OTP store (use Redis in production)
const otpStore = new Map<string, { code: string; expiresAt: number }>();

export const generateOTP = (phone: string): string => {
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  otpStore.set(phone, {
    code,
    expiresAt: Date.now() + 5 * 60 * 1000, // 5 min expiry
  });
  console.log(`📱 OTP for ${phone}: ${code} (dev mode)`);
  return code;
};

export const verifyOTP = (phone: string, code: string): boolean => {
  const stored = otpStore.get(phone);
  if (!stored) return false;
  if (Date.now() > stored.expiresAt) {
    otpStore.delete(phone);
    return false;
  }
  if (stored.code === code) {
    otpStore.delete(phone);
    return true;
  }
  return false;
};
