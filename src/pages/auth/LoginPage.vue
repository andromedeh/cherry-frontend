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
            Faça login e acesse sua estante virtual!
          </div>
        </div>
      </q-card-section>

      <q-card-section class="q-pt-none">
        <q-form @submit.prevent="handleLogin" class="column" style="gap: 20px">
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

            <div class="row justify-end q-mt-xs">
              <q-btn
                flat
                dense
                no-caps
                color="primary"
                label="Esqueci a senha."
                class="text-caption link-underlined"
                :to="{ name: 'forgot-password' }"
              />
            </div>
          </div>

          <q-btn
            unelevated
            rounded
            type="submit"
            label="Login"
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
              :to="{ name: 'register' }"
            >
              Não tem conta?
              <span class="text-primary text-weight-bold q-ml-xs">Cadastre-se</span>
            </q-btn>
          </div>
        </q-form>
      </q-card-section>
    </q-card>
  </q-page>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useQuasar } from 'quasar';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../../stores/auth-store';
import { isAxiosError } from 'axios';

const $q = useQuasar();
const authStore = useAuthStore();
const router = useRouter();

const email = ref('');
const password = ref('');
const isPassword = ref(true);

function clearForm() {
  email.value = '';
  password.value = '';
}

function getErrorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    if (error.response?.status === 401) {
      return 'Credenciais inválidas!';
    }
    const message = error.response?.data?.message;
    if (Array.isArray(message)) return message[0];
    if (typeof message === 'string') return message;
  }
  return 'Não foi possível realizar o login. Tente novamente.';
}

async function handleLogin() {
  try {
    await authStore.login({
      email: email.value,
      password: password.value,
    });

    clearForm();

    $q.notify({
      type: 'positive',
      message: 'Login realizado com sucesso!',
    });

    await router.push('/')

  } catch (error) {
    $q.notify({
      type: 'negative',
      message: getErrorMessage(error),
    });
  }
}
</script>

<style scoped lang="scss">
.link-underlined {
  text-decoration: underline;
  text-underline-offset: 3px;
}
</style>
