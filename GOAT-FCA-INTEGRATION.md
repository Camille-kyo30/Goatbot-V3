# Intégration GOAT-FCA dans GOATBOT V3

GOAT-FCA est branché sur l'objet `api` que GOATBOT V3 possède déjà après son démarrage.

## Ce que fait le pont

- Transmet les événements GOATBOT `message`, `message_reply`, `message_reaction` et `typ` vers `GOAT-FCA listen()`.
- Rend le client disponible avec `global.GoatBot.goatFCA.client`.
- Envoie les réponses par `api.sendMessage`, l'API déjà fournie par GOATBOT.
- Ne crée pas de connexion Facebook et ne lit, ne copie ni ne modifie aucun cookie ou fichier de session.

## Écouter les événements

Le pont est initialisé dans `bot/custom.js`, après le démarrage de GOATBOT. Dans ce même fichier, après l'initialisation du pont, tu peux enregistrer des fonctions :

```js
const stopGoatFCA = global.GoatBot.goatFCA.listen({
  message: async (event) => {
    const text = event.message.text.trim();

    if (text.toLowerCase() === "!fca-ping") {
      await global.GoatBot.goatFCA.client.sendText(
        event.threadId,
        "GOAT-FCA est bien relié aux événements de GOATBOT V3."
      );
    }
  },

  message_reply: (event) => {
    // Réponse à un message
  },

  reaction: (event) => {
    // Réaction à un message
  },

  typing: (event) => {
    // Notification de saisie
  },

  all: (event) => {
    // Appelé pour chaque événement pris en charge
  }
});
```

Pour arrêter cette écoute, appelle `stopGoatFCA()`.

## Événements disponibles

| GOATBOT V3 | GOAT-FCA |
| --- | --- |
| `message` | `message` |
| `message_reply` | `message_reply` |
| `message_reaction` | `reaction` |
| `typ` | `typing` |

Les événements non listés sont ignorés par ce pont.

## Installation

La dépendance `goat-fca` est déclarée dans `package.json` via le dépôt GitHub GOAT-FCA. Au prochain déploiement, l'installation des dépendances doit être exécutée avant le démarrage du bot.

> Le pont réutilise l'API déjà initialisée par GOATBOT. Il ne remplace pas et ne contourne pas le mécanisme de connexion existant.
