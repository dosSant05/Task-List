const input = document.getElementById('tarefaInput');
const imagemInput = document.getElementById('imagemInput');
const lista = document.getElementById('lista');
const mensagem = document.getElementById('mensagem');
const botao = document.getElementById('adicionarBtn');

function mostrarMensagem(texto, tipo) {
    mensagem.textContent = texto;
    // Requisito 2: Cores de sucesso (verde) e erro (vermelho)
    mensagem.className = 'mensagem ' + (tipo === 'sucesso' ? 'sucesso' : 'erro');
    setTimeout(() => mensagem.textContent = '', 2000);
}

botao.addEventListener('click', () => {
    const texto = input.value.trim();
    
    // Requisito 1: Mínimo de 5 caracteres
    if (texto.length < 5) {
        mostrarMensagem('A tarefa deve ter no mínimo 5 caracteres.', 'erro');
        return;
    }

    const li = document.createElement('li');
    li.classList.add('baixa'); // prioridade inicial
    
    const span = document.createElement('span');
    span.textContent = texto;
    li.appendChild(span);

    const botoes = document.createElement('div');
    botoes.classList.add('botoes');

    // Requisito 4: Botão para editar
    const btnEditar = document.createElement('button');
    btnEditar.textContent = 'Editar';
    btnEditar.onclick = (e) => {
        e.stopPropagation(); // Impede que o clique inicie o "arrastar"
        editarTarefa(li, span);
    };
    botoes.appendChild(btnEditar);

    // Requisito 3: Poder excluir itens
    const btnExcluir = document.createElement('button');
    btnExcluir.textContent = 'Excluir';
    btnExcluir.onclick = (e) => {
         e.stopPropagation();
        li.remove();
        mostrarMensagem('Tarefa removida.', 'sucesso');
    };
    botoes.appendChild(btnExcluir);

    const btnRemoverImg = document.createElement('button');
    btnRemoverImg.textContent = 'Remover Img';
    btnRemoverImg.onclick = (e) => {
        e.stopPropagation();
        const img = li.querySelector('img');
        if (img) img.remove();
    }
    botoes.appendChild(btnRemoverImg);

    li.appendChild(botoes);

    // Requisito 6: Inserir PNG (imagem)
    const arquivo = imagemInput.files[0];
    if (arquivo) {
        const leitor = new FileReader();
        leitor.onload = function(e) {
            const img = document.createElement('img');
            img.src = e.target.result;
            li.appendChild(img);
        }
        leitor.readAsDataURL(arquivo);
    }

    // --- INÍCIO: Requisito 5 (Mudar a ordem da lista) ---
    li.draggable = true;
    li.addEventListener('dragstart', handleDragStart);
    li.addEventListener('dragend', handleDragEnd);
    // --- FIM: Requisito 5 ---

    lista.appendChild(li);
    input.value = '';
    imagemInput.value = '';
    mostrarMensagem('Tarefa adicionada com sucesso!', 'sucesso');
});

function editarTarefa(li, span) {
    const novoTexto = prompt('Editar tarefa:', span.textContent);
    
    // Requisito 1 (na edição): Mínimo de 5 caracteres
    if (novoTexto && novoTexto.trim().length >= 5) {
        span.textContent = novoTexto.trim();
        mostrarMensagem('Tarefa editada com sucesso!', 'sucesso');
    } else if (novoTexto) { // Se o usuário digitou algo, mas era inválido
         mostrarMensagem('A edição deve ter no mínimo 5 caracteres.', 'erro');
    } else {
        // Usuário cancelou o prompt, não mostrar mensagem
    }
}

// Função de prioridade (não está mais ligada ao drag)
function mudarPrioridade(li) {
    if (li.classList.contains('baixa')) {
        li.className = 'media';
    } else if (li.classList.contains('media')) {
        li.className = 'alta';
    } else {
        li.className = 'baixa';
    }
}

// --- FUNÇÕES DO Requisito 5 (Mudar a ordem da lista) ---

function handleDragStart(e) {
    e.target.classList.add('dragging');
}

function handleDragEnd(e) {
    e.target.classList.remove('dragging');
}

// Adiciona o listener de 'dragover' ao container UL
lista.addEventListener('dragover', handleDragOver);

function handleDragOver(e) {
    e.preventDefault(); // Necessário para permitir o 'drop'
    
    const draggingItem = document.querySelector('.dragging');
    if (!draggingItem) return;

    // Encontra o elemento 'li' mais próximo sobre o qual estamos passando o mouse
    const afterElement = getDragAfterElement(lista, e.clientY);

    if (afterElement == null) {
        lista.appendChild(draggingItem); // Se não estiver sobre nenhum, coloca no final
    } else {
        lista.insertBefore(draggingItem, afterElement); // Insere antes do elemento
    }
}

// Função auxiliar para encontrar a posição correta de inserção
function getDragAfterElement(container, y) {
    const draggableElements = [...container.querySelectorAll('li:not(.dragging)')];

    return draggableElements.reduce((closest, child) => {
        const box = child.getBoundingClientRect(); // Pega as dimensões e posição do item
        const offset = y - box.top - box.height / 2; // Calcula a distância do mouse ao centro do item
        
        
        if (offset < 0 && offset > closest.offset) {
            return { offset: offset, element: child };
        } else {
            return closest;
        }
    }, { offset: Number.NEGATIVE_INFINITY }).element;
}