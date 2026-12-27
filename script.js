const SUPABASE_URL = 'https://zsdtfmxopwyobiisferx.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_rJOn-jSVlsn2ClHEwqXRiw_dAdDI0HH';

const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function carregarTerapias() {
    const select = document.getElementById('procedimento');
    if (!select) return;

    const { data, error } = await supabaseClient
        .from('terapias')
        .select('id, nome, valor')
        .eq('ativo', true)
        .order('nome');

    if (error) {
        console.error('Erro ao carregar terapias:', error);
        return;
    }

    select.innerHTML = '<option value="">SELECIONE</option>';
    data.forEach(t => {
        const option = document.createElement('option');
        option.value = t.id;
        option.textContent = `${t.nome} - R$ ${t.valor.toFixed(2)}`;
        select.appendChild(option);
    });
}

async function enviarAgendamento(event) {
    event.preventDefault();

    const form = event.target;
    const botao = form.querySelector('button[type="submit"]');
    const mensagem = document.getElementById('mensagem');

    botao.disabled = true;
    botao.textContent = 'Enviando...';

    const dados = {
        nome: form.nome.value.trim(),
        email: form.email.value.trim(),
        celular: form.celular.value.trim(),
        is_whatsapp: form.whatsapp.checked,
        terapia_id: parseInt(form.procedimento.value),
        data_agendamento: form.data.value,
        status: 'pendente'
    };

    const { error } = await supabaseClient
        .from('agendamentos')
        .insert([dados]);

    if (error) {
        console.error(error);
        mensagem.className = 'mensagem erro';
        mensagem.textContent = 'Erro ao enviar agendamento. Tente novamente.';
        mensagem.style.display = 'block';
    } else {
        mensagem.className = 'mensagem sucesso';
        mensagem.textContent = 'Pré-agendamento enviado com sucesso! Entraremos em contato em breve.';
        mensagem.style.display = 'block';
        form.reset();
    }

    botao.disabled = false;
    botao.textContent = 'Enviar';
}

async function listarAgendamentos() {
    const tbody = document.getElementById('lista-agendamentos');
    if (!tbody) return;

    const { data, error } = await supabaseClient
        .from('agendamentos')
        .select(`
            id,
            nome,
            email,
            celular,
            is_whatsapp,
            data_agendamento,
            status,
            created_at,
            terapias (nome)
        `)
        .order('created_at', { ascending: false });

    if (error) {
        console.error(error);
        tbody.innerHTML = '<tr><td colspan="6">Erro ao carregar agendamentos.</td></tr>';
        return;
    }

    if (data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6">Nenhum agendamento encontrado.</td></tr>';
        return;
    }

    tbody.innerHTML = data.map(ag => `
        <tr>
            <td>${ag.nome}</td>
            <td>${ag.email}</td>
            <td>${ag.celular}${ag.is_whatsapp ? ' (WhatsApp)' : ''}</td>
            <td>${ag.terapias?.nome || '-'}</td>
            <td>${formatarData(ag.data_agendamento)}</td>
            <td>${ag.status}</td>
        </tr>
    `).join('');
}

function formatarData(data) {
    if (!data) return '-';
    const [ano, mes, dia] = data.split('-');
    return `${dia}/${mes}/${ano}`;
}

document.addEventListener('DOMContentLoaded', () => {
    carregarTerapias();

    const form = document.getElementById('formAgendar');
    if (form) {
        form.addEventListener('submit', enviarAgendamento);
    }

    listarAgendamentos();
});