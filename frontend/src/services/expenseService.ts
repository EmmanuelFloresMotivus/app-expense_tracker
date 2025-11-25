import type { ExpenseSummary } from "../types";


// Leemos la URL del entorno (definida en .env)
const API_URL = import.meta.env.VITE_API_URL;

if (!API_URL) {
  console.error("Falta definir VITE_API_URL en el archivo .env del frontend");
}

// --- MOCK DATA (Simulación de DB) ---
// let expensesDB: Expense[] = [
//   { id: '1', title: 'Renovación de Cocina', totalAmount: 50000 },
//   { id: '2', title: 'Viaje a Cancún', totalAmount: 25000 },
// ];

// let paymentsDB: Payment[] = [
//   { id: '101', expenseId: '1', name: 'Anticipo Albañil', amount: 10000, date: '2025-10-01' },
//   { id: '102', expenseId: '1', name: 'Compra de Azulejos', amount: 5000, date: '2025-10-05' },
// ];


const mapExpenseFromApi = (apiData: any): ExpenseSummary => ({
  ...apiData,
  totalAmount: Number(apiData.total_amount), // Mapeo crítico
  // Los campos calculados (paidAmount, remainingAmount) ya vienen listos del backend
});

const mapPaymentFromApi = (apiData: any) => ({
  ...apiData,
  date: apiData.payment_date ? apiData.payment_date.split('T')[0] : apiData.date, // Normalizar fecha
  expenseId: apiData.expense_id, // Mapeo de FK
  amount: Number(apiData.amount)
});



// --- SERVICE LAYER ---
export const expenseService = {
  
  // 1. GET ALL
  getAll: async (): Promise<ExpenseSummary[]> => {
    const res = await fetch(`${API_URL}/`);
    if (!res.ok) throw new Error('Error al conectar con el servidor');
    const data = await res.json();
    // Mapeamos cada elemento del array
    return data.map(mapExpenseFromApi);
  },

  // 2. GET BY ID (Detalle)
  getById: async (id: string) => {
    const res = await fetch(`${API_URL}/${id}`);
    if (!res.ok) throw new Error('Gasto no encontrado');
    
    const data = await res.json();
    
    // El endpoint de detalle devuelve el gasto + array de pagos
    // Necesitamos mapear ambos niveles
    return {
      ...mapExpenseFromApi(data),
      payments: (data.payments || []).map(mapPaymentFromApi)
    };
  },

  // 3. CREATE EXPENSE
  createExpense: async (title: string, totalAmount: number): Promise<void> => {
    const res = await fetch(`${API_URL}/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, totalAmount })
    });
    if (!res.ok) throw new Error('Error al crear el gasto');
  },

  // 4. UPDATE EXPENSE
  updateExpense: async (id: string, title: string, totalAmount: number): Promise<void> => {
    const res = await fetch(`${API_URL}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, totalAmount })
    });
    
    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.error || 'Error al actualizar');
    }
  },

  // 5. DELETE EXPENSE
  deleteExpense: async (id: string): Promise<void> => {
    const res = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE'
    });

    if (!res.ok) {
      // Manejo especial para el conflicto (409) de llave foránea
      if (res.status === 409) {
        throw new Error("No se puede eliminar el gasto porque tiene pagos registrados (Restricción de BD).");
      }
      throw new Error('Error al eliminar');
    }
  },

  // 6. ADD PAYMENT
  addPayment: async (expenseId: string, name: string, amount: number, date: string): Promise<void> => {
    const res = await fetch(`${API_URL}/payments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ expenseId, name, amount, date })
    });

    if (!res.ok) {
      const errorData = await res.json();
      // Aquí atrapamos la validación de negocio del backend ("Monto excede saldo")
      throw new Error(errorData.error || 'Error al registrar pago');
    }
  },

  // 7. DELETE PAYMENT
  deletePayment: async (paymentId: string): Promise<void> => {
    const res = await fetch(`${API_URL}/payments/${paymentId}`, {
      method: 'DELETE'
    });
    if (!res.ok) throw new Error('Error al borrar pago');
  }
    
};