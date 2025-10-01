import { Router } from 'express';
import prisma from '../prisma';
import { z } from 'zod';

const router = Router();

const carroSchema = z.object({
  descricao: z.string().min(1, 'Descrição é obrigatória'),
  ano: z.number().int().min(1900).max(new Date().getFullYear() + 1),
  cor: z.string().min(1, 'Cor é obrigatória'),
  observacoes: z.string().optional(),
  modeloId: z.number().int().positive('Modelo inválido')
});

router.get('/', async (_req, res) => {
  const carros = await prisma.carro.findMany({
    include: {
      modelo: {
        include: { marca: true }
      }
    },
    orderBy: { descricao: 'asc' }
  });
  return res.json(carros);
});

router.get('/:id', async (req, res) => {
  const id = Number(req.params.id);
  const carro = await prisma.carro.findUnique({
    where: { id },
    include: {
      modelo: {
        include: { marca: true }
      }
    }
  });

  if (!carro) {
    return res.status(404).json({ message: 'Carro não encontrado' });
  }
  return res.json(carro);
});

router.post('/', async (req, res) => {
  const parseResult = carroSchema.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({ errors: parseResult.error.flatten().fieldErrors });
  }
  const data = parseResult.data;

  const modelo = await prisma.modelo.findUnique({ where: { id: data.modeloId } });
  if (!modelo) {
    return res.status(400).json({ message: 'Modelo informado não existe' });
  }

  const carro = await prisma.carro.create({ data });
  return res.status(201).json(carro);
});

router.put('/:id', async (req, res) => {
  const id = Number(req.params.id);
  const parseResult = carroSchema.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({ errors: parseResult.error.flatten().fieldErrors });
  }

  const data = parseResult.data;
  const modelo = await prisma.modelo.findUnique({ where: { id: data.modeloId } });
  if (!modelo) {
    return res.status(400).json({ message: 'Modelo informado não existe' });
  }

  try {
    const carro = await prisma.carro.update({ where: { id }, data });
    return res.json(carro);
  } catch (error) {
    return res.status(404).json({ message: 'Carro não encontrado' });
  }
});

router.delete('/:id', async (req, res) => {
  const id = Number(req.params.id);
  try {
    await prisma.carro.delete({ where: { id } });
    return res.status(204).send();
  } catch (error) {
    return res.status(404).json({ message: 'Carro não encontrado' });
  }
});

export default router;
