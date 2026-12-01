select 'usuarios' t, count(*) n from usuarios union all select 'categorias',count(*) from categorias union all select 'locais',count(*) from locais union all select 'eventos',count(*) from eventos union all select 'inscricoes',count(*) from inscricoes union all select 'lista_espera',count(*) from lista_espera union all select 'avaliacoes',count(*) from avaliacoes union all select 'reservas',count(*) from reservas union all select 'notificacoes',count(*) from notificacoes
union all select 'RN18 vagas>capacidade', count(*) from eventos e join locais l on l.id=e."localId" where l.capacidade is not null and e."vagasTotal">l.capacidade
union all select 'RN14 vagas incoerentes', count(*) from eventos e where e."vagasDisponiveis" <> e."vagasTotal" - (select count(*) from inscricoes i where i."eventoId"=e.id and i.status<>'CANCELADO')
union all select 'RN11 eventos sobrepostos', count(*) from eventos a join eventos b on a."localId"=b."localId" and a.id<b.id and a.status<>'CANCELADO' and b.status<>'CANCELADO' and a."dataHora" < b."dataHora"+make_interval(mins=>b."duracaoMin") and b."dataHora" < a."dataHora"+make_interval(mins=>a."duracaoMin")
union all select 'reserva x evento sobrepostos', count(*) from reservas r join eventos e on e."localId"=r."localId" and e.status<>'CANCELADO' and r.status<>'CANCELADA' and r."dataHoraInicio" < e."dataHora"+make_interval(mins=>e."duracaoMin") and e."dataHora" < r."dataHoraFim"
union all select 'reservas sobrepostas', count(*) from reservas a join reservas b on a."localId"=b."localId" and a.id<b.id and a.status<>'CANCELADA' and b.status<>'CANCELADA' and a."dataHoraInicio"<b."dataHoraFim" and b."dataHoraInicio"<a."dataHoraFim"
union all select 'RN15 atleta em 2 eventos', count(*) from inscricoes i1 join inscricoes i2 on i1."usuarioId"=i2."usuarioId" and i1.id<i2.id and i1.status<>'CANCELADO' and i2.status<>'CANCELADO' join eventos a on a.id=i1."eventoId" join eventos b on b.id=i2."eventoId" where a.status<>'CANCELADO' and b.status<>'CANCELADO' and a."dataHora" < b."dataHora"+make_interval(mins=>b."duracaoMin") and b."dataHora" < a."dataHora"+make_interval(mins=>a."duracaoMin")
union all select 'RN02 fila em evento nao lotado', count(*) from lista_espera w join eventos e on e.id=w."eventoId" where e."vagasDisponiveis">0
union all select 'RN06 avaliacao sem presenca', count(*) from avaliacoes a left join inscricoes i on i."eventoId"=a."eventoId" and i."usuarioId"=a."usuarioId" and i.status='PRESENTE' where i.id is null
union all select 'RN12 evento cancelado com inscricao ativa', count(*) from inscricoes i join eventos e on e.id=i."eventoId" where e.status='CANCELADO' and i.status<>'CANCELADO'
union all select 'evento futuro finalizado/passado ativo', count(*) from eventos where (status='FINALIZADO' and "dataHora">now()) 
union all select 'sem imagem: eventos', count(*) from eventos where "imagemUrl" is null
union all select 'sem imagem: locais', count(*) from locais where "fotoUrl" is null
union all select 'sem imagem: categorias', count(*) from categorias where "imagemUrl" is null
union all select 'sem imagem: usuarios', count(*) from usuarios where "fotoUrl" is null
union all select 'evento finalizado', count(*) from eventos where status='FINALIZADO'
union all select 'evento cancelado', count(*) from eventos where status='CANCELADO'
union all select 'evento ativo lotado', count(*) from eventos where status='ATIVO' and "vagasDisponiveis"=0
union all select 'evento passado ainda ATIVO', count(*) from eventos where status='ATIVO' and "dataHora"+make_interval(mins=>"duracaoMin") < now();
