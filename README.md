# Superação

RPG 3D educativo que roda no navegador. Nino começa como uma criança que sofre bullying e cresce até a vida adulta, aprendendo artes marciais e parkour, e quando lutar, denunciar ou esperar a polícia.

## Como jogar

Abra o `index.html` no Chrome ou no Safari. É preciso estar conectado à internet (o three.js vem de CDN).
As falas são lidas com a voz do próprio aparelho (Web Speech API).

## Como alterar

- `src/a.html`: página, estilos e interface
- `src/b.js`: código do jogo
- `src/models.js` e `src/scenery.js`: modelos 3D embutidos

Depois de editar, gere o `index.html`:

```sh
cd src && python3 build.py
```

## Créditos

- Modelos 3D: [KayKit](https://kaylousberg.itch.io/), licença CC0
- [three.js](https://threejs.org/), licença MIT

## Situação

Protótipo para um jogador. Testado por simulação; os diálogos sobre assédio e violência ainda precisam de revisão de um educador ou psicólogo antes de serem apresentados a crianças.

## Vozes
Falas de adultos e da narradora são geradas com [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) (Apache 2.0) e ficam embutidas no jogo (`src/voices.js`, gerado por `src/gerar.py`). Crianças e adolescentes usam a voz do aparelho.

## Controles no computador
WASD/setas: andar · Espaço: pular · Shift: esquivar · clique ou J: golpe · clique direito ou K: chute · F: manobra · R: poder · Q: estilo · E: ação · H: habilidades · M: som · V: voz · 1–3: escolher opção · arrastar o mouse: câmera

