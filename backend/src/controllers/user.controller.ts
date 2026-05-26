import { Response } from 'express';
import { User } from '../models/User';
import { AuthRequest } from '../middleware/auth.middleware';

export const getProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.userId!);
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    // Exclude password from response
    const { password, ...userWithoutPassword } = user;
    res.json({ user: userWithoutPassword });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
};

export const updateProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const allowedFields = ['name', 'phone', 'date_of_birth', 'blood_group', 'address', 'pincode'];
    const updates: Record<string, any> = {};

    // Map camelCase request fields to snake_case DB columns
    const fieldMap: Record<string, string> = {
      name: 'name',
      phone: 'phone',
      dateOfBirth: 'date_of_birth',
      bloodGroup: 'blood_group',
      address: 'address',
      pincode: 'pincode',
    };

    for (const [requestField, dbField] of Object.entries(fieldMap)) {
      if (req.body[requestField] !== undefined) {
        updates[dbField] = req.body[requestField];
      }
    }

    if (Object.keys(updates).length === 0) {
      res.status(400).json({ error: 'No valid fields to update' });
      return;
    }

    const user = await User.updateById(req.userId!, updates);

    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    const { password, ...userWithoutPassword } = user;
    res.json({ message: 'Profile updated', user: userWithoutPassword });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update profile' });
  }
};
