import { useShop } from '../context/ShopContext.jsx';

export default function ToastStack() {
  const { toasts, dismissToast } = useShop();

  if (!toasts.length) return null;

  return (
    <div className="toast-stack">
      {toasts.map((toast) => {
        const danger = toast.type === 'danger';
        return (
          <div
            key={toast.id}
            className={`toast app-toast show${danger ? ' app-toast--danger' : ''}`}
            role={danger ? 'alert' : 'status'}
          >
            <span className="app-toast__icon" aria-hidden="true">
              {danger ? '⚠️' : toast.type === 'info' ? 'ℹ️' : '✅'}
            </span>
            <div className="app-toast__text">{toast.message}</div>
            <button
              type="button"
              className="btn-close"
              aria-label="Закрыть уведомление"
              onClick={() => dismissToast(toast.id)}
            />
          </div>
        );
      })}
    </div>
  );
}
