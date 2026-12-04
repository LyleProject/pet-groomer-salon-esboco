/* Pet Groomer Salon Franco City
   Decoração do site por época do ano. Roda antes de a página aparecer,
   para não "piscar" a decoração errada.

   COMO FUNCIONA (horário de Brasília):
   - Natal ........ de 20/11 até 25/12
   - Ano Novo ..... de 26/12 até 31/12
   - Normal ....... de 01/01 em diante (o resto do ano)
   - Horário de sábado de dezembro (até as 17h) vale o mês de dezembro inteiro.

   PRÉVIA: para mostrar uma decoração antes da data, abra o site com
   ?tema=natal, ?tema=ano-novo ou ?tema=normal no fim do endereço. */
(function () {
  'use strict';
  var html = document.documentElement;
  var month, day;

  try {
    var parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', month: 'numeric', day: 'numeric' }).formatToParts(new Date());
    for (var i = 0; i < parts.length; i++) {
      if (parts[i].type === 'month') month = Number(parts[i].value);
      if (parts[i].type === 'day') day = Number(parts[i].value);
    }
  } catch (e) { /* navegador antigo: usa o relógio do aparelho */ }
  if (!month || !day) { var d = new Date(); month = d.getMonth() + 1; day = d.getDate(); }

  var season = 'normal';
  if ((month === 11 && day >= 20) || (month === 12 && day <= 25)) season = 'natal';
  else if (month === 12 && day >= 26) season = 'ano-novo';

  var dez = month === 12;

  /* Prévia manual: só aceita os três nomes conhecidos */
  try {
    var t = new URLSearchParams(window.location.search).get('tema');
    if (t === 'natal' || t === 'ano-novo' || t === 'normal') {
      season = t;
      dez = t !== 'normal';
    }
  } catch (e) { /* sem prévia */ }

  html.setAttribute('data-season', season);
  if (dez) html.setAttribute('data-dez', '');
})();
