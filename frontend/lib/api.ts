// frontend/lib/api.ts
// Cliente fetch centralizado con manejo de autenticación y errores del servidor

export async function apiFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  let res: Response
  try {
    res = await fetch(input, init)
  } catch (err: any) {
    throw new Error(err?.message || 'Error de conexión al conectar con el servidor.')
  }

  // Manejo de 401 No Autorizado / Sesión Expirada
  if (res.status === 401) {
    console.warn('[apiFetch] 401 recibido para:', input)
    return res
  }

  // Manejo de errores de servidor 5xx (500, 502, 503, 504)
  if (res.status >= 500) {
    let errorMsg = `Error en el servidor (${res.status})`
    try {
      const cloned = res.clone()
      const json = await cloned.json()
      if (json && (json.message || json.error)) {
        errorMsg = `Error (${res.status}): ${json.message || json.error}`
      }
    } catch {
      try {
        const cloned = res.clone()
        const text = await cloned.text()
        if (text && text.length < 200) {
          errorMsg = `Error (${res.status}): ${text}`
        }
      } catch {}
    }
    throw new Error(errorMsg)
  }

  return res
}
