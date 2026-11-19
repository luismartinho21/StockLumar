import { NextResponse } from 'next/server';
import { getBudgetById, saveBudget, deleteBudget } from '@/lib/db';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const budget = getBudgetById(id);
    if (!budget) {
      return NextResponse.json({ success: false, error: 'Orçamento não encontrado' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: budget });
  } catch (error) {
    console.error('Erro ao obter orçamento:', error);
    return NextResponse.json({ success: false, error: 'Erro interno' }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const existing = getBudgetById(id);
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Orçamento não encontrado' }, { status: 404 });
    }

    const updated = saveBudget({
      ...existing,
      ...body,
      id: existing.id,
      items: body.items !== undefined ? body.items : existing.items,
      equipments: body.equipments !== undefined ? body.equipments : existing.equipments,
      labourCost: body.labourCost !== undefined ? Number(body.labourCost) : existing.labourCost,
      discount: body.discount !== undefined ? Number(body.discount) : existing.discount,
      taxRate: body.taxRate !== undefined ? Number(body.taxRate) : existing.taxRate,
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error('Erro ao atualizar orçamento:', error);
    return NextResponse.json({ success: false, error: 'Erro ao atualizar orçamento' }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const success = deleteBudget(id);
    if (!success) {
      return NextResponse.json({ success: false, error: 'Orçamento não encontrado' }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao eliminar orçamento:', error);
    return NextResponse.json({ success: false, error: 'Erro ao eliminar orçamento' }, { status: 500 });
  }
}
