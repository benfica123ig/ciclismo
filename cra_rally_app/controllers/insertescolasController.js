// Controller de Inserção de Escolas/Organizações.
// Renderiza o formulário e persiste novos registos de escolas no MongoDB.
const Escola = require("../models/escolasModel");

module.exports = {
  // Renderiza a página de inserção de escola
  renderInsertPage(req, res) {
    res.render("insertescolas");
  },

  // Cria uma nova escola no MongoDB
  async addEscola(req, res) {
    try {
      const escola = new Escola(req.body);
      await escola.save();
      res.status(201).json(escola);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  },
};
