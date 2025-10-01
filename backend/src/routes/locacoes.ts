import { Router } from 'express';
import prisma from '../prisma';
import { z } from 'zod';

const router = Router();

const locacaoSchema = z
  .object({
    carroId: z.number().int().positive('Carro inválido'),
    clienteId: z.number().int().positive('Cliente inválido'),
    dataRetirada: z.coerce.date(),
    dataDevolucao: z.coerce.date(),
    valor: z.coerce.number().nonnegative('Valor inválido'),
    observacoes: z.string().optional()
  })
  .refine((data) => data.dataDevolucao > data.dataRetirada, {
    message: 'Data de devolução deve ser posterior à retirada',
    path: ['dataDevolucao']
  });

function serializeLocacao(locacao: any) {
  return {
    ...locacao,
    valor: Number(locacao.valor),
    dataRetirada: locacao.dataRetirada.toISOString(),
    dataDevolucao: locacao.dataDevolucao.toISOString()
  };
}

async function existeConflito(
  carroId: number,
  dataRetirada: Date,
  dataDevolucao: Date,
  ignorarId?: number
) {
  const conflito = await prisma.locacao.findFirst({
    where: {
      carroId,
      ...(ignorarId ? { id: { not: ignorarId } } : {}),
      AND: [
        { dataRetirada: { lte: dataDevolucao } },
        { dataDevolucao: { gte: dataRetirada } }
      ]
    }
  });
  return Boolean(conflito);
}

router.get('/', async (_req, res) => {
  const locacoes = await prisma.locacao.findMany({
    include: {
      carro: {
        include: {
          modelo: {
            include: { marca: true }
          }
        }
      },
      cliente: true
    },
    orderBy: { dataRetirada: 'desc' }
  });

  return res.json(locacoes.map(serializeLocacao));
});

router.get('/:id', async (req, res) => {
  const id = Number(req.params.id);
  const locacao = await prisma.locacao.findUnique({
    where: { id },
    include: {
      carro: {
        include: {
          modelo: {
            include: { marca: true }
          }
        }
      },
      cliente: true
    }
  });

  if (!locacao) {
    return res.status(404).json({ message: 'Locação não encontrada' });
  }

  return res.json(serializeLocacao(locacao));
});

router.post('/', async (req, res) => {
  const parseResult = locacaoSchema.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({ errors: parseResult.error.flatten().fieldErrors });
  }

  const { carroId, clienteId, dataRetirada, dataDevolucao, valor, observacoes } = parseResult.data;

  const carro = await prisma.carro.findUnique({ where: { id: carroId } });
  if (!carro) {
    return res.status(400).json({ message: 'Carro informado não existe' });
  }

  const cliente = await prisma.usuario.findUnique({ where: { id: clienteId } });
  if (!cliente) {
    return res.status(400).json({ message: 'Cliente informado não existe' });
  }

  const conflito = await existeConflito(carroId, dataRetirada, dataDevolucao);
  if (conflito) {
    return res.status(400).json({ message: 'Carro já está alugado no período informado' });
  }

  const locacao = await prisma.locacao.create({
    data: {
      carroId,
      clienteId,
      dataRetirada,
      dataDevolucao,
      valor,
      observacoes
    },
    include: {
      carro: {
        include: {
          modelo: { include: { marca: true } }
        }
      },
      cliente: true
    }
  });

  return res.status(201).json(serializeLocacao(locacao));
});

router.put('/:id', async (req, res) => {
  const id = Number(req.params.id);
  const parseResult = locacaoSchema.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({ errors: parseResult.error.flatten().fieldErrors });
  }

  const { carroId, clienteId, dataRetirada, dataDevolucao, valor, observacoes } = parseResult.data;

  const carro = await prisma.carro.findUnique({ where: { id: carroId } });
  if (!carro) {
    return res.status(400).json({ message: 'Carro informado não existe' });
  }

  const cliente = await prisma.usuario.findUnique({ where: { id: clienteId } });
  if (!cliente) {
    return res.status(400).json({ message: 'Cliente informado não existe' });
  }

  const conflito = await existeConflito(carroId, dataRetirada, dataDevolucao, id);
  if (conflito) {
    return res.status(400).json({ message: 'Carro já está alugado no período informado' });
  }

  try {
    const locacao = await prisma.locacao.update({
      where: { id },
      data: {
        carroId,
        clienteId,
        dataRetirada,
        dataDevolucao,
        valor,
        observacoes
      },
      include: {
        carro: {
          include: {
            modelo: { include: { marca: true } }
          }
        },
        cliente: true
      }
    });

    return res.json(serializeLocacao(locacao));
  } catch (error) {
    return res.status(404).json({ message: 'Locação não encontrada' });
  }
});

router.delete('/:id', async (req, res) => {
  const id = Number(req.params.id);
  try {
    await prisma.locacao.delete({ where: { id } });
    return res.status(204).send();
  } catch (error) {
    return res.status(404).json({ message: 'Locação não encontrada' });
  }
});

export default router;
