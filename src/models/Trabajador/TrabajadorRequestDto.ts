import type { RolEmpleado } from '@/models/enums'

export interface TrabajadorRequestDto {
  nombre: string
  apellido: string
  rol: RolEmpleado
  email: string
  fechaDeNacimiento: string
  fechaIngreso: string
  fechaSalida: string | null
}
