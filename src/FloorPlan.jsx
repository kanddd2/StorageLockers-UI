import React, { useState } from 'react';
import { money } from './api.js';
import Booking from './Booking.jsx';

export default function FloorPlan({ floor, lockers, types, onRefresh }) {
  const [status, setStatus] = useState('');
  const [typeId, setTypeId] = useState('');
  const [chosenId, setChosenId] = useState(null);
  const [booking, setBooking] = useState(false);
  const visible = lockers.filter(locker =>
    (!status || locker.status === status) && (!typeId || locker.type_id === Number(typeId)));
  const selected = visible.find(locker => locker.locker_id === chosenId) || visible[0];
  const type = types.find(item => item.type_id === selected?.type_id);
  const freeCount = lockers.filter(locker => locker.status === 'available').length;
  return <>
    <h1>План ячеек</h1>
    <div className="toolbar">
      <div className="tabs" role="group" aria-label="Статус ячейки">
        {Object.entries({ '': 'Все', available: 'Свободные', occupied: 'Занятые' }).map(([key, title]) =>
          <button key={key} aria-pressed={status === key} onClick={() => setStatus(key)}>{title}</button>)}
      </div>
      <select aria-label="Тип ячейки" value={typeId} onChange={e => setTypeId(e.target.value)}>
        <option value="">Все типы</option>
        {types.map(t => <option key={t.type_id} value={t.type_id}>{t.name}</option>)}
      </select>
    </div>
    <div className="workspace">
      <section className="floor-board" aria-label="Ячейки этажа">
        <div className="board-heading"><h2>Этаж {floor}</h2><span>Свободно {freeCount} из {lockers.length}</span></div>
        <div className="doors">{visible.map(locker =>
          <button className={'door ' + locker.status} key={locker.locker_id}
            aria-pressed={selected?.locker_id === locker.locker_id} onClick={() => setChosenId(locker.locker_id)}>
            <i className="vent" aria-hidden="true" />
            <strong>{locker.number}</strong>
            <span>{locker.status === 'available' ? 'Свободна' : 'Занята'}</span>
          </button>)}</div>
        {!selected && <p>На этаже нет ячеек с такими параметрами.</p>}
      </section>
      {selected && <aside className="details" aria-label="Выбранная ячейка">
        <h2>Ячейка {selected.number}</h2>
        <dl><dt>Тип</dt><dd>{type?.name}</dd><dt>Этаж</dt><dd>{floor}</dd>
          <dt>Тариф</dt><dd>{money(type?.price)} / час</dd></dl>
        {selected.status === 'available'
          ? <button onClick={() => setBooking(true)}>Оформить аренду</button>
          : <a className="journal-link" href={'#rentals/' + selected.locker_id}>Посмотреть аренды ячейки</a>}
      </aside>}
    </div>
    {booking && selected && <Booking locker={selected} type={type} onClose={() => {
      setBooking(false);
      onRefresh();
    }} />}
  </>;
}
