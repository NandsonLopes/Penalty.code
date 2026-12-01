# ⚽ Penalty Code

> **Programe sua jogada. Marque seu gol!**

Jogo educativo web que usa o futebol para ensinar lógica de programação. Em vez de controlar o jogador com o teclado, você **monta uma sequência de blocos** e assiste à cobrança de pênalti. A programação é a própria mecânica do jogo.

## Objetivo educacional
Sequência lógica, algoritmos, condicionais (SE/SENÃO), repetição, depuração e otimização (menos blocos = melhor), sem escrever código.

## Tecnologias
HTML5, CSS3, JavaScript puro (sem bibliotecas), LocalStorage, Web Audio API e Web Animations API. Gráficos em SVG/CSS próprios.

## Como executar localmente
Extraia o projeto e abra `index.html` no navegador (duplo clique). Não precisa de servidor.

## Publicar no GitHub Pages
1. Crie um repositório e envie todos os arquivos (`index.html` na raiz).
2. **Settings → Pages → Deploy from a branch** → `main` / `(root)`.
3. O jogo ficará em `https://SEU-USUARIO.github.io/NOME-DO-REPO/`.

## Mecânicas
- **Posição × direção:** o jogador tem uma posição na grade e uma direção (N, E, S, W). **GIRAR** muda só a direção; **AVANÇAR** (2 casas) e **DAR UM PASSO** (1 casa) andam para a *frente*. Ele só se move quando você manda andar.
- **Chute:** fique na casa dourada (logo atrás da bola) olhando para o gol, escolha direção e força e use **FINALIZAR**.
- **Arrastar e soltar (HTML5):** arraste comandos da paleta para a jogada, reordene pela alça ⠿ e solte um bloco sobre a paleta para removê-lo. Clique e ▲▼ continuam funcionando (celular/teclado).
- **Golfe de código:** cada fase tem um *par* de blocos. ★ concluir · ★★ até par+2 · ★★★ até o par (e, nas fases 6 e 7, funcionando em todos os cenários). FORÇA não conta como bloco.
- **Cenário:** goleiro (inclusive o que "engana"), **zagueiro móvel** que bloqueia uma zona, **vento** que empurra chutes fracos/médios e **limite de blocos**.
- **Conquistas** (13) e **Modo Desafio** (puzzles ocultos nas fases 6 e 7, liberados ao concluí-las): goleiro imprevisível e limite estrito de blocos.
- **Juice:** partículas de grama ao chutar, tremor sutil em defesas difíceis, comemoração do jogador e confete. Tudo respeita "Animações" nas Configurações.

## Fases
1. Primeiro Chute (sequência, guiada) · 2. Na Direção Certa (virar × andar, guiada) · 3. Escolha Inteligente (SE/SENÃO) · 4. Repetindo a Jogada (REPETIR + limite) · 5. Corrigindo o Erro (depuração) · 6. Analise o Goleiro (decisão) · 7. A Grande Final (tudo junto: vento, zagueiro, goleiro esperto).

## Estrutura
```
penalty-code/
├── index.html · README.md · assets/
├── css/   style, menu, phases, tutorial, game, animations
├── data/  levels.js            # fases e cenários
└── js/
    ├── main · navigation · storage · settings · phases · tutorial
    ├── commands.js    # catálogo e sequência (limite de blocos)
    ├── gameLogic.js   # regras puras: grade, direção, chute, vento, zagueiro
    ├── score.js · achievements.js
    ├── field · player · defender · ball · goalkeeper · fx   # campo, personagens e efeitos
    ├── execution.js   # execução animada (pausa/cancelamento)
    ├── dragdrop.js    # arrastar e soltar HTML5
    └── game.js        # controlador da tela de jogo
```
Scripts clássicos (namespace `window.PC`) para funcionar direto via `file://`.

## Créditos
Todos os gráficos (SVG/CSS) e sons (Web Audio) foram criados para este projeto.
