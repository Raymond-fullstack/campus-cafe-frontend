import { useState, createContext, useContext } from "react";
import { X, Eye, EyeOff, Loader2, CheckCircle, XCircle, Info } from "lucide-react";

export function Card({ children, className = "" }) {
  return <div className={`card p-6 ${className}`}>{children}</div>;
}

export function StatCard({ icon: Icon, label, value, color = "brand" }) {
  const colorMap = {
    brand: "bg-brand-50 text-brand-700",
    accent: "bg-blue-50 text-accent-600",
    orange: "bg-orange-50 text-orange-600",
    red: "bg-red-50 text-red-600",
  };
  return (
    <Card className="flex items-center gap-4">
      <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${colorMap[color]}`}>
        <Icon size={22} />
      </div>
      <div>
        <div className="text-xs text-gray-500">{label}</div>
        <div className="text-xl font-semibold text-gray-900">{value}</div>
      </div>
    </Card>
  );
}

export function Modal({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-30 bg-black/40 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
          <h3 className="font-semibold">{title}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={20} />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

export function Badge({ children, color = "gray" }) {
  const map = {
    gray: "bg-gray-100 text-gray-700",
    green: "bg-brand-50 text-brand-700",
    red: "bg-red-50 text-red-700",
    orange: "bg-orange-50 text-orange-700",
    blue: "bg-blue-50 text-accent-600",
  };
  return <span className={`badge ${map[color]}`}>{children}</span>;
}

export function Input({ type = "text", placeholder, value, onChange, required, className = "", ...props }) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";

  return (
    <div className="input-group">
      <input
        type={isPassword ? (showPassword ? "text" : "password") : type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required={required}
        className={`input ${isPassword ? "input-with-icon" : ""} ${className}`}
        {...props}
      />
      {isPassword && (
        <button
          type="button"
          className="input-icon"
          onClick={() => setShowPassword(!showPassword)}
        >
          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      )}
    </div>
  );
}

export function LoadingSpinner({ size = "sm" }) {
  const sizeClasses = {
    sm: "w-4 h-4",
    md: "w-6 h-6",
    lg: "w-8 h-8"
  };
  return <Loader2 className={`${sizeClasses[size]} loading-spinner`} />;
}

export function EmptyState({ icon: Icon, title, description }) {
  return (
    <div className="empty-state">
      <Icon className="empty-state-icon" />
      <div className="empty-state-title">{title}</div>
      <div className="empty-state-description">{description}</div>
    </div>
  );
}

export function ConfirmDialog({ open, onClose, title, message, onConfirm, confirmText = "Confirm", cancelText = "Cancel" }) {
  if (!open) return null;

  const handleConfirm = () => {
    onConfirm();
    onClose();
  };

  return (
    <div className="confirm-dialog" onClick={onClose}>
      <div className="confirm-dialog-content" onClick={(e) => e.stopPropagation()}>
        <div className="confirm-dialog-title">{title}</div>
        <div className="confirm-dialog-message">{message}</div>
        <div className="confirm-dialog-actions">
          <button onClick={onClose} className="btn-ghost">
            {cancelText}
          </button>
          <button onClick={handleConfirm} className="btn-danger">
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

// Toast Context
const ToastContext = createContext();

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = (message, type = "info", duration = 4000) => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => removeToast(id), duration);
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  return (
    <ToastContext.Provider value={{ addToast, removeToast }}>
      {children}
      <div className="space-y-2">
        {toasts.map(toast => (
          <Toast key={toast.id} toast={toast} onClose={() => removeToast(toast.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}

function Toast({ toast, onClose }) {
  const icons = {
    success: CheckCircle,
    error: XCircle,
    info: Info
  };

  const Icon = icons[toast.type] || Info;

  return (
    <div className={`toast toast-${toast.type}`}>
      <div className="flex items-start gap-3">
        <Icon size={20} />
        <div className="flex-1">{toast.message}</div>
        <button onClick={onClose} className="text-current hover:opacity-70">
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
