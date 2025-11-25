import { Link, useParams } from "react-router-dom";
import type { Expense, Payment } from "../types";
import { useEffect, useState } from "react";
import { expenseService } from "../services/expenseService";
import Modal from "../components/Modal";

// Definimos el tipo de respuesta específico para este componente
interface ExpenseDetailData extends Expense {
  payments: Payment[];
  paidAmount: number;
  remainingAmount: number;
}

export default function ExpenseDetail() {
    
    const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<ExpenseDetailData | null>(null);
  //const [loading, setLoading] = useState(true);

  // Estado para el Modal de Pago
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [payName, setPayName] = useState('');
  const [payAmount, setPayAmount] = useState('');
  const [payDate, setPayDate] = useState(new Date().toISOString().split('T')[0]); // Fecha de hoy por default


const loadData = () => {
    if (!id) return;
    expenseService.getById(id).then(setData).catch(console.error);
  };

  useEffect(() => {
    loadData();
  }, [id]);


  // --- HANDLER CREAR PAGO ---
  const handleAddPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;

    try {
      await expenseService.addPayment(id, payName, Number(payAmount), payDate);
      setIsPaymentModalOpen(false);
      setPayName('');
      setPayAmount('');
      loadData(); // Recargamos para ver el pago nuevo y la barra de progreso actualizada
    } catch (error) {
      alert('Error al registrar pago');
    }
  };

  // --- HANDLER BORRAR PAGO ---
  const handleDeletePayment = async (paymentId: string) => {
    if(!confirm("¿Borrar este pago?")) return;
    
    try {
      await expenseService.deletePayment(paymentId);
      loadData(); // Recargar la vista
    } catch (error) {
      alert("Error al borrar");
    }
  };

  //if (loading) return <div className="p-8 text-center">Cargando detalles...</div>;
  if (!data) return <div className="p-8 text-center text-black">Cargando...</div>;

  // Calculamos porcentaje para la barra visual
  const percentage = Math.min(100, (data.paidAmount / data.totalAmount) * 100);

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Breadcrumb / Botón Volver */}
        <Link to="/" className="text-blue-600 hover:underline mb-6 inline-block">
          &larr; Volver al Dashboard
        </Link>

        {/* HEADER DEL GASTO */}
        <div className="bg-white shadow rounded-lg p-6 mb-8">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-3xl font-bold text-gray-900">{data.title}</h1>
            <span className="text-gray-500 text-sm">ID: {data.id}</span>
          </div>

          {/* Barra de Progreso Grande */}
          <div className="mb-4">
            <div className="flex justify-between text-sm font-medium mb-1">
              <span>Progreso de Pago</span>
              <span>{percentage.toFixed(1)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-4">
              <div 
                className="bg-blue-600 h-4 rounded-full transition-all duration-500"
                style={{ width: `${percentage}%` }}
              ></div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 text-center divide-x divide-gray-200">
            <div>
              <p className="text-gray-500 text-sm">Total a Pagar</p>
              <p className="text-xl font-bold">${data.totalAmount.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-gray-500 text-sm">Pagado</p>
              <p className="text-xl font-bold text-green-600">${data.paidAmount.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-gray-500 text-sm">Restante</p>
              <p className="text-xl font-bold text-red-500">${data.remainingAmount.toLocaleString()}</p>
            </div>
          </div>
        </div>

        {/* LISTA DE PAGOS (TABLA) */}
        <div className="bg-white shadow rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
            <h2 className="text-lg font-bold text-gray-800">Historial de Pagos</h2>
            
            {/* Botón Abrir Modal Pago */}
            <button 
                onClick={() => setIsPaymentModalOpen(true)}
                className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700">
              + Registrar Pago
            </button>
          </div>

          {data.payments.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              No hay pagos registrados para este gasto aún.
            </div>
          ) : (
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Concepto</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Monto</th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {data.payments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {payment.date}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {payment.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-900 font-bold">
                      ${payment.amount.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                      
                      <button
                        onClick={() => handleDeletePayment(payment.id)} 
                        className="text-red-600 hover:text-red-900">Borrar</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>


        {/* --- MODAL REGISTRAR PAGO --- */}
        <Modal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        title="Registrar Abono"
      >
        <form onSubmit={handleAddPayment} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Concepto</label>
            <input 
              type="text" 
              value={payName} onChange={e => setPayName(e.target.value)}
              className="mt-1 block w-full border p-2 rounded-md"
              placeholder="Ej. Material eléctrico"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Monto</label>
              <input 
                type="number" 
                value={payAmount} onChange={e => setPayAmount(e.target.value)}
                className="mt-1 block w-full border p-2 rounded-md"
                placeholder="0.00"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Fecha</label>
              <input 
                type="date" 
                value={payDate} onChange={e => setPayDate(e.target.value)}
                className="mt-1 block w-full border p-2 rounded-md"
                required
              />
            </div>
          </div>
          <button 
            type="submit" 
            className="w-full bg-green-600 text-white py-2 rounded-md hover:bg-green-700 font-bold mt-4"
          >
            Registrar Pago
          </button>
        </form>
      </Modal>

    </div>
  );
}
