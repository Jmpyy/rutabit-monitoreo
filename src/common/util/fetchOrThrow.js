export default async (input, init) => {
  const response = await fetch(input, init);
  if (!response.ok) {
    const errorText = await response.text();
    const methodStr = init?.method || 'GET';
    const cleanUrl = typeof input === 'string' ? input : input?.url;
    throw new Error(`Error ${response.status} en ${methodStr} ${cleanUrl}: ${errorText}`);
  }
  return response;
};
