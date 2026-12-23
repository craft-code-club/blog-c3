# Craft & Code Club Blog

Este é o repositório do blog da comunidade Craft & Code Club, uma comunidade dedicada ao artesanato de software, onde compartilhamos conhecimento sobre Algoritmos, Estruturas de Dados, System Design, Engenharia de Software Moderna, Domain-Driven Design, Clean Architecture e outros tópicos avançados de desenvolvimento de software.

## 🌟 Sobre a Comunidade

O Craft & Code Club é uma comunidade de desenvolvedores apaixonados por qualidade de código e boas práticas de desenvolvimento. Nosso objetivo é compartilhar conhecimento e experiências através de:

- 📝 Artigos técnicos no blog
- 🎥 Conteúdo no YouTube
- 💬 Discussões no Discord
- 🤝 Eventos e encontros
- 📖 Clube do Livro

## :rocket: Faça parte da Comunidade

Link para participar no Discord: \
https://craftcodeclub.io/join

## 📋 Usando este Template

Este blog foi desenvolvido como um template open source, e você está convidado a usá-lo! Se você tem uma comunidade de tecnologia ou quer criar seu blog pessoal, sinta-se à vontade para fazer um fork e adaptar às suas necessidades.

### Como Usar

1. Faça um fork deste repositório
2. Personalize como quiser
3. Os posts eventos são escritos em Markdown e ficam na pasta `_content/`

## 🛠 Tecnologias Utilizadas

- **Next.js 16** - Framework React com suporte a SSG
- **TypeScript** - Tipagem estática
- **Tailwind CSS** - Estilização e design system
- **next-themes** - Suporte a tema claro/escuro
- **remark** - Renderização de Markdown
- **gray-matter** - Parsing de frontmatter dos posts

## 🚀 Como Executar

### Desenvolvimento Local

```bash
# Instalar dependências
npm install

# Uma vez: Chromium usado para renderizar os diagramas Mermaid
npx playwright install chromium

# Executar em modo de desenvolvimento
npm run dev
```

O site estará disponível em `http://localhost:3000`

### Build Estático

Este blog usa exportação estática do Next.js, permitindo hospedagem em qualquer servidor estático:

```bash
# Gerar build estático
npm run build

# Os arquivos estáticos estarão na pasta 'out'
```

Diagramas Mermaid viram SVG no build. Veja [docs/diagrams.md](docs/diagrams.md).

### Configuração

1. Crie seus posts em Markdown na pasta `_content/posts/`
2. Crie seus eventos em Markdown na pasta `_content/events/`
3. Configure os metadados do site em `src/app/layout.tsx`
4. Ajuste as cores e tema em `tailwind.config.js`
5. Personalize os componentes e páginas em `src/components/` e `src/app/`


## 📝 Criando conteúdo

Para a ajudar na indexação e SEO, os posts e eventos devem seguir um formato específico dos slugs. O slug é a parte da URL que identifica o post ou evento.
O slug deve ser escrito em letras minúsculas, com palavras separadas por hífens.
Para manter a consistência, vamos também seguir um padrão de nomenclatura para os arquivos Markdown. A seguir, mostraremos cada um dos padrões de slug tanto para posts quanto para eventos.


### Posts

Os posts devem ser criados na pasta `_content/posts/` seguindo o formato:

```markdown
---
title: 'Título do Post'
date: '2024-03-20'
description: 'Descrição do post que aparecerá na listagem'
topics: ['algoritmos', 'grafos']
authors:
  - name: 'Nome do Autor'
    link: 'https://github.com/nomedautor'
---

Conteúdo do post em Markdown...
```

Os `topics` são **slugs** do registro `_content/tags/`: cada slug precisa de um ficheiro `_content/tags/<slug>.md` (com `name`, `key` e `description`). Um slug sem registro quebra o build. Reutilize um tópico existente antes de criar um novo.

[Mais exemplos de posts](docs/examples/post-example.md)

#### Slug
```
<context>-<titulo-do-post>

## Exemplo:

`dsa-dijkstra.md`
```
- Algoritmos e Estruturas de Dados
  - `ds-<titulo>.md`
- System Design
  - `sd-<titulo>.md`
  - `sd-<titulo>-<parte>.md`
- Outros
  - `<titulo>.md`


### Eventos

Documentação completa de configuração de eventos:

- [docs/events.md](docs/events.md)
- [Mais exemplos de eventos](docs/examples/event-example.md)
- [Hora atual sem erro de hidratação](docs/hydration-safe-time.md)


### Roadmaps

Os roadmaps são recursos de aprendizado estruturados que ajudam a comunidade a navegar por tópicos complexos de forma organizada. Atualmente, temos o **Roadmap de Algoritmos e Estruturas de Dados**, hospedado em [dsa.craftcodeclub.io](https://dsa.craftcodeclub.io/).

#### 📍 Acessando o Roadmap

- **URL**: [https://dsa.craftcodeclub.io/](https://dsa.craftcodeclub.io/)
- **Navegação**: Clique em "Roadmap DSA" no menu principal (abre em uma nova aba)



## 🤝 Contribuindo

Contribuições são bem-vindas! Se você encontrou um bug ou tem uma sugestão de melhoria:

1. Abra uma issue descrevendo o problema/sugestão
2. Fork o repositório
3. Crie uma branch para sua feature (`git checkout -b feature/MinhaFeature`)
4. Commit suas mudanças (`git commit -m 'Adiciona nova feature'`)
5. Push para a branch (`git push origin feature/MinhaFeature`)
6. Abra um Pull Request
7. Acompanhe o PR até fechar: responda os comentários de review, resolva as threads e deixe os checks verdes

## 🤖 Trabalhando com agentes de IA

Este repositório traz skills em `.claude/skills/`, que agentes como o Claude Code carregam sozinhos quando a tarefa se encaixa.

| Skill | Quando roda |
|---|---|
| [`project-architecture`](.claude/skills/project-architecture/SKILL.md) | Ao adicionar funcionalidades ou decidir onde o código fica |
| [`session-workflow`](.claude/skills/session-workflow/SKILL.md) | Trabalho com 3 ou mais tarefas ou dúvidas em aberto: planejar, registrar e retomar |
| [`events-creator`](.claude/skills/events-creator/SKILL.md) | Ao criar ou atualizar eventos |
| [`git-commit`](.claude/skills/git-commit/SKILL.md) | Ao fazer commits |
| [`npm-vulnerabilities-manager`](.claude/skills/npm-vulnerabilities-manager/SKILL.md) | Alertas de segurança do npm e overrides |
| [`grilling`](.claude/skills/grilling/SKILL.md) | Para questionar um plano ou desenho a fundo (também `/grill-me`) |
| [`humanizer`](.claude/skills/humanizer/SKILL.md) | Para tirar marcas de texto gerado por IA |
| [`pr-watch`](.claude/skills/pr-watch/SKILL.md) | **Sempre que um PR é aberto**, e quando pedirem para checar ou fechar comentários de PR |
| [`validacao-visual`](.claude/skills/validacao-visual/SKILL.md) | Quando precisa *ver* uma página renderizada: layout, quebra de texto, contraste, tema, mobile |

**Ao abrir um PR, a `pr-watch` é obrigatória.** Ela cobre o ciclo até o fim: conferir comentários de review e checks de CI, verificar cada alegação antes de agir (bot erra), responder com evidência, resolver as threads e reportar. Alguns pontos que ela fixa:

- todo texto que o agente posta no GitHub (comentário, corpo de issue ou de PR) começa com `***(Generated by an 🤖Agent AI)***`, para quem lê saber que quem escreveu foi um agente;
- comentar na thread antes de resolver, e depois citar o commit que endereçou o ponto, nunca resolver em silêncio;
- comentário de bot pode ser fechado na hora; comentário de humano só depois de a pessoa concordar;
- comentário que questiona o desenho da mudança, e não a implementação, volta para quem abriu o PR decidir.

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

---

Desenvolvido com 💙 pela comunidade Craft & Code Club
