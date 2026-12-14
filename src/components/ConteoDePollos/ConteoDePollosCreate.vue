<template>
  <q-card style="min-width: 450px">
    <q-card-section>
      <div class="text-h6">{{ editId ? 'Editar Conteo de Pollos' : 'Nuevo Conteo de Pollos' }}</div>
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
        <q-select
          v-model="form.pollosID"
          :options="opcionesPollos"
          label="Pollo"
          outlined
          emit-value
          map-options
          class="q-mb-sm"
          lazy-rules
          :rules="[(v: number | null) => v !== null || 'Seleccioná un pollo']"
        />
        <q-input
          v-model.number="form.cantidadPollos"
          label="Cantidad de Pollos"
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
        :loading="conteoStore.loading"
        @click="onSubmit"
      />
    </q-card-actions>
  </q-card>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import type { QForm } from 'quasar'
import { useConteoDePollosStore } from '@/stores/ConteoDePollos'
import { useGalponStore } from '@/stores/galpon'
import { usePolloStore } from '@/stores/Pollos'
import { etiqueta, tiposDePollo } from '@/Utils/Opciones'
import type { FormularioConIds } from '@/models/formularios'
import type { ConteoDePollosRequestDto } from '@/models/ConteoDePollos/ConteoDePollosRequestDto'

const props = defineProps<{ editId: number | null }>()
const emit = defineEmits<{ close: [] }>()

const conteoStore = useConteoDePollosStore()
const galponStore = useGalponStore()
const polloStore = usePolloStore()
const formRef = ref<QForm | null>(null)

const form = ref<FormularioConIds<ConteoDePollosRequestDto, 'galponesID' | 'pollosID'>>({
  galponesID: null,
  pollosID: null,
  cantidadPollos: 0,
})

const opcionesGalpones = computed(() =>
  galponStore.galpones.map((g) => ({ value: g.id, label: g.nombre })),
)
const opcionesPollos = computed(() =>
  polloStore.pollos.map((p) => ({
    value: p.id,
    label: `${p.nombre} (${etiqueta(tiposDePollo, p.tipoPollo)})`,
  })),
)

onMounted(async () => {
  await Promise.all([galponStore.fetchAll(), polloStore.fetchAll()])
  if (props.editId) {
    const c = await conteoStore.fetchById(props.editId)
    if (c) {
      form.value = {
        galponesID: c.galponesID,
        pollosID: c.pollosID,
        cantidadPollos: c.cantidadPollos,
      }
    }
  }
})

async function onSubmit() {
  const valido = await formRef.value?.validate()
  if (!valido) return

  const { galponesID, pollosID, ...resto } = form.value
  if (galponesID === null || pollosID === null) return
  const dto: ConteoDePollosRequestDto = { galponesID, pollosID, ...resto }

  let guardado: boolean
  if (props.editId) {
    guardado = await conteoStore.update(props.editId, dto)
  } else {
    guardado = await conteoStore.create(dto)
  }
  if (guardado) emit('close')
}
</script>
