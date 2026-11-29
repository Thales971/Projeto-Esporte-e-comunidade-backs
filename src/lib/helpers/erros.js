import { z } from 'zod';

// Cria um erro com status HTTP (usado pelos models para regras de negócio)
export const criarErro = (status, message) => {
  const error = new Error(message);
  error.status = status;
  return error;
};

// Valida IDs recebidos pela rota
export const obterId = (valor) => {
  const id = Number(valor);

  return Number.isSafeInteger(id) && id > 0 ? id : null;
};

// Tratamento padronizado dos erros usado por todos os controllers
export const tratarErro = (res, error, operacao, mensagens = {}) => {
  if (error instanceof z.ZodError) {
    return res.status(400).json({
      error: 'Dados inválidos',
      detalhes: error.issues,
    });
  }

  // Erros de regra de negócio lançados pelos models com criarErro()
  if (error.status) {
    return res.status(error.status).json({
      error: error.message,
    });
  }

  if (error.code === 'P2025') {
    return res.status(404).json({
      error: mensagens.naoEncontrado || 'Registro não encontrado',
    });
  }

  if (error.code === 'P2002') {
    return res.status(409).json({
      error: mensagens.duplicado || 'Já existe um registro com esses dados',
    });
  }

  if (error.code === 'P2003' || error.code === 'P2014') {
    return res.status(409).json({
      error: mensagens.vinculado || 'Não é possível realizar esta operação devido a registros vinculados',
    });
  }

  console.error(`Erro ao ${operacao}:`, error);

  return res.status(500).json({
    error: `Erro interno ao ${operacao}`,
  });
};
