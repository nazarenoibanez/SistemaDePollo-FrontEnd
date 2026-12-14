import type { TipoDePolloNombre, TipoDeAlimentoNombre } from '@/models/enums'

export interface PollosResponseDto {
  id: number
  nombre: string
  tipoPollo: TipoDePolloNombre
  tipoAlimento: TipoDeAlimentoNombre
}
