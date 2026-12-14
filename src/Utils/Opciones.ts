import type {
  RolEmpleado,
  RolEmpleadoNombre,
  TipoDeAlimento,
  TipoDeAlimentoNombre,
  TipoDePollo,
  TipoDePolloNombre,
} from '@/models/enums'

export interface Opcion<V extends number = number, N extends string = string> {
  value: V
  label: string
  nombre: N
}

type ListaDeOpciones<V extends number, N extends string> = [Opcion<V, N>, ...Opcion<V, N>[]]

export const tiposDePollo: ListaDeOpciones<TipoDePollo, TipoDePolloNombre> = [
  { value: 0, nombre: 'PolloPicaton', label: 'Pollo Picatón' },
  { value: 1, nombre: 'PolloEstanda', label: 'Pollo Estándar' },
  { value: 2, nombre: 'PolloPesado', label: 'Pollo Pesado' },
]

export const tiposDeAlimento: ListaDeOpciones<TipoDeAlimento, TipoDeAlimentoNombre> = [
  { value: 0, nombre: 'Maiz', label: 'Maíz' },
  { value: 1, nombre: 'soya', label: 'Soya' },
  { value: 2, nombre: 'trigo', label: 'Trigo' },
  { value: 3, nombre: 'cebada', label: 'Cebada' },
]

export const roles: ListaDeOpciones<RolEmpleado, RolEmpleadoNombre> = [
  { value: 0, nombre: 'Empelado', label: 'Empleado' },
  { value: 1, nombre: 'Supervisor', label: 'Supervisor' },
  { value: 2, nombre: 'Jefe', label: 'Jefe' },
]

export function valorPorNombre<V extends number, N extends string>(
  opciones: ListaDeOpciones<V, N>,
  nombre: string | null | undefined,
): V {
  const o = opciones.find((x) => x.nombre.toLowerCase() === (nombre ?? '').toLowerCase())
  return o ? o.value : opciones[0].value
}

export function etiqueta(
  opciones: readonly Opcion[],
  valor: number | string | null | undefined,
): string {
  const o = opciones.find(
    (x) => x.value === valor || x.nombre.toLowerCase() === String(valor ?? '').toLowerCase(),
  )
  return o ? o.label : String(valor ?? '')
}
