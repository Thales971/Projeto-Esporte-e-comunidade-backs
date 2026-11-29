import rateLimit from 'express-rate-limit';

// Nos testes automatizados o limite fica desligado
const emTeste = () => process.env.NODE_ENV === 'test';

// Segurança: bloqueia tentativas de adivinhar senha.
// Só conta logins que FALHARAM, então vários visitantes na mesma rede (ex.: feira) não são bloqueados.
export const limiteLogin = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  skip: emTeste,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Muitas tentativas de login. Tente novamente em 15 minutos.' },
});

// Evita criação de contas em massa a partir do mesmo IP
export const limiteCadastro = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 30,
  skip: emTeste,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Muitos cadastros a partir desta rede. Tente novamente mais tarde.' },
});
