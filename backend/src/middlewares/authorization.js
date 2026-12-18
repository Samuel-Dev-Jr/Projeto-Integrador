const jwt = require('jsonwebtoken');
require('dotenv').config();



/** Verificar token do usuário  
 * @returns 
 * @param {object} req  */
function autenticar(req, res, next) {
    
    try {
        const authorization = req.headers.authorization;
        
        if (!authorization) {
            return res.status(401).json({ error: 'Token não fornecido.' });
        }
        const [schema, token] = authorization.split(' ');
        
        if (schema !== 'Bearer' || !token) return res.status(401).json({ error: 'Token não enviado!' });
        
        try {
            req.usuario = jwt.verify(token, process.env.JWT_SECRET);
            next();
        } catch (error) {
            return res.status(401).json({ error: 'Token inválido ou expirado!' });
        }
        
    } catch (error) {
        next(error)
    }
    
}

// const req = {
//   headers: {
//     authorization: 'Bearer abc123'
//   }
// };

// const res = {
//   status(code) {
//     console.log('Status:', code);
//     return this;
//   },
//   json(obj) {
//     console.log('JSON:', obj);
//   }
// };


module.exports = autenticar;