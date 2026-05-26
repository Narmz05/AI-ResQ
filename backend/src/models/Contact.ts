import { pool } from '../config/database';

export interface IContact {
  id: number;
  user_id: number;
  name: string;
  phone: string;
  email?: string;
  relation: string;
  created_at: Date;
  updated_at: Date;
}

export const Contact = {
  async create(data: { userId: string | number; name: string; phone: string; email?: string; relation: string }): Promise<IContact> {
    const result = await pool.query(
      'INSERT INTO contacts (user_id, name, phone, email, relation) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [data.userId, data.name, data.phone, data.email || null, data.relation]
    );
    return result.rows[0];
  },

  async findByUserId(userId: string | number): Promise<IContact[]> {
    const result = await pool.query(
      'SELECT * FROM contacts WHERE user_id = $1 ORDER BY created_at DESC',
      [userId]
    );
    return result.rows;
  },

  async deleteOne(id: string | number, userId: string | number): Promise<IContact | null> {
    const result = await pool.query(
      'DELETE FROM contacts WHERE id = $1 AND user_id = $2 RETURNING *',
      [id, userId]
    );
    return result.rows[0] || null;
  },

  async updateOne(
    id: string | number,
    userId: string | number,
    data: { name?: string; phone?: string; email?: string; relation?: string }
  ): Promise<IContact | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramIndex = 3; // $1=id, $2=user_id

    if (data.name !== undefined) { fields.push(`name = $${paramIndex++}`); values.push(data.name); }
    if (data.phone !== undefined) { fields.push(`phone = $${paramIndex++}`); values.push(data.phone); }
    if (data.email !== undefined) { fields.push(`email = $${paramIndex++}`); values.push(data.email); }
    if (data.relation !== undefined) { fields.push(`relation = $${paramIndex++}`); values.push(data.relation); }

    if (fields.length === 0) return null;

    fields.push(`updated_at = NOW()`);

    const result = await pool.query(
      `UPDATE contacts SET ${fields.join(', ')} WHERE id = $1 AND user_id = $2 RETURNING *`,
      [id, userId, ...values]
    );
    return result.rows[0] || null;
  },
};
