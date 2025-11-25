export interface Payment {
  id: string;
  expenseId: string; // Foreign Key
  name: string;
  amount: number;
  date: string; // ISO String YYYY-MM-DD
}

export interface Expense {
  id: string;
  title: string;
  totalAmount: number; // El presupuesto total del gasto
}

// DTO (Data Transfer Object) para la vista
// Hereda de Expense y agrega campos calculados
export interface ExpenseSummary extends Expense {
  paidAmount: number;
  remainingAmount: number;
  paymentCount: number;
}