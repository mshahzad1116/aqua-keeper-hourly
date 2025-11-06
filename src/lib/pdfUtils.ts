import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { Filesystem, Directory } from "@capacitor/filesystem";
import { Capacitor } from "@capacitor/core";
import { formatDate, formatCurrency } from "@/lib/utils";
import { Customer, WaterRecord } from "@/types";

declare global {
  interface Window {
    cordova?: any;
  }
}

const formatDuration = (hours: number) => {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  return `${h}h ${m}m`;
};

export const exportRecordsToPdf = async (
  records: WaterRecord[],
  customers: Customer[],
  title: string = "Water Supply Records"
) => {
  const doc = new jsPDF();

  doc.setFontSize(18);
  doc.text(title, 14, 22);

  doc.setFontSize(11);
  doc.text(`Generated on ${formatDate(new Date())}`, 14, 30);

  const summary = records.reduce(
    (a, r) => ({
      totalHours: a.totalHours + r.hours,
      totalAmount: a.totalAmount + r.totalAmount,
      receivedAmount: a.receivedAmount + (r.receivedAmount || 0),
      remainingAmount:
        a.remainingAmount +
        (r.remainingAmount || r.totalAmount - (r.receivedAmount || 0)),
    }),
    { totalHours: 0, totalAmount: 0, receivedAmount: 0, remainingAmount: 0 }
  );

  const tableColumn = ["Date", "Customer", "Duration", "Rate", "Total", "Received", "Remaining"];

  const tableRows = records.map((r) => {
    const c = customers.find((x) => x.id === r.customerId);
    const date = r.startTime || r.timestamp;

    return [
      formatDate(date),
      c?.name || "Unknown",
      formatDuration(r.hours),
      formatCurrency(r.rate),
      formatCurrency(r.totalAmount),
      formatCurrency(r.receivedAmount || 0),
      formatCurrency(
        r.remainingAmount || r.totalAmount - (r.receivedAmount || 0)
      ),
    ];
  });

  tableRows.push([
    "",
    "TOTAL",
    formatDuration(summary.totalHours),
    "",
    formatCurrency(summary.totalAmount),
    formatCurrency(summary.receivedAmount),
    formatCurrency(summary.remainingAmount),
  ]);

  autoTable(doc, {
    head: [tableColumn],
    body: tableRows,
    startY: 40,
    styles: { fontSize: 9 },
  });

  const fileName = `${title.replace(/\s+/g, "_")}_${formatDate(new Date())
    .replace(/\//g, "-")}.pdf`;

  // ✅ If Web → normal browser download
  if (!Capacitor.isNativePlatform()) {
    doc.save(fileName);
    return;
  }

  // ✅ Native (Android / iOS)
  const pdfBase64 = doc.output("datauristring").split(",")[1];

  await Filesystem.writeFile({
    path: fileName,
    data: pdfBase64,
    directory: Directory.Documents,
  });

  // Convert to native URI path
  const fileUri = await Filesystem.getUri({
    directory: Directory.Documents,
    path: fileName,
  });

  const realPath = fileUri.uri.replace("file://", "");

  // ✅ Open with system PDF viewer
  window.cordova?.plugins?.fileOpener2.open(
    realPath,
    "application/pdf",
    {
      error: (e: any) => console.log("File open error", e),
      success: () => console.log("PDF opened"),
    }
  );
};
