const { getUserFromToken } = require('../../shared/middleware/auth.middleware');

async function createContext({ req }) {
  const user = await getUserFromToken(req.headers.authorization || '');
  return { user, req };
}

module.exports = { createContext };
