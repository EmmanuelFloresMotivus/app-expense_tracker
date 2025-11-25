import { pool } from '../config/db';
import { Expense, Payment } from '../types';

// Definimos las queries como constantes para mantener el código limpio
const QUERIES = {
    getAll: `
        SELECT 
            e.id, 
            e.title, 
            e.total_amount, 
            e.created_at,
            COALESCE(SUM(p.amount), 0) as "paidAmount",
            (e.total_amount - COALESCE(SUM(p.amount), 0)) as "remainingAmount",
            COUNT(p.id) as "paymentCount"
        FROM expenses e
        LEFT JOIN payments p ON e.id = p.expense_id
        GROUP BY e.id
        ORDER BY e.created_at DESC
    `,
    getById: 'SELECT * FROM expenses WHERE id = $1',
    getPaymentsByExpenseId: 'SELECT * FROM payments WHERE expense_id = $1 ORDER BY payment_date DESC',
    insertExpense: 'INSERT INTO expenses (title, total_amount) VALUES ($1, $2) RETURNING *',
    updateExpense: 'UPDATE expenses SET title = $1, total_amount = $2, updated_at = NOW() WHERE id = $3 RETURNING *',
    deleteExpense: 'DELETE FROM expenses WHERE id = $1',
    insertPayment: 'INSERT INTO payments (expense_id, name, amount, payment_date) VALUES ($1, $2, $3, $4) RETURNING *',
    deletePayment: 'DELETE FROM payments WHERE id = $1',
    // Query auxiliar para validaciones
    getTotalPaid: 'SELECT COALESCE(SUM(amount), 0) as total FROM payments WHERE expense_id = $1'
};

export const ExpenseRepository = {
    findAll: async () => {
        const result = await pool.query(QUERIES.getAll);
        // Postgres devuelve números como strings en tipos DECIMAL/BIGINT, parseamos si es necesario
        return result.rows.map(row => ({
            ...row,
            total_amount: Number(row.total_amount),
            paidAmount: Number(row.paidAmount),
            remainingAmount: Number(row.remainingAmount),
            paymentCount: Number(row.paymentCount)
        }));
    },

    findById: async (id: string): Promise<Expense | null> => {
        const result = await pool.query(QUERIES.getById, [id]);
        return result.rows[0] || null;
    },

    findPaymentsByExpenseId: async (id: string): Promise<Payment[]> => {
        const result = await pool.query(QUERIES.getPaymentsByExpenseId, [id]);
        return result.rows.map(row => ({
            ...row,
            amount: Number(row.amount)
        }));
    },

    create: async (title: string, totalAmount: number): Promise<Expense> => {
        const result = await pool.query(QUERIES.insertExpense, [title, totalAmount]);
        return result.rows[0];
    },

    update: async (id: string, title: string, totalAmount: number): Promise<Expense | null> => {
        const result = await pool.query(QUERIES.updateExpense, [title, totalAmount, id]);
        return result.rows[0] || null;
    },

    delete: async (id: string): Promise<void> => {
        await pool.query(QUERIES.deleteExpense, [id]);
    },

    addPayment: async (expenseId: string, name: string, amount: number, date: string): Promise<Payment> => {
        const result = await pool.query(QUERIES.insertPayment, [expenseId, name, amount, date]);
        return result.rows[0];
    },

    deletePayment: async (id: string): Promise<void> => {
        await pool.query(QUERIES.deletePayment, [id]);
    },

    getPaidAmount: async (expenseId: string): Promise<number> => {
        const result = await pool.query(QUERIES.getTotalPaid, [expenseId]);
        return Number(result.rows[0].total);
    }
};