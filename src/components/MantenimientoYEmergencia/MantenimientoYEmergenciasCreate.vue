<template>
  <q-card style="min-width: 450px">
    <q-card-section>
      <div class="text-h6">
        {{ editId ? 'Editar Mantenimiento/Emergencia' : 'Nuevo Mantenimiento/Emergencia' }}
      </div>
    </q-card-section>
    <q-separator />

    <q-card-section>
      <q-form ref="formRef" greedy @submit.prevent="onSubmit">
        <q-select
          v-model="form.galponesID"
          :options="opcionesGalpones"
          label="Galpón"
          outlined
          emit-value
          map-options
          class="q-mb-sm"
          lazy-rules
          :rules="[(v: number | null) => v !== null || 'Seleccioná un galpón']"
        />
        <q-input
          v-model="form.descripcion"
          label="Descripción"
          type="textarea"
          outlined
          rows="3"
          class="q-mb-sm"
          lazy-rules
          :rules="[(v: string) => (!!v && v.trim().length > 0) || 'Ingresa una descripción']"
        />
        <q-input
          v-model.number="form.costo"
          label="Costo ($)"
          type="number"
          step="0.01"
          outlined
          class="q-mb-sm"
          lazy-rules
          :rules="[(v: number) => v >= 0 || 'Debe ser mayor o igual a 0']"
        />
        <q-input
          v-model="form.fechaRepote"
          label="Fecha de Reporte"
          type="date"
          outlined
          class="q-mb-sm"
          stack-label
          lazy-rules
          :rules="[(v: string) => !!v || 'Ingresa la fecha de reporte']"
        />
        <q-input
          v-model="form.fechaResolucion"
          label="Fecha de Resolución (opcional)"
          type="date"
          outlined
          clearable
          class="q-mb-sm"
          stack-label
        />
        <q-select
          v-model="form.estado"
          :options="estadosMantenimiento"
          label="Estado"
          outlined
          class="q-mb-sm"
        />
      </q-form>
    </q-card-section>

    <q-card-actions align="right">
      <q-btn label="Cancelar" flat v-close-popup />
      <q-btn
        :label="editId ? 'Guardar' : 'Crear'"
        color="primary"
        :loading="mantenimientoStore.loading"
        @click="onSubmit"
      />
    </q-card-actions>
  </q-card>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import type { QForm } from 'quasar'
import { useMantenimientoYEmergenciasStore } from '@/stores/MantenimientoYEmergencia'
import { useGalponStore } from '@/stores/galpon'
import { estadosMantenimiento } from '@/models/enums'
import { fechaLocalHoy, fechaParaInput } from '@/Utils/Fechas'
import type { FormularioConIds } from '@/models/formularios'
import type { MantenimientoYEmergenciasRequestDto } from '@/models/MantenimientoYEmergencia/MantenimientoYEmergenciasRequestDto'

const props = defineProps<{ editId: number | null }>()
const emit = defineEmits<{ close: [] }>()

const mantenimientoStore = useMantenimientoYEmergenciasStore()
const galponStore = useGalponStore()
const formRef = ref<QForm | null>(null)

const form = ref<FormularioConIds<MantenimientoYEmergenciasRequestDto, 'galponesID'>>({
  galponesID: null,
  descripcion: '',
  costo: 0,
  fechaRepote: fechaLocalHoy(),
  fechaResolucion: null,
  estado: 'Pendiente',
})

const opcionesGalpones = computed(() =>
  galponStore.galpones.map((g) => ({ value: g.id, label: g.nombre })),
)

onMounted(async () => {
  await galponStore.fetchAll()
  if (props.editId) {
    const m = await mantenimientoStore.fetchById(props.editId)
    if (m) {
      form.value = {
        galponesID: m.galponesID,
        descripcion: m.descripcion,
        costo: m.costo,
        fechaRepote: fechaParaInput(m.fechaRepote) ?? '',
        fechaResolucion: fechaParaInput(m.fechaResolucion),
        estado: m.estado || 'Pendiente',
      }
    }
  }
})

async function onSubmit() {
  const valido = await formRef.value?.validate()
  if (!valido) return

  const { galponesID, ...resto } = form.value
  if (galponesID === null) return
  const dto: MantenimientoYEmergenciasRequestDto = {
    galponesID,
    ...resto,
    fechaResolucion: resto.fechaResolucion || null,
  }

  let guardado: boolean
  if (props.editId) {
    guardado = await mantenimientoStore.update(props.editId, dto)
  } else {
    guardado = await mantenimientoStore.create(dto)
  }
  if (guardado) emit('close')
}
</script>
