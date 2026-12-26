import { useEffect, useRef } from 'react';
import { account } from '../konto/index.js';

/** getWork: kod, który uczeń ma w edytorze; wróci po zalogowaniu. */
export default function AccountButton({ getWork }) {
  const ref = useRef(null);
  const getWorkRef = useRef(getWork);
  getWorkRef.current = getWork;
  useEffect(() => {
    const el = ref.current;
    el.connect(account, () => getWorkRef.current());
    return () => el.disconnect();
  }, []);
  return <sk-konto ref={ref} class="w-full justify-end text-gray-300 min-[1400px]:w-auto" />;
}
