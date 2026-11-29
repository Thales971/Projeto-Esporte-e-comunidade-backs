import CategoriaModel, { categoriaSchema, filtrosCategoriaSchema } from '../models/CategoriaModel.js';
import { obterId, tratarErro } from '../lib/helpers/erros.js';

const mensagens = {
  naoEncontrado: 'Categoria não encontrada',
  duplicado: 'Já existe uma categoria com esses dados',
  vinculado: 'Não é possível excluir esta categoria porque existem eventos vinculados',
};

// Listar categorias
export const listar = async (req, res) => {
  try {
    const filtros = filtrosCategoriaSchema.parse(req.query);
    const resultado = await CategoriaModel.buscarTodos(filtros);

    return res.json(resultado);
  } catch (error) {
    return tratarErro(res, error, 'listar categoria', mensagens);
  }
};

// Buscar categoria por ID
export const buscarPorId = async (req, res) => {
  const id = obterId(req.params.id);

  if (!id) {
    return res.status(400).json({ error: 'ID de categoria inválido' });
  }

  try {
    const categoria = await CategoriaModel.buscarPorId(id);

    if (!categoria) {
      return res.status(404).json({ error: 'Categoria não encontrada' });
    }

    return res.json({ data: categoria });
  } catch (error) {
    return tratarErro(res, error, 'buscar categoria', mensagens);
  }
};

// Criar categoria
export const criar = async (req, res) => {
  try {
    const dados = categoriaSchema.parse(req.body);
    const categoria = await new CategoriaModel(dados).criar();

    return res.status(201).json({
      message: 'Categoria criada com sucesso',
      data: categoria,
    });
  } catch (error) {
    return tratarErro(res, error, 'criar categoria', mensagens);
  }
};

// Atualizar categoria
export const atualizar = async (req, res) => {
  const id = obterId(req.params.id);

  if (!id) {
    return res.status(400).json({ error: 'ID de categoria inválido' });
  }

  try {
    const dados = categoriaSchema.parse(req.body);
    const categoria = await new CategoriaModel({ ...dados, id }).atualizar();

    return res.json({
      message: 'Categoria atualizada com sucesso',
      data: categoria,
    });
  } catch (error) {
    return tratarErro(res, error, 'atualizar categoria', mensagens);
  }
};

// Excluir categoria
export const deletar = async (req, res) => {
  const id = obterId(req.params.id);

  if (!id) {
    return res.status(400).json({ error: 'ID de categoria inválido' });
  }

  try {
    await new CategoriaModel({ id }).deletar();

    return res.json({ message: 'Categoria excluída com sucesso' });
  } catch (error) {
    return tratarErro(res, error, 'excluir categoria', mensagens);
  }
};
