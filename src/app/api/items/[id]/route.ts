import { NextResponse } from 'next/server';
import { getItemById, saveItem, deleteItem } from '@/lib/db';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const item = getItemById(id);
    if (!item) {
      return NextResponse.json({ success: false, error: 'Artigo não encontrado' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: item });
  } catch (error) {
    console.error('Erro ao obter artigo:', error);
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
    const existing = getItemById(id);
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Artigo não encontrado' }, { status: 404 });
    }

    const updated = saveItem({
      ...existing,
      ...body,
      id: existing.id,
      code: (body.code || existing.code).toUpperCase(),
      quantity: body.quantity !== undefined ? Number(body.quantity) : existing.quantity,
      costPrice: body.costPrice !== undefined ? Number(body.costPrice) : existing.costPrice,
      salePrice: body.salePrice !== undefined ? Number(body.salePrice) : existing.salePrice,
      defaultAmortizationRate: body.defaultAmortizationRate !== undefined ? Number(body.defaultAmortizationRate) : existing.defaultAmortizationRate,
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error('Erro ao atualizar artigo:', error);
    return NextResponse.json({ success: false, error: 'Erro ao atualizar artigo' }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const success = deleteItem(id);
    if (!success) {
      return NextResponse.json({ success: false, error: 'Artigo não encontrado' }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao eliminar artigo:', error);
    return NextResponse.json({ success: false, error: 'Erro ao eliminar artigo' }, { status: 500 });
  }
}
