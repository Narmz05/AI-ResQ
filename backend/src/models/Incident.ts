import { pool } from '../config/database';

export interface IIncident {
  id: number;
  user_id: number;
  type: 'distress' | 'safe' | 'unknown';
  confidence: number;
  location_lat?: number;
  location_lng?: number;
  audio_duration?: number;
  audio_format?: string;
  timestamp: Date;
  created_at: Date;
}

export const Incident = {
  async create(data: {
    userId: string | number;
    type: string;
    confidence: number;
    location?: { lat: number; lng: number };
    audioMetadata?: { duration: number; format: string };
  }): Promise<IIncident> {
    const result = await pool.query(
      `INSERT INTO incidents (user_id, type, confidence, location_lat, location_lng, audio_duration, audio_format)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [
        data.userId,
        data.type,
        data.confidence,
        data.location?.lat || null,
        data.location?.lng || null,
        data.audioMetadata?.duration || null,
        data.audioMetadata?.format || null,
      ]
    );
    return result.rows[0];
  },

  async findByUserId(userId: string | number, limit = 50): Promise<IIncident[]> {
    const result = await pool.query(
      'SELECT * FROM incidents WHERE user_id = $1 ORDER BY timestamp DESC LIMIT $2',
      [userId, limit]
    );
    return result.rows;
  },
};
