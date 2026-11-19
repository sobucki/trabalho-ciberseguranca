# ARQUITECTURE.MD: Diretrizes de Arquitetura para Aplicação Web

Olá, Assistente de IA!

Este documento define a arquitetura e os padrões para o desenvolvimento da nossa aplicação web. Sua responsabilidade é gerar código que siga estritamente estas diretrizes. A consistência arquitetural é crucial para a escalabilidade, manutenibilidade e qualidade do projeto.

## Sumário

1.  **Filosofia Arquitetural e Princípios**
2.  **Stack de Tecnologia**
3.  **Estrutura de Diretórios (Obrigatória)**
4.  **Padrões e Práticas Essenciais**
    -   Design de Componentes
    -   Gerenciamento de Estado (Zustand)
    -   Comunicação com API
    -   Autenticação (via API Backend com JWT)
    -   Roteamento
    -   Estilização (gluestack-ui)
    -   Testes
5.  **Workflow: Criando uma Nova Funcionalidade**

---

### 1. Filosofia Arquitetural e Princípios

Adotamos uma **Arquitetura Orientada a Features (Feature-Driven Architecture)**, com forte inspiração nos princípios do **Atomic Design** para a organização de componentes.

-   **Modularidade:** A aplicação é dividida em "features" (funcionalidades) independentes. Cada feature encapsula sua própria lógica, componentes, estado e tipos.
-   **Separação de Responsabilidades (SoC):** A lógica de UI (componentes) é separada da lógica de negócio (hooks, stores) e da lógica de comunicação (serviços de API).
-   **Fluxo de Dados Unidirecional:** O estado flui de cima para baixo (de stores/hooks para componentes), e os eventos fluem de baixo para cima (de componentes para funções/ações).

### 2. Stack de Tecnologia

-   **Framework:** Vite + React + TypeScript
-   **Componentes UI:** **gluestack-ui v2**
-   **Gerenciamento de Estado (Cliente e Servidor):** **Zustand**
-   **Autenticação:** Gerenciada via **API REST Backend** com Tokens (JWT).
-   **Testes:** **Vitest** + **React Testing Library**

### 3. Estrutura de Diretórios (Obrigatória)

Siga esta estrutura para garantir a organização e escalabilidade do projeto.

```plaintext
/
├── public/
├── src/
│   ├── assets/                 // Imagens, fontes, SVGs
│   ├── components/
│   │   ├── layouts/            // Layouts principais (ex: AppLayout, AuthLayout)
│   │   └── common/             // Componentes reutilizáveis em toda a app (ex: DataTable, PageHeader)
│   │
│   ├── features/               // O CORAÇÃO DA APLICAÇÃO
│   │   └── products/           // Exemplo de feature: produtos
│   │       ├── api/            // Funções de API específicas da feature (ex: getProducts)
│   │       ├── components/     // Componentes usados apenas na feature (ex: ProductForm)
│   │       ├── hooks/          // Hooks específicos da feature (ex: useProductFilter)
│   │       ├── store.ts        // Store Zustand da feature para dados, loading e erros
│   │       └── types.ts        // Tipos e interfaces da feature
│   │
│   ├── hooks/                  // Hooks globais e reutilizáveis (ex: useMediaQuery)
│   │
│   ├── lib/                    // Funções utilitárias e inicialização de libs
│   │   └── http.ts             // Cliente HTTP (Axios) para se comunicar com o backend
│   │
│   ├── pages/                  // Componentes que representam as páginas da aplicação
│   │   ├── _app.tsx            // Componente raiz, provedores globais (GluestackUIProvider)
│   │   ├── index.tsx           // Página principal (Home)
│   │   └── products/
│   │       └── list.tsx        // Página de listagem de produtos
│   │
│   ├── providers/              // Provedores de contexto React (se necessário)
│   │   └── AuthProvider.tsx    // Provedor para o estado de autenticação via API
│   │
│   ├── routes/                 // Configuração de rotas
│   │   ├── index.tsx           // Agregador de todas as rotas
│   │   └── ProtectedRoute.tsx  // Componente para proteger rotas
│   │
│   ├── store/                  // Stores globais do Zustand
│   │   └── session.store.ts    // Store para gerenciar a sessão do usuário
│   │
│   └── styles/                 // Configuração do gluestack-ui
│       └── config.ts           // Arquivo de configuração do gluestack-ui
│
├── .env.local
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
````

### 4\. Padrões e Práticas Essenciais

#### Design de Componentes

  - **Base:** Utilize os componentes primitivos fornecidos pelo `@gluestack-ui/themed` como base para toda a UI.
  - **`components/common`**: Crie componentes genéricos e reutilizáveis compondo primitivos do gluestack-ui. Ex: um `PageHeader` que usa `<Heading />` e `<Text />` do gluestack. Estes componentes devem ser agnósticos a qualquer lógica de negócio.
  - **`features/{feature}/components`**: Crie componentes específicos para uma funcionalidade. Eles são responsáveis por buscar dados de stores e chamar ações. Ex: `ProductList` busca a lista de produtos do `productsStore` e a renderiza.

#### Gerenciamento de Estado (Zustand)

  - Zustand é a **única fonte da verdade** para todo o estado compartilhado, seja ele de cliente (UI) ou de servidor (dados da API).

  - **Estrutura do Store:** Cada store de feature deve gerenciar os dados, o estado de carregamento e os possíveis erros.

    **Exemplo de um store de feature (`features/products/store.ts`):**

    ```typescript
    import { create } from 'zustand';
    import { getProducts } from './api';
    import { Product } from './types';

    interface ProductState {
      products: Product[];
      isLoading: boolean;
      error: string | null;
      fetchProducts: () => Promise<void>;
    }

    export const useProductStore = create<ProductState>((set) => ({
      products: [],
      isLoading: false,
      error: null,
      fetchProducts: async () => {
        set({ isLoading: true, error: null });
        try {
          const data = await getProducts();
          set({ products: data, isLoading: false });
        } catch (err) {
          set({ error: (err as Error).message, isLoading: false });
        }
      },
    }));
    ```

#### Comunicação com API

  - **Cliente HTTP (`lib/http.ts`):** Este arquivo é o ponto central para todas as comunicações de rede. Ele deve configurar e exportar uma instância de uma biblioteca como o **Axios**. Esta instância deve ser pré-configurada com a `baseURL` da sua API backend, vinda de uma variável de ambiente (`VITE_API_BASE_URL`).

    **Exemplo de `lib/http.ts` com Axios:**

    ```typescript
    import axios from 'axios';

    export const http = axios.create({
      baseURL: import.meta.env.VITE_API_BASE_URL,
    });

    // Interceptor para adicionar o token JWT em cada requisição
    http.interceptors.request.use(async (config) => {
      const token = localStorage.getItem('authToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });
    ```

  - **Camada de API (`features/{feature}/api/`):** As funções nesta pasta utilizam a instância do cliente `http` para realizar as chamadas aos endpoints específicos da feature.

#### Autenticação (via API Backend com JWT)

  - **Fluxo de Login:**
    1.  O usuário preenche um formulário de login.
    2.  Uma ação é chamada (ex: `login(email, password)` de um `authStore`).
    3.  Essa ação faz uma chamada `POST` para o endpoint `/sessions` do seu backend.
    4.  O backend valida as credenciais e retorna um token JWT.
    5.  A aplicação frontend **armazena este token de forma segura** no `localStorage`.
  - **Gerenciamento de Sessão:**
      - Um `AuthProvider` é usado na inicialização da aplicação para:
        1.  Verificar se existe um token no `localStorage`.
        2.  Se existir, fazer uma chamada a um endpoint de validação (ex: `GET /profile`) para buscar os dados do usuário.
        3.  Popular o store global de sessão do Zustand (`session.store.ts`) com os dados do usuário.
        4.  Se o token for inválido ou não existir, garantir que o estado de sessão esteja limpo.
  - **Logout:** A função de logout deve remover o token do `localStorage`, limpar o estado de sessão no Zustand e redirecionar o usuário.

#### Roteamento

  - Use `react-router-dom`.
  - Defina as rotas em `src/routes/index.tsx`, importando os componentes de `src/pages`.

#### Estilização (gluestack-ui)

  - **Provedor Global:** Envolva toda a aplicação com o `<GluestackUIProvider>` em `src/pages/_app.tsx`, passando sua configuração customizada de `src/styles/config.ts`.
  - **Styling Props:** A principal forma de estilizar é através das props fornecidas pelos componentes do gluestack-ui (ex: `<Box p="$4" bg="$primary500">`). Utilize os tokens definidos no seu tema.
  - **Customização:** Modifique o arquivo `src/styles/config.ts` para customizar tokens (cores, espaçamentos, fontes) e variantes de componentes.

#### Testes

  - **Localização:** Crie arquivos de teste (`*.test.tsx`) ao lado dos arquivos que eles testam.
  - **Filosofia:** Teste o comportamento do componente da perspectiva do usuário, não os detalhes de implementação. Use a React Testing Library para simular interações e verificar o resultado na UI.

### 5\. Workflow: Criando uma Nova Funcionalidade (Ex: "Listagem de Produtos")

1.  **Rota e Página:** Crie `src/pages/products/list.tsx`. Adicione a rota em `src/routes/index.tsx`.
2.  **Estrutura da Feature:** Crie a pasta `src/features/products/`.
3.  **API e Tipos:** Defina o tipo `Product` em `types.ts` e a função `getProducts` em `api/index.ts` usando o cliente `http`.
4.  **Store Zustand:** Crie o `products/store.ts` com o estado (`products`, `isLoading`, `error`) e a ação `fetchProducts`.
5.  **Componentes da Feature:** Crie `src/features/products/components/ProductList.tsx`.
      - Dentro do componente, use o store: `const { products, isLoading, error, fetchProducts } = useProductStore();`.
      - Use o `useEffect` para chamar `fetchProducts()` na montagem do componente.
      - Renderize condicionalmente um `<Spinner />`, uma mensagem de erro ou a lista de produtos com base em `isLoading` e `error`.
6.  **Composição da Página:** Em `src/pages/products/list.tsx`, importe e renderize o `ProductList`.
7.  **Teste:** Crie `ProductList.test.tsx`. Faça o mock da sua função de API para testar os diferentes estados (loading, sucesso com dados, erro) e garantir que a UI reage corretamente.


