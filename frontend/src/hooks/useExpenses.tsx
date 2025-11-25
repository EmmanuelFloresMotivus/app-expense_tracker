import { useEffect, useState } from "react";
import { expenseService } from "../services/expenseService";
import type { ExpenseSummary } from "../types";

export default function useExpenses() {
  const [expenses, setExpenses] = useState<ExpenseSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Función para cargar datos (Refrescable)
  const fetchExpenses = async () => {
    setLoading(true);
    try {
      const data = await expenseService.getAll();
      setExpenses(data);
      setError(null);
    } catch (err) {
      setError('Error al cargar gastos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  // Handler para borrar
  const removeExpense = async (id: string) => {
    if (!confirm('¿Estás seguro de intentar borrar este gasto?')) return;
    
    try {
      await expenseService.deleteExpense(id);
      // Actualizamos la UI optimísticamente o recargamos
      await fetchExpenses(); 
    } catch (err) {
      // Aquí atrapamos la Regla de Negocio del servicio
      alert(err instanceof Error ? err.message : 'Error desconocido');
    }
  };

  return { expenses, loading, error, removeExpense, fetchExpenses };
}
