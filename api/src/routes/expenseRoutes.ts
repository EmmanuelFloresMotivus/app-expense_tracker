import { Router } from 'express';
import { ExpenseController } from '../controllers/expenseController';

const router = Router();

// Rutas de Gastos
router.get('/', ExpenseController.getAll);
router.get('/:id', ExpenseController.getById);
router.post('/', ExpenseController.create);
router.put('/:id', ExpenseController.update);
router.delete('/:id', ExpenseController.delete);

// Rutas de Pagos
// POST /api/expenses/payments -> Crea pago
router.post('/payments', ExpenseController.addPayment);
router.delete('/payments/:id', ExpenseController.deletePayment);

export default router;