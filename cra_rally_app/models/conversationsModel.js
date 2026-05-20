// Modelo Mongoose para Conversas do Chat.
// Uma conversa associa dois ou mais participantes (utilizadores).
const mongoose = require("mongoose");

const conversationSchema = new mongoose.Schema({
  participants: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",     // referência ao modelo de utilizador
      required: true,
    },
  ],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Conversations = mongoose.model("Conversations", conversationSchema);

module.exports = Conversations;
