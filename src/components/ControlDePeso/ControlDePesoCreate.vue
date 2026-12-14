<template>
  <q-card style="min-width: 450px">
    <q-card-section>
      <div class="text-h6">{{ editId ? 'Editar Control de Peso' : 'Nuevo Control de Peso' }}</div>
    </q-card-section>
    <q-separator />

    <q-card-section>
      <q-form ref="formRef" greedy @submit.prevent="onSubmit">
        <q-select
          v-model="form.conteodepollosId"
          :options="opcionesConteos"
          label="Conteo de pollos"
          outlined
          emit-value
          map-options
          class="q-mb-sm"
          lazy-rules
          :rules="[(v: number | null) => v !== null || 'Seleccioná un conteo']"
        />
        <q-input
          v-model="form.fechaPasaje"
          label="Fecha de Pesaje"
          type="date"
          outlined
          class="q-mb-sm"
          stack-label
          lazy-rules
          :rules="[(v: string) => !!v || 'Ingresa la fecha']"
        />
        <q-input
          v-model.number="form.edadDias"
          label="Edad (días)"
          type="number"
          outlined
          class="q-mb-sm"
          lazy-rules
          :rules="[(v: number) => v >= 0 || 'Debe ser mayor o igual a 0']"
        />
        <q-input
          v-model.number="form.pesoPromedioGr"
          label="Peso Promedio (Gramos)"
          type="number"
          step="0.01"
          outlined
          class="q-mb-sm"
          lazy-rules
          :rules="[(v: number) => v > 0 || 'Debe ser mayor a 0']"
        />
      </q-form>
    </q-card-section>

    <q-card-actions align="right">
      <q-btn label="Cancelar" flat v-close-popup />
      <q-btn
        :label="editId ? 'Guardar' : 'Crear'"
        color="primary"
        :loading="controlStore.loading"
        @click="onSubmit"
      />
    </q-card-actions>
  </q-card>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import type { QForm } from 'quasar'
import { useControlDePesoStore } from '@/stores/ControlDePeso'
import { useConteoDePollosStore } from '@/stores/ConteoDePollos'
import { fechaLocalHoy, fechaParaInput } from '@/Utils/Fechas'
import type { FormularioConIds } from '@/models/formularios'
import type { ControlDePesoRequestDto } from '@/models/ControlDePeso/ControlDePesoRequestDto'

const props = defineProps<{ editId: number | null }>()
const emit = defineEmits<{ close: [] }>()

const controlStore = useControlDePesoStore()
const conteoStore = useConteoDePollosStore()
const formRef = ref<QForm | null>(null)

const form = ref<FormularioConIds<ControlDePesoRequestDto, 'conteodepollosId'>>({
  conteodepollosId: null,
  fechaPasaje: fechaLocalHoy(),
  edadDias: 0,
  pesoPromedioGr: 0,
})

const opcionesConteos = computed(() =>
  conteoStore.conteos.map((c) => ({
    value: c.id,
    label: `#${c.id} · ${c.nombreGalpon ?? 'Sin galpón'} / ${c.nombrePollo ?? 'Sin pollo'} (${c.cantidadPollos})`,
  })),
)

onMounted(async () => {
  await conteoStore.fetchAll()
  if (props.editId) {
    const c = await controlStore.fetchById(props.editId)
    if (c) {
      form.value = {
        conteodepollosId: c.conteodepollosId,
        fechaPasaje: fechaParaInput(c.fechaPasaje) ?? '',
        edadDias: c.edadDias,
        pesoPromedioGr: c.pesoPromedioGr,
      }
    }
  }
})

async function onSubmit() {
  const valido = await formRef.value?.validate()
  if (!valido) return

  const { conteodepollosId, ...resto } = form.value
  if (conteodepollosId === null) return
  const dto: ControlDePesoRequestDto = { conteodepollosId, ...resto }

  let guardado: boolean
  if (props.editId) {
    guardado = await controlStore.update(props.editId, dto)
  } else {
    guardado = await controlStore.create(dto)
  }
  if (guardado) emit('close')
}
</script>
