const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason
} = require("@whiskeysockets/baileys");

const pino = require("pino");

async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState("auth");

  const sock = makeWASocket({
    auth: state,
    logger: pino({ level: "silent" }),
    printQRInTerminal: false
  });

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", (update) => {
    const { connection, lastDisconnect } = update;

    if (connection === "open") {
      console.log("PROMZY BOT CONNECTED!");
    }

    if (connection === "close") {
      const code = lastDisconnect?.error?.output?.statusCode;

      if (code !== DisconnectReason.loggedOut) {
        startBot();
      } else {
        console.log("Logged out. Reconnect manually.");
      }
    }
  });

  sock.ev.on("messages.upsert", async ({ messages }) => {
    const msg = messages[0];

    if (!msg.message || msg.key.fromMe) return;

    const jid = msg.key.remoteJid;
    const text =
      msg.message.conversation ||
      msg.message.extendedTextMessage?.text ||
      "";

    const command = text.trim().toLowerCase();

    if (command === ".menu") {
      await sock.sendMessage(jid, {
        text: `🤖 PROMZY BOT

.menu - Show menu
.ping - Check bot
.owner - Owner contact

Bot is online!`
      });
    }

    if (command === ".ping") {
      await sock.sendMessage(jid, {
        text: "🏓 Pong! Bot is online."
      });
    }

    if (command === ".owner") {
      await sock.sendMessage(jid, {
        text: "👑 Bot owner: Promzy"
      });
    }

    if (command === "hi" || command === "hello") {
      await sock.sendMessage(jid, {
        text: "Hello 👋 I'm Promzy Bot. Type .menu to see my commands."
      });
    }
  });
}

startBot().catch(console.error);
