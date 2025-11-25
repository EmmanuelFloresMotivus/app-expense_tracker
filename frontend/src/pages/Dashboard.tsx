import { useState } from "react";
import ExpenseCard from "../components/ExpenseCard";
import useExpenses from "../hooks/useExpenses";
import { expenseService } from "../services/expenseService";
import Modal from "../components/Modal";

export default function Dashboard() {
   const { expenses, loading, error, removeExpense, fetchExpenses } = useExpenses();

    // Estado para el Modal y Formulario
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [expenseTitle, setExpenseTitle] = useState('');
  const [expenseAmount, setExpenseAmount] = useState('');

  // ESTADO CLAVE: ¿Qué estamos editando? (null = Creando nuevo)
  const [editingId, setEditingId] = useState<string | null>(null);

  // 1. ABRIR PARA CREAR
  const openCreateModal = () => {
    setEditingId(null); // Modo Crear
    setExpenseTitle('');
    setExpenseAmount('');
    setIsModalOpen(true);
  };

  // 2. ABRIR PARA EDITAR (Recibe los datos de la Card)
  const openEditModal = (expense: any) => {
    setEditingId(expense.id); // Modo Edición
    setExpenseTitle(expense.title);
    setExpenseAmount(expense.totalAmount.toString());
    setIsModalOpen(true);
  };


  // 3. GUARDAR (Maneja ambos casos)
  const handleSaveExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!expenseTitle || !expenseAmount) return;

    try {
      if (editingId) {
        // --- CASO UPDATE ---
        await expenseService.updateExpense(editingId, expenseTitle, Number(expenseAmount));
      } else {
        // --- CASO CREATE ---
        await expenseService.createExpense(expenseTitle, Number(expenseAmount));
      }
      
      // Limpieza y Refresh
      setIsModalOpen(false);
      fetchExpenses(); 

    } catch (error) {
      // Aquí atrapamos la regla de negocio (Monto < Pagado)
      alert(error instanceof Error ? error.message : 'Error al guardar');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8 font-sans">
      <div className="max-w-5xl mx-auto">
        <header className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900">Control de Gastos</h1>
            <p className="text-gray-500 mt-1">Administra tus proyectos y pagos</p>
          </div>
          {/* Botón que abre el modal */}
          <button 
            onClick={openCreateModal}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 shadow-sm transition-colors">
            + Nuevo Gasto
          </button>
        </header>

        {loading && <div className="text-center py-10">Cargando dashboard...</div>}
        {error && <div className="bg-red-100 text-red-700 p-4 rounded-md mb-6">{error}</div>}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {expenses.map(expense => (
            <ExpenseCard
              key={expense.id}
              expense={expense}
              onDelete={removeExpense}
              onEdit={openEditModal} // Pasamos el handler
            />
          ))}
        </div>

        {/* MODAL REUTILIZADO */}
        <Modal 
          isOpen={isModalOpen} 
          onClose={() => setIsModalOpen(false)} 
          // Titulo dinámico según el modo
          title={editingId ? "Editar Gasto" : "Registrar Nuevo Gasto"}
        >
          <form onSubmit={handleSaveExpense} className="space-y-4">
             {/* ... Inputs iguales ... */}
             
             {/* Input Title */}
             <div>
              <label className="block text-sm font-medium text-gray-700">Nombre</label>
              <input 
                 type="text" 
                 className="mt-1 block w-full border p-2 rounded-md"
                 value={expenseTitle}
                 onChange={e => setExpenseTitle(e.target.value)}
              />
             </div>

             {/* Input Amount */}
             <div>
              <label className="block text-sm font-medium text-gray-700">Monto Total</label>
              <input 
                 type="number" 
                 className="mt-1 block w-full border p-2 rounded-md"
                 value={expenseAmount}
                 onChange={e => setExpenseAmount(e.target.value)}
              />
              {/* Mensaje de ayuda visual en modo edición */}
              {editingId && (
                <p className="text-xs text-gray-500 mt-1">
                  Nota: No puede ser menor a lo ya pagado.
                </p>
              )}
             </div>

             <div className="flex justify-end pt-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="mr-2 px-4 py-2 text-gray-700 bg-gray-100 rounded-md">
                  Cancelar
                </button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                  {editingId ? "Actualizar" : "Guardar"}
                </button>
             </div>
          </form>
        </Modal>

        {!loading && expenses.length === 0 && (
          <p className="text-center text-gray-500 mt-10">No hay gastos registrados.</p>
        )}


      </div>
    </div>
  );
}
