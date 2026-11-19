import { NextResponse } from 'next/server';
import { getFloorPlanById, saveFloorPlan, deleteFloorPlan } from '@/lib/db';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const plan = getFloorPlanById(id);
    if (!plan) {
      return NextResponse.json({ success: false, error: 'Planta não encontrada' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: plan });
  } catch (error) {
    console.error('Erro ao obter planta:', error);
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
    const existing = getFloorPlanById(id);
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Planta não encontrada' }, { status: 404 });
    }

    const updated = saveFloorPlan({
      ...existing,
      ...body,
      id: existing.id,
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error('Erro ao atualizar planta:', error);
    return NextResponse.json({ success: false, error: 'Erro ao atualizar planta' }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const success = deleteFloorPlan(id);
    if (!success) {
      return NextResponse.json({ success: false, error: 'Planta não encontrada' }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao eliminar planta:', error);
    return NextResponse.json({ success: false, error: 'Erro ao eliminar planta' }, { status: 500 });
  }
}
