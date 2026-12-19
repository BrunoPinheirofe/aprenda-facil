# SRP e OCP sem over-engineering

Os princípios SOLID existem para tornar o código **mais fácil de mudar** — não para criar dezenas de interfaces desnecessárias.

## SRP — Single Responsibility Principle

> Um módulo deve ter **um único motivo para mudar** (geralmente um único ator ou regra de negócio coesa).

Sinais de violação:
- Uma classe/função mistura cálculo de domínio, formatação, persistência e envio de e-mail.
- Mudanças no formato de saída exigem editar o mesmo arquivo que calcula regras financeiras.

## OCP — Open/Closed Principle

> Entidades devem estar **abertas para extensão**, mas **fechadas para modificação**.

Sinais de violação:
- Cadeias crescentes de `if / else if` ou `switch` por tipo de cliente, frete ou pagamento.
- Toda nova regra obriga alterar e re-testar a mesma função central.

## Antídoto pragmático

Em TypeScript, use **interfaces pequenas + mapa de estratégias** (Strategy Pattern) ou funções puras injetáveis quando um ponto de variação já existe ou é altamente provável.
