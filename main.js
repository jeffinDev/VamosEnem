import './style.css'

// ========== DADOS GLOBAIS ==========

// Temas de redação disponíveis
const temasRedacao = [
  "Impacto das redes sociais na saúde mental dos jovens",
  "Desafios da educação no Brasil",
  "Desinformação e fake news na sociedade",
  "Violência contra a mulher",
  "Inclusão social de pessoas com deficiência",
  "Meio ambiente e sustentabilidade",
  "Desigualdade social no Brasil",
  "Saúde mental dos estudantes",
  "O papel da tecnologia na educação",
  "Mobilidade urbana nas grandes cidades",
  "Democratização do acesso à cultura",
  "Combate ao racismo estrutural",
  "Segurança alimentar e fome no Brasil",
  "Trabalho infantil no Brasil",
  "Envelhecimento da população brasileira"
];

// Frases motivacionais
const frasesMotivacionais = [
  "Acredite em você! Cada dia de estudo é um passo mais perto da aprovação.",
  "O sucesso é a soma de pequenos esforços repetidos dia após dia.",
  "Você é capaz de conquistar seus sonhos! Continue firme nos estudos.",
  "A disciplina é a ponte entre seus objetivos e suas conquistas.",
  "Não desista! Os dias difíceis fazem parte da jornada rumo ao sucesso.",
  "Seu futuro está sendo construído agora, com cada hora de estudo.",
  "Confie no processo. Seu esforço vai valer a pena!",
  "Você não precisa ser perfeito, apenas persistente.",
  "Cada questão resolvida é uma vitória conquistada!",
  "O ENEM é só uma etapa. Você vai além!"
];

// Data do ENEM 2025 (primeiro domingo de novembro)
const dataEnem = new Date('2025-11-02');

// ========== FUNÇÕES DE ARMAZENAMENTO (LocalStorage) ==========

// Salvar disponibilidade no localStorage
function salvarDisponibilidade(disponibilidade) {
  localStorage.setItem('disponibilidade', JSON.stringify(disponibilidade));
}

// Carregar disponibilidade do localStorage
function carregarDisponibilidade() {
  const dados = localStorage.getItem('disponibilidade');
  return dados ? JSON.parse(dados) : null;
}

// Salvar planejamentos no localStorage
function salvarPlanejamentos(planejamentos) {
  localStorage.setItem('planejamentos', JSON.stringify(planejamentos));
}

// Carregar planejamentos do localStorage
function carregarPlanejamentos() {
  const dados = localStorage.getItem('planejamentos');
  return dados ? JSON.parse(dados) : [];
}

// Salvar redações no localStorage
function salvarRedacoes(redacoes) {
  localStorage.setItem('redacoes', JSON.stringify(redacoes));
}

// Carregar redações do localStorage
function carregarRedacoes() {
  const dados = localStorage.getItem('redacoes');
  return dados ? JSON.parse(dados) : [];
}

// ========== FUNÇÕES UTILITÁRIAS ==========

// Formatar data para exibição (dd/mm/aaaa)
function formatarData(dataString) {
  const data = new Date(dataString + 'T00:00:00');
  const dia = String(data.getDate()).padStart(2, '0');
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const ano = data.getFullYear();
  return `${dia}/${mes}/${ano}`;
}

// Verificar se a data é hoje
function ehHoje(dataString) {
  const hoje = new Date();
  const data = new Date(dataString + 'T00:00:00');
  return data.toDateString() === hoje.toDateString();
}

// Calcular dias restantes para o ENEM
function calcularDiasRestantes() {
  const hoje = new Date();
  const diferenca = dataEnem - hoje;
  const dias = Math.ceil(diferenca / (1000 * 60 * 60 * 24));
  return dias > 0 ? dias : 0;
}

// Escolher frase motivacional aleatória
function escolherFraseMotivacional() {
  const indice = Math.floor(Math.random() * frasesMotivacionais.length);
  return frasesMotivacionais[indice];
}

// Escolher tema de redação aleatório
function escolherTemaAleatorio() {
  const indice = Math.floor(Math.random() * temasRedacao.length);
  return temasRedacao[indice];
}

// Validar se o horário está dentro da disponibilidade
function validarHorarioDisponibilidade(horarioInicio, horarioFim) {
  const disponibilidade = carregarDisponibilidade();

  if (!disponibilidade) {
    alert('Por favor, configure sua disponibilidade primeiro!');
    return false;
  }

  const dispInicio = disponibilidade.horarioInicio;
  const dispFim = disponibilidade.horarioFim;

  if (horarioInicio < dispInicio || horarioFim > dispFim) {
    alert(`O horário deve estar dentro da sua disponibilidade: ${dispInicio} - ${dispFim}`);
    return false;
  }

  if (horarioInicio >= horarioFim) {
    alert('O horário de início deve ser anterior ao horário de fim!');
    return false;
  }

  return true;
}

// Verificar sobreposição de horários
function verificarSobreposicao(data, horarioInicio, horarioFim, idAtual = null) {
  const planejamentos = carregarPlanejamentos();

  const sobreposicao = planejamentos.some(plan => {
    if (plan.id === idAtual) return false;
    if (plan.data !== data) return false;

    return (
      (horarioInicio >= plan.horarioInicio && horarioInicio < plan.horarioFim) ||
      (horarioFim > plan.horarioInicio && horarioFim <= plan.horarioFim) ||
      (horarioInicio <= plan.horarioInicio && horarioFim >= plan.horarioFim)
    );
  });

  if (sobreposicao) {
    alert('Já existe um planejamento neste horário!');
    return true;
  }

  return false;
}

// ========== INICIALIZAÇÃO ==========

function inicializar() {
  // Exibir frase motivacional
  document.getElementById('fraseMotivacional').textContent = escolherFraseMotivacional();

  // Exibir dias restantes para o ENEM
  document.getElementById('diasRestantes').textContent = calcularDiasRestantes();

  // Preencher select de temas de redação
  const selectTema = document.getElementById('temaRedacao');
  temasRedacao.forEach(tema => {
    const option = document.createElement('option');
    option.value = tema;
    option.textContent = tema;
    selectTema.appendChild(option);
  });

  // Carregar disponibilidade salva
  carregarDisponibilidadeSalva();

  // Carregar planejamentos e redações
  renderizarPlanejamentos();
  renderizarRedacoes();

  // Configurar eventos
  configurarEventos();
}

// ========== DISPONIBILIDADE ==========

function carregarDisponibilidadeSalva() {
  const disponibilidade = carregarDisponibilidade();

  if (disponibilidade) {
    // Mostrar informações de disponibilidade
    document.getElementById('formDisponibilidade').style.display = 'none';
    document.getElementById('disponibilidadeSalva').style.display = 'block';

    const turnos = disponibilidade.turnos.map(t => {
      if (t === 'manha') return 'Manhã';
      if (t === 'tarde') return 'Tarde';
      if (t === 'noite') return 'Noite';
      return t;
    }).join(', ');

    document.getElementById('infoDisponibilidade').innerHTML = `
      <strong>Turnos:</strong> ${turnos}<br>
      <strong>Horário:</strong> ${disponibilidade.horarioInicio} - ${disponibilidade.horarioFim}
    `;
  }
}

function salvarDisponibilidadeForm(event) {
  event.preventDefault();

  const checkboxes = document.querySelectorAll('input[name="turno"]:checked');
  const turnos = Array.from(checkboxes).map(cb => cb.value);

  if (turnos.length === 0) {
    alert('Selecione pelo menos um turno!');
    return;
  }

  const horarioInicio = document.getElementById('horarioInicio').value;
  const horarioFim = document.getElementById('horarioFim').value;

  if (horarioInicio >= horarioFim) {
    alert('O horário de início deve ser anterior ao horário de fim!');
    return;
  }

  const disponibilidade = {
    turnos,
    horarioInicio,
    horarioFim
  };

  salvarDisponibilidade(disponibilidade);
  carregarDisponibilidadeSalva();
  alert('Disponibilidade salva com sucesso!');
}

function editarDisponibilidade() {
  document.getElementById('formDisponibilidade').style.display = 'block';
  document.getElementById('disponibilidadeSalva').style.display = 'none';

  const disponibilidade = carregarDisponibilidade();
  if (disponibilidade) {
    disponibilidade.turnos.forEach(turno => {
      document.getElementById(`turno${turno.charAt(0).toUpperCase() + turno.slice(1)}`).checked = true;
    });
    document.getElementById('horarioInicio').value = disponibilidade.horarioInicio;
    document.getElementById('horarioFim').value = disponibilidade.horarioFim;
  }
}

// ========== PLANEJAMENTO ==========

function adicionarPlanejamento(event) {
  event.preventDefault();

  const data = document.getElementById('dataEstudo').value;
  const materia = document.getElementById('materia').value;
  const assunto = document.getElementById('assunto').value;
  const horarioInicio = document.getElementById('horarioEstudoInicio').value;
  const horarioFim = document.getElementById('horarioEstudoFim').value;

  if (!validarHorarioDisponibilidade(horarioInicio, horarioFim)) {
    return;
  }

  if (verificarSobreposicao(data, horarioInicio, horarioFim)) {
    return;
  }

  const planejamento = {
    id: Date.now(),
    data,
    materia,
    assunto,
    horarioInicio,
    horarioFim
  };

  const planejamentos = carregarPlanejamentos();
  planejamentos.push(planejamento);
  planejamentos.sort((a, b) => {
    if (a.data !== b.data) return a.data.localeCompare(b.data);
    return a.horarioInicio.localeCompare(b.horarioInicio);
  });

  salvarPlanejamentos(planejamentos);
  renderizarPlanejamentos();

  document.getElementById('formPlanejamento').reset();
  alert('Planejamento adicionado com sucesso!');
}

function removerPlanejamento(id) {
  if (!confirm('Deseja realmente remover este planejamento?')) {
    return;
  }

  let planejamentos = carregarPlanejamentos();
  planejamentos = planejamentos.filter(p => p.id !== id);
  salvarPlanejamentos(planejamentos);
  renderizarPlanejamentos();
}

function renderizarPlanejamentos() {
  const container = document.getElementById('listaPlanejamentos');
  const planejamentos = carregarPlanejamentos();

  if (planejamentos.length === 0) {
    container.innerHTML = '<p class="texto-vazio">Nenhum planejamento cadastrado ainda.</p>';
    return;
  }

  container.innerHTML = planejamentos.map(plan => {
    const classeHoje = ehHoje(plan.data) ? 'hoje' : '';
    const badgeHoje = ehHoje(plan.data) ? '<span class="badge-hoje">HOJE</span>' : '';

    return `
      <div class="item-planejamento ${classeHoje}">
        <div class="item-header">
          <div class="item-data">${formatarData(plan.data)}</div>
          ${badgeHoje}
          <button onclick="window.removerPlanejamento(${plan.id})" class="btn btn-danger">
            🗑️ Remover
          </button>
        </div>
        <div class="item-materia">${plan.materia}</div>
        <div class="item-assunto">${plan.assunto}</div>
        <div class="item-horario">⏰ ${plan.horarioInicio} - ${plan.horarioFim}</div>
      </div>
    `;
  }).join('');
}

// ========== REDAÇÃO ==========

function adicionarRedacao(event) {
  event.preventDefault();

  const data = document.getElementById('dataRedacao').value;
  const tema = document.getElementById('temaRedacao').value;
  const observacoes = document.getElementById('observacoesRedacao').value;

  const redacao = {
    id: Date.now(),
    data,
    tema,
    observacoes
  };

  const redacoes = carregarRedacoes();
  redacoes.push(redacao);
  redacoes.sort((a, b) => a.data.localeCompare(b.data));

  salvarRedacoes(redacoes);
  renderizarRedacoes();

  document.getElementById('formRedacao').reset();
  alert('Redação adicionada com sucesso!');
}

function removerRedacao(id) {
  if (!confirm('Deseja realmente remover esta redação?')) {
    return;
  }

  let redacoes = carregarRedacoes();
  redacoes = redacoes.filter(r => r.id !== id);
  salvarRedacoes(redacoes);
  renderizarRedacoes();
}

function renderizarRedacoes() {
  const container = document.getElementById('listaRedacoes');
  const redacoes = carregarRedacoes();

  if (redacoes.length === 0) {
    container.innerHTML = '<p class="texto-vazio">Nenhuma redação planejada ainda.</p>';
    return;
  }

  container.innerHTML = redacoes.map(red => {
    const classeHoje = ehHoje(red.data) ? 'hoje' : '';
    const badgeHoje = ehHoje(red.data) ? '<span class="badge-hoje">HOJE</span>' : '';

    return `
      <div class="item-redacao ${classeHoje}">
        <div class="item-header">
          <div class="item-data">${formatarData(red.data)}</div>
          ${badgeHoje}
          <button onclick="window.removerRedacao(${red.id})" class="btn btn-danger">
            🗑️ Remover
          </button>
        </div>
        <div class="item-materia">📝 ${red.tema}</div>
        ${red.observacoes ? `<div class="item-observacoes">💭 ${red.observacoes}</div>` : ''}
      </div>
    `;
  }).join('');
}

function selecionarTemaAleatorio() {
  const tema = escolherTemaAleatorio();
  document.getElementById('temaRedacao').value = tema;
}

// ========== CONFIGURAR EVENTOS ==========

function configurarEventos() {
  document.getElementById('formDisponibilidade').addEventListener('submit', salvarDisponibilidadeForm);
  document.getElementById('btnEditarDisponibilidade').addEventListener('click', editarDisponibilidade);
  document.getElementById('formPlanejamento').addEventListener('submit', adicionarPlanejamento);
  document.getElementById('formRedacao').addEventListener('submit', adicionarRedacao);
  document.getElementById('btnTemaAleatorio').addEventListener('click', selecionarTemaAleatorio);
}

// Expor funções para o window para serem acessadas pelos botões
window.removerPlanejamento = removerPlanejamento;
window.removerRedacao = removerRedacao;

// Inicializar aplicação quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', inicializar);
