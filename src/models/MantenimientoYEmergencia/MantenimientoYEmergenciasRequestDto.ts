import type { EstadoMantenimiento } from '@/models/enums'

export interface MantenimientoYEmergenciasRequestDto {
  galponesID: number
  descripcion: string
  costo: number
  fechaRepote: string
  fechaResolucion: string | null
  estado: EstadoMantenimiento
}
