
const JANELA_MS = 60 * 1000;   // 1 minuto
const MAXIMO = 100;            // pedidos por minuto, por IP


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


setInterval(function () {
    const agora = Date.now();
    for (const [ip, registro] of contagem) {
        if (agora > registro.fimDaJanela) {
            contagem.delete(ip);
        }
    }
}, JANELA_MS).unref();

module.exports = limitePedidos;
