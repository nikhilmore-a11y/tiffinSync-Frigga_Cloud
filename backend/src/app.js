import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import config from './config/env.js';
import routes from './routes/index.js';
import healthRoutes from './routes/health.routes.js';
import notFound from './middleware/notFound.js';
import errorHandler from './middleware/errorHandler.js';

const app = express();

app.use(helmet());
app.use(cors({ origin: config.CLIENT_ORIGIN, credentials: true }));
app.use(express.json({ limit: '10kb' }));
if (config.NODE_ENV === 'development') app.use(morgan('dev'));

app.use('/api/v1', routes);
app.use('/api/health', healthRoutes);
app.use(notFound);
app.use(errorHandler);

export default app;
