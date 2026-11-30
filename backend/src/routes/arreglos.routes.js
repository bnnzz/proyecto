import { Router } from 'express';
import {
  listarArreglos,
  obtenerArregloPorId,
  crearArreglo,
  actualizarArreglo,
  eliminarArreglo,
} from '../controllers/arreglos.controller.js';
import { verificarToken } from '../middleware/auth.middleware.js';

const router = Router();

// Rutas públicas (catálogo para clientes invitados)
router.get('/', listarArreglos);
router.get('/:id', obtenerArregloPorId);

// Rutas protegidas (requieren JWT válido de administrador)
router.post('/', verificarToken, crearArreglo);
router.put('/:id', verificarToken, actualizarArreglo);
router.delete('/:id', verificarToken, eliminarArreglo);

export default router;
