// API de Workshops.
// Funções para listar, criar, atualizar e eliminar workshops.
const Workshops = require("../models/workshopsModel");

// Função para listar workshops (sem renderizar a página aqui)
const listarWorkshops = async (req, res) => {
  try {
    const workshops = await Workshops.find(); // Busca todos os workshops
    res.status(200).json(workshops); // Retorna os workshops como resposta JSON
  } catch (err) {
    console.error("Erro ao buscar workshops:", err);
    res.status(500).json({ error: "Erro ao buscar workshops" });
  }
};

// Função para inserir workshops
const insertWorkshops = async (body, file) => {
  const {
    nome,
    descricao,
    data,
    regiao,
    inscricoes,
    duracao,
    n_contacto,
    vagas,
    diretor,
  } = body;

  const imagePath = file ? "uploads/" + file.filename : "uploads/default-image.jpg";

  const inscricoesBoolean = inscricoes === "true"; // Converte para booleano

  const newWorkshop = new Workshops({
    nome,
    descricao,
    data,
    regiao,
    inscricoes: inscricoesBoolean,
    duracao,
    n_contacto,
    vagas,
    diretor,
    image: imagePath,
  });

  try {
    await newWorkshop.save();
    return newWorkshop; // Retorna o novo workshop criado
  } catch (error) {
    console.error("Erro ao inserir workshop:", error);
    return null;
  }
};

// Função para buscar workshop por ID
const getById = async (id) => {
  try {
    return await Workshops.findById(id);
  } catch (err) {
    console.error("Erro ao buscar workshop por ID:", err);
    return null;
  }
};

// Função para atualizar workshops
const updateWorkshops = async (id, data, file) => {
  const imagePath = file ? "uploads/" + file.filename : undefined;

  try {
    const updatedWorkshop = await Workshops.findByIdAndUpdate(
      id,
      {
        nome: data.nome,
        descricao: data.descricao,
        data: data.data,
        regiao: data.regiao,
        inscricoes: data.inscricoes,
        duracao: data.duracao,
        n_contacto: data.n_contacto,
        vagas: data.vagas,
        diretor: data.diretor,
        ...(imagePath && { image: imagePath }), // Atualiza a imagem, se houver
      },
      { new: true } // Retorna o workshop atualizado
    );

    if (!updatedWorkshop) {
      return null; // Retorna null se não encontrar o workshop
    }

    return updatedWorkshop; // Retorna o workshop atualizado
  } catch (error) {
    console.error("Erro ao atualizar workshop:", error);
    return null; // Retorna null em caso de erro
  }
};

// Função para deletar workshop
const deleteWorkshop = async (id) => {
  try {
    const deletedWorkshop = await Workshops.findByIdAndDelete(id);
    return deletedWorkshop;
  } catch (error) {
    console.error("Erro ao deletar workshop:", error);
    return null;
  }
};

module.exports = {
  insertWorkshops,
  listarWorkshops,
  getById,
  updateWorkshops,
  deleteWorkshop
};
