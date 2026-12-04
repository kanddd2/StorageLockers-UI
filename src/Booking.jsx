import React, { useEffect, useRef, useState } from 'react';
import { date, money, post, request } from './api.js';
import useLoad from './useLoad.js';
import LoadMessage from './LoadMessage.jsx';

const loadCustomers = () => request('/customers');

export default function Booking({ locker, type, onClose }) {
  const dialog = useRef(null);
  const customers = useLoad(loadCustomers);
  const [customerId, setCustomerId] = useState('');
  const [createdCustomer, setCreatedCustomer] = useState(null);
  const [hours, setHours] = useState('1');
  const [receipt, setReceipt] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => { dialog.current.showModal(); }, []);

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError('');
    try {
      let id = Number(customerId);
      if (customerId === 'new') {
        const customer = await post('/customers', {
          full_name: form.get('full_name').trim(),
          phone: form.get('phone').trim(),
          email: form.get('email').trim(),
        });
        id = customer.customer_id;
        // Если аренда не оформится, при повторе используем уже созданного клиента.
        setCreatedCustomer(customer);
        setCustomerId(String(id));
      }
      const rental = await post('/rentals', {
        customer_id: id, locker_id: locker.locker_id,
        ends_at: new Date(Date.now() + Number(hours) * 3600000).toISOString(),
      });
      setReceipt(rental);
    } catch (e) {
      setError(e.message);
    } finally { setBusy(false); }
  }

  return <dialog ref={dialog} aria-labelledby="booking-title" onCancel={event => {
    event.preventDefault();
    if (!busy) onClose();
  }}>
    <h2 id="booking-title">{receipt ? 'Аренда оформлена' : 'Аренда ячейки'} · {locker.number}</h2>
    <p>{type.name} · Этаж {locker.floor}</p>
    {receipt ? <>
      <div className="code">Код доступа<strong>{receipt.access_code}</strong></div>
      <p>Передайте код клиенту до закрытия окна. Повторно посмотреть его нельзя.</p>
      <p>До {date(receipt.ends_at)} · {money(receipt.total_cost)}</p>
      <button onClick={onClose}>Готово</button>
    </> : <>
      {!customers.data ? <LoadMessage state={customers} /> : <form onSubmit={submit}>
        <fieldset disabled={busy}>
          <label>Клиент<select required value={customerId} onChange={e => setCustomerId(e.target.value)}>
            <option value="">Выберите клиента</option><option value="new">Новый клиент</option>
            {[...customers.data, ...(createdCustomer ? [createdCustomer] : [])].map(c =>
              <option key={c.customer_id} value={c.customer_id}>{c.full_name} · {c.phone}</option>)}
          </select></label>
          {customerId === 'new' && <>
            <label>ФИО<input name="full_name" required maxLength={200} /></label>
            <label>Телефон<input name="phone" type="tel" required maxLength={30} /></label>
            <label>Электронная почта<input name="email" type="email" required maxLength={254} /></label>
          </>}
          <label>Срок аренды, часы<input type="number" min="1" step="1" required value={hours}
            onChange={e => setHours(e.target.value)} /></label>
          <div className="row"><span>Стоимость</span><strong>{money(Number(hours) * Number(type.price))}</strong></div>
          {error && <p role="alert">{error}</p>}
          <button>{busy ? 'Оформляем…' : 'Оформить аренду'}</button>
        </fieldset>
      </form>}
      <button className="secondary close" disabled={busy} onClick={onClose}>Закрыть</button>
    </>}
  </dialog>;
}
