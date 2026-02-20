// script.js - lógica da lista de tarefas com persistência (localStorage)

const STORAGE_KEY = 'tarefas';
let tarefas = [];

// Seleção de elementos
const form = document.querySelector('#todo-form');
const input = document.querySelector('#todo-input');
const lista = document.querySelector('#todo-list');
const mensagem = document.querySelector('#msg');
const contador = document.querySelector('#contador');
const btnLimpar = document.querySelector('#limpar-concluidas');
const modal = document.querySelector('#confirm-modal');
const modalMsg = document.querySelector('#modal-msg');
const modalConfirm = document.querySelector('#modal-confirm');
const modalCancel = document.querySelector('#modal-cancel');
const modalDialog = document.querySelector('.modal-dialog');
let lastFocused = null;

// Valida o texto da tarefa (retorna true se válido)
function validarTarefa(texto) {
  if (texto.trim() === '') {
    mensagem.textContent = 'Erro: a tarefa não pode ficar vazia.';
    mensagem.classList.add('error');
    return false;
  }
  // remove mensagem de erro se houver
  mensagem.textContent = '';
  mensagem.classList.remove('error');
  return true;
}

// Salva o array de tarefas no localStorage
function salvarTarefas() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tarefas));
  } catch (e) {
    // se localStorage estiver indisponível, apenas ignora (fallback simples)
    console.error('Não foi possível salvar tarefas:', e);
  }
}

// Carrega tarefas do localStorage (se houver)
function carregarTarefas() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const dados = JSON.parse(raw);
      if (Array.isArray(dados)) tarefas = dados;
    }
  } catch (e) {
    console.error('Erro ao carregar tarefas:', e);
    tarefas = [];
  }
}

// Renderiza a lista de tarefas a partir do array `tarefas`
function renderTarefas() {
  // limpa a lista
  lista.innerHTML = '';

  tarefas.forEach((tarefa, index) => {
    const li = document.createElement('li');
    li.classList.add('tarefa-item');

    // aplicar classe quando concluída
    if (tarefa.done) li.classList.add('concluida');

    // checkbox para marcar concluída
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = !!tarefa.done;
    cb.addEventListener('change', () => {
      tarefas[index].done = cb.checked;
      salvarTarefas();
      renderTarefas();
    });

    const span = document.createElement('span');
    span.textContent = tarefa.text;

    // botão de remover
    const btnRemover = document.createElement('button');
    btnRemover.textContent = 'Remover';
    btnRemover.type = 'button';
    btnRemover.addEventListener('click', () => {
      tarefas.splice(index, 1);
      salvarTarefas();
      renderTarefas();
    });

    li.appendChild(cb);
    li.appendChild(span);
    li.appendChild(btnRemover);
    lista.appendChild(li);
  });
  // atualiza o contador após renderizar
  atualizarContador();
}

// Atualiza o contador exibido na UI
function atualizarContador() {
  if (!contador) return;
  const total = tarefas.length;
  const concluidas = tarefas.filter(t => t.done).length;
  const ativas = total - concluidas;
  contador.textContent = `Total: ${total} — Ativas: ${ativas} — Concluídas: ${concluidas}`;
}

// Evento: submit do formulário
form.addEventListener('submit', (event) => {
  event.preventDefault(); // previne reload da página
  const texto = input.value;

  if (!validarTarefa(texto)) return;

  // adiciona ao array (armazenar versão com trim) como objeto {text, done}
  tarefas.push({ text: texto.trim(), done: false });
  salvarTarefas();

  // limpa o input e re-renderiza
  input.value = '';
  renderTarefas();
});

// Feedback ao digitar: se o usuário corrigir, atualiza a mensagem
input.addEventListener('input', () => {
  if (mensagem.textContent) validarTarefa(input.value);
});

// Inicialização: carregar e renderizar
carregarTarefas();
renderTarefas();

// Limpa tarefas concluídas
function limparConcluidas() {
  const antes = tarefas.length;
  const novas = tarefas.filter(t => !t.done);
  if (novas.length === antes) {
    // nenhuma concluída
    mensagem.textContent = 'Nenhuma tarefa concluída para remover.';
    mensagem.classList.add('error');
    setTimeout(() => { mensagem.textContent = ''; mensagem.classList.remove('error'); }, 2000);
    return;
  }
  // abrir modal de confirmação
  if (modal) {
    modalMsg.textContent = `Remover ${antes - novas.length} tarefa(s) concluída(s)?`;
    openModal();
    return;
  }
  // fallback: sem modal, executa diretamente
  tarefas = novas;
  salvarTarefas();
  renderTarefas();
}

if (btnLimpar) btnLimpar.addEventListener('click', limparConcluidas);

// Abre o modal
function openModal() {
  if (!modal) return;
  modal.setAttribute('aria-hidden', 'false');
}

// Fecha o modal
function closeModal() {
  if (!modal) return;
  modal.setAttribute('aria-hidden', 'true');
}

// Confirmação: efetua a limpeza
function confirmarLimparConcluidas() {
  tarefas = tarefas.filter(t => !t.done);
  salvarTarefas();
  renderTarefas();
  closeModal();
}

// Eventos do modal
if (modalConfirm) modalConfirm.addEventListener('click', confirmarLimparConcluidas);
if (modalCancel) modalCancel.addEventListener('click', () => closeModal());
// fechar ao clicar na overlay
if (modal) {
  modal.addEventListener('click', (e) => {
    if (e.target && e.target.hasAttribute('data-close')) closeModal();
  });
}

// Abre o modal com foco inicial e ativa o trap de foco
function openModal() {
  if (!modal) return;
  lastFocused = document.activeElement;
  modal.setAttribute('aria-hidden', 'false');
  // foco inicial no botão cancelar para fácil escape
  if (modalDialog && typeof modalDialog.focus === 'function') modalDialog.focus();
  if (modalCancel) modalCancel.focus();
  document.addEventListener('keydown', onModalKeyDown);
}

// Fecha o modal e restaura foco
function closeModal() {
  if (!modal) return;
  modal.setAttribute('aria-hidden', 'true');
  document.removeEventListener('keydown', onModalKeyDown);
  if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
}

function getFocusableElements(container) {
  if (!container) return [];
  return Array.from(
    container.querySelectorAll('a[href], button, textarea, input, select, [tabindex]:not([tabindex="-1"])')
  ).filter(el => !el.hasAttribute('disabled') && el.getAttribute('aria-hidden') !== 'true');
}

function onModalKeyDown(e) {
  if (e.key === 'Escape') { closeModal(); return; }
  if (e.key !== 'Tab') return;
  const focusable = getFocusableElements(modal);
  if (focusable.length === 0) {
    e.preventDefault();
    return;
  }
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (e.shiftKey) {
    if (document.activeElement === first) {
      last.focus();
      e.preventDefault();
    }
  } else {
    if (document.activeElement === last) {
      first.focus();
      e.preventDefault();
    }
  }
}
