import { Request, Response } from 'express';
import { ExpenseService } from '../services/expenseService';

export const ExpenseController = {
    getAll: async (req: Request, res: Response) => {
        try {
            const data = await ExpenseService.getAll();
            res.json(data);
        } catch (error) {
            res.status(500).json({ error: 'Error interno del servidor' });
        }
    },

    getById: async (req: Request, res: Response) => {
        try {
            const data = await ExpenseService.getById(req.params.id);
            res.json(data);
        } catch (error) {
            res.status(404).json({ error: (error as Error).message });
        }
    },

    create: async (req: Request, res: Response) => {
        try {
            const data = await ExpenseService.create(req.body);
            res.status(201).json(data);
        } catch (error) {
            res.status(400).json({ error: (error as Error).message });
        }
    },

    update: async (req: Request, res: Response) => {
        try {
            const data = await ExpenseService.update(req.params.id, req.body);
            res.json(data);
        } catch (error) {
            res.status(400).json({ error: (error as Error).message });
        }
    },

    delete: async (req: Request, res: Response) => {
        try {
            await ExpenseService.delete(req.params.id);
            res.status(204).send();
        } catch (error: any) {
            // Manejo del error de llave foránea de Postgres (Código 23503)
            if (error.code === '23503') {
                res.status(409).json({ error: 'No se puede eliminar el gasto porque tiene pagos asociados.' });
            } else {
                res.status(500).json({ error: 'Error al eliminar' });
            }
        }
    },

    addPayment: async (req: Request, res: Response) => {
        try {
            const data = await ExpenseService.addPayment(req.body);
            res.status(201).json(data);
        } catch (error) {
            res.status(400).json({ error: (error as Error).message });
        }
    },

    deletePayment: async (req: Request, res: Response) => {
        try {
            await ExpenseService.deletePayment(req.params.id);
            res.status(204).send();
        } catch (error) {
            res.status(500).json({ error: 'Error al eliminar pago' });
        }
    }
};