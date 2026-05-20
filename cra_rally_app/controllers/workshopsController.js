// Controller de Workshops.
// Gere a listagem, criação e remoção de workshops.
const Workshops = require("../models/workshopsModel");

// Renderiza a página de workshops com os workshops do banco
exports.renderWorkshopsPage = async (req, res) => {
  try {
    const workshops = await Workshops.find(); // Pega todos os workshops
    res.render("workshops", { workshops }); // Passa os workshops para a view
  } catch (err) {
    console.error(err);
    res.status(500).send("Erro ao listar workshops");
  }
};

// Função para listar workshops (para a API)
exports.listarWorkshops = async (req, res) => {
  try {
    const workshops = await Workshops.find(); // Pega todos os workshops
    res.json(workshops); // Retorna a lista de workshops como resposta JSON
  } catch (err) {
    console.error(err);
    res.status(500).send("Erro ao listar workshops");
  }
};

const insertWorkshops = async (req, res) => {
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
  } = req.body;

  const imagePath = req.file ? "uploads/" + req.file.filename : "uploads/default-image.jpg";

  // Converte o campo de inscrições para booleano
  const inscricoesBoolean = inscricoes === "true";  // Converte string para booleano

  const newWorkshop = new Workshops({
    nome,
    descricao,
    regiao,
    data,
    inscricoes: inscricoesBoolean,
    duracao,
    n_contacto,
    vagas,
    diretor,
    image: imagePath,  // Caminho da imagem
  });

  try {
    await newWorkshop.save();
    res.json({ message: "Workshop criado com sucesso!", workshop: newWorkshop });
  } catch (error) {
    console.error("Erro ao inserir workshop: ", error);
    res.status(500).json({ error: "Erro ao criar workshop" });
  }
};


// Função para remover workshops
exports.removeWorkshops = async (req, res) => {
  const { id } = req.query; // Pega o ID do workshop a ser removido
  try {
    await Workshops.findByIdAndDelete(id); // Deleta o workshop pelo ID
    res.send({ message: "Workshop removido com sucesso!" });
  } catch (err) {
    console.error(err);
    res.status(500).send("Erro ao remover workshop");
  }
};
