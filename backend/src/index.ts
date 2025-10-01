import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import authRoutes from './routes/auth';
import marcasRoutes from './routes/marcas';
import modelosRoutes from './routes/modelos';
import carrosRoutes from './routes/carros';
import usuariosRoutes from './routes/usuarios';
import locacoesRoutes from './routes/locacoes';
import { authenticate } from './middleware/auth';

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL?.split(',') ?? '*', credentials: true }));
app.use(express.json());
app.use(morgan('dev'));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/auth', authRoutes);

app.use(authenticate);
app.use('/marcas', marcasRoutes);
app.use('/modelos', modelosRoutes);
app.use('/carros', carrosRoutes);
app.use('/usuarios', usuariosRoutes);
app.use('/locacoes', locacoesRoutes);

const PORT = Number(process.env.PORT) || 4000;

app.listen(PORT, () => {
  console.log(`🚗 API Locadora de Carros escutando na porta ${PORT}`);
});
