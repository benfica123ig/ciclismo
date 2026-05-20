// Rotas do Chat em Tempo Real.
// Todas as rotas requerem autenticação JWT.
const express = require("express");
const router = express.Router();
const chatController = require("../controllers/chatController");
const authMiddleware = require("../middleware/authMiddleware");

router.get("/users", authMiddleware.authenticate, chatController.getUsers);              // lista utilizadores
router.post("/start", authMiddleware.authenticate, chatController.startConversation);   // inicia conversa
router.get("/conversations", authMiddleware.authenticate, chatController.getConversations); // lista conversas
router.get("/messages/:conversationId", authMiddleware.authenticate, chatController.getMessages); // mensagens

module.exports = router;
