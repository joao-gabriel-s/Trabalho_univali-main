import { Router } from 'express';
import prisma from '../prisma';
import { z } from 'zod';

const router = Router();

const marcaSchema = z.object({
  descricao: z.string().min(1, 'Descrição é obrigatória')
});

router.get('/', async (_req, res) => {
  const marcas = await prisma.marca.findMany({ orderBy: { descricao: 'asc' } });
  return res.json(marcas);
});

router.get('/:id', async (req, res) => {
  const id = Number(req.params.id);
  const marca = await prisma.marca.findUnique({ where: { id } });
  if (!marca) {
    return res.status(404).json({ message: 'Marca não encontrada' });
  }
  return res.json(marca);
});

router.post('/', async (req, res) => {
  const parseResult = marcaSchema.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({ errors: parseResult.error.flatten().fieldErrors });
  }
  const marca = await prisma.marca.create({ data: parseResult.data });
  return res.status(201).json(marca);
});

router.put('/:id', async (req, res) => {
  const id = Number(req.params.id);
  const parseResult = marcaSchema.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({ errors: parseResult.error.flatten().fieldErrors });
  }
  try {
    const marca = await prisma.marca.update({ where: { id }, data: parseResult.data });
    return res.json(marca);
  } catch (error) {
    return res.status(404).json({ message: 'Marca não encontrada' });
  }
});

router.delete('/:id', async (req, res) => {
  const id = Number(req.params.id);
  try {
    await prisma.marca.delete({ where: { id } });
    return res.status(204).send();
  } catch (error) {
    return res.status(404).json({ message: 'Marca não encontrada' });
  }
});

export default router;
