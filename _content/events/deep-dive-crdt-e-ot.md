---
title: "Deep Dive - CRDT e OT: Colaboração sem Conflitos"
description: "Como duas pessoas editam o mesmo documento ao mesmo tempo, em réplicas diferentes, sem perder nada e sem conflitos? Neste deep dive, o Edward Ribeiro explica como CRDTs e Operational Transformation (OT) fazem as réplicas convergirem, compara as duas abordagens e mostra onde cada uma é usada em editores colaborativos e sistemas distribuídos reais."
date: "2026-12-07"
time: "20:00-21:30"
location: "Online via Zoom"
type: "online"
isLive: true
openSession: true
banner: "deep-dive-crdt-e-ot.png"
registrationLink: "{{discord-link}}"
speakers:
  - name: "Edward Ribeiro"
    link: "https://www.linkedin.com/in/edward-ribeiro-6530b82/"
tags:
  - "distributed-systems"
  - "databases"
  - "data-structures-algorithms"
---

Duas pessoas editam o mesmo parágrafo ao mesmo tempo, em réplicas diferentes, e as alterações chegam fora de ordem. Como garantir que todos terminem vendo exatamente o mesmo documento, sem travar ninguém e sem perder edições?

Neste deep dive, vamos entender as duas famílias de técnicas que resolvem esse problema:

- **Operational Transformation (OT)**: como as operações são transformadas para convergir, e por que isso exige um servidor central coordenando
- **CRDTs**: estruturas de dados que convergem por construção, sem coordenação
- **OT vs CRDTs**: trade-offs de cada abordagem e quando escolher uma ou outra
- **No mundo real**: onde cada uma é usada em editores colaborativos e bancos de dados distribuídos

O link da sala do Zoom será compartilhado no dia do evento na [comunidade]({{discord-link}}).

**Sobre o palestrante**

**Edward Ribeiro** é Senior Software Engineer, com passagem por Amazon e DataStax e experiência com grandes projetos open source. Hoje constrói sistemas em escala no Interlegis (Senado Federal).

LinkedIn: [linkedin.com/in/edward-ribeiro-6530b82](https://www.linkedin.com/in/edward-ribeiro-6530b82/)
