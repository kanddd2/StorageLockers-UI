import { useEffect, useState } from 'react';

export default function useLoad(load) {
  const [version, setVersion] = useState(0);
  const [state, setState] = useState({ loading: true });
  useEffect(() => {
    let active = true;
    setState({ loading: true });
    load().then(data => {
      if (active) setState({ data });
    }).catch(error => {
      if (active) setState({ error: error.message });
    });
    return () => { active = false; };
  }, [load, version]);
  return { ...state, reload: () => setVersion(v => v + 1) };
}
