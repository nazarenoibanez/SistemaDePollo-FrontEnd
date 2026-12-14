<template>
  <q-card style="min-width: 450px">
    <q-card-section>
      <div class="text-h6">{{ editId ? 'Editar Retiro de Pollos' : 'Nuevo Retiro de Pollos' }}</div>
    </q-card-section>
    <q-separator />

    <q-card-section>
      <q-form ref="formRef" greedy @submit.prevent="onSubmit">
        <q-select
          v-model="form.controlDePesoId"
          :options="opcionesControles"
          label="Control de peso"
          outlined
          emit-value
          map-options
          class="q-mb-sm"
          lazy-rules
          :rules="[(v: number | null) => v !== null || 'Seleccioná un control de peso']"
        />
        <q-input
          v-model="form.fechaRetiro"
          label="Fecha de Retiro"
          type="date"
          outlined
          class="q-mb-sm"
          stack-label
          lazy-rules
          :rules="[(v: string) => !!v || 'Ingresa la fecha de retiro']"
        />
        <q-input
          v-model.number="form.cantidadRetirada"
          label="Cantidad Retirada"
          type="number"
          outlined
          class="q-mb-sm"
          lazy-rules
          :rules="[(v: number) => v > 0 || 'Debe ser mayor a 0']"
        />
        <q-input
          v-model.number="form.pesoTotalKG"
          label="Peso Total (KG)"
          type="number"
          step="0.01"
          outlined
          class="q-mb-sm"
          lazy-rules
          :rules="[(v: number) => v >= 0 || 'Ingresa un peso válido']"
        />
        <q-input
          v-model="form.destino"
          label="Destino"
          outlined
          class="q-mb-sm"
          lazy-rules
          :rules="[(v: string) => (!!v && v.trim().length > 0) || 'Ingresa el destino']"
        />
        <q-input
          v-model.number="form.mortalidadCarga"
          label="Mortalidad en Carga"
          type="number"
          outlined
          class="q-mb-sm"
          lazy-rules
          :rules="[(v: number) => v >= 0 || 'Debe ser mayor o igual a 0']"
        />
      </q-form>
    </q-card-section>

    <q-card-actions align="right">
      <q-btn label="Cancelar" flat v-close-popup />
      <q-btn
        :label="editId ? 'Guardar' : 'Crear'"
        color="primary"
        :loading="retiroStore.loading"
        @click="onSubmit"
      />
    </q-card-actions>
  </q-card>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import type { QForm } from 'quasar'
import { useRetiroDePollosStore } from '@/stores/RetiroDePollos'
import { useControlDePesoStore } from '@/stores/ControlDePeso'
import { fechaLocalHoy, fechaParaInput, fechaParaTabla } from '@/Utils/Fechas'
import type { FormularioConIds } from '@/models/formularios'
import type { RetiroDePollosRequestDto } from '@/models/RetiroDePollos/RetiroDePollosRequestDto'

const props = defineProps<{ editId: number | null }>()
const emit = defineEmits<{ close: [] }>()

const retiroStore = useRetiroDePollosStore()
const controlStore = useControlDePesoStore()
const formRef = ref<QForm | null>(null)

const form = ref<FormularioConIds<RetiroDePollosRequestDto, 'controlDePesoId'>>({
  controlDePesoId: null,
  fechaRetiro: fechaLocalHoy(),
  cantidadRetirada: 0,
  pesoTotalKG: 0,
  destino: '',
  mortalidadCarga: 0,
})

const opcionesControles = computed(() =>
  controlStore.controles.map((c) => ({
    value: c.id,
    label: `#${c.id} · ${c.nombreDelGalpon ?? 'Sin galpón'} / ${c.nombreDelPollo ?? 'Sin pollo'} · ${fechaParaTabla(c.fechaPasaje)}`,
  })),
)

onMounted(async () => {
  await controlStore.fetchAll()
  if (props.editId) {
    const r = await retiroStore.fetchById(props.editId)
    if (r) {
      form.value = {
        controlDePesoId: r.controlDePesoId,
        fechaRetiro: fechaParaInput(r.fechaRetiro) ?? '',
        cantidadRetirada: r.cantidadRetirada,
        pesoTotalKG: r.pesoTotalKG,
        destino: r.destino,
        mortalidadCarga: r.mortalidadCarga,
      }
    }
  }
})

async function onSubmit() {
  const valido = await formRef.value?.validate()
  if (!valido) return

  const { controlDePesoId, ...resto } = form.value
  if (controlDePesoId === null) return
  const dto: RetiroDePollosRequestDto = { controlDePesoId, ...resto }

  let guardado: boolean
  if (props.editId) {
    guardado = await retiroStore.update(props.editId, dto)
  } else {
    guardado = await retiroStore.create(dto)
  }
  if (guardado) emit('close')
}
</script>
