// Controller do Chat em Tempo Real.
// Gere utilizadores, conversas e mensagens para o sistema de chat privado.
const Users = require("../models/usersModel");
const Conversations = require("../models/conversationsModel");
const Messages = require("../models/messagesModel");

// Devolve todos os utilizadores exceto o próprio (para iniciar conversas)
exports.getUsers = async (req, res) => {
  try {
    const users = await Users.find(
      { _id: { $ne: req.user.user_id } },
      "nome email"
    );
    res.status(200).json(users);
  } catch (error) {
    console.error("Erro ao buscar usuários:", error);
    res.status(500).json({ message: "Erro ao buscar utilizadores" });
  }
};

// Inicia (ou reutiliza) uma conversa entre dois utilizadores
exports.startConversation = async (req, res) => {
  const { recipientId } = req.body;
  const senderId = req.user.user_id;

  try {
    let conversation = await Conversations.findOne({
      participants: { $all: [senderId, recipientId] },
    });

    if (!conversation) {
      conversation = new Conversations({
        participants: [senderId, recipientId],
      });
      await conversation.save();
    }

    res.status(200).json({ conversationId: conversation._id });
  } catch (error) {
    console.error("Erro ao iniciar conversa:", error);
    res.status(500).json({ message: "Erro ao iniciar conversa" });
  }
};

// Devolve todas as conversas do utilizador autenticado (com dados dos participantes)
exports.getConversations = async (req, res) => {
  const userId = req.user.user_id;

  try {
    console.log("Buscando conversas para o usuário:", userId);
    const conversations = await Conversations.find({ participants: userId })
      .populate("participants", "nome email")
      .exec();
    console.log("Conversas encontradas:", conversations);
    res.status(200).json(conversations);
  } catch (error) {
    console.error("Erro ao buscar conversas:", error);
    res
      .status(500)
      .json({ message: "Erro ao buscar conversas", error: error.message });
  }
};

// Devolve todas as mensagens de uma conversa (valida que o utilizador é participante)
exports.getMessages = async (req, res) => {
  const { conversationId } = req.params;
  const userId = req.user.user_id;

  try {
    const conversation = await Conversations.findOne({
      _id: conversationId,
      participants: userId,
    });
    if (!conversation) {
      return res
        .status(403)
        .json({ message: "Acesso negado ou conversa não encontrada" });
    }

    const messages = await Messages.find({ conversationId })
      .populate("sender", "nome")
      .sort("timestamp")
      .exec();
    res.status(200).json(messages);
  } catch (error) {
    console.error("Erro ao buscar mensagens:", error);
    res.status(500).json({ message: "Erro ao buscar mensagens" });
  }
};
