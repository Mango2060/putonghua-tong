<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { checkBrowserSupport } from './utils/browser-check.js'

const router = useRouter()
const browserOk = ref(true)

onMounted(() => {
  const result = checkBrowserSupport()
  if (!result.supported) {
    router.replace('/error')
    browserOk.value = false
  }
})
</script>

<template>
  <div v-if="browserOk">
    <router-view v-slot="{ Component }">
      <transition name="page" mode="out-in">
        <component :is="Component" />
      </transition>
    </router-view>
  </div>
</template>
