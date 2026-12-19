# O ciclo Red → Green → Refactor

TDD não é apenas uma técnica de teste — é uma técnica de **design de software** guiada por ciclos curtos de feedback.

## As 3 fases

1. **Red (vermelho)** — Escreva um teste que descreva o próximo comportamento esperado e confirme que ele **falha** pelo motivo certo (asserção, não erro de sintaxe).
2. **Green (verde)** — Escreva o **mínimo de código** necessário para fazer o teste passar. Resista à tentação de generalizar cedo demais.
3. **Refactor (refatorar)** — Com todos os testes verdes como rede de segurança, melhore a estrutura, nomes, coesão e remova duplicação.

## Anatomia de um bom teste (AAA)

- **Arrange (Dado)**: prepare os dados e dependências mínimas.
- **Act (Quando)**: execute o comportamento alvo.
- **Assert (Então)**: valide o resultado observável (não detalhes internos).

## Dica prática

Se um teste é difícil de escrever ou exige muitos mocks, isso geralmente indica **acoplamento excessivo** no design da unidade.
