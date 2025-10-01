import { Router } from 'express';
import prisma from '../prisma';
import { z } from 'zod';

const router = Router();

const modeloSchema = z.object({
  descricao: z.string().min(1, 'Descrição é obrigatória'),
  marcaId: z.number({ required_error: 'Marca é obrigatória' }).int().positive('Marca inválida')
});

router.get('/', async (_req, res) => {
  const modelos = await prisma.modelo.findMany({
    include: { marca: true },
    orderBy: { descricao: 'asc' }
  });
  return res.json(modelos);
});

router.get('/:id', async (req, res) => {
  const id = Number(req.params.id);
  const modelo = await prisma.modelo.findUnique({
    where: { id },
    include: { marca: true }
  });
  if (!modelo) {
    return res.status(404).json({ message: 'Modelo não encontrado' });
  }
  return res.json(modelo);
});

router.post('/', async (req, res) => {
  const parseResult = modeloSchema.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({ errors: parseResult.error.flatten().fieldErrors });
  }

  const { marcaId, descricao } = parseResult.data;

  const marca = await prisma.marca.findUnique({ where: { id: marcaId } });
  if (!marca) {
    return res.status(400).json({ message: 'Marca informada não existe' });
  }

  const modelo = await prisma.modelo.create({ data: { descricao, marcaId } });
  return res.status(201).json(modelo);
});

router.put('/:id', async (req, res) => {
  const id = Number(req.params.id);
  const parseResult = modeloSchema.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({ errors: parseResult.error.flatten().fieldErrors });
  }

  const { marcaId, descricao } = parseResult.data;

  const marca = await prisma.marca.findUnique({ where: { id: marcaId } });
  if (!marca) {
    return res.status(400).json({ message: 'Marca informada não existe' });
  }

  try {
    const modelo = await prisma.modelo.update({ where: { id }, data: { descricao, marcaId } });
    return res.json(modelo);
  } catch (error) {
    return res.status(404).json({ message: 'Modelo não encontrado' });
  }
});

router.delete('/:id', async (req, res) => {
  const id = Number(req.params.id);
  try {
    await prisma.modelo.delete({ where: { id } });
    return res.status(204).send();
  } catch (error) {
    return res.status(404).json({ message: 'Modelo não encontrado' });
  }
});

export default router;
