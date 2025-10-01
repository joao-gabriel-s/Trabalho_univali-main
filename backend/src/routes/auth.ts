import { Router } from 'express';
import prisma from '../prisma';
import { hashPassword, comparePassword } from '../utils/password';
import { generateToken } from '../utils/token';
import { z } from 'zod';

const router = Router();

const registerSchema = z.object({
  nome: z.string().min(1, 'Nome é obrigatório'),
  email: z.string().email('E-mail inválido'),
  senha: z.string().min(6, 'Senha deve ter ao menos 6 caracteres')
});

const loginSchema = z.object({
  email: z.string().email('E-mail inválido'),
  senha: z.string().min(6)
});

router.post('/register', async (req, res) => {
  const parseResult = registerSchema.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({ errors: parseResult.error.flatten().fieldErrors });
  }

  const { nome, email, senha } = parseResult.data;

  const existing = await prisma.usuario.findUnique({ where: { email } });
  if (existing) {
    return res.status(409).json({ message: 'E-mail já cadastrado' });
  }

  const senhaHash = await hashPassword(senha);
  const usuario = await prisma.usuario.create({
    data: { nome, email, senhaHash }
  });

  const token = generateToken({ userId: usuario.id, email: usuario.email });

  return res.status(201).json({
    token,
    usuario: {
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email
    }
  });
});

router.post('/login', async (req, res) => {
  const parseResult = loginSchema.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({ errors: parseResult.error.flatten().fieldErrors });
  }

  const { email, senha } = parseResult.data;
  const usuario = await prisma.usuario.findUnique({ where: { email } });

  if (!usuario) {
    return res.status(401).json({ message: 'Credenciais inválidas' });
  }

  const senhaValida = await comparePassword(senha, usuario.senhaHash);
  if (!senhaValida) {
    return res.status(401).json({ message: 'Credenciais inválidas' });
  }

  const token = generateToken({ userId: usuario.id, email: usuario.email });

  return res.json({
    token,
    usuario: {
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email
    }
  });
});

export default router;
