import { Router } from 'express';
import { addContact, getContacts, deleteContact, updateContact } from '../controllers/contacts.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

router.post('/add', authMiddleware, addContact);
router.get('/', authMiddleware, getContacts);
router.delete('/:id', authMiddleware, deleteContact);
router.put('/:id', authMiddleware, updateContact);

export default router;
