import cors from 'cors';
import express from 'express';
import corsOptions from './config/cors.js';
import env from './config/env.js';
import errorHandler from './middleware/errorHandler.js';
import notFound from './middleware/notFound.js';
import routes from './routes/index.js';

const app = express();

app.disable('x-powered-by');
// Render puts one proxy in front of the app. Rate limiting needs the real client IP.
if (env.nodeEnv === 'production') app.set('trust proxy', 1);
app.use(cors(corsOptions));
app.use(express.json({ limit: '1mb' }));

app.use('/api', routes);

app.use(notFound);
app.use(errorHandler);

export default app;
