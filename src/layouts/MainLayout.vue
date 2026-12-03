<template>
  <q-layout view="lHh Lpr lFf">
    <!-- Barra superior visível apenas em telas pequenas -->
    <q-header class="bg-transparent text-dark lt-md" style="border-bottom: 1px solid var(--cherry-border)">
      <q-toolbar class="bg-white">
        <q-btn flat dense round icon="menu" color="primary" @click="leftDrawerOpen = !leftDrawerOpen" />
        <q-toolbar-title class="font-serif text-h5 text-weight-bold text-primary">
          Cherry Library
        </q-toolbar-title>
      </q-toolbar>
    </q-header>

    <!-- Menu Lateral (Drawer) -->
    <q-drawer
      v-model="leftDrawerOpen"
      show-if-above
      :width="260"
      class="cherry-drawer"
    >
      <div class="column justify-between full-height full-width q-pa-md no-wrap" style="overflow-x: hidden">
        <div>
          <div class="row items-center justify-center q-mb-md">
            <q-img
              src="@/assets/icon.png"
              alt="Cherry Library Logo"
              style="width: 60%; height: auto;"
            />
          </div>

          <!-- Mini Perfil do Usuário -->
          <div
            class="row items-center q-pa-sm q-mb-md cursor-pointer rounded-borders"
            style="border: 1px solid var(--cherry-border); border-radius: 12px;"
            @click="$router.push({ name: 'profile' })"
          >
            <q-avatar size="40px" class="q-mr-sm bg-secondary text-white">
              <img v-if="user.avatarUrl" :src="user.avatarUrl" alt="Avatar" />
              <span v-else class="text-weight-bold">{{ userInitials }}</span>
            </q-avatar>
            <div class="col ellipsis">
              <div class="text-subtitle2 text-weight-medium ellipsis">{{ user.name }}</div>
              <div class="text-caption text-grey-6 ellipsis">Ver meus dados</div>
            </div>
          </div>

          <!-- Navegação Principal -->
          <q-list class="q-gutter-y-xs">
            <q-item
              clickable
              v-ripple
              :to="{ name: 'library' }"
              exact
              active-class="cherry-nav-active"
              class="rounded-borders"
            >
              <q-item-section avatar style="min-width: 36px;">
                <q-icon name="local_library" size="20px" />
              </q-item-section>
              <q-item-section>Minha Biblioteca</q-item-section>
            </q-item>

            <q-item
              clickable
              v-ripple
              :to="{ name: 'profile' }"
              active-class="cherry-nav-active"
              class="rounded-borders"
            >
              <q-item-section avatar style="min-width: 36px;">
                <q-icon name="person_outline" size="20px" />
              </q-item-section>
              <q-item-section>Meus Dados</q-item-section>
            </q-item>
          </q-list>

          <q-separator class="q-my-md" style="background: var(--cherry-border)" />

          <!-- Seção de Estantes (Listas) -->
          <div class="row items-center justify-between q-px-sm q-mb-xs">
            <span class="text-caption text-weight-bold text-uppercase text-grey-7" style="letter-spacing: 0.06em;">
              Minhas Estantes
            </span>
            <q-btn
              flat
              round
              dense
              size="sm"
              icon="add"
              color="primary"
              @click="openCreateShelfModal"
            >
              <q-tooltip>Nova estante</q-tooltip>
            </q-btn>
          </div>

          <q-list class="q-gutter-y-xs">
            <q-item
              v-for="shelf in shelves"
              :key="shelf.id"
              clickable
              v-ripple
              :to="{ name: 'shelf', params: { id: shelf.id } }"
              active-class="cherry-nav-active"
              class="rounded-borders"
            >
              <q-item-section avatar style="min-width: 36px;">
                <q-icon name="bookmark_border" size="19px" />
              </q-item-section>
              <q-item-section class="ellipsis">{{ shelf.name }}</q-item-section>
              <q-item-section side>
                <q-badge color="secondary" text-color="dark" rounded :label="shelf.count" class="flex-center" style="width: 25px; height: 25px;" />
              </q-item-section>
            </q-item>

            <div v-if="shelves.length === 0" class="text-caption text-grey-6 q-px-sm q-py-xs">
              Nenhuma estante criada ainda.
            </div>
          </q-list>
        </div>

        <div>
          <q-separator class="q-mb-sm" style="background: var(--cherry-border)" />
          <q-item clickable v-ripple class="rounded-borders text-grey-7" @click="handleLogout">
            <q-item-section avatar style="min-width: 36px;">
              <q-icon name="logout" size="20px" />
            </q-item-section>
            <q-item-section>Sair da conta</q-item-section>
          </q-item>
        </div>
      </div>
    </q-drawer>

    <!-- Área onde as páginas (LibraryPage, ShelfPage, ProfilePage) são renderizadas -->
    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();
const leftDrawerOpen = ref(false);

// Dados mockados temporários
const user = ref({
  name: 'Andreina',
  avatarUrl: '',
});

const shelves = ref([
  { id: '1', name: 'Favoritos da Vida', count: 4 },
  { id: '2', name: 'Romances de Época', count: 7 },
  { id: '3', name: 'Meta 2026', count: 12 },
]);

const userInitials = computed(() => {
  return user.value.name ? user.value.name.charAt(0).toUpperCase() : 'C';
});

function openCreateShelfModal() {
  console.log('Abrir modal de criar estante');
}

function handleLogout() {
  void router.push({ name: 'login' });
}
</script>
