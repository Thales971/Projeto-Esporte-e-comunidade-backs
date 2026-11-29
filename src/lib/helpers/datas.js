// O sistema considera o horário de Brasília (UTC-3; o Brasil não tem horário de verão desde 2019)
const FUSO = '-03:00';

// "2026-12-07" -> 07/12/2026 00:00 no horário de Brasília
export const inicioDoDia = (data) => new Date(`${data}T00:00:00${FUSO}`);

// Início do dia seguinte (usado como limite "menor que")
export const fimDoDia = (data) => {
  const fim = inicioDoDia(data);
  fim.setUTCDate(fim.getUTCDate() + 1);
  return fim;
};

// Date -> "19:30" no horário de Brasília
export const formatarHora = (data) =>
  new Date(data).toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'America/Sao_Paulo',
  });
