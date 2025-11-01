import express from 'express';
import mongoose from 'mongoose';
import helmet from 'helmet';
import cors from 'cors';
import { createLimiter } from './middlewares/rateLimiter';
import { createShortLink } from './controllers/shortenController';
import { handleRedirect } from './controllers/redirectController';
import { getStats } from './controllers/statsController';


const app = express();
if (process.env.NODE_ENV === 'test') {
	app.set('trust proxy', true);
} else {
	app.set('trust proxy', 'loopback'); // ou defina o IP do proxy reverso se necessário
}

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(createLimiter);

app.post('/api/shorten', createShortLink);
app.get('/api/stats/:code', getStats);

// redirect route must be last (catch all single-segment code)
app.get('/:code', handleRedirect);

export default app;
