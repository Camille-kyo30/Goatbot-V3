"use strict";

const { createGoatFCA } = require("goat-fca");

const bridges = new WeakMap();

const EVENT_MAP = {
  message: "message",
  message_reply: "message_reply",
  message_reaction: "reaction",
  typ: "typing"
};

/**
 * Adaptateur d'événements pour GOATBOT V3.
 * Il réutilise l'objet api déjà initialisé par GOATBOT et ne gère aucune
 * connexion, aucun cookie et aucun fichier de session.
 */
function createGoatFcaBridge(api) {
  if (!api || typeof api.sendMessage !== "function") {
    throw new TypeError("L'API GOATBOT doit fournir sendMessage().");
  }

  const existing = bridges.get(api);
  if (existing) return existing;

  const subscribers = new Set();

  const adapter = {
    sendText(recipientId, text) {
      return new Promise((resolve, reject) => {
        let settled = false;

        const done = (error, info) => {
          if (settled) return;
          settled = true;
          if (error) reject(error);
          else resolve(info);
        };

        try {
          const result = api.sendMessage(text, String(recipientId), done);
          if (result && typeof result.then === "function") {
            result.then(value => done(null, value), done);
          }
        }
        catch (error) {
          done(error);
        }
      });
    },

    onAnyEvent(listener) {
      if (typeof listener !== "function") {
        throw new TypeError("Le listener doit être une fonction.");
      }
      subscribers.add(listener);
      return () => subscribers.delete(listener);
    }
  };

  const fca = createGoatFCA({ adapter });

  const bridge = {
    client: fca.client,
    listen: fca.listen,

    publish(rawEvent = {}) {
      const type = EVENT_MAP[rawEvent.type];
      if (!type) return false;

      const event = {
        type,
        senderId: String(rawEvent.senderID || rawEvent.userID || rawEvent.author || ""),
        threadId: String(rawEvent.threadID || ""),
        message: {
          text: typeof rawEvent.body === "string" ? rawEvent.body : "",
          messageID: rawEvent.messageID || null
        },
        timestamp: Date.now(),
        source: "goatbot-v3",
        rawEvent
      };

      for (const listener of [...subscribers]) {
        try {
          const result = listener(event);
          if (result && typeof result.catch === "function") {
            result.catch(error => console.error("[GOAT-FCA listener]", error));
          }
        }
        catch (error) {
          console.error("[GOAT-FCA listener]", error);
        }
      }

      return true;
    },

    close() {
      subscribers.clear();
      bridges.delete(api);
    }
  };

  bridges.set(api, bridge);
  return bridge;
}

module.exports = { createGoatFcaBridge };
