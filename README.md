# Morpion temps réel

Jeu de morpion multijoueur en temps réel, jouable dans le navigateur.

## Comment jouer

1. Ouvre le jeu dans deux onglets (ou deux navigateurs différents)
2. Clique sur **Trouver une partie** dans chaque onglet
3. Les deux joueurs sont appariés automatiquement — X joue en premier
4. Chaque joueur joue à son tour en cliquant sur une case
5. La partie se termine quand un joueur aligne trois symboles ou que le plateau est plein (match nul)
6. Clique sur **Rejouer** pour lancer une nouvelle partie

## Stack technique

- **Node.js + Express** — serveur HTTP, sert les fichiers statiques
- **Socket.io** — communication temps réel via WebSocket
- **HTML / CSS / JavaScript natifs** — aucun framework frontend

## Lancer en local

```bash
git clone <url-du-repo>
cd morpion-temps-reel
npm install
node server.js
```

Puis ouvre [http://localhost:3000](http://localhost:3000) dans ton navigateur.

## Comment ça marche

Le serveur fait autorité : il valide chaque coup, gère le matchmaking et maintient l'état des parties en mémoire. Le client ne fait qu'afficher et envoyer des intentions.

Quand un joueur clique **Trouver une partie**, le serveur le place en file d'attente. Dès qu'un second joueur arrive, le serveur crée un salon Socket.io privé et notifie les deux clients via `game-start`. Chaque coup est envoyé au serveur (`make-move`), validé, puis diffusé aux deux joueurs (`move-made`). En cas de victoire ou match nul, le serveur émet `game-over` et nettoie le salon.
