import { NextResponse } from 'next/server';
import { getBudgets, saveBudget } from '@/lib/db';

export async function GET() {
  try {
    const budgets = getBudgets();
    return NextResponse.json({ success: true, data: budgets });
  } catch (error) {
    console.error('Erro ao listar orçamentos:', error);
    return NextResponse.json({ success: false, error: 'Erro ao listar orçamentos' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body.title || !body.clientName) {
      return NextResponse.json({ success: false, error: 'Título e Nome do Cliente são obrigatórios' }, { status: 400 });
    }

    const newBudget = saveBudget({
      code: body.code || '',
      title: body.title,
      clientName: body.clientName,
      clientEmail: body.clientEmail || '',
      clientPhone: body.clientPhone || '',
      clientAddress: body.clientAddress || '',
      clientNif: body.clientNif || '',
      date: body.date || new Date().toISOString().split('T')[0],
      validUntil: body.validUntil || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      status: body.status || 'DRAFT',
      items: body.items || [],
      equipments: body.equipments || [],
      labourCost: Number(body.labourCost) || 0,
      discount: Number(body.discount) || 0,
      taxRate: body.taxRate !== undefined ? Number(body.taxRate) : 23,
      subtotal: 0,
      taxAmount: 0,
      totalAmount: 0,
      notes: body.notes || ''
    });

    return NextResponse.json({ success: true, data: newBudget }, { status: 201 });
  } catch (error) {
    console.error('Erro ao criar orçamento:', error);
    return NextResponse.json({ success: false, error: 'Erro ao criar orçamento' }, { status: 500 });
  }
}
