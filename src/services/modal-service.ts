import { useCallback, useState } from "react";

export function useModalVisibility(initialVisible = false) {
  const [visible, setVisible] = useState(initialVisible);

  const closeModal = useCallback(() => {
    setVisible(false);
  }, []);

  const openModal = useCallback(() => {
    setVisible(true);
  }, []);

  return {
    closeModal,
    openModal,
    setVisible,
    visible,
  };
}
