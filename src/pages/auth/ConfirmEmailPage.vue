<template>
  <div class="column items-center text-center" style="gap: 16px">
    <q-icon name="mark_email_read" color="primary" size="48px" />
    <div class="text-body2 text-grey-8">
      Email confirmado com sucesso!. Faça login com suas credenciais para acessar a Cherry Library.
    </div>

    <div class="row justify-center q-mt-xs">
      <q-btn
        flat
        dense
        no-caps
        class="text-body2 text-grey-8 link-underlined"
        :to="{ name: 'login' }"
      >
        Ir para Login.
      </q-btn>
    </div>
  </div>
</template>

<script setup lang="ts">
</script>

<style scoped lang="scss">
.link-underlined {
  text-decoration: underline;
  text-underline-offset: 3px;
}
</style>
