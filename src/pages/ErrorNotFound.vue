<template>
  <q-layout view="lHh Lpr lFf">
    <q-page-container>
      <q-page class="flex flex-center q-pa-md">
        <q-card
          flat
          class="cherry-card q-pa-lg q-pa-sm-xl"
          style="width: 100%; max-width: 440px"
        >
          <div>
            <q-card-section class="column items-center text-center q-pb-lg">
              <div class="column items-center justify-center q-mb-md full-width" style="gap: 20px">
                <q-img
                  :src="logoIcon"
                  alt="Cherry Library Logo"
                  style="width: 60%; height: auto;"
                />
                <div class="text-body2 text-grey-7 q-mt-xs" style="width: 80%;">
                  Ops! A página que você está procurando não foi encontrada.
                </div>
                <div class="row justify-center q-mt-xs">
                  <q-btn
                    flat
                    dense
                    no-caps
                    class="text-body2 text-grey-8 link-underlined"
                    @click="handleLogin"
                  >
                    Voltar para a página inicial...
                  </q-btn>
                </div>
              </div>
            </q-card-section>
          </div>
        </q-card>
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import logoIcon from '@/assets/icon.png';

const router = useRouter();

async function handleLogin() {
  await router.push({ name: 'login' });
}
</script>

<style scoped lang="scss">
.link-underlined {
  text-decoration: underline;
  text-underline-offset: 3px;
}
</style>
