import { prisma } from '../lib/services/prismaClient.js';
import { obterId, tratarErro } from '../lib/helpers/erros.js';
import { salvarImagem } from '../lib/helpers/imagem.js';

const exigirArquivo = (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: 'Envie uma imagem no campo "imagem" (multipart/form-data)' });
    return false;
  }
  return true;
};

// Imagem de capa do evento (somente o organizador dono)
export const imagemEvento = async (req, res) => {
  const id = obterId(req.params.id);
  if (!id) return res.status(400).json({ error: 'ID de evento inválido' });

  try {
    const evento = await prisma.evento.findUnique({ where: { id }, select: { id: true, organizadorId: true } });
    if (!evento) return res.status(404).json({ error: 'Evento não encontrado' });
    if (evento.organizadorId !== req.usuario.id) {
      return res.status(403).json({ error: 'Apenas o organizador pode alterar a imagem deste evento' });
    }
    if (!exigirArquivo(req, res)) return undefined;

    const imagem = await salvarImagem(req.file, 'eventos', `evento-${id}`);
    const atualizado = await prisma.evento.update({
      where: { id },
      data: { imagemUrl: imagem.url },
      select: { id: true, titulo: true, imagemUrl: true },
    });

    return res.json({ message: 'Imagem do evento atualizada', data: { ...imagem, evento: atualizado } });
  } catch (error) {
    return tratarErro(res, error, 'enviar imagem do evento');
  }
};

// Imagem de capa da modalidade/categoria (organizador)
export const imagemCategoria = async (req, res) => {
  const id = obterId(req.params.id);
  if (!id) return res.status(400).json({ error: 'ID de categoria inválido' });

  try {
    const categoria = await prisma.categoria.findUnique({ where: { id }, select: { id: true } });
    if (!categoria) return res.status(404).json({ error: 'Categoria não encontrada' });
    if (!exigirArquivo(req, res)) return undefined;

    const imagem = await salvarImagem(req.file, 'categorias', `categoria-${id}`);
    const atualizado = await prisma.categoria.update({
      where: { id },
      data: { imagemUrl: imagem.url },
      select: { id: true, nome: true, imagemUrl: true },
    });

    return res.json({ message: 'Imagem da categoria atualizada', data: { ...imagem, categoria: atualizado } });
  } catch (error) {
    return tratarErro(res, error, 'enviar imagem da categoria');
  }
};

// Foto do local/quadra (organizador)
export const fotoLocal = async (req, res) => {
  const id = obterId(req.params.id);
  if (!id) return res.status(400).json({ error: 'ID de local inválido' });

  try {
    const local = await prisma.local.findUnique({ where: { id }, select: { id: true } });
    if (!local) return res.status(404).json({ error: 'Local não encontrado' });
    if (!exigirArquivo(req, res)) return undefined;

    const imagem = await salvarImagem(req.file, 'locais', `local-${id}`);
    const atualizado = await prisma.local.update({
      where: { id },
      data: { fotoUrl: imagem.url },
      select: { id: true, nome: true, fotoUrl: true },
    });

    return res.json({ message: 'Foto do local atualizada', data: { ...imagem, local: atualizado } });
  } catch (error) {
    return tratarErro(res, error, 'enviar foto do local');
  }
};

// Foto de perfil do usuário logado
export const fotoPerfil = async (req, res) => {
  if (!exigirArquivo(req, res)) return undefined;

  try {
    const imagem = await salvarImagem(req.file, 'usuarios', `usuario-${req.usuario.id}`);
    const atualizado = await prisma.usuario.update({
      where: { id: req.usuario.id },
      data: { fotoUrl: imagem.url },
      select: { id: true, nome: true, fotoUrl: true },
    });

    return res.json({ message: 'Foto de perfil atualizada', data: { ...imagem, usuario: atualizado } });
  } catch (error) {
    return tratarErro(res, error, 'enviar foto de perfil');
  }
};
