import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { Location } from '../models/Location';

export const updateLocation = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { lat, lng, accuracy } = req.body;

    if (lat === undefined || lng === undefined) {
      res.status(400).json({ error: 'lat and lng are required' });
      return;
    }

    const location = await Location.create({
      userId: req.userId!,
      lat,
      lng,
      accuracy,
    });

    res.json({ message: 'Location updated', location });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update location' });
  }
};

export const getLocationHistory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const locations = await Location.findByUserId(req.userId!, 100);
    res.json({ locations });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch location history' });
  }
};
