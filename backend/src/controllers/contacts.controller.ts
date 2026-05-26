import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { Contact } from '../models/Contact';

export const addContact = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, phone, email, relation } = req.body;

    if (!name || !phone || !relation) {
      res.status(400).json({ error: 'Name, phone, and relation are required' });
      return;
    }

    const contact = await Contact.create({
      userId: req.userId!,
      name,
      phone,
      email,
      relation,
    });

    res.status(201).json({ message: 'Contact added', contact });
  } catch (error) {
    res.status(500).json({ error: 'Failed to add contact' });
  }
};

export const getContacts = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const contacts = await Contact.findByUserId(req.userId!);
    res.json({ contacts });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch contacts' });
  }
};

export const deleteContact = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const contact = await Contact.deleteOne(req.params.id as string, req.userId as string);

    if (!contact) {
      res.status(404).json({ error: 'Contact not found' });
      return;
    }

    res.json({ message: 'Contact deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete contact' });
  }
};

export const updateContact = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, phone, email, relation } = req.body;

    const contact = await Contact.updateOne(req.params.id as string, req.userId as string, {
      name,
      phone,
      email,
      relation,
    });

    if (!contact) {
      res.status(404).json({ error: 'Contact not found' });
      return;
    }

    res.json({ message: 'Contact updated', contact });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update contact' });
  }
};
