// API de Suporte.
// Gere o ciclo de vida de tickets de suporte: criar, listar, consultar, atualizar estado e responder.
const Ticket = require("../models/Ticket");

exports.createTicket = async (req, res) => {
    try {
        const { nome, mensagem } = req.body;
        if (!nome || !mensagem) {
            return res.status(400).json({ error: "Preencha todos os campos." });
        }

        const novoTicket = new Ticket({ nome, mensagem, status: "pendente" });
        await novoTicket.save();

        res.status(201).json({ message: "Ticket criado com sucesso!", ticket: novoTicket });
    } catch (error) {
        console.error("❌ Erro ao criar ticket:", error);
        res.status(500).json({ error: "Erro ao criar o ticket." });
    }
};

// ✅ Buscar todos os tickets
exports.getAllTickets = async (req, res) => {
    try {
        const tickets = await Ticket.find().sort({ dataCriacao: -1 });
        res.json(tickets);
    } catch (error) {
        console.error("❌ Erro ao buscar tickets:", error);
        res.status(500).json({ error: "Erro ao buscar os tickets." });
    }
};

// ✅ Buscar um ticket por ID
exports.getTicketById = async (req, res) => {
    try {
        const ticket = await Ticket.findById(req.params.id);
        if (!ticket) return res.status(404).json({ error: "Ticket não encontrado." });

        res.json(ticket);
    } catch (error) {
        console.error("❌ Erro ao buscar ticket:", error);
        res.status(500).json({ error: "Erro ao buscar o ticket." });
    }
};

// ✅ Atualizar status do ticket
exports.updateTicketStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const ticket = await Ticket.findByIdAndUpdate(req.params.id, { status }, { new: true });

        if (!ticket) return res.status(404).json({ error: "Ticket não encontrado." });

        res.json({ message: "Status atualizado!", ticket });
    } catch (error) {
        console.error("❌ Erro ao atualizar ticket:", error);
        res.status(500).json({ error: "Erro ao atualizar o ticket." });
    }
};

// ✅ Responder um ticket
exports.responderTicket = async (req, res) => {
    try {
        const { resposta, respondidoPor } = req.body;
        if (!resposta || !respondidoPor) {
            return res.status(400).json({ error: "Informe a resposta e o respondente." });
        }

        const ticket = await Ticket.findByIdAndUpdate(req.params.id, {
            resposta: { texto: resposta, respondidoPor, dataResposta: new Date() },
            status: "resolvido"
        }, { new: true });

        if (!ticket) return res.status(404).json({ error: "Ticket não encontrado." });

        res.json({ message: "Resposta enviada!", ticket });
    } catch (error) {
        console.error("❌ Erro ao responder ticket:", error);
        res.status(500).json({ error: "Erro ao responder o ticket." });
    }
};

// ✅ Deletar um ticket
exports.deleteTicket = async (req, res) => {
    try {
        const ticket = await Ticket.findByIdAndDelete(req.params.id);
        if (!ticket) {
            return res.status(404).json({ error: "Ticket não encontrado." });
        }
        res.json({ message: "Ticket deletado com sucesso!" });
    } catch (error) {
        console.error("❌ Erro ao deletar ticket:", error);
        res.status(500).json({ error: "Erro ao deletar o ticket." });
    }
};