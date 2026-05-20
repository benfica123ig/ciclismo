// API de Provas.
// Exporte funções para criar, listar, atualizar e eliminar provas de ciclismo.
const Prova = require("../models/provasModel");

module.exports = {
  // API: Retorna JSON com todas as provas
  async getAll(req, res) {
    try {
      const provas = await Prova.find();
      res.status(200).json(provas);
    } catch (error) {
      console.error("Erro ao carregar provas:", error);
      res.status(500).json({ error: error.message });
    }
  },


  // Criar uma nova Prova com upload de imagem
  async create(req, res) {
    try {
      const {
        nome,
        descricao,
        diretor,
        regiao,
        n_contacto,
        vagas,
        tipo,
        calendario,
        cursos,
      } = req.body;

      const img = req.file
        ? "uploads/" + req.file.filename
        : "uploads/default-image.jpg";

      const Prova = await Prova.create({
        nome,
        descricao,
        diretor,
        regiao,
        n_contacto,
        vagas,
        tipo,
        calendario,
        cursos,
        img,
      });

      return res.status(201).json(provas); // Retorna a escola criada
    } catch (error) {
      console.error("Erro ao criar prova:", error);
      return res.status(400).json({ error: error.message });
    }
  },

  // Buscar uma prova por ID
  async getById(id) {
    try {
      const prova = await Escola.findById(id);
      if (!prova) {
        throw new Error("Prova não encontrada");
      }
      return Prova;
    } catch (error) {
      console.error("Erro ao buscar Prova:", error);
      throw error;
    }
  },

  async update(req, res) {
    try {
      const Prova = await Prova.findById(req.params.id);
      if (!prova) {
        return res.status(404).json({ error: "Prova não encontrada" });
      }

      const updatedProva = await Prova.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
      });

      res.status(200).json(updatedProva);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },
   // Apagar uma Prova
   async delete(req, res) {
    const { id } = req.params; // ID da Prova a ser excluída

    try {
      const prova = await Escola.findById(id);
      if (!prova) {
        return res.status(404).json({ message: "Prova não encontrada" });
      }

      // Realiza a exclusão da prova
      await Prova.findByIdAndDelete(id);
      return res.status(200).json({ message: "Prova removida com sucesso!" });
    } catch (error) {
      console.error("Erro ao excluir prova:", error);
      return res.status(500).json({ error: "Erro ao excluir prova" });
    }
  },
};