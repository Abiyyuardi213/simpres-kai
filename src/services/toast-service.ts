import { useCallback, useRef, useState } from "react";

export type ToastType = "success" | "error";

export function useToast(defaultType: ToastType = "success") {
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [visible, setVisible] = useState(false);
  const [message, setMessage] = useState("");
  const [type, setType] = useState<ToastType>(defaultType);

  const hideToast = useCallback(() => {
    setVisible(false);
  }, []);

  const showToast = useCallback(
    (nextMessage: string, nextType: ToastType = defaultType) => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      setMessage(nextMessage);
      setType(nextType);
      setVisible(true);
      timeoutRef.current = setTimeout(hideToast, 3000);
    },
    [defaultType, hideToast]
  );

  return {
    hideToast,
    message,
    showToast,
    type,
    visible,
  };
}
