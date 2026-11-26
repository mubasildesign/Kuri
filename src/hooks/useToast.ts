import { toast as sonnerToast } from "sonner";

export interface ToastContextValue {
  toast: (message: string) => void;
}

export function useToast(): ToastContextValue {
  return {
    toast: (message: string) => {
      sonnerToast.success(message, { duration: 2800 });
    },
  };
}
