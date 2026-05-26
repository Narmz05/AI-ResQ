import { pool } from '../config/database';

export interface IMessage {
  id: number;
  user_id: number;
  message: string;
  response: string;
  category?: string;
  timestamp: Date;
  created_at: Date;
}

export const Message = {
  async create(data: { userId: string | number; message: string; response: string; category?: string }): Promise<IMessage> {
    const result = await pool.query(
      'INSERT INTO messages (user_id, message, response, category) VALUES ($1, $2, $3, $4) RETURNING *',
      [data.userId, data.message, data.response, data.category || null]
    );
    return result.rows[0];
  },

  async findByUserId(userId: string | number, limit = 100): Promise<IMessage[]> {
    const result = await pool.query(
      'SELECT * FROM messages WHERE user_id = $1 ORDER BY timestamp DESC LIMIT $2',
      [userId, limit]
    );
    return result.rows;
  },
};
