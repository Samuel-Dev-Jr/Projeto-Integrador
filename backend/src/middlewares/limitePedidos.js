// =================================
//   MIDDLEWARE: LIMITE DE PEDIDOS
//   Regra de segurança do planejamento (parte 10): "Limite de pedidos
//   na própria API". Cada endereço de internet (IP) pode fazer no máximo
//   MAXIMO pedidos a cada JANELA_MS. Passou disso, a API responde 429
//   ("muitos pedidos") até a janela acabar. Isso impede que alguém
//   derrube o servidor mandando milhares de pedidos seguidos.
// =================================

const JANELA_MS = 60 * 1000;   // 1 minuto
const MAXIMO = 100;            // pedidos por minuto, por IP

// Guarda, para cada IP, quantos pedidos ele fez e quando a janela dele acaba.
// Fica na memória do servidor: se o servidor reiniciar, a contagem zera.
const contagem = new Map();

function limitePedidos(req, res, next) {
    const ip = req.ip;
    const agora = Date.now();

    let registro = contagem.get(ip);

    // Primeiro pedido desse IP, ou a janela anterior já acabou: começa de novo
    if (!registro || agora > registro.fimDaJanela) {
        registro = { pedidos: 0, fimDaJanela: agora + JANELA_MS };
        contagem.set(ip, registro);
    }

    registro.pedidos++;

    if (registro.pedidos > MAXIMO) {
        // Diz ao site quantos segundos faltam para poder tentar de novo
        const segundos = Math.ceil((registro.fimDaJanela - agora) / 1000);
        res.setHeader("Retry-After", segundos);
        return res.status(429).json({
            erro: "Muitos pedidos seguidos. Espere " + segundos + " segundos e tente de novo."
        });
    }

    next();
}

// A cada minuto, apaga da memória os IPs cuja janela já acabou,
// para o Map não crescer para sempre.
// O unref() deixa o servidor desligar normalmente mesmo com esse relógio ativo.
setInterval(function () {
    const agora = Date.now();
    for (const [ip, registro] of contagem) {
        if (agora > registro.fimDaJanela) {
            contagem.delete(ip);
        }
    }
}, JANELA_MS).unref();

module.exports = limitePedidos;
