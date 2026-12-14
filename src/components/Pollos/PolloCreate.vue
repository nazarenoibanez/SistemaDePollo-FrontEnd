<template>
  <q-card style="min-width: 400px">
    <q-card-section>
      <div class="text-h6">{{ editId ? 'Editar Pollo' : 'Nuevo Pollo' }}</div>
    </q-card-section>
    <q-separator />

    <q-card-section>
      <q-form ref="formRef" greedy @submit.prevent="onSubmit">
        <q-input
          v-model="form.nombre"
          label="Nombre"
          outlined
          class="q-mb-sm"
          :maxlength="30"
          counter
          lazy-rules
          :rules="[(v: string) => (!!v && v.trim().length > 0) || 'Ingresa el nombre']"
        />
        <q-select
          v-model="form.tipoPollo"
          :options="tiposDePollo"
          label="Tipo de Pollo"
          outlined
          emit-value
          map-options
          class="q-mb-sm"
        />
        <q-select
          v-model="form.tipoAlimento"
          :options="tiposDeAlimento"
          label="Tipo de Alimento"
          outlined
          emit-value
          map-options
          class="q-mb-sm"
        />
      </q-form>
    </q-card-section>

    <q-card-actions align="right">
      <q-btn label="Cancelar" flat v-close-popup />
      <q-btn
        :label="editId ? 'Guardar' : 'Crear'"
        color="primary"
        :loading="polloStore.loading"
        @click="onSubmit"
      />
    </q-card-actions>
  </q-card>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import type { QForm } from 'quasar'
import { usePolloStore } from '@/stores/Pollos'
import type { PollosRequestDto } from '@/models/Pollos/PollosRequestDto'
import { tiposDePollo, tiposDeAlimento, valorPorNombre } from '@/Utils/Opciones'

const props = defineProps<{ editId: number | null }>()
const emit = defineEmits<{ close: [] }>()

const polloStore = usePolloStore()
const formRef = ref<QForm | null>(null)

const form = ref<PollosRequestDto>({
  nombre: '',
  tipoPollo: 0,
  tipoAlimento: 0,
})

onMounted(async () => {
  if (props.editId) {
    const pollo = await polloStore.fetchById(props.editId)
    if (pollo) {
      form.value = {
        nombre: pollo.nombre,
        tipoPollo: valorPorNombre(tiposDePollo, pollo.tipoPollo),
        tipoAlimento: valorPorNombre(tiposDeAlimento, pollo.tipoAlimento),
      }
    }
  }
})

async function onSubmit() {
  const valido = await formRef.value?.validate()
  if (!valido) return

  let guardado: boolean
  if (props.editId) {
    guardado = await polloStore.update(props.editId, form.value)
  } else {
    guardado = await polloStore.create(form.value)
  }
  if (guardado) emit('close')
}
</script>
