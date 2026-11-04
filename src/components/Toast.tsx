import { useEffect } from "react";
import { AlertTriangle, CheckCircle2, X } from "lucide-react";

interface ToastProps {
    message: string;
    type: "success" | "error";
    visible: boolean;
    onClose: () => void;
}

export function Toast({ message, type, visible, onClose }: ToastProps) {
    useEffect(() => {
        if (!visible) return;

        const timer = setTimeout(() => {
            onClose();
        }, 4000);

        return () => clearTimeout(timer);
    }, [visible, onClose]);

    if (!visible) return null;

    const Icon = type === "success" ? CheckCircle2 : AlertTriangle;

    return (
        <div className="toast toast-end toast-top z-50">
            <div className={`alert shadow-lg ${type === "success" ? "alert-success" : "alert-error"}`}>
                <Icon className="size-5" />
                <span className="max-w-sm text-sm font-medium">{message}</span>
                <button className="btn btn-square btn-ghost btn-xs" onClick={onClose} type="button" aria-label="close">
                    <X className="size-4" />
                </button>
            </div>
        </div>
    );
}
