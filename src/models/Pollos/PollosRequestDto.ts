import type { TipoDePollo, TipoDeAlimento } from '@/models/enums'

export interface PollosRequestDto {
  nombre: string
  tipoPollo: TipoDePollo
  tipoAlimento: TipoDeAlimento
}
