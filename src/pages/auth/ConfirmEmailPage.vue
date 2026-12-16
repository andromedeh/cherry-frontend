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
            style="width: 60%; height: auto"
          />
        </div>
      </q-card-section>

      <q-card-section class="q-pt-none">
        <div v-if="loading" class="column items-center text-center" style="gap: 16px">
          <q-spinner color="primary" size="42px" />
          <div class="text-body2 text-grey-8">
            Confirmando o seu endereço de e-mail...
          </div>
        </div>

        <div v-else-if="confirmed" class="column items-center text-center" style="gap: 16px">
          <q-icon name="mark_email_read" color="primary" size="48px" />
          <div class="text-body2 text-grey-8">
            E-mail confirmado com sucesso!
            {{
              authStore.isAuthenticated
                ? 'Sua conta já está ativa.'
                : 'Faça login com suas credenciais para acessar a Cherry Library.'
            }}
          </div>

          <div class="row justify-center q-mt-xs">
            <q-btn
              unelevated
              rounded
              color="primary"
              class="q-px-xl q-py-xs"
              :label="authStore.isAuthenticated ? 'Ir para a Cherry Library' : 'Ir para Login'"
              :to="{ name: authStore.isAuthenticated ? 'library' : 'login' }"
            />
          </div>
        </div>

        <div v-else class="column items-center text-center" style="gap: 16px">
          <q-icon name="error_outline" color="negative" size="48px" />
          <div class="text-body2 text-grey-8">
            {{ errorMessage }}
          </div>

          <div class="row justify-center q-mt-xs">
            <q-btn
              flat
              dense
              no-caps
              class="text-body2 text-grey-8 link-underlined"
              :to="{ name: 'login' }"
            >
              Voltar para o login.
            </q-btn>
          </div>
        </div>
      </q-card-section>
    </q-card>
  </q-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { isAxiosError } from 'axios';
import { api } from '@/boot/axios';
import { useAuthStore } from '@/stores/auth-store';

const route = useRoute();
const authStore = useAuthStore();

const loading = ref(true);
const confirmed = ref(false);
const errorMessage = ref('Link de confirmação inválido ou expirado.');

function getErrorMessage(error: unknown, fallback: string): string {
  if (isAxiosError(error)) {
    const message = error.response?.data?.message;
    if (Array.isArray(message)) return message[0];
    if (typeof message === 'string') return message;
  }
  return fallback;
}

async function verifyEmail() {
  const token = typeof route.query.token === 'string' ? route.query.token : '';

  if (!token) {
    errorMessage.value = 'Token de confirmação não encontrado.';
    loading.value = false;
    return;
  }

  try {
    await api.post('/auth/confirm-email', { token });
    confirmed.value = true;
  } catch (error) {
    errorMessage.value = getErrorMessage(
      error,
      'Link de confirmação inválido ou expirado.',
    );
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  void verifyEmail();
});
</script>

<style scoped lang="scss">
.link-underlined {
  text-decoration: underline;
  text-underline-offset: 3px;
}
</style>
