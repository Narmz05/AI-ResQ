import { pool } from '../config/database';

export interface ILocation {
  id: number;
  user_id: number;
  lat: number;
  lng: number;
  accuracy?: number;
  timestamp: Date;
  created_at: Date;
}

export const Location = {
  async create(data: { userId: string | number; lat: number; lng: number; accuracy?: number }): Promise<ILocation> {
    const result = await pool.query(
      'INSERT INTO locations (user_id, lat, lng, accuracy) VALUES ($1, $2, $3, $4) RETURNING *',
      [data.userId, data.lat, data.lng, data.accuracy || null]
    );
    return result.rows[0];
  },

  async findByUserId(userId: string | number, limit = 100): Promise<ILocation[]> {
    const result = await pool.query(
      'SELECT * FROM locations WHERE user_id = $1 ORDER BY timestamp DESC LIMIT $2',
      [userId, limit]
    );
    return result.rows;
  },
};
