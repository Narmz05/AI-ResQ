import { pool } from '../config/database';

export interface ISOSEvent {
  id: number;
  user_id: number;
  lat: number;
  lng: number;
  address?: string;
  trigger_method: 'button' | 'shake' | 'voice' | 'ai_detection';
  status: 'triggered' | 'cancelled' | 'sent' | 'resolved';
  contacts_notified: string[];
  timestamp: Date;
  resolved_at?: Date;
  created_at: Date;
}

export const SOSEvent = {
  async create(data: {
    userId: string | number;
    location: { lat: number; lng: number; address?: string };
    triggerMethod?: string;
    status?: string;
    contactsNotified?: string[];
  }): Promise<ISOSEvent> {
    const result = await pool.query(
      `INSERT INTO sos_events (user_id, lat, lng, address, trigger_method, status, contacts_notified)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [
        data.userId,
        data.location.lat,
        data.location.lng,
        data.location.address || null,
        data.triggerMethod || 'button',
        data.status || 'triggered',
        JSON.stringify(data.contactsNotified || []),
      ]
    );
    return result.rows[0];
  },

  async updateStatus(id: number, userId: string | number, status: string): Promise<ISOSEvent | null> {
    const extra = status === 'resolved' ? ', resolved_at = NOW()' : '';
    const result = await pool.query(
      `UPDATE sos_events SET status = $3${extra} WHERE id = $1 AND user_id = $2 AND status = 'triggered' RETURNING *`,
      [id, userId, status]
    );
    return result.rows[0] || null;
  },

  async updateContactsNotified(id: number, contacts: string[], status: string): Promise<void> {
    await pool.query(
      'UPDATE sos_events SET contacts_notified = $2, status = $3 WHERE id = $1',
      [id, JSON.stringify(contacts), status]
    );
  },

  async findByUserId(userId: string | number, limit = 50): Promise<ISOSEvent[]> {
    const result = await pool.query(
      'SELECT * FROM sos_events WHERE user_id = $1 ORDER BY timestamp DESC LIMIT $2',
      [userId, limit]
    );
    return result.rows;
  },

  async findById(id: number): Promise<ISOSEvent | null> {
    const result = await pool.query('SELECT * FROM sos_events WHERE id = $1', [id]);
    return result.rows[0] || null;
  },
};
