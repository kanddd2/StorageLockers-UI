const baseUrl = import.meta.env.DEV ? '/api' : import.meta.env.VITE_API_URL;

export async function request(path, options) {
  let response;
  try {
    response = await fetch(baseUrl.replace(/\/$/, '') + path, options);
  } catch {
    throw new Error('Нет связи с сервером. Проверьте подключение и повторите попытку.');
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.error || `Ошибка сервера (${response.status})`);
  if (data === null) throw new Error('Сервер вернул неожиданный ответ.');
  return data;
}

export function post(path, body) {
  return request(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

export const money = value => Number(value).toLocaleString('ru-RU') + ' ₽';
export const date = value => new Date(value).toLocaleString('ru-RU', {
  day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
});
