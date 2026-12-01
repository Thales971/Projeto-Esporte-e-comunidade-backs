import multer from 'multer';

// Upload só de imagens, em memória (o arquivo vai direto para o Supabase Storage)
export const TIPOS_IMAGEM = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
export const TAMANHO_MAXIMO = 5 * 1024 * 1024; // 5 MB

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: TAMANHO_MAXIMO, files: 1 },
  fileFilter: (req, file, cb) => {
    if (TIPOS_IMAGEM.includes(file.mimetype)) return cb(null, true);
    const erro = new Error('Tipo de arquivo não permitido. Envie JPG, PNG, WEBP ou GIF.');
    erro.status = 400;
    return cb(erro);
  },
});

// Campo do formulário: "imagem". Converte os erros do multer em respostas claras.
export const receberImagem = (req, res, next) => {
  upload.single('imagem')(req, res, (erro) => {
    if (!erro) return next();
    if (erro instanceof multer.MulterError) {
      if (erro.code === 'LIMIT_FILE_SIZE') {
        return res.status(413).json({ error: 'Imagem muito grande. O limite é 5 MB.' });
      }
      return res.status(400).json({ error: `Upload inválido: use apenas o campo "imagem" (${erro.code})` });
    }
    return res.status(erro.status || 400).json({ error: erro.message });
  });
};
