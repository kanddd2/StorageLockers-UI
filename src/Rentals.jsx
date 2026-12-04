import React, { useState } from 'react';
import { request, post, date, money } from './api.js';
import useLoad from './useLoad.js';
import LoadMessage from './LoadMessage.jsx';

const loadRentals = () => Promise.all([request('/rentals'), request('/lockers'), request('/customers')]);
const statuses = { active: 'Активна', completed: 'Завершена', cancelled: 'Отменена' };

export default function Rentals({ lockerId }) {
  const state = useLoad(loadRentals);
  const [filter, setFilter] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [rentals, lockers, customers] = state.data || [[], [], []];
  const visible = rentals.filter(r => (!filter || r.status === filter)
    && (lockerId == null || r.locker_id === lockerId));

  async function closeRental(id, action) {
    const verb = action === 'complete' ? 'Завершить' : 'Отменить';
    if (busy || !window.confirm(`${verb} аренду №${id} и освободить ячейку?`)) return;
    setBusy(true);
    setError('');
    try {
      await post(`/rentals/${id}/${action}`);
    } catch (e) {
      setError(e.message);
    } finally {
      state.reload();
      setBusy(false);
    }
  }
  return <>
    <h1>Журнал аренды</h1>
    {lockerId != null && <p>Ячейка {lockers.find(l => l.locker_id === lockerId)?.number || '…'} · <a href="#rentals">Все ячейки</a></p>}
    {error && <p role="alert">{error}</p>}
    {!state.data ? <LoadMessage state={state} /> : <>
      <div className="toolbar"><select value={filter} aria-label="Статус аренды" onChange={e => setFilter(e.target.value)}>
        <option value="">Все статусы</option>
        {Object.entries(statuses).map(([key, title]) => <option key={key} value={key}>{title}</option>)}
      </select></div>
      {visible.length === 0 ? <p>Аренд с таким статусом пока нет.</p> : <div className="table-box"><table>
        <thead><tr>{['Ячейка', 'Клиент', 'Срок аренды', 'Стоимость', 'Статус', 'Действия'].map(s => <th key={s}>{s}</th>)}</tr></thead>
        <tbody>{visible.map(r => {
          const locker = lockers.find(l => l.locker_id === r.locker_id);
          const customer = customers.find(c => c.customer_id === r.customer_id);
          return <tr key={r.rental_id}>
            <td><b>{locker?.number}</b><small>Этаж {locker?.floor}</small></td>
            <td>{customer?.full_name}</td><td>С {date(r.starts_at)}<small>до {date(r.ends_at)}</small></td>
            <td>{money(r.total_cost)}</td><td><span className={'badge ' + (r.status === 'active' ? 'free' : '')}>{statuses[r.status]}</span></td>
            <td>{r.status === 'active' ? <div className="actions">
              <button disabled={busy} onClick={() => closeRental(r.rental_id, 'complete')}>Завершить</button>
              <button disabled={busy} className="secondary" onClick={() => closeRental(r.rental_id, 'cancel')}>Отменить</button>
            </div> : '—'}</td>
          </tr>;
        })}</tbody>
      </table></div>}
    </>}
  </>;
}
