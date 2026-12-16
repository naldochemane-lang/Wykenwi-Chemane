# Wykenwi Chemane — Aprender o ABC

Jogo educativo infantil para crianças dos 4 aos 6 anos, em português europeu, criado a partir do protótipo LerBem. A primeira versão é mobile-first, offline e single-player. O menu apresenta o perfil Kenny, o progresso guardado localmente e quatro actividades; apenas o ABC está funcional.

## Jogo ABC

O ABC tem cinco rondas definidas no código: nuvem/N, sapo/S, bola/B, lua/L e casa/C. Cada ronda apresenta um cartão de imagem que pode ser ouvido, três respostas grandes no formato `N n`, pontos de progresso e feedback acessível.

Uma resposta errada bloqueia apenas a opção escolhida, mostra uma dica e usa vibração dupla. Uma resposta certa dá uma estrela até ao máximo de 15, mostra o botão de progressão e usa vibração curta. Os toques ficam bloqueados durante 500 ms após cada resposta.

As definições usam um diálogo nativo com as opções “Som e voz” e “Animações”. A navegação do jogo usa `#jogo` e `#inicio`, e a interface respeita `prefers-reduced-motion`, foco visível, `aria-live`, áreas seguras e `100dvh`.

## Desenvolvimento

```bash
pnpm install
pnpm dev
pnpm build
pnpm test
pnpm smoke
```

O smoke test inicia o build de produção em Chromium, usa um viewport de 360 px e guarda capturas em `shots/` para o menu, definições, jogo, erro e acerto.
