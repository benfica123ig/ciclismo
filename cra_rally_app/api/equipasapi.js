// API de Equipas.
// Exporte funções para criar, listar, atualizar e eliminar equipas de ciclismo.
const Equipa = require("../models/equipaModel");

module.exports = {
  // API: Retorna JSON com todas as equipas
  async getAll(req, res) {
    try {
      const equipas = await Equipa.find();
      return res.status(200).json(equipas);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  },

  // Criar uma nova equipa com upload de imagem
  async create(req, res) {
    try {
      console.log("Arquivo recebido:", req.file);
      console.log("Body recebido:", req.body);

      const {
        nome,
        descricao,
        piloto,
        copiloto,
        carro,
        elementos
      } = req.body;

      const img = req.file
        ? "uploads/" + req.file.filename
        : "uploads/default-image.jpg";

      const equipa = await Equipa.create({
        nome,
        descricao,
        piloto,
        copiloto,
        carro, // CORRIGIDO: mantém como string
        elementos,
        image: img
      });

      return res.status(201).json(equipa);
    } catch (error) {
      console.error("Erro detalhado:", error);
      return res.status(400).json({ 
        error: error.message,
        details: error.errors 
      });
    }
  },

  async delete(req, res) {
    try {
      const equipa = await Equipa.findByIdAndDelete(req.params.id);
      if (!equipa) {
        return res.status(404).json({ message: "Equipa não encontrada" });
      }
      return res.status(200).json({ message: "Equipa deletada com sucesso" });
    } catch (error) {
      console.error("Erro ao deletar equipa:", error);
      return res.status(500).json({ error: error.message });
    }
  },

  async getById(req, res) {
    try {
      const equipa = await Equipa.findById(req.params.id);
      if (!equipa) {
        return res.status(404).json({ message: "Equipa não encontrada" });
      }
      return res.status(200).json(equipa);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }
};