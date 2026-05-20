// Modelo Mongoose para Posts/Notícias.
// Representa uma publicação com título, conteúdo, imagem, autor, likes e comentários.
const mongoose = require("mongoose");

const postSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,         // título da publicação
  },
  content: {
    type: String,
    required: true,         // conteúdo textual
  },
  imageUrl: {
    type: String,
    default: "",            // URL da imagem (opcional)
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",            // utilizador que criou o post
    required: true,
  },
  likes: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",          // utilizadores que deram like
    },
  ],
  comments: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Comment",       // comentários associados ao post
    },
  ],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Post", postSchema);
