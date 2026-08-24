// Base de dados inicial dos chamados
let tickets = [
  { protocolo: "TK-2847", assunto: "VPN não conecta após atualização do Windows", categoria: "Rede", prioridade: "Alta", status: "Em andamento", atualizado: "23/08/2026" },
  { protocolo: "TK-2831", assunto: "Impressora HP LaserJet offline na sala 204", categoria: "Hardware", prioridade: "Média", status: "Aguardando", atualizado: "21/08/2026" },
  { protocolo: "TK-2810", assunto: "Acesso ao sistema ERP bloqueado para novo...", categoria: "Software", prioridade: "Alta", status: "Aberto", atualizado: "18/08/2026" },
  { protocolo: "TK-2793", assunto: "Suspeita de phishing recebido por e-mail cor...", categoria: "Segurança", prioridade: "Crítica", status: "Resolvido", atualizado: "16/08/2026" },
  { protocolo: "TK-2771", assunto: "Lentidão no carregamento do SharePoint", categoria: "Software", prioridade: "Baixa", status: "Resolvido", atualizado: "12/08/2026" }
];

document.addEventListener('DOMContentLoaded', () => {

  // 1. Navegação de Abas
  const navButtons = document.querySelectorAll('.nav-btn, .nav-link-trigger');
  const sections = document.querySelectorAll('.page-section');

  navButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = btn.getAttribute('data-target');

      navButtons.forEach(b => b.classList.remove('active'));
      document.querySelectorAll(`[data-target="${targetId}"]`).forEach(b => b.classList.add('active'));

      sections.forEach(sec => {
        sec.classList.remove('active');
        if (sec.id === targetId) sec.classList.add('active');
      });

      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  // 2. Contador de Caracteres da Descrição
  const descTextarea = document.getElementById('descricao');
  const charCounter = document.getElementById('char-counter');

  if (descTextarea && charCounter) {
    descTextarea.addEventListener('input', () => {
      const len = descTextarea.value.length;
      charCounter.textContent = `${len} / 20 min`;
      charCounter.style.color = len >= 20 ? '#10b981' : '#94a3b8';
    });
  }

  // 3. Dropzone de Arquivo Simulado
  const dropzone = document.getElementById('dropzone');
  const fileInput = document.getElementById('file-input');

  if (dropzone && fileInput) {
    dropzone.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', () => {
      if (fileInput.files.length > 0) {
        dropzone.querySelector('span').textContent = `Arquivo: ${fileInput.files[0].name}`;
      }
    });
  }

  // 4. Seleção Rápida de Categoria nos Cards do Hero
  const categoryCards = document.querySelectorAll('.category-card');
  const selectCategoria = document.getElementById('categoria');

  categoryCards.forEach(card => {
    card.addEventListener('click', () => {
      const categoria = card.getAttribute('data-category');
      if (selectCategoria) {
        selectCategoria.value = categoria;
      }
      document.getElementById('form-chamado').scrollIntoView({ behavior: 'smooth' });
    });
  });

  // 5. Envio do Formulário de Chamado com Loading e Modal
  const form = document.getElementById('form-chamado');
  const modal = document.getElementById('modal-sucesso');
  const modalProtocolo = document.getElementById('modal-protocolo');
  const btnVerChamados = document.getElementById('btn-ver-chamados');
  const btnCopy = document.getElementById('btn-copy-protocol');

  if (form) {
    const submitBtn = form.querySelector('.btn-primary-large');

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      if (descTextarea && descTextarea.value.length < 20) {
        alert('A descrição precisa ter pelo menos 20 caracteres.');
        return;
      }

      // Estado de Loading no Botão
      const originalBtnText = submitBtn.innerHTML;
      submitBtn.innerHTML = `<span class="spinner"></span> Enviando...`;
      submitBtn.style.pointerEvents = 'none';

      setTimeout(() => {
        const newProtocol = `TK-${Math.floor(1000 + Math.random() * 9000)}`;
        const newTicket = {
          protocolo: newProtocol,
          assunto: document.getElementById('assunto').value,
          categoria: document.getElementById('categoria').value,
          prioridade: document.getElementById('prioridade').value,
          status: "Aberto",
          atualizado: new Date().toLocaleDateString('pt-BR')
        };

        tickets.unshift(newTicket);
        applyFiltersAndRender();

        // Restaura o botão e limpa o formulário
        submitBtn.innerHTML = originalBtnText;
        submitBtn.style.pointerEvents = 'all';
        form.reset();
        if (charCounter) charCounter.textContent = "0 / 20 min";
        if (dropzone) dropzone.querySelector('span').textContent = "Clique para selecionar ou arraste o arquivo";

        // Abre Modal
        modalProtocolo.textContent = newProtocol;
        modal.classList.add('active');
      }, 1000);
    });
  }

  // Fechar modal e ir para "Meus Chamados"
  if (btnVerChamados) {
    btnVerChamados.addEventListener('click', () => {
      modal.classList.remove('active');
      const navBtnMeus = document.querySelector('[data-target="sec-meus"]');
      if (navBtnMeus) navBtnMeus.click();
    });
  }

  // Copiar código do protocolo
  if (btnCopy) {
    btnCopy.addEventListener('click', () => {
      navigator.clipboard.writeText(modalProtocolo.textContent);
      btnCopy.innerHTML = `<i class="fa-solid fa-check" style="color: #10b981;"></i>`;
      setTimeout(() => {
        btnCopy.innerHTML = `<i class="fa-regular fa-copy"></i>`;
      }, 2000);
    });
  }

  // 6. Tabela de Chamados, Filtros, Busca e KPIs
  const tbody = document.getElementById('tickets-tbody');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const searchInput = document.getElementById('search-tickets');
  const tableCount = document.getElementById('table-count');

  let activeFilter = 'all';
  let searchTerm = '';

  function renderTable(data) {
    if (!tbody) return;
    tbody.innerHTML = '';

    if (data.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted); padding: 2rem;">Nenhum chamado encontrado.</td></tr>`;
      if (tableCount) tableCount.textContent = '0 chamados exibidos';
      return;
    }

    data.forEach(item => {
      const tr = document.createElement('tr');

      let statusClass = 'aberto';
      const statusLower = item.status.toLowerCase();
      if (statusLower === 'em andamento') statusClass = 'em-andamento';
      else if (statusLower === 'aguardando') statusClass = 'aguardando';
      else if (statusLower === 'resolvido') statusClass = 'resolvido';

      let prioridadeClass = item.prioridade.toLowerCase();
      if (prioridadeClass === 'crítica') prioridadeClass = 'critia';

      tr.innerHTML = `
        <td class="protocol">${item.protocolo}</td>
        <td>${item.assunto}</td>
        <td>${item.categoria}</td>
        <td><span class="badge-tag ${prioridadeClass}">${item.prioridade}</span></td>
        <td><span class="status-pill ${statusClass}">• ${item.status}</span></td>
        <td style="color: var(--text-muted);">${item.atualizado}</td>
      `;
      tbody.appendChild(tr);
    });

    if (tableCount) {
      tableCount.textContent = `${data.length} chamado(s) exibido(s)`;
    }
  }

  function updateKPIs() {
    const abertos = tickets.filter(t => t.status === 'Aberto' || t.status === 'Aguardando').length;
    const emAndamento = tickets.filter(t => t.status === 'Em andamento').length;
    const resolvidos = tickets.filter(t => t.status === 'Resolvido').length;

    const kpiAbertos = document.getElementById('kpi-abertos');
    const kpiAndamento = document.getElementById('kpi-andamento');
    const kpiResolvidos = document.getElementById('kpi-resolvidos');

    if (kpiAbertos) kpiAbertos.textContent = abertos;
    if (kpiAndamento) kpiAndamento.textContent = emAndamento;
    if (kpiResolvidos) kpiResolvidos.textContent = resolvidos;
  }

  function applyFiltersAndRender() {
    const filtered = tickets.filter(t => {
      const matchStatus = (activeFilter === 'all') || (t.status === activeFilter);
      const matchSearch = t.protocolo.toLowerCase().includes(searchTerm) || 
                          t.assunto.toLowerCase().includes(searchTerm);
      return matchStatus && matchSearch;
    });

    updateKPIs();
    renderTable(filtered);
  }

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeFilter = btn.getAttribute('data-filter');
      applyFiltersAndRender();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchTerm = e.target.value.toLowerCase().trim();
      applyFiltersAndRender();
    });
  }

  // 7. Accordion FAQ
  const accordionItems = document.querySelectorAll('.accordion-item');

  accordionItems.forEach(item => {
    const header = item.querySelector('.accordion-header');
    if (header) {
      header.addEventListener('click', () => {
        const isOpen = item.classList.contains('active');
        accordionItems.forEach(i => i.classList.remove('active'));
        if (!isOpen) {
          item.classList.add('active');
        }
      });
    }
  });

  // Renderização inicial
  applyFiltersAndRender();
});