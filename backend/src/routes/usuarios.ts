import { Router } from 'express';
import prisma from '../prisma';
import { z } from 'zod';
import { hashPassword } from '../utils/password';

const router = Router();

const usuarioSchema = z.object({
  nome: z.string().min(1, 'Nome é obrigatório'),
  email: z.string().email('E-mail inválido'),
  senha: z.string().min(6, 'Senha deve ter ao menos 6 caracteres').optional()
});

router.get('/', async (_req, res) => {
  const usuarios = await prisma.usuario.findMany({ orderBy: { nome: 'asc' } });
  return res.json(usuarios.map(({ senhaHash, ...usuario }) => usuario));
});

router.get('/:id', async (req, res) => {
  const id = Number(req.params.id);
  const usuario = await prisma.usuario.findUnique({ where: { id } });
  if (!usuario) {
    return res.status(404).json({ message: 'Usuário não encontrado' });
  }
  const { senhaHash, ...rest } = usuario;
  return res.json(rest);
});

router.post('/', async (req, res) => {
  const parseResult = usuarioSchema.refine((data) => !!data.senha, {
    message: 'Senha é obrigatória',
    path: ['senha']
  }).safeParse(req.body);

  if (!parseResult.success) {
    return res.status(400).json({ errors: parseResult.error.flatten().fieldErrors });
  }

  const { nome, email, senha } = parseResult.data;

  const existing = await prisma.usuario.findUnique({ where: { email } });
  if (existing) {
    return res.status(409).json({ message: 'E-mail já cadastrado' });
  }

  const senhaHash = await hashPassword(senha!);
  const usuario = await prisma.usuario.create({ data: { nome, email, senhaHash } });
  const { senhaHash: _hash, ...rest } = usuario;
  return res.status(201).json(rest);
});

router.put('/:id', async (req, res) => {
  const id = Number(req.params.id);
  const parseResult = usuarioSchema.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({ errors: parseResult.error.flatten().fieldErrors });
  }

  const { nome, email, senha } = parseResult.data;

  try {
    const usuario = await prisma.usuario.update({
      where: { id },
      data: {
        nome,
        email,
        ...(senha ? { senhaHash: await hashPassword(senha) } : {})
      }
    });
    const { senhaHash, ...rest } = usuario;
    return res.json(rest);
  } catch (error) {
    return res.status(404).json({ message: 'Usuário não encontrado' });
  }
});

router.delete('/:id', async (req, res) => {
  const id = Number(req.params.id);
  try {
    await prisma.usuario.delete({ where: { id } });
    return res.status(204).send();
  } catch (error) {
    return res.status(404).json({ message: 'Usuário não encontrado' });
  }
});

export default router;
