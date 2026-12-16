# Perfil em quadrados

Um perfil do GitHub desenhado com quadrados, como o gráfico de contribuições: sua foto, seu nome, sua stack e seus números. Os cards são animados, têm versão clara e escura e se atualizam sozinhos uma vez por dia.

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/exemplo/header-dark.svg"><img src="docs/exemplo/header-light.svg" width="100%" alt="Exemplo do cabeçalho: silhueta em quadrados ao lado do nome"></picture>

Em uso: [github.com/durvalfilho](https://github.com/durvalfilho)

## Como funciona

O README do GitHub não executa JavaScript, mas mostra imagens, e um SVG pode trazer a própria animação em CSS. Um script em Node.js lê seus dados e desenha cada card como um SVG. O GitHub Actions repete isso todo dia.

## O que você precisa

- Conta no GitHub
- [Git](https://git-scm.com) e [Node.js 22](https://nodejs.org) ou mais novo
- Uma foto de rosto com fundo liso e claro

## Passo a passo

### 1. Crie o repositório do perfil

O GitHub mostra no perfil o README do repositório que tem **exatamente o seu nome de usuário**. Crie esse repositório como público. Se ele já existir, guarde uma cópia do README atual, porque ele será substituído.

### 2. Copie os arquivos

```bash
git clone https://github.com/durvalfilho/perfil-em-quadrados.git
git clone https://github.com/SEU-USUARIO/SEU-USUARIO.git
```

Copie para o seu repositório: a pasta `profile`, a pasta `.github`, `package.json`, `package-lock.json` e `.gitignore`. As pastas que começam com ponto ficam ocultas: no Mac, use Cmd + Shift + ponto para vê-las.

### 3. Coloque a sua foto

Salve como `profile/avatar.jpg`. Ela é reduzida para 40 x 40 quadrados, então:

- corte quadrado, com a cabeça inteira e um pouco de ombro;
- deixe uma margem em volta do cabelo;
- use fundo liso, claro e bem diferente da pele e da roupa.

Se o fundo não for liso, recorte a pessoa e salve um PNG transparente. Depois troque o caminho em `photo`, no `config.json`.

### 4. Preencha o `profile/config.json`

É o único arquivo que você edita.

| Campo | O que é |
|---|---|
| `username` | Seu usuário do GitHub |
| `headerName` | Nome em quadrados, até 8 letras |
| `role`, `tagline`, `location` | Linhas abaixo do nome |
| `summary` | Parágrafos de apresentação |
| `cards` | Quais cards aparecem |
| `featured` | Projetos principais: problema, solução e engenharia |
| `otherProjects` | Tabela com os demais projetos |
| `openSource` | O que vem da comunidade e o que você construiu |
| `stack` | Até 16 tecnologias |
| `links` | Até 4 botões |

Cards disponíveis: `header`, `about`, `projects`, `stack`, `stats`, `languages`, `streak` e `footer`. A ordem na página é fixa.

Os nomes dos logos estão em `profile/assets/icons.json`. Se o logo não existir, o card mostra um ícone simples.

### 5. Veja antes de publicar

No seu repositório:

```bash
npm ci
npm run render
npm run preview
```

Abra http://localhost:4173. Os cards de números mostram "Dados de exemplo" até a primeira atualização no GitHub.

### 6. Publique

```bash
git add .
git commit -m "Novo perfil"
git push
```

Na aba **Actions**, espere o "Profile cards" ficar verde. Pronto: os números passam a ser os seus.

## Qual card vale a pena?

Mostre só o que ajuda você. Se ainda tem poucos números públicos, deixe `stats`, `languages` e `streak` de fora e dê espaço aos projetos.

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/exemplo/stack-dark.svg"><img src="docs/exemplo/stack-light.svg" width="100%" alt="Exemplo do card de stack"></picture>

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/exemplo/stats-dark.svg"><img src="docs/exemplo/stats-light.svg" width="49%" alt="Exemplo do card de estatísticas"></picture> <picture><source media="(prefers-color-scheme: dark)" srcset="docs/exemplo/languages-dark.svg"><img src="docs/exemplo/languages-light.svg" width="49%" alt="Exemplo do card de linguagens"></picture>

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/exemplo/streak-dark.svg"><img src="docs/exemplo/streak-light.svg" width="100%" alt="Exemplo do gráfico anual"></picture>

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/exemplo/about-dark.svg"><img src="docs/exemplo/about-light.svg" width="100%" alt="Exemplo do card git log"></picture>

## Trocar as cores

As paletas ficam em `THEMES`, no início de `profile/render.mjs`. A lista `sq` vai do quadrado vazio ao mais forte, e `face` são os 7 tons do retrato.

## Problemas comuns

| O que acontece | O que fazer |
|---|---|
| A Action falha ao enviar | Settings → Actions → General → Workflow permissions → Read and write |
| O card antigo continua aparecendo | O GitHub guarda imagens por alguns minutos. Espere e recarregue |
| Os números parecem baixos | Só o que é público conta. Ative as contribuições privadas em Contribution settings, no seu perfil |
| Os cards ficam claros no GitHub escuro | Em Settings → Appearance, escolha um tema único escuro |
| O rosto não aparece bem | Use fundo mais liso e mais contraste entre rosto, cabelo e fundo |

## Créditos

- Ideia visual e tutorial original, em inglês: @neev\_buildss ([página](https://striped-carriage-b4a.notion.site/Github-Readme-437a8b9a2ac6804d831cdb22b9b22556)). Este é um guia independente, em português, com código próprio.
- Fonte [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono), licença OFL (em `profile/assets`).
- Logos: [Simple Icons](https://simpleicons.org). As marcas pertencem aos seus donos.
