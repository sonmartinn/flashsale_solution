import { createContext, useCallback, useContext, useEffect, useRef, useState, type PropsWithChildren } from "react";

type ToastTone = "success" | "info";
interface Toast { id: number; message: string; tone: ToastTone }
type ShowToast = (message: string, tone?: ToastTone) => void;

const ToastContext = createContext<ShowToast | null>(null);
const DURATION_MS = 4000;

/** Vùng thông báo ngắn nằm trên Routes để còn hiển thị sau khi trang chuyển hướng. */
export function ToastProvider({ children }: PropsWithChildren) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(0);
  const timers = useRef(new Map<number, number>());

  const dismiss = useCallback((id: number) => {
    window.clearTimeout(timers.current.get(id));
    timers.current.delete(id);
    setToasts(list => list.filter(toast => toast.id !== id));
  }, []);

  const show = useCallback<ShowToast>((message, tone = "success") => {
    const id = ++nextId.current;
    setToasts(list => [...list.slice(-2), { id, message, tone }]);
    timers.current.set(id, window.setTimeout(() => dismiss(id), DURATION_MS));
  }, [dismiss]);

  useEffect(() => {
    const pending = timers.current;
    return () => { pending.forEach(timer => window.clearTimeout(timer)); pending.clear(); };
  }, []);

  return <ToastContext.Provider value={show}>
    {children}
    <div className="toast-region" role="status" aria-live="polite">
      {toasts.map(toast => <div key={toast.id} className={`toast toast--${toast.tone}`}>
        <svg className="toast__icon" width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
          <circle cx="10" cy="10" r="9" fill="currentColor" />
          {toast.tone === "success"
            ? <path d="M6 10.5l2.5 2.5L14 7.5" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            : <path d="M10 9v5M10 6.2v.1" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />}
        </svg>
        <p className="toast__message">{toast.message}</p>
        <button type="button" className="toast__close" aria-label="Đóng thông báo" onClick={() => dismiss(toast.id)}>×</button>
      </div>)}
    </div>
  </ToastContext.Provider>;
}

export function useToast() {
  const show = useContext(ToastContext);
  if (!show) throw new Error("Thiếu ToastProvider.");
  return show;
}
