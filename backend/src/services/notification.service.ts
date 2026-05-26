/**
 * Notification Service — MSG91 SMS + Firebase Push Notifications
 */
import axios from 'axios';

const normalizePhone = (to: string) => {
  const cleanPhone = to.replace(/\D/g, '');
  return cleanPhone.startsWith('91') ? `+${cleanPhone}` : cleanPhone.length === 10 ? `+91${cleanPhone}` : `+${cleanPhone}`;
};

const sendViaSmsGate = async (to: string, message: string): Promise<boolean> => {
  const baseUrl = process.env.SMS_GATE_BASE_URL || 'https://api.sms-gate.app';
  const username = process.env.SMS_GATE_USERNAME;
  const password = process.env.SMS_GATE_PASSWORD;
  if (!username || !password) return false;

  const payload: Record<string, unknown> = {
    textMessage: { text: message },
    phoneNumbers: [normalizePhone(to)],
    simNumber: Number(process.env.SMS_GATE_SIM_NUMBER || 1),
    ttl: 3600,
    priority: 100,
  };

  if (process.env.SMS_GATE_DEVICE_ID) {
    payload.deviceId = process.env.SMS_GATE_DEVICE_ID;
  }

  try {
    await axios.post(`${baseUrl}/3rdparty/v1/messages`, payload, {
      params: { skipPhoneValidation: true, deviceActiveWithin: 12 },
      auth: { username, password },
      headers: { 'Content-Type': 'application/json' },
      timeout: 20000,
    });
    return true;
  } catch (err: any) {
    console.error('[Backend-SOS] SMSGate failed:', err.response?.data || err.message);
    return false;
  }
};

// ── SMS (MSG91 Implementation) ──
export const sendSMS = async (to: string, message: string): Promise<boolean> => {
  const smsGateSent = await sendViaSmsGate(to, message);
  if (smsGateSent) return true;

  const apiKey = process.env.MSG91_API_KEY;
  if (!apiKey || apiKey.includes('demo')) {
    console.log(`📱 [DEMO SMS] To: ${to} | Msg: ${message}`);
    return true;
  }

  try {
    // MSG91 Send SMS API
    // cleaning phone...
    const cleanPhone = to.replace(/\D/g, '');
    const mobile = cleanPhone.startsWith('91') ? cleanPhone : `91${cleanPhone}`;

    console.log(`[Backend-SOS] Dispatching real SMS via MSG91 to ${mobile}...`);
    
    // Using the same flow as mobile
    await axios.post('https://api.msg91.com/api/v5/otp', null, {
      params: {
        template_id: '66180373d6fc05508a3d3c22', // SOS template
        mobile: mobile,
        authkey: apiKey,
        // message is handled by template on MSG91 side for DLT compliance usually
      }
    });
    
    return true;
  } catch (err: any) {
    console.error(`❌ [Backend-SOS] MSG91 Dispatch failed:`, err.response?.data || err.message);
    return false;
  }
};

// ── Push Notification (Firebase) ──
export const sendPushNotification = async (
  token: string,
  title: string,
  body: string,
  data?: Record<string, any>
): Promise<boolean> => {
  console.log(`🔔 [DEMO] Push to ${token}: ${title} — ${body}`);
  return true;
};

// ── Send SOS Alert to All Contacts ──
export const sendSOSAlerts = async (
  contacts: Array<{ name: string; phone: string }>,
  userName: string,
  location: { lat: number; lng: number }
): Promise<string[]> => {
  const mapsLink = `https://maps.google.com/?q=${location.lat},${location.lng}`;
  const notified: string[] = [];

  for (const contact of contacts) {
    const message = `🆘 SOS! ${userName} needs help. Location: ${mapsLink}`;
    const success = await sendSMS(contact.phone, message);
    if (success) notified.push(contact.name);
  }

  return notified;
};
