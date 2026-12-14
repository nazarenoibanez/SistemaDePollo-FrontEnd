export function fechaParaInput(v: string | null | undefined): string | null {
  if (!v || v.startsWith('0001')) return null
  return v.split('T')[0] ?? null
}

export function fechaParaTabla(v: string | null | undefined): string {
  return fechaParaInput(v) ?? '—'
}

export function fechaLocalHoy(): string {
  const hoy = new Date()
  const anio = hoy.getFullYear()
  const mes = String(hoy.getMonth() + 1).padStart(2, '0')
  const dia = String(hoy.getDate()).padStart(2, '0')
  return `${anio}-${mes}-${dia}`
}
