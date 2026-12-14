import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { isAxiosError } from 'axios'
import { api } from '@/boot/axios'
import type { LoginUserRequestDto } from '@/models/Auth/LoginUserRequestDto'
import type { LoginUserResponseDto } from '@/models/Auth/LoginUserResponseDto'

const TOKEN_KEY = 'token'
const USER_KEY = 'userName'

function vencimientoDelToken(jwt: string): number | null {
  try {
    const payload = jwt.split('.')[1]
    if (!payload) return null
    const binario = atob(payload.replace(/-/g, '+').replace(/_/g, '/'))
    const json = decodeURIComponent(
      Array.from(binario, (ch) => '%' + ch.charCodeAt(0).toString(16).padStart(2, '0')).join(''),
    )
    const exp = (JSON.parse(json) as { exp?: unknown }).exp
    return typeof exp === 'number' ? exp * 1000 : null
  } catch {
    return null
  }
}

function tokenVencido(jwt: string): boolean {
  const vencimiento = vencimientoDelToken(jwt)
  return vencimiento !== null && vencimiento <= Date.now()
}

function leerTokenGuardado(): string | null {
  const guardado = localStorage.getItem(TOKEN_KEY)
  if (!guardado || tokenVencido(guardado)) {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    return null
  }
  return guardado
}

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(leerTokenGuardado())
  const userName = ref<string | null>(token.value ? localStorage.getItem(USER_KEY) : null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  const isAuthenticated = computed(() => !!token.value)

  async function login(credenciales: LoginUserRequestDto): Promise<boolean> {
    loading.value = true
    error.value = null
    try {
      const { data } = await api.post<LoginUserResponseDto>('/Galh/login', credenciales)
      token.value = data.token
      userName.value = data.userName
      localStorage.setItem(TOKEN_KEY, data.token ?? '')
      localStorage.setItem(USER_KEY, data.userName ?? '')
      return true
    } catch (e) {
      if (isAxiosError<LoginUserResponseDto>(e) && e.response?.data?.errores?.length) {
        error.value = e.response.data.errores.join(' ')
      } else {
        error.value = 'No se pudo iniciar sesión'
      }
      return false
    } finally {
      loading.value = false
    }
  }

  function logout() {
    token.value = null
    userName.value = null
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
  }

  function sesionVigente(): boolean {
    if (!token.value) return false
    if (tokenVencido(token.value)) {
      logout()
      return false
    }
    return true
  }

  return { token, userName, loading, error, isAuthenticated, login, logout, sesionVigente }
})
