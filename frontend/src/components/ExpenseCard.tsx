import { Link } from "react-router-dom";
import type { ExpenseSummary } from "../types";

interface Props {
    expense: ExpenseSummary;
    onDelete: (id: string) => void;
    onEdit: (expense: ExpenseSummary) => void; // <--- NUEVO PROP
}

export default function ExpenseCard({ expense, onDelete, onEdit }: Props) {

    // Cálculo de porcentaje para la barra visual
    const percentage = Math.min(100, (expense.paidAmount / expense.totalAmount) * 100);

    // Tailwind logic para colores dinámicos (Verde si pagado, Rojo si falta)
    const isCompleted = expense.remainingAmount <= 0;
    const statusColor = isCompleted ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800';

    return (
        <Link
            to={`/expense/${expense.id}`}
            className="bg-white shadow-md rounded-lg p-6 border border-gray-200 hover:shadow-lg transition-shadow">
            <div className="flex justify-between items-start mb-4">
                <div>
                    <h3 className="text-xl font-bold text-gray-800">{expense.title}</h3>
                    <span className={`text-xs font-semibold px-2 py-1 rounded-full ${statusColor} mt-1 inline-block`}>
                        {isCompleted ? 'Completado' : 'En Progreso'}
                    </span>
                </div>

                <div className="flex gap-2">

                    {/* BOTÓN EDITAR (Lápiz) */}
                    <button
                        onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            onEdit(expense); // Pasamos el objeto completo para llenar el formulario
                        }}
                        className="text-gray-500 hover:bg-gray-100 p-2 rounded-full transition-colors"
                        title="Editar Gasto"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                    </button>
                    {/* BOTÓN BORRAR (Basura) */}
                    <button
                        onClick={(e) => {
                            // CAMBIO 2: Detener la propagación
                            // Evita que al clickear "Borrar" React piense que clickeaste la tarjeta entera
                            e.preventDefault();
                            e.stopPropagation();
                            onDelete(expense.id);
                        }}
                        className="text-red-500 hover:bg-red-50 p-2 rounded-full transition-colors"
                    //title="Eliminar Gasto"
                    >
                        {/* Icono SVG de Basura */}
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                    </button>

                </div>

            </div>

            <div className="space-y-2">
                <div className="flex justify-between text-sm text-gray-600">
                    <span>Total: ${expense.totalAmount.toLocaleString()}</span>
                    <span className="font-medium text-gray-900">Pagado: ${expense.paidAmount.toLocaleString()}</span>
                </div>

                {/* Barra de Progreso con Tailwind */}
                <div className="w-full bg-gray-200 rounded-full h-2.5">
                    <div
                        className="bg-blue-600 h-2.5 rounded-full transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                    ></div>
                </div>

                <div className="text-right text-sm font-bold text-gray-700">
                    Restante: ${expense.remainingAmount.toLocaleString()}
                </div>

                <div className="text-xs text-gray-400 mt-2">
                    {expense.paymentCount} pagos registrados
                </div>
            </div>
        </Link>
    );

}
