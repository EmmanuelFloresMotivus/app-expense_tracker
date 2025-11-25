// --- INTERFACES DE BASE DE DATOS (Mapeo 1:1 con tablas SQL) ---

export interface Expense {
    id: string; // UUID
    title: string;
    total_amount: number; // Postgres devuelve string para DECIMAL, pero lo parsearemos
    created_at: Date;
    updated_at: Date;
}

export interface Payment {
    id: string; // UUID
    expense_id: string;
    name: string;
    amount: number;
    payment_date: Date;
    created_at: Date;
}

// --- DTOs (Data Transfer Objects) ---
// Lo que esperamos recibir del Frontend en el body del request

export interface CreateExpenseDTO {
    title: string;
    totalAmount: number;
}

export interface UpdateExpenseDTO {
    title?: string;
    totalAmount?: number;
}

export interface CreatePaymentDTO {
    expenseId: string;
    name: string;
    amount: number;
    date: string; // Recibimos string YYYY-MM-DD
}