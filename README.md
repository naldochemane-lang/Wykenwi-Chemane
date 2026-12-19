# Wykenwi Chemane — Aprender o ABC

Jogo educativo infantil para crianças dos 4 aos 6 anos, em português europeu, criado a partir do protótipo LerBem. A versão é mobile-first, offline e single-player. O menu apresenta o perfil Kenny, progresso guardado localmente e quatro actividades jogáveis.

## Idiomas e dificuldade

O jogo pode ser usado em Português europeu, Inglês (en-GB) ou Espanhol (es-ES). O idioma escolhido traduz o menu, instruções, feedback e palavras das rondas, e é guardado no `localStorage`. A síntese de voz usa o locale correspondente.

Há três níveis, também guardados localmente: **Fácil** apresenta duas respostas grandes, **Normal** apresenta três e **Desafio** apresenta quatro. Os cinco conteúdos mantêm-se iguais — nuvem/N, sapo/S, bola/B, lua/L e casa/C — para preservar a progressão do protótipo.

Além do ABC, estão disponíveis **Vogais** (identificar a vogal inicial), **Jacaré Guloso** (comparar dois grupos) e **Memória** (encontrar três pares). Todos usam feedback visual, vibração, voz quando aplicável e o mesmo fluxo de saída segura.

## Jogo ABC

Cada ronda apresenta um cartão de imagem que pode ser ouvido, respostas grandes no formato `N n`, pontos de progresso e feedback acessível. Uma resposta errada bloqueia apenas a opção escolhida, mostra uma dica e usa vibração dupla. Uma resposta certa dá uma estrela até ao máximo de 15, mostra o botão de progressão e usa vibração curta. Os toques ficam bloqueados durante 500 ms após cada resposta.

As definições usam um diálogo nativo com as opções “Som e voz” e “Animações”. A navegação do jogo usa `#jogo` e `#inicio`, e a interface respeita `prefers-reduced-motion`, foco visível, `aria-live`, áreas seguras e `100dvh`.

## Desenvolvimento

```bash
pnpm install
pnpm dev
pnpm build
pnpm test
pnpm smoke
```

O smoke test inicia o build de produção em Chromium, usa um viewport de 360 px, valida a troca para inglês e o nível Desafio, e guarda capturas em `shots/` para o menu, definições, jogo, erro e acerto.

## Publicação

O jogo publicado está em [naldochemane-lang.github.io/Wykenwi-Chemane](https://naldochemane-lang.github.io/Wykenwi-Chemane/). O workflow de GitHub Pages constrói a aplicação com o base path `/Wykenwi-Chemane/` e publica a pasta `dist` após cada alteração em `main`.

O projecto é instalável como PWA em HTTPS. O manifesto define o nome, ícones, orientação vertical e modo standalone; o service worker mantém o shell da aplicação disponível offline depois da primeira visita.
