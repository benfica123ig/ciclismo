// API de Ciclistas.
// Exporte funções para inserir, listar, atualizar, filtrar e eliminar ciclistas.
const Ciclista = require("../models/pilotosModel");
const Equipa = require("../models/equipaModel");

// Função de inserção de ciclistas
// Se a equipa indicada não existir, cria-a automaticamente com valores por defeito.
const insert = async (req, res) => {
  console.log("Arquivo recebido:", req.file);
  console.log("Dados do formulário:", req.body);

  const { nome, idade, descricao, ilhanatal, carro, numero } =
    req.body;
  const imagePath = req.file
    ? "uploads/" + req.file.filename
    : "uploads/default-image.jpg";

  try {
    // Cria a equipa automaticamente se não existir
    if (carro && carro.trim()) {
      const equipaExiste = await Equipa.findOne({ nome: { $regex: `^${carro.trim()}$`, $options: "i" } });
      if (!equipaExiste) {
        await Equipa.create({
          nome: carro.trim(),
          descricao: "N/A",
          piloto: nome || "N/A",
          copiloto: "N/A",
          carro: "",
          elementos: "N/A",
        });
        console.log(`Equipa "${carro}" criada automaticamente.`);
      }
    }

    const newCiclista = new Ciclista({
      nome,
      numero: numero || "",
      idade,
      descricao,
      ilhanatal,
      carro,
      image: imagePath,
    });

    await newCiclista.save();
    res.json({ message: "Ciclista adicionado com sucesso!" });
  } catch (error) {
    console.error("Erro ao adicionar ciclista:", error);
    res.status(500).json({ error: "Erro ao adicionar ciclista" });
  }
};

// Função de remoção de ciclista
const remove = async (req, res) => {
  const { id } = req.params;
  try {
    const ciclista = await Ciclista.findByIdAndDelete(id);
    if (!ciclista) {
      return res.status(404).json({ message: "Ciclista não encontrado." });
    }
    res.status(200).json({ message: "Ciclista removido com sucesso!" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao remover ciclista" });
  }
};

// Função para listar ciclistas

const lista = async (req, res) => {
  try {
    const ciclista = await Ciclista.find();
    res.json(ciclista); // Envia os ciclistas como resposta
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao listar ciclistas" });
  }
};

// Função para filtrar ciclista
const filter = async (req, res) => {
  const { nome, idade } = req.query;
  let filter = {};

  if (nome) {
    filter.nome = { $regex: nome, $options: "i" };
  }

  if (idade) {
    filter.idade = { $regex: idade, $options: "i" };
  }


  try {
    const ciclistas = await Ciclista.find(filter);
    res.json(ciclistas);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao buscar ciclistas" });
  }
};

// Função para buscar ciclista por ID
const getById = async (req, res) => {
  const { id } = req.params;
  try {
    const ciclista = await Ciclista.findById(id);
    if (!ciclista) {
      return res.status(404).json({ message: "Ciclista não encontrado." });
    }
    res.json(ciclista);
  } catch (error) {
    console.error("Erro ao buscar ciclista:", error);
    res.status(500).json({ error: "Erro ao buscar ciclista" });
  }
};

const update = async (req, res) => {
  const { id } = req.params;
  const {
     nome,
    idade,
    descricao,
    ilhanatal,
    carro,
    image,
  } = req.body;

  try {
    const ciclista = await Ciclista.findByIdAndUpdate(
      id,
      {
        nome,
        idade,
        descricao,
        ilhanatal,
        carro,
        image,
      },
      { new: true }
    );

    if (!ciclista) {
      return res.status(404).json({ message: "Ciclista não encontrado." });
    }

    res.status(200).json(ciclista);
  } catch (error) {
    console.error("Erro ao atualizar ciclista:", error);
    res.status(500).json({ error: "Erro ao atualizar ciclista" });
  }
};

module.exports = {
  insert,
  remove,
  lista,
  filter,
  getById,
  update,
};
