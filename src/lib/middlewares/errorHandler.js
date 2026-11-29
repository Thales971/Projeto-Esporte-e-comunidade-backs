// Último middleware: pega qualquer erro que escapou dos controllers
export const errorHandler = (err, req, res, next) => {
  // JSON mal formatado no corpo da requisição
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'JSON inválido no corpo da requisição' });
  }

  // Corpo maior que o limite do express.json()
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Corpo da requisição muito grande' });
  }

  const status = err.status || err.statusCode || 500;

  if (status >= 500) {
    console.error(err);
  }

  // Em erro 500 a mensagem técnica nunca vai para o usuário
  return res.status(status).json({
    error: status >= 500 ? 'Erro interno do servidor' : err.message,
    ...(process.env.NODE_ENV === 'development' && status >= 500 && { stack: err.stack }),
  });
};
