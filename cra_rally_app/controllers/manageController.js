// Controller de Gestão (Admin).
// Carrega todos os tickets de suporte e renderiza a página de gestão para admins.
const Ticket = require("../models/Ticket");

// Obtém todos os tickets e passa-os para a view de gestão
exports.renderManagePage = async (req, res) => {
    try {
        const tickets = await Ticket.find().sort({ dataCriacao: -1 });

        // Passando a mensagem de sucesso para o render
        res.render('manage', { 
            title: "Manage", 
            tickets: tickets,
            successMessage: "Resposta enviada com sucesso!"  // Adicionando a mensagem de sucesso
        });
    } catch (error) {
        console.error("❌ Error fetching tickets:", error);
        res.status(500).send("Erro ao carregar os tickets.");
    }
};