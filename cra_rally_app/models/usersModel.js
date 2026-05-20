// Modelo Mongoose para Utilizadores.
// Define a estrutura dos documentos na coleção 'users' do MongoDB.
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    nome: {
      type: String,
      required: true,
    },
    curso: {
      type: String,
      default: "",
    },
    idade: {
      type: Number,
      required: true,
    },
    morada: {
      type: String,
      default: "",
    },
    email: {
      type: String,
      required: true,
      unique: true,     // cada email só pode existir uma vez
    },
    password: {
      type: String,
      required: true,   // guardada em hash (bcrypt)
    },
    role: {
      type: String,
      enum: ["admin", "normal"], // papel do utilizador
      default: "normal",
    },
    profileImage: {
      type: String,
      default: "",
    },
    biografia: {
      type: String,
      default: "",
    },
    curriculo: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);

module.exports = User;
