import type { EstadoMantenimiento } from '@/models/enums'

export interface MantenimientoYEmergenciasResponseDto {
  id: number
  galponesID: number
  descripcion: string
  costo: number
  fechaRepote: string
  fechaResolucion: string | null
  estado: EstadoMantenimiento
  nombreGalpon: string | null
}
