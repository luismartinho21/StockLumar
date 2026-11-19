import { NextResponse } from 'next/server';
import { getItems, saveItem } from '@/lib/db';

export async function GET() {
  try {
    const items = getItems();
    return NextResponse.json({ success: true, data: items });
  } catch (error) {
    console.error('Erro ao listar artigos:', error);
    return NextResponse.json({ success: false, error: 'Erro ao listar artigos' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body.name || !body.code || !body.type) {
      return NextResponse.json({ success: false, error: 'Campos obrigatórios em falta (nome, código, tipo)' }, { status: 400 });
    }

    const newItem = saveItem({
      name: body.name,
      code: body.code.toUpperCase(),
      type: body.type,
      description: body.description || '',
      category: body.category || 'Geral',
      imageUrl: body.imageUrl || '',
      quantity: Number(body.quantity) || 0,
      minQuantity: Number(body.minQuantity) || 1,
      unit: body.unit || 'un',
      costPrice: Number(body.costPrice) || 0,
      salePrice: Number(body.salePrice) || 0,
      acquisitionDate: body.acquisitionDate || new Date().toISOString().split('T')[0],
      targetAmortizationMonths: Number(body.targetAmortizationMonths) || 24,
      defaultAmortizationRate: Number(body.defaultAmortizationRate) || 0,
      serialNumber: body.serialNumber || '',
      status: body.status || 'ACTIVE',
      maintenanceNotes: body.maintenanceNotes || '',
    });

    return NextResponse.json({ success: true, data: newItem }, { status: 201 });
  } catch (error) {
    console.error('Erro ao criar artigo:', error);
    return NextResponse.json({ success: false, error: 'Erro ao criar artigo' }, { status: 500 });
  }
}
