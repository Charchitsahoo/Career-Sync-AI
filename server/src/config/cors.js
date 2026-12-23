import env from './env.js';

// Origins not in this list get no CORS headers, so browsers block them.
const corsOptions = {
  origin: env.clientOrigins,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

export default corsOptions;
