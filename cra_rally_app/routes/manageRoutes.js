// Rotas de Gestão (Admin).
// Página e API de gestão de tickets; todas as operações de modificação requerem admin.
const express = require("express");
const router = express.Router();
const manageAPI = require("../api/manageAPI");
const { authenticate, authorize } = require("../middleware/authMiddleware");

// ✅ Serve a página de Gestão
router.get("/", async (req, res) => {
    try {
        const tickets = await manageAPI.getAllTickets(); // Buscando todos os tickets do banco
        res.render("manage", { title: "Manage", tickets: tickets }); // Passando os tickets para o template
    } catch (error) {
        console.error("❌ Error fetching tickets:", error);
        res.status(500).json({ error: "Erro ao buscar os tickets." });
    }
});

router.post("/tickets/responder/:id", authenticate, authorize(["admin"]), manageAPI.responderTicket);

// ✅ Rotas da API para manipulação de tickets
router.post("/tickets", authenticate, authorize(["admin"]), manageAPI.createTicket);
router.get("/tickets", authenticate, authorize(["admin"]), manageAPI.getAllTickets);
router.get("/tickets/:id", authenticate, authorize(["admin"]), manageAPI.getTicketById);
router.put("/tickets/:id", authenticate, authorize(["admin"]), manageAPI.updateTicketStatus);
router.delete("/tickets/:id", authenticate, authorize(["admin"]), manageAPI.deleteTicket);

module.exports = router;