// Controller de Suporte.
// Renderiza a página de tickets de suporte com todos os tickets ordenados por data.
const Ticket = require("../models/Ticket");

// Obtém todos os tickets e renderiza a página de suporte
exports.renderSupportPage = async (req, res) => {
    try {
        // Buscar todos os tickets
        const tickets = await Ticket.find().sort({ dataCriacao: -1 });
        res.render('support', { tickets }); // Passa os tickets para a view
    } catch (error) {
        console.error("❌ Error fetching tickets:", error);
        res.status(500).json({ error: "Erro ao buscar os tickets." });
    }
};
