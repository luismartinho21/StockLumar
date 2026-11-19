import { NextResponse } from 'next/server';
import { batchImportItems } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { items } = body;

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ success: false, error: 'Nenhum artigo fornecido para importação' }, { status: 400 });
    }

    const result = batchImportItems(items);
    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    console.error('Erro na importação em lote:', error);
    return NextResponse.json({ success: false, error: 'Erro ao processar importação' }, { status: 500 });
  }
}
