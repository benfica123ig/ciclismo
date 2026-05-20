// API de Utilizadores.
// Gere perfis de utilizadores: consulta e atualização de dados pessoais e ficheiros.
const { ObjectId } = require("mongodb");
const Users = require("../models/usersModel");
const path = require("path");
const fs = require("fs");

// Função para buscar o perfil do usuário
const getUserProfile = async (req, res) => {
  try {
    const userId = req.user.user_id; // Obtido do token via middleware authMiddleware
    const user = await Users.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "Usuário não encontrado" });
    }
    res.status(200).json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erro ao buscar perfil do usuário" });
  }
};

// Função para atualizar o perfil do usuário
const updateUserProfile = async (req, res) => {
  try {
    const userId = req.user.user_id;
    const { nome, email, biografia, morada, curso, idade } = req.body;

    const updateData = {
      nome: nome || undefined,
      email: email || undefined,
      biografia: biografia || undefined,
      morada: morada || undefined,
      curso: curso || undefined,
      idade: idade ? parseInt(idade) : undefined,
    };

    // Remover campos undefined para não sobrescrever com valores vazios
    Object.keys(updateData).forEach(
      (key) => updateData[key] === undefined && delete updateData[key]
    );

    // Lidar com upload de foto de perfil
    if (req.files && req.files.profileImage) {
      const file = req.files.profileImage;
      const uploadPath = path.join(
        __dirname,
        "../uploads",
        `${userId}-${file.name}`
      );
      await file.mv(uploadPath);
      updateData.profileImage = `/uploads/${userId}-${file.name}`;
    }

    // Lidar com upload de currículo
    if (req.files && req.files.curriculo) {
      const file = req.files.curriculo;
      const uploadPath = path.join(
        __dirname,
        "../uploads",
        `${userId}-curriculo-${file.name}`
      );
      await file.mv(uploadPath);
      updateData.curriculo = `/uploads/${userId}-curriculo-${file.name}`;
    }

    const updatedUser = await Users.findByIdAndUpdate(
      userId,
      { $set: updateData },
      { new: true }
    );
    if (!updatedUser) {
      return res.status(404).json({ message: "Usuário não encontrado" });
    }

    res
      .status(200)
      .json({ message: "Perfil atualizado com sucesso", user: updatedUser });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erro ao atualizar perfil do usuário" });
  }
};

const insertUser = async (req, res) => {
  console.log(req.body);
  try {
    const users = await Users.insertMany(req.body);
    console.log("Inserted documents =>", users);
    res.send({ message: "Utilizador inserido com sucesso" });
  } catch (err) {
    console.error(err);
    res.status(500).send("Erro ao inserir utilizador.");
  }
};

const editUser = async (req, res) => {
  const edit_users = {
    nome: req.body.nome,
    curso: req.body.curso,
    idade: req.body.idade,
    email: req.body.email,
    password: req.body.password,
    morada: req.body.morada,
    role: req.body.role,
  };
  try {
    const users = await Users.updateOne(
      { _id: new ObjectId(req.body.id) },
      { $set: edit_users }
    );
    console.log("Updated documents =>", users);
    res.send({ message: "Utilizador editado com sucesso", users_id: users });
  } catch (err) {
    console.error(err);
    res.status(500).send("Erro ao editar utilizador.");
  }
};

const removeUser = async (req, res) => {
  console.log(req.query.id);
  try {
    const users = await Users.deleteOne({ _id: new ObjectId(req.query.id) });
    console.log("Deleted documents =>", users);
    res.send(users);
  } catch (err) {
    console.error(err);
    res.status(500).send("Erro ao remover utilizador.");
  }
};

module.exports = {
  insertUser,
  editUser,
  removeUser,
  getUserProfile,
  updateUserProfile,
};
