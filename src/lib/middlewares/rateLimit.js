import rateLimit from 'express-rate-limit';

// Nos testes automatizados o limite fica desligado
const emTeste = () => process.env.NODE_ENV === 'test';

// Conta que está tentando entrar (e-mail ou telefone, só com dígitos)
const contaDoLogin = (req) => {
  const { email, telefone } = req.body || {};
  if (email) return String(email).trim().toLowerCase();
  if (telefone) return String(telefone).replace(/\D/g, '');
  return '';
};

// Segurança: bloqueia tentativas de adivinhar senha.
// Conta só os logins que FALHARAM e separa por rede + conta: na feira todos usam o mesmo Wi-Fi,
// então quem erra a senha bloqueia apenas aquela conta, e não o login de todos os visitantes.
export const limiteLogin = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  keyGenerator: (req) => `${req.ip}|${contaDoLogin(req)}`,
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
