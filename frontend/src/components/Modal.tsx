
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode; // Permite inyectar cualquier formulario dentro
}

export default function Modal({ isOpen, onClose, title, children }: ModalProps) {
    
    if (!isOpen) return null;

  return (
    // Overlay oscuro (Backdrop)
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      
      {/* Caja blanca (Content) */}
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6 m-4 animate-fade-in-down">
        
        {/* Header */}
        <div className="flex justify-between items-center mb-4 border-b pb-2">
          <h3 className="text-xl font-semibold text-gray-800">{title}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 font-bold text-xl">
            &times;
          </button>
        </div>

        {/* Body (Formulario inyectado) */}
        <div>{children}</div>
      
      </div>
    </div>
  );

}
