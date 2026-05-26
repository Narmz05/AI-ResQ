import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { SOSEvent } from '../models/SOSEvent';
import { Contact } from '../models/Contact';
import { User } from '../models/User';
import { sendSOSAlerts } from '../services/notification.service';
import { getIO } from '../config/socket';

export const triggerSOS = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { location, triggerMethod } = req.body;

    if (!location || !location.lat || !location.lng) {
      res.status(400).json({ error: 'Location (lat, lng) is required' });
      return;
    }

    // Get user + contacts
    const [user, contacts] = await Promise.all([
      User.findById(req.userId!),
      Contact.findByUserId(req.userId!),
    ]);

    // Determine notified contacts
    let contactsNotified: string[] = [];
    let status = 'triggered';

    if (contacts.length > 0 && user) {
      const contactList = contacts.map((c) => ({ name: c.name, phone: c.phone }));
      contactsNotified = await sendSOSAlerts(contactList, user.name, location);
      status = 'sent';
    }

    // Create SOS event
    const sosEvent = await SOSEvent.create({
      userId: req.userId!,
      location,
      triggerMethod: triggerMethod || 'button',
      status,
      contactsNotified,
    });

    // Emit via socket
    try {
      const io = getIO();
      io.emit('sos:alert', {
        userId: req.userId,
        location,
        timestamp: sosEvent.timestamp,
        status: sosEvent.status,
      });
    } catch (e) { /* socket not critical */ }

    res.status(201).json({
      message: 'SOS alert triggered',
      sos: sosEvent,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to trigger SOS' });
  }
};

export const cancelSOS = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { sosId } = req.body;

    const sosEvent = await SOSEvent.updateStatus(sosId, req.userId!, 'cancelled');

    if (!sosEvent) {
      res.status(404).json({ error: 'Active SOS event not found' });
      return;
    }

    try {
      const io = getIO();
      io.emit('sos:cancelled', { sosId, userId: req.userId });
    } catch (e) { /* socket not critical */ }

    res.json({ message: 'SOS cancelled', sos: sosEvent });
  } catch (error) {
    res.status(500).json({ error: 'Failed to cancel SOS' });
  }
};

export const getSOSHistory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const events = await SOSEvent.findByUserId(req.userId!, 50);
    res.json({ events });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch SOS history' });
  }
};
