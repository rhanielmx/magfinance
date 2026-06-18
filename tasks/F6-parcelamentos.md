# F6 — Parcelamentos

**Status:** concluída

## Dependências
- F1 (layout base)
- B6 (parcelamentos — API)

## Funcionalidades
- Cards de parcelamento com: descrição, valor total, parcelas pagas/restantes, barra de progresso
- Botão "Novo Parcelamento" abre modal
- Campo para backfill: "já foram pagas X parcelas" ao criar
- Ao clicar em "Detalhes", expande lista de parcelas individuais com status
- Botão "Pagar" na parcela

## Critérios de aceite
- [x] Cards listam todos os parcelamentos da API
- [x] Barra de progresso reflete proporção de parcelas pagas
- [x] Modal de criação com backfill (parcelas já pagas)
- [x] Ao expandir card, lista parcelas com data, valor, status
- [x] Botão "Pagar" na parcela (envia PATCH)
- [x] Visual consistente com protótipo Pencil

## Implementação
- `src/pages/Parcelamentos.tsx` — cards com expansão, barra de progresso dinâmica
- Modal com campo "Já foram pagas" para backfill
- Botão Pagar por parcela, status colorido (verde=pago, amarelo=atrasado, cinza=pendente)
