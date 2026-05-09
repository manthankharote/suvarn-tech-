import jsPDF from 'jspdf';
import 'jspdf-autotable';

export const generateLoanPDF = (loan, shopInfo, interestData) => {
  const doc = new jsPDF();
  
  // Header
  doc.setFontSize(18);
  doc.setTextColor(201, 146, 42); // Gold color
  doc.text(shopInfo?.shopName || 'Suvarna Jewellers', 105, 20, { align: 'center' });
  
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text(`${shopInfo?.shopAddress || ''} | ${shopInfo?.shopPhone || ''}`, 105, 27, { align: 'center' });
  if (shopInfo?.gstNo) {
    doc.text(`GST: ${shopInfo.gstNo}`, 105, 33, { align: 'center' });
  }

  // Loan Info Table
  doc.autoTable({
    startY: 45,
    head: [['Field', 'Details']],
    body: [
      ['Loan Number', loan.loanNo],
      ['Customer Name', loan.customer?.name],
      ['Mobile', loan.customer?.mobileNo],
      ['Address', loan.customer?.address],
      ['Gold Description', loan.goldDescription],
      ['Weight', `${loan.weightGrams} grams`],
      ['Purity', loan.purity],
      ['Principal Amount', `Rs. ${loan.principalAmount.toLocaleString('en-IN')}`],
      ['Interest Rate', `${loan.rateOfInterest}% per month`],
      ['Start Date', new Date(loan.startDate).toLocaleDateString('en-IN')],
      ['Expected Return', loan.expectedReturnDate ? new Date(loan.expectedReturnDate).toLocaleDateString('en-IN') : 'Not specified'],
      ['Days Elapsed', `${interestData.diffDays} days (${interestData.diffMonths} months)`],
      ['Interest Accrued', `Rs. ${Number(interestData.interestAccrued).toLocaleString('en-IN')}`],
      ['TOTAL DUE', `Rs. ${Number(interestData.totalDue).toLocaleString('en-IN')}`],
    ],
    styles: { fontSize: 10 },
    headStyles: { fillColor: [201, 146, 42] },
    theme: 'grid'
  });
  
  // Transaction History
  const txnY = doc.lastAutoTable.finalY + 15;
  doc.setFontSize(14);
  doc.setTextColor(0,0,0);
  doc.text('Transaction History', 14, txnY);
  
  doc.autoTable({
    startY: txnY + 5,
    head: [['Date', 'Type', 'Amount (Rs)', 'Note', 'Balance After (Rs)']],
    body: loan.transactions.map(t => [
      new Date(t.date).toLocaleDateString('en-IN'),
      t.type.toUpperCase(),
      t.amount.toLocaleString('en-IN'),
      t.note || '-',
      t.balanceAfter.toLocaleString('en-IN'),
    ]),
    headStyles: { fillColor: [201, 146, 42] },
    alternateRowStyles: { fillColor: [245, 245, 245] },
  });
  
  doc.save(`${loan.loanNo}.pdf`);
};

export const generateBillPDF = (bill, shopInfo) => {
  const doc = new jsPDF();
  
  doc.setFontSize(20);
  doc.setTextColor(201, 146, 42);
  doc.text(shopInfo?.shopName || 'Suvarna Jewellers', 105, 20, { align: 'center' });
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text(`${shopInfo?.shopAddress || ''} | ${shopInfo?.shopPhone || ''}`, 105, 27, { align: 'center' });
  if (shopInfo?.gstNo) doc.text(`GST: ${shopInfo.gstNo}`, 105, 33, { align: 'center' });

  // Line
  doc.setLineWidth(0.5);
  doc.line(14, 38, 196, 38);

  doc.setTextColor(0,0,0);
  doc.setFontSize(11);
  doc.text(`BILL No: ${bill.billNo}`, 14, 45);
  doc.text(`Date: ${new Date(bill.createdAt).toLocaleDateString('en-IN')}`, 140, 45);

  doc.line(14, 49, 196, 49);

  doc.text(`Customer: ${bill.customer?.name || bill.walkInName || 'Walk-in'}`, 14, 56);
  doc.text(`Mobile: ${bill.customer?.mobileNo || bill.walkInMobile || ''}`, 14, 62);
  doc.text(`Address: ${bill.customer?.address || bill.walkInAddress || ''}`, 14, 68);

  doc.autoTable({
    startY: 75,
    head: [['Sr', 'Vastu', 'Vajan (g)', 'Bhav', 'Majuri', 'Total']],
    body: bill.items.map((item, i) => [
      i + 1,
      item.vastuName,
      item.vajan,
      item.bhav,
      item.majuri,
      item.itemTotal.toLocaleString('en-IN')
    ]),
    headStyles: { fillColor: [201, 146, 42] },
    theme: 'grid'
  });

  const finalY = doc.lastAutoTable.finalY + 10;
  
  doc.text(`Grand Total: Rs. ${bill.grandTotal.toLocaleString('en-IN')}`, 130, finalY);
  doc.text(`GST (${bill.gstPercent}%): Rs. ${bill.gstAmount.toLocaleString('en-IN')}`, 130, finalY + 6);
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text(`FINAL AMOUNT: Rs. ${bill.finalAmount.toLocaleString('en-IN')}`, 130, finalY + 14);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(`Payment Mode: ${bill.paymentMode.toUpperCase()}`, 14, finalY + 14);
  
  doc.text('Thank you for your visit!', 105, 280, { align: 'center' });

  doc.save(`${bill.billNo}.pdf`);
};

export const generateUdharPDF = (udhar, shopInfo) => {
  const doc = new jsPDF();
  
  // Header
  doc.setFontSize(18);
  doc.setTextColor(201, 146, 42); 
  doc.text(shopInfo?.shopName || 'Suvarna Jewellers', 105, 20, { align: 'center' });
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text(`${shopInfo?.shopAddress || ''} | ${shopInfo?.shopPhone || ''}`, 105, 27, { align: 'center' });

  doc.setTextColor(0,0,0);
  doc.text(`Udhar No: ${udhar.udharNo}`, 14, 45);
  doc.text(`Customer: ${udhar.customer?.name}`, 14, 52);
  doc.text(`Mobile: ${udhar.customer?.mobileNo}`, 14, 59);

  doc.autoTable({
    startY: 65,
    head: [['Date', 'Type', 'Item Name', 'Amount (Rs)', 'Note', 'Balance (Rs)']],
    body: udhar.transactions.map(t => [
      new Date(t.date).toLocaleDateString('en-IN'),
      t.type.toUpperCase(),
      t.itemName || '-',
      t.amount.toLocaleString('en-IN'),
      t.note || '-',
      t.balanceAfter.toLocaleString('en-IN'),
    ]),
    headStyles: { fillColor: [201, 146, 42] },
    alternateRowStyles: { fillColor: [245, 245, 245] },
  });

  doc.save(`${udhar.udharNo}.pdf`);
};
