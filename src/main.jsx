import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import FloorPlan from './FloorPlan.jsx';
import useLoad from './useLoad.js';
import LoadMessage from './LoadMessage.jsx';
import { request } from './api.js';
import Rentals from './Rentals.jsx';
import './styles.css';

const loadPlan = () => Promise.all([request('/lockers'), request('/locker-types')]);

function App() {
  const plan = useLoad(loadPlan);
  const [page, setPage] = useState(location.hash);
  useEffect(() => {
    const navigate = () => {
      setPage(location.hash);
      if (!location.hash.startsWith('#rentals')) plan.reload();
    };
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, []);
  const [section, param] = page.slice(1).split('/');
  const journal = section === 'rentals';
  const [lockers, types] = plan.data || [[], []];
  const floors = [...new Set(lockers.map(l => l.floor))].sort((a, b) => a - b);
  const floor = floors.find(f => section === 'floor' && String(f) === param) ?? floors[0];
  return <div className="shell">
    <header className="rail">
      <a className="brand" href="#catalog"><span className="logo" aria-hidden="true">▥</span>Камеры хранения</a>
      <nav aria-label="Этажи и журнал">
        <h2>Этажи</h2>
        {floors.map(f => <a key={f} href={'#floor/' + f} aria-current={!journal && floor === f ? 'page' : undefined}>Этаж {f}</a>)}
        <a className="journal-nav" href="#rentals" aria-current={journal ? 'page' : undefined}>Журнал аренды</a>
      </nav>
    </header>
    <main>{journal ? <Rentals key={page} lockerId={param ? Number(param) : null} />
      : !plan.data ? <LoadMessage state={plan} />
      : !floors.length ? <><h1>План ячеек</h1><p>Пока нет ячеек.</p></>
      : <FloorPlan key={floor} floor={floor} lockers={lockers.filter(l => l.floor === floor)}
          types={types} onRefresh={plan.reload} />}</main>
  </div>;
}

createRoot(document.getElementById('root')).render(<App />);
