<template>
  <q-page class="flex flex-center q-pa-md">
    <q-card
      flat
      class="cherry-card q-pa-lg q-pa-sm-xl"
      style="width: 100%; max-width: 440px"
    >
      <q-card-section class="column items-center text-center q-pb-lg">
        <div class="column items-center justify-center q-mb-md full-width">
          <q-img
            src="@/assets/icon.png"
            alt="Cherry Library Logo"
            style="width: 60%; height: auto;"
          />
          <div class="text-body2 text-grey-7 q-mt-xs">
            Crie sua conta e acesse sua estante virtual!
          </div>
        </div>
      </q-card-section>

      <q-card-section class="q-pt-none">
        <q-form @submit.prevent="register" class="column" style="gap: 20px">
          <q-input
            outlined
            rounded
            v-model="name"
            label="Nome"
            type="text"
            required
          >
            <template #prepend>
              <q-icon name="person_outline" color="primary" />
            </template>
          </q-input>
          <q-input
            outlined
            rounded
            v-model="email"
            label="Email"
            type="email"
            required
          >
            <template #prepend>
              <q-icon name="mail_outline" color="primary" />
            </template>
          </q-input>

          <div>
            <q-input
              outlined
              rounded
              v-model="password"
              label="Senha"
              :type="isPassword ? 'password' : 'text'"
              required
            >
              <template #prepend>
                <q-icon name="lock_outline" color="primary" />
              </template>
              <template #append>
                <q-icon
                  :name="isPassword ? 'visibility_off' : 'visibility'"
                  class="cursor-pointer text-grey-6"
                  @click="isPassword = !isPassword"
                />
              </template>
            </q-input>
          </div>

          <q-btn
            unelevated
            rounded
            type="submit"
            label="Cadastrar"
            color="primary"
            class="self-center q-px-xl q-py-xs q-mt-xs"
            style="min-width: 200px"
          />

          <div class="row justify-center q-mt-xs">
            <q-btn
              flat
              dense
              no-caps
              class="text-body2 text-grey-8 link-underlined"
              :to="{ name: 'login' }"
            >
              Já possui uma conta?
              <span class="text-primary text-weight-bold q-ml-xs">Faça login</span>
            </q-btn>
          </div>
        </q-form>
      </q-card-section>
    </q-card>
  </q-page>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth-store';

const email = ref('');
const password = ref('');
const name = ref('');
const isPassword = ref(true);

const router = useRouter();
const authStore = useAuthStore();

async function register() {
  try {
    await authStore.register({ email: email.value, password: password.value, name: name.value });
    await router.push({ name: 'login' });
  } catch (error) {
    console.error('Registration failed:', error);
  }
}
</script>

<style scoped lang="scss">
.link-underlined {
  text-decoration: underline;
  text-underline-offset: 3px;
}
</style>
