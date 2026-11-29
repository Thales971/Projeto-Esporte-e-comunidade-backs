import DashboardModel from '../models/DashboardModel.js';
import { tratarErro } from '../lib/helpers/erros.js';

// Estatísticas dos eventos do organizador logado
export const estatisticas = async (req, res) => {
  try {
    const data = await DashboardModel.estatisticas(req.usuario.id);

    return res.json({ data });
  } catch (error) {
    return tratarErro(res, error, 'buscar estatísticas');
  }
};

export const eventosPopulares = async (req, res) => {
  try {
    const data = await DashboardModel.eventosPopulares(req.usuario.id);

    return res.json({ data });
  } catch (error) {
    return tratarErro(res, error, 'buscar eventos populares');
  }
};
