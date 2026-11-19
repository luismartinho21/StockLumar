import { NextResponse } from 'next/server';
import { getAmortizationReport } from '@/lib/db';

export async function GET() {
  try {
    const report = getAmortizationReport();
    
    // Métricas globais agregadas para o dono
    const totalEquipmentInvestment = report.reduce((sum, item) => sum + item.acquisitionCost, 0);
    const totalAmortized = report.reduce((sum, item) => sum + item.totalAmortized, 0);
    const totalRemaining = report.reduce((sum, item) => sum + item.remainingToAmortize, 0);
    const totalProfitGenerated = report.reduce((sum, item) => sum + item.profitGenerated, 0);
    const fullyAmortizedCount = report.filter(item => item.isFullyAmortized).length;
    const onTrackCount = report.filter(item => item.isOnTrack).length;
    const totalMachines = report.length;

    const summary = {
      totalEquipmentInvestment,
      totalAmortized,
      totalRemaining,
      totalProfitGenerated,
      overallPercentage: totalEquipmentInvestment > 0 ? Math.round((totalAmortized / totalEquipmentInvestment) * 100) : 0,
      totalMachines,
      fullyAmortizedCount,
      onTrackCount,
      inRiskCount: totalMachines - onTrackCount,
    };

    return NextResponse.json({ success: true, summary, machines: report });
  } catch (error) {
    console.error('Erro ao gerar relatório de amortização:', error);
    return NextResponse.json({ success: false, error: 'Erro ao gerar relatório de amortização' }, { status: 500 });
  }
}
