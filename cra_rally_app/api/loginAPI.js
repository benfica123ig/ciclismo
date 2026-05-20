// API de Login (versão alternativa).
// Funções de registo e autenticação com JWT e bcrypt.
const Users = require("../models/usersModel");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const jwtkey = "banana"; // chave JWT
const saltRounds = 10;   // nível de segurança do hash

exports.index = async (req, res) => {
  res.render("login/login.ejs"); // Página de login
};

exports.signup = async (req, res) => {
  res.render("login/signup.ejs"); // Página de registo
};

exports.main = async (req, res) => {
  res.render("login/index.ejs"); // Renderiza a página index.ejs
};

exports.register = async (req, res) => {
  const { nome, curso, idade, email, password, morada } = req.body;

  try {
    const existingUser = await Users.findOne({ email });
    if (existingUser) {
      return res.status(400).send("Já existe um utilizador com este email!");
    }

    const hashedPassword = await bcrypt.hash(password, saltRounds);
    const newUser = new Users({
      nome,
      curso,
      idade,
      email,
      password: hashedPassword,
      morada,
    });
    await newUser.save();

    return res.status(201).redirect("/"); // Redireciona para a página de login
  } catch (err) {
    console.error(err);
    return res.status(500).send("Erro ao registar utilizador.");
  }
};

exports.login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await Users.findOne({ email });
    if (!user) {
      return res.status(400).send("Utilizador não encontrado.");
    }

    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return res.status(400).send("Palavra-passe incorreta.");
    }

    // Cria o token JWT incluindo a role
    const token = jwt.sign(
      { user_id: user._id.toString(), email: user.email, role: user.role },
      jwtkey,
      { expiresIn: "1h" }
    );

    // Define o cookie com o token JWT
    res.cookie("auth", token, { httpOnly: true });

    return res.redirect("/index"); // Redireciona para a página principal após login
  } catch (err) {
    console.error(err);
    return res.status(500).send("Erro ao fazer login.");
  }
};

// Logout do utilizador
exports.logout = async (req, res) => {
  res.clearCookie("auth");
  res.redirect("/"); // Redireciona para a página de login após logout
};
