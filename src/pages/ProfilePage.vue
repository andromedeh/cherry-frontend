<template>
  <q-page
    class="q-pa-md q-pa-lg-xl"
    :class="{ 'flex flex-center': !user }"
    style="max-width: 1280px; margin: 32px auto"
  >
    <!-- Estado caso não haja usuário autenticado na authStore -->
    <div
      v-if="!user"
      class="cherry-card q-pa-xl flex flex-center column text-center"
      style="width: 100%; max-width: 440px"
    >
      <q-icon name="person_off" size="48px" color="secondary" class="q-mb-md" />
      <div class="font-serif text-h5 text-weight-bold text-dark q-mb-xs">
        Nenhum usuário conectado
      </div>
      <div class="text-body2 text-grey-7 q-mb-md" style="max-width: 300px">
        Faça login ou crie uma conta para visualizar e editar os seus dados.
      </div>
      <q-btn
        unelevated
        rounded
        color="primary"
        icon="login"
        label="Ir para Login"
        :to="{ name: 'login' }"
      />
    </div>

    <!-- Conteúdo do Perfil -->
    <template v-else>
      <!-- Cabeçalho -->
      <div class="q-mb-lg">
        <div class="font-serif text-h4 text-weight-bold text-dark">
          Meus Dados
        </div>
        <div class="text-body2 text-grey-7">
          Gerencie sua foto de perfil e informações de cadastro
        </div>
      </div>

      <!-- Card 1: Avatar e Dados Pessoais -->
      <q-card flat class="cherry-card q-pa-lg q-mb-lg">
        <q-form @submit.prevent="handleSaveProfile" class="column" style="gap: 24px">
          <!-- Seção de Foto de Avatar -->
          <div class="row items-center q-col-gutter-lg">
            <div class="col-auto">
              <q-avatar size="92px" class="bg-secondary text-white shadow-1">
                <img
                  v-if="form.avatarUrl"
                  :src="form.avatarUrl"
                  alt="Foto de perfil"
                  style="object-fit: cover"
                />
                <span v-else class="font-serif text-h4 text-weight-bold">
                  {{ userInitials }}
                </span>
              </q-avatar>
            </div>

            <div class="col">
              <div class="text-subtitle1 text-weight-bold text-dark">
                Foto de perfil
              </div>
              <div class="text-caption text-grey-7 q-mb-sm">
                JPG, PNG ou WebP (máx. 2 MB)
              </div>

              <div class="row items-center q-gutter-sm">
                <input
                  ref="fileInputRef"
                  type="file"
                  accept="image/png, image/jpeg, image/webp"
                  class="hidden"
                  @change="handleAvatarUpload"
                />

                <q-btn
                  outline
                  rounded
                  size="sm"
                  color="primary"
                  icon="photo_camera"
                  label="Escolher foto"
                  @click="triggerFileInput"
                />

                <q-btn
                  v-if="form.avatarUrl"
                  flat
                  rounded
                  size="sm"
                  color="negative"
                  icon="delete_outline"
                  label="Remover"
                  @click="removeAvatar"
                />
              </div>

              <div v-if="avatarError" class="text-caption text-negative q-mt-xs">
                {{ avatarError }}
              </div>
            </div>
          </div>

          <q-separator style="background: var(--cherry-border)" />

          <!-- Inputs de Cadastro -->
          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-6">
              <q-input
                v-model="form.name"
                outlined
                rounded
                label="Nome *"
                :rules="[(val) => !!val?.trim() || 'O nome é obrigatório']"
              >
                <template #prepend>
                  <q-icon name="person_outline" color="primary" />
                </template>
              </q-input>
            </div>

            <div class="col-12 col-sm-6">
              <q-input
                v-model="form.email"
                outlined
                rounded
                type="email"
                label="Email *"
                :rules="[(val) => !!val?.trim() || 'O email é obrigatório']"
              >
                <template #prepend>
                  <q-icon name="mail_outline" color="primary" />
                </template>
              </q-input>
            </div>
          </div>

          <!-- Botão Salvar -->
          <div class="row items-center justify-center q-pt-xs">
            <q-btn
              unelevated
              rounded
              type="submit"
              color="primary"
              label="Salvar Alterações"
              class="q-px-lg"
              :loading="savingProfile"
              :disable="!form.name.trim() || !form.email.trim()"
            />
          </div>
        </q-form>
      </q-card>

      <!-- Card 2: Alterar Senha -->
      <q-card flat class="cherry-card q-pa-lg q-mb-lg">
        <div class="font-serif text-h5 text-weight-bold text-dark q-mb-xs">
          Segurança
        </div>
        <div class="text-caption text-grey-7 q-mb-md">
          Atualize sua senha de acesso à biblioteca
        </div>

        <q-form @submit.prevent="handleChangePassword" class="column" style="gap: 16px">
          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-4">
              <q-input
                v-model="passwordForm.currentPassword"
                outlined
                rounded
                label="Senha atual"
                :type="showCurrentPwd ? 'text' : 'password'"
              >
                <template #append>
                  <q-icon
                    :name="showCurrentPwd ? 'visibility' : 'visibility_off'"
                    class="cursor-pointer text-grey-6"
                    @click="showCurrentPwd = !showCurrentPwd"
                  />
                </template>
              </q-input>
            </div>

            <div class="col-12 col-sm-4">
              <q-input
                v-model="passwordForm.newPassword"
                outlined
                rounded
                label="Nova senha"
                :type="showNewPwd ? 'text' : 'password'"
              >
                <template #append>
                  <q-icon
                    :name="showNewPwd ? 'visibility' : 'visibility_off'"
                    class="cursor-pointer text-grey-6"
                    @click="showNewPwd = !showNewPwd"
                  />
                </template>
              </q-input>
            </div>

            <div class="col-12 col-sm-4">
              <q-input
                v-model="passwordForm.confirmPassword"
                outlined
                rounded
                label="Confirmar nova senha"
                :type="showConfirmPwd ? 'text' : 'password'"
              >
                <template #append>
                  <q-icon
                    :name="showConfirmPwd  ? 'visibility' : 'visibility_off'"
                    class="cursor-pointer text-grey-6"
                    @click="showConfirmPwd  = !showConfirmPwd "
                  />
                </template>
              </q-input>
            </div>
          </div>

          <div class="row items-center justify-center q-pt-xs">
            <q-btn
              outline
              rounded
              type="submit"
              color="primary"
              label="Atualizar Senha"
              class="q-px-lg"
              :loading="savingPassword"
              :disable="
                !passwordForm.currentPassword ||
                !passwordForm.newPassword ||
                !passwordForm.confirmPassword
              "
            />
          </div>
        </q-form>
      </q-card>

      <!-- Encerrar Sessão -->
      <div class="row justify-end">
        <q-btn
          flat
          rounded
          color="negative"
          icon="logout"
          label="Sair da conta"
          @click="handleLogout"
        />
      </div>
    </template>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { storeToRefs } from 'pinia';
import { useQuasar } from 'quasar';
import { isAxiosError } from 'axios';
import { useAuthStore } from '@/stores/auth-store';
import { useBookStore } from '@/stores/book-store';
import { useShelfStore } from '@/stores/shelf-store';

const $q = useQuasar();
const router = useRouter();
const authStore = useAuthStore();
const bookStore = useBookStore();
const shelfStore = useShelfStore();
const { user } = storeToRefs(authStore);

const fileInputRef = ref<HTMLInputElement | null>(null);
const avatarError = ref('');
const savingProfile = ref(false);

const form = ref({
  name: '',
  email: '',
  avatarUrl: '',
});

function getErrorMessage(error: unknown, fallback: string): string {
  if (isAxiosError(error)) {
    if (error.response?.status === 409) {
      return 'Este e-mail já está em uso por outra conta.';
    }
    const message = error.response?.data?.message;
    if (Array.isArray(message)) return message[0];
    if (typeof message === 'string') return message;
  }
  return fallback;
}

onMounted(async () => {
  try {
    await authStore.fetchProfile();
  } catch {
    // Mantém os dados em cache caso haja falha temporária de rede
  }
});

watch(
  user,
  (currentUser) => {
    if (currentUser) {
      form.value = {
        name: currentUser.name,
        email: currentUser.email,
        avatarUrl: currentUser.avatarUrl ?? '',
      };
    }
  },
  { immediate: true },
);

const userInitials = computed(() => {
  const name = form.value.name.trim();
  return name ? name.charAt(0).toUpperCase() : 'C';
});

function triggerFileInput() {
  avatarError.value = '';
  fileInputRef.value?.click();
}

function handleAvatarUpload(event: Event) {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  if (!file) return;

  const maxBytes = 2 * 1024 * 1024;
  if (file.size > maxBytes) {
    avatarError.value = 'A imagem deve ter no máximo 2 MB.';
    target.value = '';
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    if (typeof reader.result === 'string') {
      form.value.avatarUrl = reader.result;
      avatarError.value = '';
    }
  };
  reader.readAsDataURL(file);
  target.value = '';
}

function removeAvatar() {
  form.value.avatarUrl = '';
  avatarError.value = '';
}

async function handleSaveProfile() {
  if (!form.value.name.trim() || !form.value.email.trim()) return;

  savingProfile.value = true;
  try {
    await authStore.updateProfile({
      name: form.value.name.trim(),
      email: form.value.email.trim(),
      avatarUrl: form.value.avatarUrl.trim() || null,
    });

    $q.notify({
      type: 'positive',
      message: 'Dados atualizados com sucesso!',
    });
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: getErrorMessage(error, 'Não foi possível salvar as alterações.'),
    });
  } finally {
    savingProfile.value = false;
  }
}

// Formulário de senha
const passwordForm = ref({
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
});
const showCurrentPwd = ref(false);
const showNewPwd = ref(false);
const showConfirmPwd = ref(false);
const savingPassword = ref(false);

async function handleChangePassword() {
  if (passwordForm.value.newPassword !== passwordForm.value.confirmPassword) {
    $q.notify({
      type: 'negative',
      message: 'A nova senha e a confirmação não coincidem.',
    });
    return;
  }

  if (passwordForm.value.newPassword.length < 6) {
    $q.notify({
      type: 'negative',
      message: 'A nova senha deve ter pelo menos 6 caracteres.',
    });
    return;
  }

  savingPassword.value = true;
  try {
    await authStore.changePassword({
      currentPassword: passwordForm.value.currentPassword,
      newPassword: passwordForm.value.newPassword,
    });

    passwordForm.value = {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    };

    $q.notify({
      type: 'positive',
      message: 'Senha atualizada com sucesso!',
    });
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: getErrorMessage(error, 'Senha atual incorreta ou erro ao atualizar.'),
    });
  } finally {
    savingPassword.value = false;
  }
}

async function handleLogout() {
  authStore.logout();
  bookStore.books = [];
  shelfStore.shelves = [];
  await router.push({ name: 'login' });
}
</script>
