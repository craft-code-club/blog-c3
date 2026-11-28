---
title: "Book Club DDIA: Capítulo 8. Transações - Parte 3"
description: "Terceiro encontro sobre o Capítulo 8, 'Transações'. Vamos fechar o capítulo com transações distribuídas: two-phase commit, falha do coordenador, XA, as transações internas dos bancos NewSQL e exactly-once com idempotência, além da tabela final de anomalias por nível de isolamento."
date: "2026-11-30"
time: "20:00-21:30"
location: "Online via Zoom"
type: "online"
isLive: true
openSession: true
youtubeTitle: "Clube do Livro DDIA: Capítulo 8 - Transações - Parte 3"
banner: "book-club-ddia.png"
registrationLink: "{{discord-link}}"
tags:
  - "book-club"
  - "ddia"
---

Terceiro e último encontro sobre o Capítulo 8, "Transações". Depois da serializabilidade, vamos ver como manter o "tudo ou nada" quando a transação envolve vários nós.

## O que vamos discutir

- **Transações distribuídas e two-phase commit:**
  - *O problema do commit atômico:* por que mandar commit para todos os nós não basta.
  - *Um sistema de promessas:* prepare, voto "sim", commit point e retries até dar certo.
  - *Falha do coordenador:* transações "in doubt", locks presos e por que o three-phase commit não resolve na prática.
- **Transações entre sistemas diferentes:** XA, locks presos enquanto a transação está em dúvida, heuristic decisions e os problemas do XA, comparados às transações distribuídas internas de bancos como CockroachDB, Spanner e FoundationDB.
- **Exactly-once revisitado e resumo do capítulo:** como uma tabela de IDs de mensagens processadas dá idempotência sem transação distribuída, e a tabela final de anomalias por nível de isolamento.
