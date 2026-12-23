import env from './env.js';

const TWO_HOURS = 2 * 60 * 60;

// Origins not in this list get no CORS headers, so browsers block them.
const corsOptions = {
  origin: env.clientOrigins,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  // Browsers ask permission before each call. Remembering the answer halves
  // the number of requests.
  maxAge: TWO_HOURS,
};

export default corsOptions;
