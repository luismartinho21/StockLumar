import { NextResponse } from 'next/server';
import { getFloorPlans, saveFloorPlan } from '@/lib/db';

export async function GET() {
  try {
    const plans = getFloorPlans();
    return NextResponse.json({ success: true, data: plans });
  } catch (error) {
    console.error('Erro ao listar plantas:', error);
    return NextResponse.json({ success: false, error: 'Erro ao listar plantas' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body.name || !body.imageUrl) {
      return NextResponse.json({ success: false, error: 'Nome e Imagem da planta são obrigatórios' }, { status: 400 });
    }

    const newPlan = saveFloorPlan({
      name: body.name.trim(),
      description: body.description ? body.description.trim() : '',
      imageUrl: body.imageUrl,
      width: body.width || 1200,
      height: body.height || 800,
    });

    return NextResponse.json({ success: true, data: newPlan }, { status: 201 });
  } catch (error) {
    console.error('Erro ao criar planta:', error);
    return NextResponse.json({ success: false, error: 'Erro ao criar planta' }, { status: 500 });
  }
}
