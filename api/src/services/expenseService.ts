import { ExpenseRepository } from '../repositories/expenseRepository';
import { CreateExpenseDTO, UpdateExpenseDTO, CreatePaymentDTO } from '../types';

export const ExpenseService = {
    getAll: async () => {
        return await ExpenseRepository.findAll();
    },

    getById: async (id: string) => {
        const expense = await ExpenseRepository.findById(id);
        if (!expense) throw new Error('Gasto no encontrado');

        const payments = await ExpenseRepository.findPaymentsByExpenseId(id);
        
        // Calculamos totales para el detalle
        const paidAmount = payments.reduce((sum, p) => sum + Number(p.amount), 0);
        
        return {
            ...expense,
            total_amount: Number(expense.total_amount),
            paidAmount,
            remainingAmount: Number(expense.total_amount) - paidAmount,
            payments
        };
    },

    create: async (data: CreateExpenseDTO) => {
        if (data.totalAmount < 0) throw new Error('El monto no puede ser negativo');
        return await ExpenseRepository.create(data.title, data.totalAmount);
    },

    update: async (id: string, data: UpdateExpenseDTO) => {
        // 1. Verificar existencia
        const expense = await ExpenseRepository.findById(id);
        if (!expense) throw new Error('Gasto no encontrado');

        // 2. Si se actualiza el monto, validar REGLA DE NEGOCIO
        if (data.totalAmount !== undefined) {
            const totalPaid = await ExpenseRepository.getPaidAmount(id);
            if (data.totalAmount < totalPaid) {
                throw new Error(`El nuevo monto ($${data.totalAmount}) no puede ser menor a lo ya pagado ($${totalPaid})`);
            }
        }

        // Mantener valores viejos si no vienen en el DTO
        const newTitle = data.title || expense.title;
        const newAmount = data.totalAmount !== undefined ? data.totalAmount : Number(expense.total_amount);

        return await ExpenseRepository.update(id, newTitle, newAmount);
    },

    delete: async (id: string) => {
        // La restricción de FK en Postgres evitará borrar si hay pagos, 
        // pero podemos checar antes para dar un mejor mensaje si quisieras.
        // Por ahora dejamos que la DB lance el error y lo atrapamos en el controller.
        await ExpenseRepository.delete(id);
    },

    // --- AQUÍ ESTÁ LA ACTUALIZACIÓN ---
    addPayment: async (data: CreatePaymentDTO) => {
        if (data.amount <= 0) throw new Error('El monto del pago debe ser mayor a 0');

        // 1. Obtener información del Gasto
        const expense = await ExpenseRepository.findById(data.expenseId);
        if (!expense) throw new Error('Gasto no encontrado para asociar el pago');

        // 2. Calcular cuánto saldo queda disponible
        const totalPaid = await ExpenseRepository.getPaidAmount(data.expenseId);
        const totalExpense = Number(expense.total_amount);
        const remaining = totalExpense - totalPaid;

        // 3. REGLA DE NEGOCIO: El pago no puede exceder el restante
        if (data.amount > remaining) {
            throw new Error(`El pago ($${data.amount}) excede el saldo restante ($${remaining}) del gasto.`);
        }

        // Si pasa la validación, procedemos a insertar
        return await ExpenseRepository.addPayment(data.expenseId, data.name, data.amount, data.date);
    },

    deletePayment: async (id: string) => {
        await ExpenseRepository.deletePayment(id);
    }
};