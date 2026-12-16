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
          <div class="text-body2 text-grey-7 q-sm-xs">
            {{
              hasToken
                ? 'Redefina sua senha!'
                : 'Informe seu e-mail para redefinir sua senha!'
            }}
          </div>
        </div>
      </q-card-section>

      <q-card-section class="q-pt-none">
        <template v-if="!hasToken">
          <q-form
            v-if="!emailSent"
            @submit.prevent="requestPasswordReset"
            class="column"
            style="gap: 10px"
          >
            <q-input
              outlined
              rounded
              v-model="email"
              label="E-mail"
              type="email"
              :rules="[
                (val) => !!val || 'Informe seu e-mail',
                (val) => /.+@.+\..+/.test(val) || 'E-mail inválido',
              ]"
              lazy-rules
            >
              <template #prepend>
                <q-icon name="mail_outline" color="primary" />
              </template>
            </q-input>

            <q-btn
              unelevated
              rounded
              type="submit"
              label="Enviar link"
              color="primary"
              :loading="loading"
              class="self-center q-px-xl q-py-xs q-mt-xs"
              style="min-width: 200px"
            />
            <q-btn
              flat
              dense
              no-caps
              class="text-body2 text-grey-8 link-underlined"
              :to="{ name: 'login' }"
            >
              Voltar para o login.
            </q-btn>
          </q-form>

          <div v-else class="column items-center text-center" style="gap: 16px">
            <q-icon name="mark_email_read" color="primary" size="48px" />
            <div class="text-body2 text-grey-8">
              Enviamos um link de recuperação para <strong>{{ email }}</strong>.
              Verifique sua caixa de entrada e clique no link para criar uma nova senha.
            </div>
            <q-btn
              flat
              rounded
              label="Tentar outro e-mail"
              color="primary"
              @click="emailSent = false"
            />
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
        </template>

        <q-form
          v-else
          @submit.prevent="resetPassword"
          class="column"
          style="gap: 10px"
        >
          <div class="column" style="gap: 10px">
            <q-input
              outlined
              rounded
              v-model="password"
              label="Nova senha"
              :type="isPassword ? 'password' : 'text'"
              :rules="[
                (val) => !!val || 'Informe a nova senha',
                (val) => val.length >= 6 || 'Mínimo de 6 caracteres',
              ]"
              lazy-rules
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

            <q-input
              outlined
              rounded
              v-model="confirmaPassword"
              label="Confirmar nova senha"
              :type="isPassword ? 'password' : 'text'"
              :rules="[
                (val) => !!val || 'Confirme a nova senha',
                (val) => val === password || 'As senhas não coincidem',
              ]"
              lazy-rules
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
            label="Redefinir"
            color="primary"
            :loading="loading"
            class="self-center q-px-xl q-py-xs q-mt-xs"
            style="min-width: 200px"
          />
          <q-btn
              flat
              dense
              no-caps
              class="text-body2 text-grey-8 link-underlined"
              :to="{ name: 'login' }"
            >
              Voltar para o login.
            </q-btn>
        </q-form>
      </q-card-section>
    </q-card>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useQuasar } from 'quasar';
import { isAxiosError } from 'axios';
import { api } from '../../boot/axios';

const $q = useQuasar();
const route = useRoute();
const router = useRouter();

const resetToken = computed(() => route.query.token as string | undefined);
const hasToken = computed(() => Boolean(resetToken.value));

const loading = ref(false);
const emailSent = ref(false);

const email = ref('');
const password = ref('');
const confirmaPassword = ref('');
const isPassword = ref(true);

function getErrorMessage(error: unknown, fallback: string): string {
  if (isAxiosError(error)) {
    const message = error.response?.data?.message;
    if (Array.isArray(message)) return message[0];
    if (typeof message === 'string') return message;
  }
  return fallback;
}

async function requestPasswordReset() {
  loading.value = true;
  try {

    await api.post('auth/forgot-password', {
      email: email.value,
    });

    emailSent.value = true;
    $q.notify({
      type: 'positive',
      message: 'Link de recuperação enviado! Verifique seu e-mail.',
    });
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: getErrorMessage(error, 'Não foi possível enviar o e-mail de recuperação.'),
    });
  } finally {
    loading.value = false;
  }
}

async function resetPassword() {
  if (!resetToken.value) return;

  loading.value = true;
  try {
    await api.post('auth/reset-password', {
      token: resetToken.value,
      newPassword: password.value,
    });

    $q.notify({
      type: 'positive',
      message: 'Senha redefinida com sucesso! Faça login com suas novas credenciais!',
    });

    await router.push({ name: 'login' })
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: getErrorMessage(error, 'Link inválido ou expirado. Solicite um novo.'),
    });
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped lang="scss">
.link-underlined {
  text-decoration: underline;
  text-underline-offset: 3px;
}
</style>
