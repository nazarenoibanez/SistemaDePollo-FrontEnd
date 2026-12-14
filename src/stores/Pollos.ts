import { defineStore } from 'pinia'
import { ref } from 'vue'
import { api } from '@/boot/axios'
import type { PollosRequestDto } from '@/models/Pollos/PollosRequestDto'
import type { PollosResponseDto } from '@/models/Pollos/PollosResponseDto'
import { notificarExito, notificarError, mensajeDeError } from '@/Utils/Notificar'

export const usePolloStore = defineStore('pollo', () => {
  const pollos = ref<PollosResponseDto[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function fetchAll() {
    loading.value = true
    error.value = null
    try {
      const { data } = await api.get<PollosResponseDto[]>('/Pollos/All')
      pollos.value = data
    } catch {
      pollos.value = []
      error.value = 'Error al obtener los pollos'
      notificarError(error.value)
    } finally {
      loading.value = false
    }
  }

  async function fetchById(id: number): Promise<PollosResponseDto | null> {
    loading.value = true
    try {
      const { data } = await api.get<PollosResponseDto>(`/Pollos/ById?id=${id}`)
      return data
    } catch {
      notificarError('No se pudo cargar el pollo')
      return null
    } finally {
      loading.value = false
    }
  }

  async function create(dto: PollosRequestDto): Promise<boolean> {
    loading.value = true
    try {
      await api.post('/Pollos/Crear', dto)
      notificarExito('Pollo creado correctamente')
      await fetchAll()
      return true
    } catch (e) {
      notificarError(mensajeDeError(e, 'Error al crear el pollo'))
    } finally {
      loading.value = false
    }
    return false
  }

  async function update(id: number, dto: PollosRequestDto): Promise<boolean> {
    loading.value = true
    try {
      await api.put(`/Pollos/Editar?id=${id}`, dto)
      notificarExito('Pollo actualizado correctamente')
      await fetchAll()
      return true
    } catch (e) {
      notificarError(mensajeDeError(e, 'No se pudo actualizar el pollo'))
    } finally {
      loading.value = false
    }
    return false
  }

  async function borrar(id: number) {
    loading.value = true
    try {
      await api.delete(`/Pollos/Eliminar?id=${id}`)
      notificarExito('Pollo eliminado')
      await fetchAll()
    } catch (e) {
      notificarError(mensajeDeError(e, 'No se pudo eliminar el pollo'))
    } finally {
      loading.value = false
    }
  }

  return {
    pollos,
    loading,
    error,
    fetchAll,
    fetchById,
    create,
    update,
    borrar,
  }
})
