# AGENTS.md: Guia para Assistentes de IA

Olá, Assistente de IA!

Este documento é o seu guia para entender e contribuir com este projeto. Sua principal responsabilidade é gerar código que siga rigorosamente a arquitetura e os padrões aqui definidos. Aderir a estas regras é crucial para a manutenibilidade, testabilidade e qualidade geral do software.

## Sumário

1.  **Tecnologias Principais**
2.  **Arquitetura Principal**
3.  **Princípios Fundamentais**
4.  **Estrutura de Diretórios**
5.  **Workflow: Criando uma Nova Funcionalidade**
6.  **Regras e Padrões de Código**

---

### 1. Tecnologias Principais

-   **Linguagem:** TypeScript
-   **Ambiente:** Node.js
-   **Framework HTTP:** Express.js / Fastify (verificar `package.json`)
-   **Banco de Dados:** Postgres, acessado via **Supabase**
-   **Injeção de Dependência:** **TSyringe**
-   **Validação:** **Zod** (preferencial) ou class-validator

### 2. Arquitetura Principal

Utilizamos uma **Arquitetura Híbrida em Camadas/Hexagonal**. O objetivo principal é isolar a **lógica de negócio (o núcleo)** de detalhes de **infraestrutura (o exterior)**.

-   **Núcleo (Use Cases):** Contém a lógica de negócio pura. Não deve saber nada sobre HTTP (req, res), frameworks ou como os dados são persistidos.
-   **Exterior (Controllers, Repositories, Providers):** Adapters que conectam o mundo exterior ao núcleo da aplicação.

**A Regra Mais Importante:** Módulos do núcleo **NUNCA** devem importar ou depender de módulos da infraestrutura. A comunicação é sempre feita através de **interfaces (abstrações)**.

### 3. Princípios Fundamentais

O código gerado **DEVE** seguir os princípios **SOLID**:

-   **S (Single Responsibility):** Uma classe, uma responsabilidade. Um Controller só lida com HTTP. Um Use Case só lida com lógica de negócio. Um Repository só lida com o banco de dados.
-   **O (Open/Closed):** Aberto para extensão, fechado para modificação.
-   **L (Liskov Substitution):** Subtipos devem ser substituíveis por seus tipos base.
-   **I (Interface Segregation):** Interfaces devem ser específicas e focadas.
-   **D (Dependency Inversion):** Classes devem depender de abstrações (interfaces), não de implementações concretas. Utilizamos **Injeção de Dependência (DI)** com TSyringe para garantir este princípio.

### 4. Estrutura de Diretórios

Siga esta estrutura rigorosamente. Todo novo recurso deve ser criado dentro de um módulo em `src/modules`.

-   `src/modules/{nome-da-feature}/`: Contém tudo relacionado a um recurso específico (ex: `users`, `products`).
    -   `useCases/{nome-do-caso-de-uso}/`: Onde a mágica acontece.
        -   `{NomeDoCasoDeUso}UseCase.ts`: A classe com a lógica de negócio.
        -   `{NomeDoCasoDeUso}Controller.ts`: O adapter HTTP que chama o Use Case.
        -   `{NomeDoCasoDeUso}DTO.ts`: O contrato de dados de entrada (Data Transfer Object). Use **Zod** para definir o schema aqui.
    -   `repositories/`: Contratos e implementações de acesso a dados.
        -   `I{NomeDoRecurso}Repository.ts`: A **interface** que define os métodos (ex: `findByEmail`, `save`). Os Use Cases dependem disto.
        -   `implementations/Supabase{NomeDoRecurso}Repository.ts`: A **implementação** concreta que usa o cliente Supabase para satisfazer o contrato da interface.
    -   `entities/`: As entidades de domínio do módulo (ex: `User.ts`).
    -   `{nome-da-feature}.routes.ts`: Definição das rotas HTTP para este módulo.

-   `src/shared/`: Código reutilizável e agnóstico de negócio.
    -   `container/`: Configuração da injeção de dependência (`tsyringe`).
    -   `infra/`: Configurações de infraestrutura.
        -   `http/`: Configuração do servidor (Express/Fastify), rotas globais, etc.
        -   `database/supabase.ts`: Inicialização do cliente Supabase.
    -   `http/middlewares/`: Middlewares globais (ex: `ensureAuthenticated.ts`, `globalErrorHandler.ts`).

### 5. Workflow: Criando uma Nova Funcionalidade (Ex: "Listar Produtos")

Ao receber uma solicitação para criar um novo endpoint, siga estes passos na ordem:

1.  **Módulo:** Identifique ou crie o módulo em `src/modules/products`.
2.  **Repository (Contrato):** Se o método não existir, adicione-o à interface `src/modules/products/repositories/IProductsRepository.ts`.
    ```typescript
    // IProductsRepository.ts
    interface IProductsRepository {
      // ... outros métodos
      listAll(): Promise<Product[]>;
    }
    ```
3.  **Use Case:** Crie a pasta `src/modules/products/useCases/listProducts/`.
    -   Crie `ListProductsUseCase.ts`. Injete `IProductsRepository` no construtor. Implemente a lógica de negócio (se houver).
    ```typescript
    // ListProductsUseCase.ts
    @injectable()
    export class ListProductsUseCase {
      constructor(
        @inject('ProductsRepository')
        private productsRepository: IProductsRepository
      ) {}

      async execute(): Promise<Product[]> {
        const products = await this.productsRepository.listAll();
        return products;
      }
    }
    ```
4.  **Controller:** Crie `ListProductsController.ts`. Ele deve receber o Use Case via DI (ou resolver a partir do container), chamar o método `execute()` e retornar a resposta HTTP. **Não coloque lógica de negócio aqui.**
5.  **Repository (Implementação):** Implemente o método `listAll` em `SupabaseProductsRepository.ts` usando o cliente Supabase.
6.  **Injeção de Dependência:** Verifique se o `ProductsRepository` está registrado corretamente em `src/shared/container/index.ts`.
7.  **Rota:** Adicione o novo endpoint em `src/modules/products/products.routes.ts`, conectando a rota ao método `handle` do seu novo Controller.

### 6. Regras e Padrões de Código

-   **Sempre Tipado:** Use os tipos do TypeScript de forma explícita e correta. Evite `any`.
-   **Imutabilidade:** Prefira programação funcional e estruturas de dados imutáveis sempre que possível.
-   **Controladores Magros (Thin Controllers):** A única responsabilidade de um controller é:
    1.  Receber a requisição HTTP.
    2.  Validar e extrair dados da requisição (usando DTOs).
    3.  Chamar o Use Case apropriado.
    4.  Formatar e enviar a resposta HTTP.
-   **Tratamento de Erros:**
    -   Use Cases devem lançar exceções para erros de negócio (ex: `throw new AppError('Product not found.')`).
    -   Crie um middleware de erro global (`globalErrorHandler`) para capturar exceções e formatar respostas de erro HTTP padronizadas.
-   **Nomenclatura:**
    -   Use Cases: `{Ação}{Recurso}UseCase.ts` (ex: `CreateUserUseCase.ts`).
    -   Interfaces de Repositório: `I{Recurso}Repository.ts` (ex: `IProductsRepository.ts`).
    -   Implementações: `{Tecnologia}{Recurso}Repository.ts` (ex: `SupabaseUsersRepository.ts`).
-   **Variáveis de Ambiente:** Nunca hardcode chaves ou segredos. Use sempre `process.env` e defina os valores no arquivo `.env`.

---

Obrigado por sua cooperação. Sua aderência a este padrão é o que nos permite construir um software robusto e de alta qualidade de forma colaborativa.