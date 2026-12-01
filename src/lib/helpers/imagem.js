import sharp from 'sharp';
import { randomUUID } from 'node:crypto';
import { supabase, BUCKET } from '../services/storage.js';
import { criarErro } from './erros.js';

// Redimensiona (máx. 1200 px), converte para WebP e envia ao Supabase Storage.
// Retorna a URL pública da imagem.
export const salvarImagem = async (arquivo, pasta, prefixo) => {
  if (!supabase) {
    throw criarErro(503, 'Upload de imagens indisponível: configure SUPABASE_URL e a chave do Storage');
  }

  let buffer;
  try {
    buffer = await sharp(arquivo.buffer)
      .rotate()
      .resize({ width: 1200, height: 1200, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer();
  } catch {
    throw criarErro(400, 'Arquivo de imagem inválido ou corrompido');
  }

  const caminho = `${pasta}/${prefixo}-${randomUUID()}.webp`;
  const { error } = await supabase.storage.from(BUCKET).upload(caminho, buffer, {
    contentType: 'image/webp',
    cacheControl: '31536000',
    upsert: false,
  });

  if (error) {
    console.error('Erro no Supabase Storage:', error.message);
    throw criarErro(502, 'Não foi possível salvar a imagem no armazenamento');
  }

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(caminho);
  return { url: data.publicUrl, caminho, tamanho: buffer.length };
};
