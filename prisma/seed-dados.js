// Dados FICTÍCIOS de demonstração (região de Valinhos, Campinas e Vinhedo - SP).
// Fotos: Wikimedia Commons (licenças livres, créditos em docs/creditos-imagens.md),
// convertidas para WebP e hospedadas no bucket "imagens" do Supabase Storage.

export const fotoUrl = (caminho) => {
  const base = (process.env.SUPABASE_URL || 'https://crpnbayywurhplblnnfm.supabase.co').replace(/\/$/, '');
  const bucket = process.env.SUPABASE_BUCKET || 'imagens';
  return `${base}/storage/v1/object/public/${bucket}/seed/${caminho}`;
};
export const foto = (chave) => fotoUrl(`fotos/${chave.replace(/_/g, '-')}.webp`);
export const avatar = (apelido) => fotoUrl(`avatares/${apelido}.webp`);

// [nome, cor, ícone, descrição, foto de capa]
export const MODALIDADES = [
  ['Futebol', '#10B981', 'futebol', 'Peladas, society e campo: o esporte mais jogado do bairro.', 'futebol_2'],
  ['Vôlei', '#F59E0B', 'volei', 'Vôlei de quadra 6x6, treinos e jogos recreativos.', 'volei_7'],
  ['Beach Tennis', '#3B82F6', 'beach-tennis', 'Duplas na areia com raquete e bolinha de baixa pressão.', 'beach_tennis_1'],
  ['Basquete', '#6366F1', 'basquete', 'Rachas 3x3 e jogos 5x5 em quadras abertas e ginásios.', 'basquete_1'],
  ['Corrida', '#22C55E', 'corrida', 'Treinos em grupo, provas de rua e longões no parque.', 'corrida_6'],
  ['Tênis', '#EF4444', 'tennis', 'Simples e duplas em quadras de saibro e rápidas.', 'tenis_4'],
  ['Futsal', '#8B5CF6', 'futsal', 'Futebol de salão 5x5 em ginásios cobertos.', 'futsal_5'],
  ['Handebol', '#F97316', 'handball', 'Jogos recreativos e treinos de handebol de quadra.', 'handebol_0'],
  ['Futevôlei', '#EAB308', 'futevolei', 'Vôlei jogado com os pés na areia, em duplas.', 'futevolei_1'],
  ['Tênis de Mesa', '#EC4899', 'tenis-de-mesa', 'Pingue-pongue competitivo e recreativo, simples e duplas.', 'tenis_mesa_3'],
  ['Ciclismo', '#14B8A6', 'ciclismo', 'Pedais em grupo de estrada e circuitos urbanos.', 'ciclismo_1'],
  ['Natação', '#0EA5E9', 'natacao', 'Treinos técnicos e de resistência em piscina semiolímpica.', 'natacao_1'],
  ['Funcional', '#84CC16', 'funcional', 'Treino funcional e calistenia ao ar livre.', 'funcional_1'],
  ['Skate', '#64748B', 'skate', 'Sessões de street e bowl para todos os níveis.', 'skate_1'],
  ['Vôlei de Praia', '#F43F5E', 'volei-de-praia', 'Duplas e quartetos na areia.', 'volei_praia_3'],
];

export const LOCAIS = [
  { nome: 'Arena Parque Sul - Quadra 1', foto: 'society_6' },
  { nome: 'Complexo Vila Olímpia - Areia 3', foto: 'beach_tennis_3' },
  { nome: 'Clube Pinheiros - Ginásio B', foto: 'ginasio_4' },
  { nome: 'Centro Esportivo Norte - Quadra A', foto: 'quadra_poli_1' },
  { nome: 'Parque Municipal - Pista de Corrida', foto: 'pista_7' },
  { nome: 'Tênis Club Valinhos - Quadra 2', foto: 'quadra_saibro_3' },
  {
    nome: 'Arena Taquaral - Quadras de Areia', endereco: 'Av. Heitor Penteado, 1800', bairro: 'Taquaral',
    cidade: 'Campinas', cep: '13087-000', capacidade: 12, tipo: 'Areia', precoHora: 140,
    comodidades: ['Areia tratada', 'Iluminação LED', 'Lanchonete', 'Estacionamento'], foto: 'quadra_areia_0',
  },
  {
    nome: 'Ginásio Poliesportivo Vila Santana', endereco: 'Rua Sete de Setembro, 210', bairro: 'Vila Santana',
    cidade: 'Valinhos', cep: '13271-000', capacidade: 20, tipo: 'Ginásio', precoHora: 160,
    comodidades: ['Piso flutuante', 'Vestiário', 'Arquibancada', 'Bebedouro'], foto: 'ginasio_5',
  },
  {
    nome: 'Clube de Campo Barão Geraldo - Piscina', endereco: 'Av. Albino José Barbosa de Oliveira, 1200', bairro: 'Barão Geraldo',
    cidade: 'Campinas', cep: '13084-000', capacidade: 16, tipo: 'Piscina', precoHora: 200,
    comodidades: ['Piscina semiolímpica aquecida', 'Vestiário com chuveiro', 'Raias demarcadas'], foto: 'natacao_3',
  },
  {
    nome: 'Centro de Tênis de Mesa Vila Santana', endereco: 'Rua Dom Pedro II, 95', bairro: 'Vila Santana',
    cidade: 'Valinhos', cep: '13271-100', capacidade: 12, tipo: 'Salão', precoHora: 60,
    comodidades: ['6 mesas oficiais', 'Ambiente climatizado', 'Empréstimo de raquetes'], foto: 'tenis_mesa_5',
  },
  {
    nome: 'Skate Park Valinhos', endereco: 'Av. dos Esportes, 300', bairro: 'Centro',
    cidade: 'Valinhos', cep: '13270-010', capacidade: 30, tipo: 'Pista de skate', precoHora: 0,
    comodidades: ['Bowl', 'Área street', 'Iluminação noturna'], foto: 'skate_6',
  },
  {
    nome: 'Quadra Society Ortizes', endereco: 'Estrada dos Ortizes, 1500', bairro: 'Ortizes',
    cidade: 'Valinhos', cep: '13278-000', capacidade: 14, tipo: 'Society', precoHora: 170,
    comodidades: ['Grama sintética', 'Vestiário', 'Churrasqueira', 'Estacionamento grátis'], foto: 'society_3',
  },
  {
    nome: 'Ginásio Municipal de Vinhedo', endereco: 'Av. Independência, 2000', bairro: 'Centro',
    cidade: 'Vinhedo', cep: '13280-000', capacidade: 24, tipo: 'Ginásio', precoHora: 150,
    comodidades: ['Quadra oficial', 'Arquibancada', 'Vestiário', 'Placar eletrônico'], foto: 'ginasio_0',
  },
  {
    nome: 'Praça de Esportes do Cambuí', endereco: 'Rua Coronel Quirino, 1100', bairro: 'Cambuí',
    cidade: 'Campinas', cep: '13025-000', capacidade: 12, tipo: 'Quadra', precoHora: 90,
    comodidades: ['Quadra poliesportiva', 'Iluminação', 'Bebedouro'], foto: 'quadra_poli_4',
  },
  {
    nome: 'Lagoa do Taquaral - Circuito de Ciclismo', endereco: 'Av. Dr. Heitor Penteado, s/n', bairro: 'Taquaral',
    cidade: 'Campinas', cep: '13087-000', capacidade: 60, tipo: 'Circuito', precoHora: 0,
    comodidades: ['Ciclovia', 'Área verde', 'Banheiros públicos'], foto: 'parque_6',
  },
  {
    nome: 'Espaço Funcional Jardim Pinheiros', endereco: 'Rua das Hortênsias, 410', bairro: 'Jardim Pinheiros',
    cidade: 'Valinhos', cep: '13273-000', capacidade: 20, tipo: 'Ao ar livre', precoHora: 80,
    comodidades: ['Barras de calistenia', 'Piso emborrachado', 'Bebedouro'], foto: 'funcional_5',
  },
  {
    nome: 'Arena Society Vinhedo', endereco: 'Rua Monteiro de Barros, 750', bairro: 'Jardim Itália',
    cidade: 'Vinhedo', cep: '13282-000', capacidade: 14, tipo: 'Society', precoHora: 180,
    comodidades: ['Grama sintética', 'Iluminação LED', 'Vestiário', 'Lanchonete'], foto: 'society_10',
  },
];

// Organizadores novos (o organizador original lucas@esporte.com é mantido)
export const ORGANIZADORES = [
  ['patricia', 'Patrícia Gomes', 'Cambuí', '19991234501', 'Professora de educação física. Organiza vôlei, beach tennis e futevôlei na região de Campinas.'],
  ['marcos', 'Marcos Oliveira', 'Vila Santana', '19991234502', 'Técnico amador de futsal e basquete. Rachas semanais em Valinhos e Vinhedo.'],
  ['renata', 'Renata Duarte', 'Taquaral', '19991234503', 'Treinadora de corrida e triatlo. Grupos de corrida, pedal e natação.'],
];

// Atletas do seed original: [apelido, sexo, bairro, bio]
export const ATLETAS_ORIGINAIS = {
  rafael: ['M', 'Jardim Pinheiros', 'Goleiro há 10 anos. Peladas às quartas e sábados.'],
  thiago: ['M', 'Vila Santana', 'Fixo no futsal, também jogo vôlei.'],
  camila: ['F', 'Centro', 'Ala no futsal e corredora de 5K.'],
  lucasf: ['M', 'Ortizes', 'Pivô, sempre no racha de sexta.'],
  bruno: ['M', 'Jardim Santa Marina', 'Jogo de tudo um pouco, principalmente futebol.'],
  gabriel: ['M', 'Castelo', 'Goleiro e jogador de basquete nas horas vagas.'],
  mariana: ['F', 'Cambuí', 'Levantadora, apaixonada por vôlei e beach tennis.'],
  felipe: ['M', 'Taquaral', 'Central no vôlei, curto pedal no fim de semana.'],
  juliana: ['F', 'Barão Geraldo', 'Líbero e nadadora.'],
  rodrigo: ['M', 'Jardim Paiquerê', 'Ponteiro no vôlei de quadra.'],
  ana: ['F', 'Nova Campinas', 'Oposta, jogo vôlei desde a escola.'],
  pedro: ['M', 'Centro', 'Central no vôlei e ala no basquete.'],
  carla: ['F', 'Jardim Itália', 'Levantadora e corredora.'],
  diego: ['M', 'Sousas', 'Ponteiro, também pratico tênis de mesa.'],
  bianca: ['F', 'Vila Santana', 'Líbero, começando no beach tennis.'],
};

// Atletas novos: [apelido, nome, sexo, bairro, posição, vínculo]
export const ATLETAS_NOVOS = [
  ['larissa', 'Larissa Fernandes', 'F', 'Cambuí', 'Ponteira', 'MENSALISTA'],
  ['beatriz', 'Beatriz Carvalho', 'F', 'Taquaral', 'Corredora', 'AVULSO'],
  ['fernanda', 'Fernanda Ribeiro', 'F', 'Barão Geraldo', 'Nadadora', 'MENSALISTA'],
  ['isabela', 'Isabela Martins', 'F', 'Vila Santana', 'Armadora', 'AVULSO'],
  ['leticia', 'Letícia Barbosa', 'F', 'Jardim Pinheiros', 'Ala', 'MENSALISTA'],
  ['natalia', 'Natália Correia', 'F', 'Centro', 'Ciclista', 'AVULSO'],
  ['priscila', 'Priscila Araújo', 'F', 'Ortizes', 'Goleira', 'MENSALISTA'],
  ['aline', 'Aline Teixeira', 'F', 'Sousas', 'Atacante', 'AVULSO'],
  ['vanessa', 'Vanessa Moreira', 'F', 'Jardim Paiquerê', 'Central', 'AVULSO'],
  ['debora', 'Débora Lima', 'F', 'Castelo', 'Levantadora', 'MENSALISTA'],
  ['gabriela', 'Gabriela Pinto', 'F', 'Nova Campinas', 'Mesatenista', 'AVULSO'],
  ['tatiane', 'Tatiane Soares', 'F', 'Jardim Itália', 'Pivô', 'AVULSO'],
  ['matheus', 'Matheus Almeida', 'M', 'Taquaral', 'Atacante', 'MENSALISTA'],
  ['leonardo', 'Leonardo Cardoso', 'M', 'Cambuí', 'Armador', 'AVULSO'],
  ['gustavo', 'Gustavo Nascimento', 'M', 'Barão Geraldo', 'Nadador', 'AVULSO'],
  ['vinicius', 'Vinícius Batista', 'M', 'Vila Santana', 'Fixo', 'MENSALISTA'],
  ['eduardo', 'Eduardo Mendonça', 'M', 'Centro', 'Zagueiro', 'AVULSO'],
  ['andre', 'André Freitas', 'M', 'Jardim Pinheiros', 'Ciclista', 'MENSALISTA'],
  ['ricardo', 'Ricardo Campos', 'M', 'Centro', 'Meia', 'AVULSO'],
  ['caio', 'Caio Vieira', 'M', 'Sousas', 'Skatista', 'AVULSO'],
  ['henrique', 'Henrique Moura', 'M', 'Ortizes', 'Goleiro', 'MENSALISTA'],
  ['joaopedro', 'João Pedro Rezende', 'M', 'Castelo', 'Ala-pivô', 'AVULSO'],
  ['marcelo', 'Marcelo Dias', 'M', 'Jardim Santa Marina', 'Corredor', 'MENSALISTA'],
  ['otavio', 'Otávio Lacerda', 'M', 'Nova Campinas', 'Mesatenista', 'AVULSO'],
  ['samuel', 'Samuel Prado', 'M', 'Jardim Itália', 'Ponta', 'AVULSO'],
];

// Eventos novos: título, modalidade, local, organizador, dias a partir de hoje, hora, duração (min),
// vagas, preço, nível, gênero, situação ('finalizado' | 'cancelado' | 'ativo'), ocupação (0..1) ou fila (lotado)
export const EVENTOS = [
  // ----- passados e finalizados -----
  ['Pelada de Domingo - Society', 'Futebol', 'Arena Parque Sul - Quadra 1', 'marcos', -28, '09:00', 90, 14, 20, 'INTERMEDIARIO', 'MASCULINO', 'finalizado', 0.9],
  ['Treino de Vôlei Feminino', 'Vôlei', 'Clube Pinheiros - Ginásio B', 'patricia', -25, '19:00', 90, 12, 25, 'INTERMEDIARIO', 'FEMININO', 'finalizado', 0.9],
  ['Corrida 5K Lagoa do Taquaral', 'Corrida', 'Lagoa do Taquaral - Circuito de Ciclismo', 'renata', -21, '07:00', 75, 60, 0, 'LIVRE', 'MISTO', 'finalizado', 0.55],
  ['Beach Tennis - Torneio Relâmpago', 'Beach Tennis', 'Arena Taquaral - Quadras de Areia', 'patricia', -20, '16:00', 180, 12, 45, 'INTERMEDIARIO', 'MISTO', 'finalizado', 1],
  ['Basquete 3x3 - Racha do Cambuí', 'Basquete', 'Praça de Esportes do Cambuí', 'marcos', -18, '10:00', 120, 12, 0, 'LIVRE', 'MISTO', 'finalizado', 0.75],
  ['Futsal Quinta à Noite', 'Futsal', 'Ginásio Poliesportivo Vila Santana', 'marcos', -16, '20:00', 90, 12, 18, 'INTERMEDIARIO', 'MASCULINO', 'finalizado', 1],
  ['Natação - Treino Técnico de Crawl', 'Natação', 'Clube de Campo Barão Geraldo - Piscina', 'renata', -14, '07:00', 60, 12, 35, 'INICIANTE', 'MISTO', 'finalizado', 0.8],
  ['Pedal Noturno Taquaral', 'Ciclismo', 'Lagoa do Taquaral - Circuito de Ciclismo', 'renata', -12, '19:30', 120, 30, 0, 'INTERMEDIARIO', 'MISTO', 'finalizado', 0.6],
  ['Futevôlei - Duplas Mistas', 'Futevôlei', 'Complexo Vila Olímpia - Areia 3', 'patricia', -10, '17:00', 120, 8, 30, 'INTERMEDIARIO', 'MISTO', 'finalizado', 1],
  ['Handebol Recreativo', 'Handebol', 'Ginásio Municipal de Vinhedo', 'marcos', -9, '19:00', 90, 16, 15, 'LIVRE', 'MISTO', 'finalizado', 0.8],
  ['Tênis de Mesa - Torneio Interno', 'Tênis de Mesa', 'Centro de Tênis de Mesa Vila Santana', 'renata', -7, '14:00', 180, 12, 20, 'LIVRE', 'MISTO', 'finalizado', 0.9],
  ['Funcional ao Ar Livre - Sábado', 'Funcional', 'Espaço Funcional Jardim Pinheiros', 'renata', -5, '08:00', 60, 20, 15, 'LIVRE', 'MISTO', 'finalizado', 0.7],
  ['Vôlei de Praia 4x4', 'Vôlei de Praia', 'Arena Taquaral - Quadras de Areia', 'patricia', -4, '09:00', 120, 8, 25, 'INTERMEDIARIO', 'MISTO', 'finalizado', 1],
  ['Society Sábado à Tarde', 'Futebol', 'Quadra Society Ortizes', 'lucas', -3, '15:00', 90, 14, 25, 'LIVRE', 'MASCULINO', 'finalizado', 0.85],
  ['Skate - Sessão para Iniciantes', 'Skate', 'Skate Park Valinhos', 'marcos', -2, '16:00', 120, 15, 0, 'INICIANTE', 'MISTO', 'finalizado', 0.6],
  // ----- cancelados -----
  ['Tênis em Dupla - Saibro', 'Tênis', 'Tênis Club Valinhos - Quadra 2', 'patricia', -11, '08:00', 90, 4, 40, 'INTERMEDIARIO', 'MISTO', 'cancelado', 0.5, 'Quadra interditada por causa da chuva'],
  ['Corrida Noturna 10K', 'Corrida', 'Parque Municipal - Pista de Corrida', 'renata', -6, '20:00', 90, 40, 0, 'AVANCADO', 'MISTO', 'cancelado', 0.2, 'Previsão de tempestade para o horário'],
  ['Basquete Feminino 5x5', 'Basquete', 'Ginásio Municipal de Vinhedo', 'marcos', 6, '19:00', 90, 12, 10, 'INTERMEDIARIO', 'FEMININO', 'cancelado', 0.35, 'Ginásio reservado para evento da prefeitura'],
  // ----- futuros -----
  ['Futevôlei Fim de Tarde', 'Futevôlei', 'Arena Taquaral - Quadras de Areia', 'patricia', 1, '17:30', 90, 8, 30, 'INTERMEDIARIO', 'MISTO', 'ativo', { lotado: 2 }],
  ['Natação - Treino de Resistência', 'Natação', 'Clube de Campo Barão Geraldo - Piscina', 'renata', 2, '06:30', 60, 12, 35, 'INTERMEDIARIO', 'MISTO', 'ativo', 0.5],
  ['Racha de Basquete - Quarta', 'Basquete', 'Praça de Esportes do Cambuí', 'marcos', 2, '19:00', 90, 12, 0, 'LIVRE', 'MISTO', 'ativo', 0.6],
  ['Society dos Amigos - Ortizes', 'Futebol', 'Quadra Society Ortizes', 'lucas', 3, '20:00', 90, 14, 25, 'INTERMEDIARIO', 'MASCULINO', 'ativo', { lotado: 3 }],
  ['Pedal Matinal - 30 km', 'Ciclismo', 'Lagoa do Taquaral - Circuito de Ciclismo', 'renata', 4, '06:00', 150, 30, 0, 'INTERMEDIARIO', 'MISTO', 'ativo', 0.4],
  ['Beach Tennis Iniciante - Aula Coletiva', 'Beach Tennis', 'Arena Taquaral - Quadras de Areia', 'patricia', 5, '09:00', 90, 8, 40, 'INICIANTE', 'MISTO', 'ativo', 0.5],
  ['Handebol Misto - Vinhedo', 'Handebol', 'Ginásio Municipal de Vinhedo', 'marcos', 5, '20:00', 90, 16, 15, 'LIVRE', 'MISTO', 'ativo', 0.45],
  ['Funcional + Alongamento', 'Funcional', 'Espaço Funcional Jardim Pinheiros', 'renata', 6, '07:30', 60, 20, 15, 'LIVRE', 'MISTO', 'ativo', 0.35],
  ['Tênis de Mesa - Noite de Duplas', 'Tênis de Mesa', 'Centro de Tênis de Mesa Vila Santana', 'renata', 7, '19:30', 120, 12, 20, 'LIVRE', 'MISTO', 'ativo', { lotado: 2 }],
  ['Vôlei Misto - Treino Tático', 'Vôlei', 'Clube Pinheiros - Ginásio B', 'patricia', 8, '19:00', 90, 12, 28, 'INTERMEDIARIO', 'MISTO', 'ativo', 0.65],
  ['Futsal Masculino - Vila Santana', 'Futsal', 'Ginásio Poliesportivo Vila Santana', 'marcos', 8, '21:00', 60, 10, 18, 'INTERMEDIARIO', 'MASCULINO', 'ativo', 0.6],
  ['Corrida 10K - Treino Longo', 'Corrida', 'Parque Municipal - Pista de Corrida', 'renata', 9, '06:30', 90, 50, 0, 'AVANCADO', 'MISTO', 'ativo', 0.3],
  ['Skate Street - Desafio de Manobras', 'Skate', 'Skate Park Valinhos', 'marcos', 10, '15:00', 120, 20, 0, 'INTERMEDIARIO', 'MISTO', 'ativo', 0.3],
  ['Vôlei de Praia - Duplas', 'Vôlei de Praia', 'Complexo Vila Olímpia - Areia 3', 'patricia', 11, '16:00', 120, 8, 30, 'AVANCADO', 'MISTO', 'ativo', 0.5],
  ['Society Vinhedo - Quinta 21h', 'Futebol', 'Arena Society Vinhedo', 'lucas', 12, '21:00', 90, 14, 22, 'LIVRE', 'MASCULINO', 'ativo', 0.5],
  ['Tênis - Clínica no Saibro', 'Tênis', 'Tênis Club Valinhos - Quadra 2', 'patricia', 13, '09:00', 90, 4, 60, 'INICIANTE', 'MISTO', 'ativo', { lotado: 2 }],
  ['Natação Master - Revezamento', 'Natação', 'Clube de Campo Barão Geraldo - Piscina', 'renata', 14, '08:00', 90, 16, 35, 'AVANCADO', 'MISTO', 'ativo', 0.3],
  ['Basquete 5x5 - Centro Norte', 'Basquete', 'Centro Esportivo Norte - Quadra A', 'marcos', 15, '19:00', 90, 10, 12, 'INTERMEDIARIO', 'MISTO', 'ativo', 0.4],
  ['Racha de Futsal - Sábado', 'Futsal', 'Centro Esportivo Norte - Quadra A', 'lucas', 16, '10:00', 90, 10, 15, 'LIVRE', 'MISTO', 'ativo', 0.6],
  ['Beach Tennis - Ranking Mensal', 'Beach Tennis', 'Complexo Vila Olímpia - Areia 3', 'patricia', 17, '15:00', 180, 8, 50, 'AVANCADO', 'MISTO', 'ativo', 0.25],
  ['Futebol Feminino - Society', 'Futebol', 'Arena Parque Sul - Quadra 1', 'lucas', 18, '19:00', 90, 14, 20, 'LIVRE', 'FEMININO', 'ativo', 0.4],
  ['Futevôlei - Treino Técnico', 'Futevôlei', 'Arena Taquaral - Quadras de Areia', 'patricia', 20, '18:00', 90, 12, 25, 'INICIANTE', 'MISTO', 'ativo', 0.15],
  ['Handebol Feminino - Treino', 'Handebol', 'Ginásio Poliesportivo Vila Santana', 'marcos', 21, '19:00', 90, 14, 10, 'INTERMEDIARIO', 'FEMININO', 'ativo', 0.3],
  ['Corrida Rústica de Natal', 'Corrida', 'Lagoa do Taquaral - Circuito de Ciclismo', 'renata', 23, '07:00', 90, 60, 15, 'LIVRE', 'MISTO', 'ativo', 0.2],
  ['Funcional Intenso - HIIT', 'Funcional', 'Espaço Funcional Jardim Pinheiros', 'renata', 24, '18:30', 45, 20, 20, 'AVANCADO', 'MISTO', 'ativo', 0.1],
];

export const DESCRICOES = {
  Futebol: ['Times sorteados na hora, jogo de 10 minutos ou 2 gols.', 'Chuteira society obrigatória. Colete fornecido pela organização.'],
  'Vôlei': ['Rodízio de times a cada set de 25 pontos.', 'Joelheira recomendada. Chegue 10 minutos antes para o aquecimento.'],
  'Beach Tennis': ['Duplas sorteadas, partidas de 6 games com tie-break.', 'Raquete própria ou emprestada no local. Protetor solar recomendado.'],
  Basquete: ['Jogos de 15 minutos ou 21 pontos, quem ganha fica.', 'Tênis com sola que não marque a quadra.'],
  Corrida: ['Percurso sinalizado com apoio de hidratação.', 'Leve água e chegue 15 minutos antes para o alongamento.'],
  'Tênis': ['Partidas em sets curtos com rodízio de duplas.', 'Calçado próprio para saibro.'],
  Futsal: ['Futsal 5x5, partidas de 10 minutos.', 'Tênis de futsal obrigatório. Proibido chuteira com travas.'],
  Handebol: ['Jogo recreativo com rodízio de times.', 'Sem resina. Uso de tênis de quadra.'],
  'Futevôlei': ['Duplas mistas com rodízio, jogos de 18 pontos.', 'Proibido uso das mãos. Bola oficial fornecida.'],
  'Tênis de Mesa': ['Chaves de grupos e eliminatória em melhor de 3 sets.', 'Raquetes disponíveis para empréstimo.'],
  Ciclismo: ['Pelotão com ritmo controlado e paradas de reagrupamento.', 'Capacete obrigatório. Bicicleta revisada e luzes para o noturno.'],
  'Natação': ['Treino dividido por raias conforme o ritmo.', 'Touca e óculos obrigatórios. Banho antes de entrar na piscina.'],
  Funcional: ['Circuito com estações de força, mobilidade e cardio.', 'Leve garrafa de água e toalha.'],
  Skate: ['Sessão orientada com instrutor e área separada por nível.', 'Capacete obrigatório; joelheira e cotoveleira recomendadas.'],
  'Vôlei de Praia': ['Jogos na areia em sets de 21 pontos.', 'Óculos de sol e protetor recomendados.'],
};

export const COMENTARIOS = {
  5: ['Organização impecável, começou no horário.', 'Melhor evento do mês, galera muito parceira!', 'Local excelente e times bem equilibrados.', 'Voltarei com certeza, muito bem organizado.', 'Ótimo nível técnico e clima muito bom.'],
  4: ['Muito bom, só atrasou uns minutos para começar.', 'Gostei bastante, o local poderia ter mais sombra.', 'Bom evento, faltou só um pouco de água.', 'Times bons, organização atenciosa.'],
  3: ['Foi ok, mas o nível ficou desequilibrado.', 'Legal, porém o vestiário estava cheio.', 'Razoável, poderia ter mais rodízio.'],
};
