
const ORIGEM_SITE = process.env.ORIGEM_SITE || "http://127.0.0.1:5500";

function cors(req, res, next) {
    
    if (req.headers.origin === ORIGEM_SITE) {
        res.setHeader("Access-Control-Allow-Origin", ORIGEM_SITE);
        res.setHeader("Vary", "Origin");
        res.setHeader("Access-Control-Allow-Methods", "GET, POST, DELETE");
        // "Authorization" é onde o site manda o token do login
        res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
    }

    
    if (req.method === "OPTIONS") {
        return res.sendStatus(204);
    }

    next();
}

module.exports = cors;
