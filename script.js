// ===== Relógio e Data =====
function atualizarRelogio() {
    const agora = new Date();
    
    const horas = String(agora.getHours()).padStart(2, '0');
    const minutos = String(agora.getMinutes()).padStart(2, '0');
    const segundos = String(agora.getSeconds()).padStart(2, '0');

    document.getElementById('relogio').textContent = `${horas}:${minutos}:${segundos}`;
    document.getElementById('data-atual').textContent = agora.toLocaleDateString('pt-BR', {
        weekday: 'long',
        day: '2-digit',
        month: 'long',
        year: 'numeric'
    });
}

setInterval(atualizarRelogio, 1000);
atualizarRelogio();

// ===== Tema Claro / Escuro =====
const btnTema = document.getElementById('btnTema');

function aplicarTema(escuro) {
    document.body.classList.toggle('dark-mode', escuro);
    btnTema.textContent = escuro ? '☀️ Modo Claro' : '🌙 Modo Escuro';
    localStorage.setItem('temaEscuro', escuro ? '1' : '0');
}

aplicarTema(localStorage.getItem('temaEscuro') === '1');

btnTema.addEventListener('click', () => {
    const estaEscuro = document.body.classList.contains('dark-mode');
    aplicarTema(!estaEscuro);
});

// ===== Navegação por Abas =====
const tabBtns = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');

tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
        const alvo = btn.dataset.tab;
        tabBtns.forEach((b) => b.classList.remove('active'));
        tabContents.forEach((c) => c.classList.remove('active'));

        btn.classList.add('active');
        document.getElementById(alvo).classList.add('active');
    });
});

// ===== Busca de CEP (ViaCEP) =====
const inputCep = document.getElementById('inputCep');
const formCep = document.getElementById('formCep');
const resultadoCep = document.getElementById('resultadoCep');

inputCep.addEventListener('input', (e) => {
    let v = e.target.value.replace(/\D/g, '').slice(0, 8);
    if (v.length > 5) {
        v = `${v.slice(0, 5)}-${v.slice(5)}`;
    }
    e.target.value = v;
});

formCep.addEventListener('submit', async (e) => {
    e.preventDefault();
    const cep = inputCep.value.replace(/\D/g, '');

    resultadoCep.className = 'result-box';
    resultadoCep.classList.remove('hidden');

    if (cep.length !== 8) {
        resultadoCep.classList.add('error');
        resultadoCep.textContent = 'CEP inválido. Digite os 8 dígitos.';
        return;
    }

    resultadoCep.textContent = 'Consultando CEP...';

    try {
        const resposta = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
        if (!resposta.ok) throw new Error('Falha na requisição.');
        const dados = await resposta.json();

        if (dados.erro) {
            resultadoCep.classList.add('error');
            resultadoCep.textContent = 'CEP não encontrado.';
            return;
        }

        resultadoCep.innerHTML = `
            <strong>CEP:</strong> ${dados.cep}<br>
            <strong>Logradouro:</strong> ${dados.logradouro || 'Não informado'}<br>
            <strong>Bairro:</strong> ${dados.bairro || 'Não informado'}<br>
            <strong>Cidade / UF:</strong> ${dados.localidade} - ${dados.uf}
        `;
    } catch {
        resultadoCep.classList.add('error');
        resultadoCep.textContent = 'Erro ao consultar o serviço ViaCEP. Verifique sua conexão.';
    }
});

// ===== Validação de CPF =====
const inputCpf = document.getElementById('inputCpf');
const formCpf = document.getElementById('formCpf');
const resultadoCpf = document.getElementById('resultadoCpf');

inputCpf.addEventListener('input', (e) => {
    let v = e.target.value.replace(/\D/g, '').slice(0, 11);
    v = v.replace(/(\d{3})(\d)/, '$1.$2');
    v = v.replace(/(\d{3})(\d)/, '$1.$2');
    v = v.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
    e.target.value = v;
});

function validarCPF(cpf) {
    const numeros = cpf.replace(/\D/g, '');
    if (numeros.length !== 11 || /^(\d)\1{10}$/.test(numeros)) return false;

    let soma = 0;
    for (let i = 0; i < 9; i++) {
        soma += parseInt(numeros.charAt(i), 10) * (10 - i);
    }
    let resto = (soma * 10) % 11;
    if (resto === 10 || resto === 11) resto = 0;
    if (resto !== parseInt(numeros.charAt(9), 10)) return false;

    soma = 0;
    for (let i = 0; i < 10; i++) {
        soma += parseInt(numeros.charAt(i), 10) * (11 - i);
    }
    resto = (soma * 10) % 11;
    if (resto === 10 || resto === 11) resto = 0;
    return resto === parseInt(numeros.charAt(10), 10);
}

formCpf.addEventListener('submit', (e) => {
    e.preventDefault();
    const cpf = inputCpf.value;
    const valido = validarCPF(cpf);

    resultadoCpf.className = 'result-box';
    resultadoCpf.classList.remove('hidden');

    if (valido) {
        resultadoCpf.classList.add('success');
        resultadoCpf.textContent = `O CPF ${cpf} é válido.`;
    } else {
        resultadoCpf.classList.add('error');
        resultadoCpf.textContent = `O CPF ${cpf} é inválido.`;
    }
});