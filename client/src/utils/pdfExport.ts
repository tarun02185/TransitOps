import jsPDF from 'jspdf';
import autoTable, { UserOptions } from 'jspdf-autotable';
import { toast } from 'sonner';

export function exportTableToPDF(title: string, headers: string[], data: any[][], filename: string) {
  try {
    const doc = new jsPDF();
    
    // Add title
    doc.setFontSize(16);
    doc.text(title, 14, 15);
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Generated on ${new Date().toLocaleDateString()}`, 14, 22);

    // AutoTable options
    const tableOptions: UserOptions = {
      startY: 30,
      head: [headers],
      body: data,
      theme: 'grid',
      headStyles: { fillColor: [245, 158, 11] }, // Amber 500
      styles: { fontSize: 9, cellPadding: 4 },
      alternateRowStyles: { fillColor: [250, 250, 250] }
    };

    autoTable(doc, tableOptions);
    doc.save(filename);
    toast.success(`${title} PDF exported successfully`);
  } catch (error) {
    console.error('Failed to export PDF', error);
    toast.error('Failed to export PDF');
  }
}
