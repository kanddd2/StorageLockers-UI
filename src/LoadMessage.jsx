import React from 'react';

export default function LoadMessage({ state }) {
  if (state.loading) return <p role="status">Загружаем данные…</p>;
  return <section className="panel"><p role="alert">{state.error}</p>
    <button onClick={state.reload}>Попробовать снова</button></section>;
}
