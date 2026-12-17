// =================================
//   MIDDLEWARE: VALIDAR ID
//   Endereços como /api/escaneamentos/:id recebem um número na URL.
//   Este middleware confere se o :id é mesmo um número inteiro positivo
//   ANTES de ele chegar no banco. Assim "abc", "-1" ou "1 OR 1=1"
//   são barrados logo na entrada, com uma resposta clara.
// =================================

// Recebe o nome do parâmetro, porque nem toda rota chama de "id"
// (exemplo: /api/conexoes/:id_repositorio).
// Uso:  validarId("id")   ou   validarId("id_repositorio")
function validarId(nomeParametro) {
    return function (req, res, next) {
        const texto = req.params[nomeParametro];

        // Só dígitos, sem sinal, sem ponto e sem espaço
        if (!/^\d+$/.test(texto)) {
            return res.status(400).json({ erro: "Esse endereço não é válido." });
        }

        const numero = Number(texto);

        // O INT do MySQL vai até 2147483647; o zero não é usado como id
        if (numero < 1 || numero > 2147483647) {
            return res.status(400).json({ erro: "Esse endereço não é válido." });
        }

        // Troca o texto pelo número, para a rota já receber pronto
        req.params[nomeParametro] = numero;
        next();
    };
}

module.exports = validarId;
