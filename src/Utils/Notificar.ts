import { Notify } from 'quasar'
import { isAxiosError } from 'axios'

export function notificarExito(mensaje: string) {
  Notify.create({ type: 'positive', message: mensaje, position: 'top', timeout: 3000 })
}

export function notificarError(mensaje: string) {
  Notify.create({ type: 'negative', message: mensaje, position: 'top', timeout: 4000 })
}

function esRegistro(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor)
}

function aMensajes(valor: unknown): string[] {
  if (typeof valor === 'string') return [valor]
  if (Array.isArray(valor)) return valor.flatMap(aMensajes)
  return []
}

export function mensajeDeError(e: unknown, porDefecto: string): string {
  if (!isAxiosError(e)) return porDefecto
  if (!e.response) return 'No se pudo conectar con el servidor.'

  const data: unknown = e.response.data
  if (!esRegistro(data)) return porDefecto

  if (typeof data.detail === 'string' && data.detail) return data.detail

  const origen = esRegistro(data.errors) ? data.errors : data
  const mensajes = Object.values(origen).filter(Array.isArray).flatMap(aMensajes)
  return mensajes.length > 0 ? mensajes.join(' ') : porDefecto
}
