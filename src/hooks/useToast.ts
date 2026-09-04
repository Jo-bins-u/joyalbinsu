import { useCallback, useState } from 'react';

export function useToast() {
  const [message, setMessage] = useState('');
  const [show, setShow] = useState(false);

  const showToast = useCallback((msg: string) => {
    setMessage(msg);
    setShow(true);
    window.setTimeout(() => setShow(false), 3000);
  }, []);

  return { message, show, showToast };
}
