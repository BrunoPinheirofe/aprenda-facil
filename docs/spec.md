# Aprenda Fácil — Especificação do MVP

Plataforma local-first para estudo avançado de Engenharia de Software (começando por **TDD** e **SOLID**, evoluindo depois para Clean Architecture e DDD).

## 1. Decisões de Produto e Arquitetura

| Decisão | Escolha |
| --- | --- |
| Público-alvo | Uso pessoal primeiro (local-first), com arquitetura pronta para evoluir para deploy/público |
| Metodologia | Três pilares combinados: (1) Trilhas guiadas com cenários reais, (2) Base de conhecimento + revisão espaçada (flashcards/quizzes), (3) Laboratório de katas práticos |
| Linguagem de estudo | TypeScript / JavaScript |
| Stack | Next.js (App Router) + TypeScript + Tailwind CSS + Drizzle ORM + SQLite (`better-sqlite3`) |
| Execução de testes | Runner local no backend com Vitest (suporta múltiplos arquivos, imports reais e estrutura modular) |
| Avaliação sem IA | MVP determinístico: testes automatizados (Vitest) + checagens estáticas (TypeScript / ESLint / regras de arquitetura) |
| Armazenamento de conteúdo | Híbrido: conteúdo base versionado no repositório (`content/`) + notas e flashcards pessoais no SQLite via UI |
| Recorte do MVP (v1) | Foco exclusivo em **TDD** e **SOLID** (múltiplos katas curtos e práticos) |
| Fluxo do Kata | Editor guiado em ciclo **Red → Green → Refactor** (abas de código e teste, execução Vitest e checagens estáticas na fase Refactor) |

## 2. Estrutura de Diretórios Planejada

```text
aprenda-facil/
├── docs/
│   └── spec.md                 # Esta especificação
├── content/
│   ├── tracks/                 # Trilhas em MDX/JSON (ex.: tdd/, solid/)
│   ├── flashcards/             # Flashcards base em JSON
│   └── katas/                  # Pastas reais de katas (src/, tests/, kata.json, checks)
├── src/
│   ├── app/                    # Rotas Next.js App Router + API routes
│   │   ├── api/
│   │   │   ├── katas/run/      # Execução segura local do Vitest + static checks
│   │   │   ├── flashcards/     # Revisão espaçada (SM-2) e CRUD de cards pessoais
│   │   │   └── notes/          # Notas pessoais ligadas a lições/katas
│   │   ├── tracks/             # Trilhas guiadas (TDD, SOLID)
│   │   ├── katas/              # Laboratório Red → Green → Refactor
│   │   └── review/             # Fila de revisão espaçada e flashcards
│   ├── db/
│   │   ├── schema.ts           # Schema Drizzle (SQLite)
│   │   └── index.ts            # Conexão SQLite
│   ├── lib/
│   │   ├── content.ts          # Loader dos arquivos de content/
│   │   ├── sm2.ts              # Algoritmo de revisão espaçada (SM-2)
│   │   ├── tdd-runner.ts       # Execução de Vitest em diretório temporário isolado
│   │   └── static-checks.ts    # Checagens TypeScript / regras SOLID
│   └── components/             # UI (Editor, TestResults, FlashcardDeck, etc.)
└── data/                       # Arquivo aprenda-facil.db (gitignored)
```

## 3. Modelo de Dados (SQLite via Drizzle)

- `lesson_progress`: `id`, `trackId`, `lessonSlug`, `completedAt`
- `flashcards`: `id`, `source` (`base` | `user`), `externalId` (opcional), `trackId`, `front`, `back`, `tags`, `easeFactor`, `interval`, `repetitions`, `dueAt`, `createdAt`, `updatedAt`
- `review_logs`: `id`, `flashcardId`, `quality` (0–5), `reviewedAt`
- `notes`: `id`, `scope` (`lesson` | `kata` | `general`), `refId`, `title`, `content`, `updatedAt`
- `kata_attempts`: `id`, `kataId`, `phase` (`red` | `green` | `refactor`), `filesJson`, `lastResultJson`, `passedRed`, `passedGreen`, `passedRefactor`, `updatedAt`, `completedAt`

## 4. Ciclo Guiado Red → Green → Refactor

1. **Red**: Usuário escreve (ou ajusta) o teste. A etapa só avança quando o Vitest falha por asserção/comportamento esperado (não por erro de sintaxe inesperado).
2. **Green**: Usuário implementa o mínimo de código para fazer todos os testes passarem no Vitest.
3. **Refactor**: Código passa no Vitest **e** nas checagens estáticas configuradas para o kata (typecheck + regras ESLint/SOLID do exercício).

## 5. Conteúdo Inicial do MVP (TDD & SOLID)

- **Trilha TDD**
  - Lição: O ciclo Red → Green → Refactor e anatomia de um bom teste (AAA / Given-When-Then)
  - Katas: `fizz-buzz-tdd`, `string-calculator-tdd`
  - Flashcards base: 6 cards sobre ciclo TDD, testes unitários vs integração, dublês de teste
- **Trilha SOLID**
  - Lição: SRP & OCP na prática — identificando acoplamento e rigidez
  - Katas: `discount-calculator-ocp`, `order-service-srp`
  - Flashcards base: 6 cards sobre S, O, L, I, D e sinais de violação

## 6. Próximas Etapas (Pós-MVP)

- Adicionar trilhas de **Clean Architecture** (dependency rules via AST / dependency-cruiser) e **DDD** (Entities, Value Objects, Aggregates, Domain Events)
- Opcional: plugar revisão crítica com IA (local ou API) atrás de uma interface `ReviewProvider`
- Opcional: substituir o runner Vitest local por sandbox/WebContainer para deploy público
