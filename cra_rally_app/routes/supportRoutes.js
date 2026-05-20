// Rotas de Suporte.
// Gere tickets de suporte; todas as rotas requerem autenticação de admin.
const express = require("express");
const router = express.Router();
const supportApi = require("../api/supportApi");
const supportController = require("../controllers/supportController");
const { authenticate, authorize } = require("../middleware/authMiddleware");

// Serve the Support Page (no auth required if it's a frontend page, but we'll protect it for consistency)
router.get(
  "/",
  authenticate,
  authorize(["admin"]),
  supportController.renderSupportPage
);

// API Routes — criação de tickets aberta a qualquer utilizador autenticado
router.post("/tickets", authenticate, supportApi.createTicket);
router.get(
  "/tickets",
  authenticate,
  authorize(["admin"]),
  supportApi.getAllTickets
);
router.get(
  "/tickets/:id",
  authenticate,
  authorize(["admin"]),
  supportApi.getTicketById
);
router.put(
  "/tickets/:id",
  authenticate,
  authorize(["admin"]),
  supportApi.updateTicketStatus
);
router.delete(
  "/tickets/:id",
  authenticate,
  authorize(["admin"]),
  supportApi.deleteTicket
);
router.post(
  "/tickets/responder/:id",
  authenticate,
  authorize(["admin"]),
  supportApi.responderTicket
); // Adiciona a rota para responder tickets

module.exports = router;
