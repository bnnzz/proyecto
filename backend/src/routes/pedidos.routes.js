import { Router } from 'express';
import {
  listarPedidos,
  crearPedido,
  actualizarEstadoPedido,
  eliminarPedido,
} from '../controllers/pedidos.controller.js';
import { verificarToken } from '../middleware/auth.middleware.js';

const router = Router();

// Ruta pública (envío de pedido personalizado por clientes invitados)
router.post('/', crearPedido);

// Rutas protegidas (gestión de pedidos en el panel administrativo)
router.get('/', verificarToken, listarPedidos);
router.put('/:id', verificarToken, actualizarEstadoPedido);
router.patch('/:id', verificarToken, actualizarEstadoPedido);
router.delete('/:id', verificarToken, eliminarPedido);

export default router;
