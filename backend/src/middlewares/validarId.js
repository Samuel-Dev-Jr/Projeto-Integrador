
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

     
        req.params[nomeParametro] = numero;
        next();
    };
}

module.exports = validarId;
