import LocalModel, { localSchema, filtrosLocalSchema, agendaSchema } from '../models/LocalModel.js';
import { obterId, tratarErro } from '../lib/helpers/erros.js';

const mensagens = {
  naoEncontrado: 'Local não encontrado',
  duplicado: 'Já existe um local com esses dados',
  vinculado: 'Não é possível excluir este local porque existem eventos ou reservas vinculados',
};

// Listar locais
export const listar = async (req, res) => {
  try {
    const filtros = filtrosLocalSchema.parse(req.query);
    const resultado = await LocalModel.buscarTodos(filtros);

    return res.json(resultado);
  } catch (error) {
    return tratarErro(res, error, 'listar local', mensagens);
  }
};

// Buscar local por ID
export const buscarPorId = async (req, res) => {
  const id = obterId(req.params.id);

  if (!id) {
    return res.status(400).json({ error: 'ID de local inválido' });
  }

  try {
    const local = await LocalModel.buscarPorId(id);

    if (!local) {
      return res.status(404).json({ error: 'Local não encontrado' });
    }

    return res.json({ data: local });
  } catch (error) {
    return tratarErro(res, error, 'buscar local', mensagens);
  }
};

// Horários ocupados do local em um dia (?data=AAAA-MM-DD)
export const agenda = async (req, res) => {
  const id = obterId(req.params.id);

  if (!id) {
    return res.status(400).json({ error: 'ID de local inválido' });
  }

  try {
    const { data } = agendaSchema.parse(req.query);
    const resultado = await LocalModel.buscarAgenda(id, data);

    return res.json({ data: resultado });
  } catch (error) {
    return tratarErro(res, error, 'buscar agenda do local', mensagens);
  }
};

// Criar local
export const criar = async (req, res) => {
  try {
    const dados = localSchema.parse(req.body);
    const local = await new LocalModel(dados).criar();

    return res.status(201).json({
      message: 'Local criado com sucesso',
      data: local,
    });
  } catch (error) {
    return tratarErro(res, error, 'criar local', mensagens);
  }
};

// Atualizar local
export const atualizar = async (req, res) => {
  const id = obterId(req.params.id);

  if (!id) {
    return res.status(400).json({ error: 'ID de local inválido' });
  }

  try {
    const dados = localSchema.parse(req.body);
    const local = await new LocalModel({ ...dados, id }).atualizar();

    return res.json({
      message: 'Local atualizado com sucesso',
      data: local,
    });
  } catch (error) {
    return tratarErro(res, error, 'atualizar local', mensagens);
  }
};

// Excluir local
export const deletar = async (req, res) => {
  const id = obterId(req.params.id);

  if (!id) {
    return res.status(400).json({ error: 'ID de local inválido' });
  }

  try {
    await new LocalModel({ id }).deletar();

    return res.json({ message: 'Local excluído com sucesso' });
  } catch (error) {
    return tratarErro(res, error, 'excluir local', mensagens);
  }
};
