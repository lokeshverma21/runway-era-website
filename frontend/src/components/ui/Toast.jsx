import { ToastContainer, toast } from "react-toastify";
import { cn } from "@/lib/utils";

export function AppToastContainer({ className, ...props }) {
  return (
    <ToastContainer
      position="bottom-right"
      autoClose={3500}
      hideProgressBar={false}
      newestOnTop
      closeOnClick
      pauseOnFocusLoss
      pauseOnHover
      theme="light"
      className={cn("runway-toast-container", className)}
      {...props}
    />
  );
}

export const notify = {
  success: (message, options) => toast.success(message, options),
  error: (message, options) => toast.error(message, options),
  info: (message, options) => toast.info(message, options),
  warning: (message, options) => toast.warning(message, options),
};

export { toast };
export default AppToastContainer;
