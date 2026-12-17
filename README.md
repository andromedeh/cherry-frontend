# 🍒 Cherry Library — Frontend

Interface web minimalista  para gerenciamento de biblioteca pessoal, acompanhamento de leituras e organização de estantes personalizadas.

> **Status do projeto:** Frontend funcional com gerenciamento de estado local (Pinia + `localStorage`) e busca automática de livros via APIs públicas. Estruturado para integração futura com backend em NestJS.

## ✨ Funcionalidades

- **Autenticação & Perfil:** Telas de login e cadastro, edição de nome/email e upload de foto de avatar com pré-visualização.
- **Minha Biblioteca:** Catálogo com alternância entre visualização em **grade (cards)** e **lista detalhada**, avaliação por estrelas, progresso de leitura, tags de gênero e anotações pessoais.
- **Busca automática de livros:** Preenchimento automático de título, autor, sinopse, páginas e capa em alta resolução por título ou ISBN (integrando Apple Books BR, Google Books e BrasilAPI).
- **Estantes personalizadas:** Criação, edição e exclusão de listas personalizadas vinculadas aos livros da biblioteca principal.
- **Filtros inteligentes:** Pesquisa por título/autor e filtragem combinada por status de leitura, gênero literário e avaliação por estrelas.

## 🛠️ Tecnologias Utilizadas

- [Vue 3](https://vuejs.org/) (Composition API + `<script setup>`)
- [Quasar Framework v2](https://quasar.dev/) (Vite)
- [TypeScript](https://www.typescriptlang.org/)
- [Pinia](https://pinia.vuejs.org/) (Gerenciamento de estado)
- [Vue Router](https://router.vuejs.org/)

## 🚀 Como Executar Localmente

### Pré-requisitos
- [Node.js](https://nodejs.org/) (v18 ou superior)
- Quasar CLI (opcional): `npm install -g @quasar/cli`

### Passo a passo

1. **Clone o repositório e acesse a pasta do frontend:**
   ```bash
   git clone <url-do-seu-repositorio>
   cd cherry-library/cherry-frontend
   ```

2. **Instale as dependências:**
   ```bash
   npm install
   ```

3. **Inicie o servidor de desenvolvimento:**
   ```bash
   npx quasar dev
   ```
   A aplicação abrirá em `http://localhost:9000`.

## ✨ Próximos Passos

- [X] Conectar serviços e stores ao backend (**NestJS + Prisma ORM + PostgreSQL**)
- [X] Ativar o *navigation guard* de autenticação nas rotas privadas
- [X] Implementar fluxo de recuperação de senha
- [ ] Implementar criação e exportação de templates de estantes para publicação em redes sociais