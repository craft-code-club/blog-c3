# Eventos: configuração

Este documento explica como configurar eventos em `_content/events/*.md` e como esses dados sao usados no site e no bot do Discord.

## Frontmatter

Campos suportados hoje:

- `title` (string): titulo do evento.
- `description` (string): descricao curta exibida no site e usada no SEO.
- `date` (string): data no formato `YYYY-MM-DD`.
- `time` (string): faixa de horario no formato `HH:mm-HH:mm`.
- `location` (string): local exibido no card e nos detalhes.
- `type` (string): tipo do evento (exemplo: `online`, `hybrid`).
- `banner` (string, opcional): nome da imagem do evento.
- `image` (string, opcional): imagem do preview do link, no lugar do `banner`. Ver [og-images.md](og-images.md).
- `registrationLink` (string, opcional): link de inscricao/participacao.
- `recordingLink` (string, opcional): link da gravação ou live do evento.
- `postLink` (string, opcional): link de artigo relacionado.
- `excalidrawLink` (string, opcional): link do quadro Excalidraw relacionado ao evento.
- `speakers` (lista, opcional): palestrantes. Cada item e so o nome (`"Jane Doe"`) ou `{ name, link }`. Com `link` (URL `http` ou `https`), o nome vira link na pagina do evento e abre em nova aba. Um item invalido, como `link` sem `https://`, quebra o build com o nome do arquivo na mensagem.
- `tags` (string[], opcional): tags do evento.
- `isLive` (boolean, opcional): campo extra (nao usado pelo site hoje); usado por automacoes externas (ex.: bot do Discord).
- `youtubeTitle` (string, opcional): campo extra (nao usado pelo site hoje); usado por automacoes externas (ex.: bot do Discord).
- `sessionLink` (string, opcional): campo extra (nao usado pelo site hoje); usado por automacoes externas (ex.: bot do Discord).
- `openSession` (boolean, opcional): campo extra (nao usado pelo site hoje); usado por automacoes externas (ex.: bot do Discord). Quando `true`, indica que a sessao esta aberta a todos os participantes — o `sessionLink` sera publicado publicamente nas notificacoes do Discord para que qualquer pessoa possa entrar no palco/meeting/session. Quando omitido ou `false`, o `sessionLink` nao e publicado nas notificacoes (uso restrito a moderadores).

Tags encontradas hoje em `_content/events/*.md`:

- `book-club`
- `ddia`

## Corpo do arquivo (conteudo em Markdown)

O corpo do arquivo, depois do frontmatter, e opcional.

- Com corpo: o Markdown vira o conteudo da pagina de detalhe, no lugar da `description`. A renderizacao e a mesma dos posts (GFM, ids nos titulos, destaque de codigo).
- Sem corpo: a pagina de detalhe mostra a `description`. Um corpo que nao gera HTML, como o comentario de Markdown `[//]: # (rascunho)`, conta como sem corpo. Ja um comentario HTML (`<!-- -->`) conta como corpo e deixa o detalhe em branco, entao use a forma do Markdown para anotacoes.
- A `description` continua sendo usada na listagem (cards), na meta description (SEO) e no convite de calendario, com ou sem corpo.
- O token `{{discord-link}}` tambem funciona no corpo.
- O titulo do evento ja aparece como `h1` na pagina; nao use `#` no corpo.

```markdown
---
title: "..."
description: "Resumo curto para a listagem e o SEO."
# ...demais campos
---

Texto completo do evento, com **destaques**, listas e links.

- Topico 1
- Topico 2
```

## Website

### Slug (nome do arquivo)

O slug e o nome do arquivo Markdown sem `.md`.

Formato recomendado:

```text
<contexto>-<titulo-do-evento>
```

Padroes usados no projeto:

- Algoritmos e Estruturas de Dados: `dsa-<titulo>.md`
- Clube do Livro de System Design: `book-sd-<titulo>.md`
- Clube do Livro DDIA: `book-club-ddia-chapter-<numero>.md`
- Lives: `live-<titulo>.md`
- Outros: `<titulo>.md`

- Deep dives: `deep-dive-<titulo>.md`
- Roundtables: `roundtable-<titulo>.md`

Regras do nome:

- Url-friendly: so minusculas, numeros e hifens, sem acentos, espacos ou `_` (o nome vira a URL publica).
- Eventos da mesma familia comecam pelo mesmo prefixo (ex.: `book-club-ddia-chapter-1`, `book-club-ddia-chapter-6`, `book-club-ddia-chapter-7-part1`) e seguem os mesmos campos e valores habituais.
- A skill `events-creator` valida tudo isto: `node .claude/skills/events-creator/scripts/lint-event.mjs _content/events/<slug>.md`.

Exemplo real:

- `book-club-ddia-chapter-2-part1.md`

Como e usado:

- Rota publica: `/events/<slug>`

### Card List

Comportamento do card na listagem

- Sempre mostra `title`, `description`, `date`, `time`, `location`, `type`.
- `tags` renderiza como chips (`span`), nao como botao/link.
- `speakers` aparece como lista somente quando existe.

#### Evento passado

- Mostra botao `Ver Detalhes`.
- Mostra `Assistir Gravacao` somente quando `recordingLink` existe.

#### Evento hoje

- Mostra `Participar Agora` apontando para `registrationLink`.
- Mostra `Entrar no Discord`.

#### Evento futuro

- Se `registrationLink` contem `youtube.com/watch?v=`: mostra `Agendar Lembrete` + `Entrar no Discord`.
- Caso contrario: mostra `Adicionar ao Calendario` + `Entrar no Discord`.

### Card Details

Comportamento da pagina de detalhe

- Mostra `title`, `date`, `time`, `location`, `type`.
- Mostra o corpo do Markdown quando existe; senao, a `description` (ver [Corpo do arquivo](#corpo-do-arquivo-conteudo-em-markdown)).
- `banner` so aparece quando existe. Quando existe, tambem e a imagem do preview do link (`og:image` e `twitter:image`, com card `summary_large_image`).
- `speakers` so aparece quando existe. O nome do palestrante com `link` vira link, que abre em nova aba.
- `tags` renderiza como chips (`span`).

#### Evento passado

- Mostra `Assistir Gravacao` quando `recordingLink` existe.
- Mostra `Ler Artigo` quando `postLink` existe.
- Mostra `Abrir Excalidraw` quando `excalidrawLink` existe; o link abre em nova aba.

#### Evento hoje

- Com `registrationLink`: mostra `Participar Agora`.
- Sem `registrationLink`: fallback para `Participar via Discord`.
- Sempre mostra `Entrar no Discord`.

#### Evento futuro

- Mostra `Adicionar ao Calendario` + `Entrar no Discord`.

## API

### `GET /api/events/future`

Retorna os proximos eventos como um array JSON, ordenados por data/hora de inicio (crescente).

**Geracao:** a rota e gerada estaticamente em tempo de build (`force-static`). A janela de corte usa `Date.now() - 12h` no momento do build, de modo que eventos que acabaram de comecar ainda sao incluidos caso o build tenha ocorrido pouco antes do inicio.

**Transformacoes aplicadas na resposta:**

- `banner` e `registrationLink` sao reescritos para URLs absolutas via `absoluteUrl()`.
- `speakers` sai so com os nomes (`string[]`), mesmo quando o frontmatter usa `{ name, link }`.

**Exemplo de requisicao:**

```
GET /api/events/future
```

**Exemplo de resposta:**

```json
[
  {
    "id": "book-club-ddia-chapter-4",
    "title": "Clube do Livro DDIA — Capitulo 4",
    "description": "Discussao sobre codificacao e evolucao de schemas.",
    "date": "2026-08-24",
    "time": "20:00-21:30",
    "location": "Online via Zoom",
    "type": "online",
    "banner": "https://craftcodeclub.io/_next/image?url=book-club-ddia.png",
    "registrationLink": "https://discord.gg/...",
    "recordingLink": "https://www.youtube.com/watch?v=abc123",
    "postLink": "https://craftcodeclub.io/blog/ddia-chapter-4",
    "excalidrawLink": "https://app.excalidraw.com/l/abc123",
    "speakers": ["Jane Doe", "John Smith"],
    "tags": ["book-club", "ddia"]
  }
]
```

### Propriedades do objeto `Event`

| Campo | Tipo | Obrigatorio | Descricao |
|---|---|---|---|
| `id` | `string` | sim | Slug do evento (nome do arquivo sem `.md`) |
| `title` | `string` | sim | Titulo do evento |
| `description` | `string` | sim | Descricao curta exibida no site e usada no SEO |
| `date` | `string` | sim | Data no formato `YYYY-MM-DD` |
| `time` | `string` | sim | Faixa horaria no formato `HH:mm-HH:mm` (fuso BR, UTC-03:00) |
| `location` | `string` | sim | Local do evento |
| `type` | `string` | sim | Tipo do evento (ex.: `online`, `hybrid`) |
| `banner` | `string` | nao | URL absoluta da imagem do banner |
| `registrationLink` | `string` | nao | URL absoluta do link de inscricao/participacao |
| `recordingLink` | `string` | nao | URL da gravacao ou live do evento |
| `postLink` | `string` | nao | URL de artigo relacionado ao evento |
| `excalidrawLink` | `string` | nao | URL do quadro Excalidraw relacionado ao evento |
| `speakers` | `string[]` | nao | Nomes dos palestrantes (sem o `link`) |
| `tags` | `string[]` | nao | Tags do evento |

> Os campos exclusivos de automacoes externas (`isLive`, `youtubeTitle`, `sessionLink`, `openSession`) **nao fazem parte da interface `Event`** e **nao sao retornados pela API**.
>
> O corpo do Markdown tambem nao e retornado pela API: ele so existe na pagina de detalhe.

## Discord Bot

Os eventos tambem sao processados por um bot do Discord (fora deste repositorio).

### YouTube event scheduling

Agendamento de live no YouTube

- So agenda YouTube quando:
  - `isLive: true`
  - `recordingLink` vazio no frontmatter
  - `recording_link` vazio no registro existente do bot
- Se criar com sucesso, salva a URL `https://www.youtube.com/watch?v=<id>` em `recording_link`.
- Usa `youtubeTitle` quando preenchido; fallback para `title`.
- Faz upload de thumbnail usando `banner` quando disponivel.

### Discord chat notification

Notificacoes no canal de eventos

- Janela de lembretes: 1 semana, 3 dias, 1 dia e 1 hora antes.
- O embed inclui horarios em BR/CA/PT
- Link de participacao no embed segue fallback:
  - quando `sessionLink` existe **e** `openSession: true`, publica o link de participacao em tempo real (exemplo: Zoom, Google Meet) — acessivel a todos
  - quando `sessionLink` existe **e** `openSession` e omitido ou `false`, o link nao e publicado na notificacao (acesso restrito a moderadores)
  - quando `recordingLink` existe, mostra o link da live (exemplo: YouTube)
  - Mostra sempre o link de detalhes do evento no site (`https://craftcodeclub.io/events/<slug>`)

### Discord event scheduling

Agendamento de evento no Discord

- Processa apenas eventos futuros.
- Cria evento agendado no Discord
- Se a data/hora mudou, remove o evento antigo no Discord e cria outro.
- Local do evento no Discord segue fallback:
  - Se `sessionLink` existe, mostra o link de participacao em tempo real (exemplo: Zoom, Google Meet)
  - Senao se `recordingLink` existe, mostra o link da live (exemplo: YouTube)
  - senao link de detalhes do evento no site
