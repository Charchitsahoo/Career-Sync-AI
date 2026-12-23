import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import corsOptions from './config/cors.js';
import env from './config/env.js';
import helmetOptions from './config/helmet.js';
import errorHandler from './middleware/errorHandler.js';
import notFound from './middleware/notFound.js';
import routes from './routes/index.js';

const app = express();

// The host's proxy adds the client's address to a header. Express may trust it.
if (env.isProduction) app.set('trust proxy', 1);
app.use(helmet(helmetOptions));
app.use(cors(corsOptions));

app.use('/api', routes);

app.use(notFound);
app.use(errorHandler);

export default app;
