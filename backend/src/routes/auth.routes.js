import { Router } from 'express';
import { login, perfilActual } from '../controllers/auth.controller.js';
import { verificarToken } from '../middleware/auth.middleware.js';

const router = Router();

// Pública
router.post('/login', login);

// Protegida
router.get('/me', verificarToken, perfilActual);

export default router;
