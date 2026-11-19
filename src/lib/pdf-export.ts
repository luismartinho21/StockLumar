import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Budget, Item } from '@/types';
import { generateQrCodeDataUrl, getItemQrPayload } from './qrcode';

export async function exportBudgetToPdf(budget: Budget) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const primaryColor = [15, 23, 42]; // Slate 900
  const accentColor = [37, 99, 235]; // Blue 600

  // 1. Cabeçalho da Empresa
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, 210, 32, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('STOCKLUMAR', 14, 18);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('Gestão de Stocks, Equipamentos & Amortizações', 14, 25);

  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('ORÇAMENTO', 196, 16, { align: 'right' });
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text(budget.code, 196, 24, { align: 'right' });

  // 2. Informações de Emissão e Cliente
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('EMPRESA EMISSORA:', 14, 42);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('StockLumar Soluções Industriais & Obras Lda.', 14, 48);
  doc.text('NIF: PT 509 123 456', 14, 53);
  doc.text('Email: geral@stocklumar.pt | Tel: +351 210 999 888', 14, 58);
  doc.text('Zona Industrial da Maia, Pav. 14, Maia', 14, 63);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('CLIENTE:', 115, 42);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(budget.clientName, 115, 48);
  if (budget.clientNif) doc.text(`NIF: ${budget.clientNif}`, 115, 53);
  if (budget.clientEmail) doc.text(`Email: ${budget.clientEmail}`, 115, 58);
  if (budget.clientPhone) doc.text(`Contacto: ${budget.clientPhone}`, 115, 63);
  if (budget.clientAddress) doc.text(`Morada: ${budget.clientAddress}`, 115, 68);

  // 3. Título do Orçamento e Datas
  doc.setDrawColor(226, 232, 240);
  doc.line(14, 74, 196, 74);

  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.text(`Assunto: ${budget.title}`, 14, 81);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text(`Data de Emissão: ${budget.date}   |   Validade: até ${budget.validUntil}   |   Estado: ${budget.status}`, 14, 87);

  let currentY = 93;

  // 4. Tabela de Materiais & Consumíveis (se existirem)
  if (budget.items && budget.items.length > 0) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(30, 41, 59);
    doc.text('1. Materiais & Consumíveis Alocados', 14, currentY);

    const itemsTableData = budget.items.map(item => [
      item.code,
      item.name,
      `${item.quantity} ${item.unit}`,
      `${item.unitPrice.toFixed(2)} €`,
      `${(item.quantity * item.unitPrice).toFixed(2)} €`
    ]);

    autoTable(doc, {
      startY: currentY + 3,
      head: [['Ref.', 'Designação do Material', 'Qtd', 'Preço Unit.', 'Total']],
      body: itemsTableData,
      theme: 'grid',
      headStyles: {
        fillColor: [37, 99, 235],
        textColor: 255,
        fontSize: 8.5,
        fontStyle: 'bold'
      },
      styles: {
        fontSize: 8,
        cellPadding: 2.5
      },
      columnStyles: {
        0: { cellWidth: 24 },
        1: { cellWidth: 95 },
        2: { cellWidth: 22, halign: 'center' },
        3: { cellWidth: 24, halign: 'right' },
        4: { cellWidth: 25, halign: 'right' }
      },
      margin: { left: 14, right: 14 }
    });

    currentY = (doc as any).lastAutoTable.finalY + 8;
  }

  // 5. Tabela de Máquinas & Equipamentos (com imputação de amortização)
  if (budget.equipments && budget.equipments.length > 0) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(30, 41, 59);
    doc.text('2. Equipamentos & Máquinas Especializadas', 14, currentY);

    const equipmentsTableData = budget.equipments.map(eq => [
      eq.code,
      eq.name,
      `${eq.daysOrUsage} utilização/dia(s)`,
      `${eq.amortizationRate.toFixed(2)} €`,
      `${eq.clientCharge.toFixed(2)} €`
    ]);

    autoTable(doc, {
      startY: currentY + 3,
      head: [['Ref.', 'Equipamento / Máquina', 'Utilização', 'Quota Amortização', 'Valor Cobrado']],
      body: equipmentsTableData,
      theme: 'grid',
      headStyles: {
        fillColor: [15, 23, 42],
        textColor: 255,
        fontSize: 8.5,
        fontStyle: 'bold'
      },
      styles: {
        fontSize: 8,
        cellPadding: 2.5
      },
      columnStyles: {
        0: { cellWidth: 24 },
        1: { cellWidth: 85 },
        2: { cellWidth: 32, halign: 'center' },
        3: { cellWidth: 28, halign: 'right' },
        4: { cellWidth: 25, halign: 'right' }
      },
      margin: { left: 14, right: 14 }
    });

    currentY = (doc as any).lastAutoTable.finalY + 8;
  }

  // 6. Bloco de Totais
  if (currentY > 230) {
    doc.addPage();
    currentY = 20;
  }

  const totalsBoxX = 120;
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(totalsBoxX, currentY, 76, 42, 2, 2, 'F');
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(totalsBoxX, currentY, 76, 42, 2, 2, 'S');

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);

  let totalsY = currentY + 7;
  doc.text('Mão de Obra:', totalsBoxX + 4, totalsY);
  doc.text(`${(budget.labourCost || 0).toFixed(2)} €`, totalsBoxX + 72, totalsY, { align: 'right' });

  totalsY += 6;
  doc.text('Desconto Comercial:', totalsBoxX + 4, totalsY);
  doc.text(`- ${(budget.discount || 0).toFixed(2)} €`, totalsBoxX + 72, totalsY, { align: 'right' });

  totalsY += 6;
  doc.text(`Subtotal s/ IVA:`, totalsBoxX + 4, totalsY);
  doc.text(`${budget.subtotal.toFixed(2)} €`, totalsBoxX + 72, totalsY, { align: 'right' });

  totalsY += 6;
  doc.text(`IVA (${budget.taxRate}%):`, totalsBoxX + 4, totalsY);
  doc.text(`${budget.taxAmount.toFixed(2)} €`, totalsBoxX + 72, totalsY, { align: 'right' });

  totalsY += 8;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('TOTAL GERAL:', totalsBoxX + 4, totalsY);
  doc.text(`${budget.totalAmount.toFixed(2)} €`, totalsBoxX + 72, totalsY, { align: 'right' });

  // Notas e Assinaturas
  if (budget.notes) {
    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 41, 59);
    doc.text('Observações & Condições:', 14, currentY + 7);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text(doc.splitTextToSize(budget.notes, 100), 14, currentY + 13);
  }

  // Rodapé com assinaturas
  const footerY = 265;
  doc.setDrawColor(203, 213, 225);
  doc.line(14, footerY, 90, footerY);
  doc.line(120, footerY, 196, footerY);

  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('Pela Empresa Emissora (StockLumar)', 52, footerY + 5, { align: 'center' });
  doc.text('Aprovação do Cliente (Carimbo/Assinatura)', 158, footerY + 5, { align: 'center' });

  doc.save(`Orcamento_${budget.code}.pdf`);
}

export async function exportItemLabelPdf(item: Item) {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: [80, 50], // Etiqueta industrial padrão 80x50 mm
  });

  const qrPayload = getItemQrPayload(item);
  const qrDataUrl = await generateQrCodeDataUrl(qrPayload);

  // Fundo com borda elegante
  doc.setDrawColor(15, 23, 42);
  doc.setLineWidth(0.6);
  doc.rect(2, 2, 76, 46);

  // Faixa do topo
  doc.setFillColor(15, 23, 42);
  doc.rect(2, 2, 76, 8, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('STOCKLUMAR - PATRIMÓNIO & STOCK', 40, 7, { align: 'center' });

  // Imagem do QR Code no lado esquerdo
  doc.addImage(qrDataUrl, 'PNG', 4, 12, 34, 34);

  // Informações no lado direito
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(item.code, 40, 15);

  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(37, 99, 235);
  const typeLabel = item.type === 'EQUIPMENT' ? 'MÁQUINA / EQUIPAMENTO' : 'ARTIGO CONSUMÍVEL';
  doc.text(typeLabel, 40, 19.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(30, 41, 59);
  const wrappedName = doc.splitTextToSize(item.name, 36);
  doc.text(wrappedName.slice(0, 3), 40, 24);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  doc.setTextColor(100, 116, 139);
  doc.text(`Cat: ${item.category}`, 40, 34);

  if (item.type === 'EQUIPMENT') {
    doc.text(`Custo: ${item.costPrice.toFixed(2)} €`, 40, 38);
    doc.text(`Amortiz.: 2 Anos (24M)`, 40, 41.5);
    if (item.serialNumber) {
      doc.text(`S/N: ${item.serialNumber.slice(0, 15)}`, 40, 45);
    }
  } else {
    doc.text(`Stock: ${item.quantity} ${item.unit}`, 40, 38);
    doc.text(`PVP: ${item.salePrice.toFixed(2)} €`, 40, 41.5);
  }

  doc.save(`Etiqueta_${item.code}.pdf`);
}
