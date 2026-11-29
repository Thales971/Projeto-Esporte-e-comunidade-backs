import { z } from 'zod';

// Campos de paginação aceitos em todas as listagens (?page=1&limit=10)
export const paginacaoCampos = {
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
};

export const paginacaoSchema = z.object(paginacaoCampos);

export const paginate = (page = 1, limit = 10) => ({
  skip: (page - 1) * limit,
  take: limit,
});

export const paginatedResponse = (data, total, page, limit) => ({
  data,
  total,
  page,
  limit,
  totalPages: Math.ceil(total / limit),
});
