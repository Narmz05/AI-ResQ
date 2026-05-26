import { pool } from '../config/database';

export interface IUser {
  id: number;
  name: string;
  email: string;
  phone: string;
  password: string;
  is_verified: boolean;
  date_of_birth?: string;
  blood_group?: string;
  address?: string;
  pincode?: string;
  created_at: Date;
  updated_at: Date;
}

export const User = {
  async findById(id: string | number): Promise<IUser | null> {
    const result = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
    return result.rows[0] || null;
  },

  async findByEmail(email: string): Promise<IUser | null> {
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    return result.rows[0] || null;
  },

  async findByPhone(phone: string): Promise<IUser | null> {
    const result = await pool.query('SELECT * FROM users WHERE phone = $1', [phone]);
    return result.rows[0] || null;
  },

  async create(data: { name: string; email: string; phone: string; password: string }): Promise<IUser> {
    const result = await pool.query(
      'INSERT INTO users (name, email, phone, password) VALUES ($1, $2, $3, $4) RETURNING *',
      [data.name, data.email, data.phone, data.password]
    );
    return result.rows[0];
  },

  async updateById(id: string | number, updates: Record<string, any>): Promise<IUser | null> {
    const fields = Object.keys(updates);
    if (fields.length === 0) return null;

    const setClauses = fields.map((f, i) => `${f} = $${i + 2}`).join(', ');
    const values = fields.map((f) => updates[f]);

    const result = await pool.query(
      `UPDATE users SET ${setClauses}, updated_at = NOW() WHERE id = $1 RETURNING *`,
      [id, ...values]
    );
    return result.rows[0] || null;
  },

  async setVerified(phone: string): Promise<void> {
    await pool.query('UPDATE users SET is_verified = true WHERE phone = $1', [phone]);
  },
};
