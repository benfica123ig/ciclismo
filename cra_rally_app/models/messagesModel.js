// Modelo Mongoose para Mensagens do Chat.
// Cada mensagem pertence a uma conversa e tem um remetente.
const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema({
  conversationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Conversations",  // referência à conversa a que pertence
    required: true,
  },
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",           // utilizador que enviou a mensagem
    required: true,
  },
  content: {
    type: String,
    required: true,        // conteúdo textual da mensagem
  },
  timestamp: {
    type: Date,
    default: Date.now,     // data/hora de envio
  },
});

const Messages = mongoose.model("Messages", messageSchema);

module.exports = Messages;
