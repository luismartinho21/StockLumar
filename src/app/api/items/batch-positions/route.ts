import { NextResponse } from 'next/server';
import { updateItemPosition } from '@/lib/db';

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { updates } = body; // Array de { itemId, floorPlanId, positionX, positionY, zone }

    if (!Array.isArray(updates)) {
      return NextResponse.json({ success: false, error: 'Lista de atualizações inválida' }, { status: 400 });
    }

    let successCount = 0;
    for (const update of updates) {
      if (update.itemId && update.floorPlanId && update.positionX !== undefined && update.positionY !== undefined) {
        const ok = updateItemPosition(
          update.itemId,
          update.floorPlanId,
          update.positionX,
          update.positionY,
          update.zone
        );
        if (ok) successCount++;
      }
    }

    return NextResponse.json({ success: true, updatedCount: successCount });
  } catch (error) {
    console.error('Erro ao atualizar posições:', error);
    return NextResponse.json({ success: false, error: 'Erro ao atualizar posições' }, { status: 500 });
  }
}
