// Controller de Autenticação.
// Trata do registo e login de utilizadores com hash de password (bcrypt) e JWT.
const Users = require("../models/usersModel");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const jwtkey = "banana"; // chave secreta para assinar o JWT
const saltRounds = 10;   // custo do hash bcrypt

// Renderiza a página de login
exports.index = async (req, res) => {
  res.render("login.ejs");
};

// Renderiza a página de registo
exports.signup = async (req, res) => {
  res.render("signup.ejs");
};

// Renderiza a página principal
exports.main = async (req, res) => {
  res.render("index.ejs");
};

// Regista um novo utilizador. Valida campos, verifica código admin, faz hash da password e guarda no MongoDB.
exports.register = async (req, res) => {
  const { nome, curso, email, password, morada, role, adminCode } = req.body;
  const idade = parseInt(req.body.idade, 10);

  if (!nome || !email || !password || isNaN(idade) || idade < 1 || idade > 120) {
    return res.status(400).json({ error: "Preenche todos os campos obrigatórios corretamente (nome, email, password, idade)." });
  }

  // Valida o código secreto se quiser criar conta admin
  const ADMIN_SECRET = "cra2025";
  let assignedRole = "normal";
  if (role === "admin") {
    if (adminCode !== ADMIN_SECRET) {
      return res.status(403).json({ error: "Código de administrador inválido." });
    }
    assignedRole = "admin";
  }

  try {
    const existingUser = await Users.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: "Já existe um utilizador com este email!" });
    }

    const hashedPassword = await bcrypt.hash(password, saltRounds);
    const newUser = new Users({
      nome,
      curso: curso || "",
      idade,
      email,
      password: hashedPassword,
      morada: morada || "",
      role: assignedRole,
    });
    await newUser.save();

    return res.status(201).json({ message: "Conta criada com sucesso!" });
  } catch (err) {
    console.error("Erro ao registar:", err);
    if (err.name === "ValidationError" || err.name === "CastError") {
      const messages = err.name === "ValidationError"
        ? Object.values(err.errors).map((e) => e.message).join(", ")
        : err.message;
      return res.status(400).json({ error: messages });
    }
    return res.status(500).json({ error: "Erro ao registar utilizador." });
  }
};

// Autentica um utilizador: verifica email e password, gera e devolve um token JWT.
exports.login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await Users.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Utilizador não encontrado." });
    }

    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return res.status(400).json({ message: "Palavra-passe incorreta." });
    }

    // Cria o token JWT incluindo a role
    const token = jwt.sign(
      { user_id: user._id.toString(), nome: user.nome, email: user.email, role: user.role },
      jwtkey,
      { expiresIn: "1h" }
    );

    // Resposta em JSON em vez de redirecionamento
    return res.status(200).json({
      token,
      user: {
        _id: user._id,
        nome: user.nome,
        email: user.email,
        role: user.role,
        curso: user.curso,
        idade: user.idade,
        morada: user.morada
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Erro ao fazer login." });
  }
};


exports.logout = async (req, res) => {
  res.clearCookie("auth");
  res.status(200).json({ message: "Logout bem-sucedido" });
};
