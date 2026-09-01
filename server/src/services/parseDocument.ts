import mammoth from "mammoth";
import * as XLSX from "xlsx";
import { PDFParse } from "pdf-parse";

export async function extractText(buffer: Buffer, filename: string, mime: string): Promise<string> {
  const lower = filename.toLowerCase();
  try {
    if (lower.endsWith(".docx") || mime.includes("wordprocessingml")) {
      const result = await mammoth.extractRawText({ buffer });
      return result.value;
    }
    if (lower.endsWith(".xlsx") || lower.endsWith(".xls") || mime.includes("spreadsheetml")) {
      const wb = XLSX.read(buffer, { type: "buffer" });
      return wb.SheetNames.map((name) => {
        const sheet = wb.Sheets[name];
        const csv = XLSX.utils.sheet_to_csv(sheet);
        return `# Sheet: ${name}\n${csv}`;
      }).join("\n\n");
    }
    if (lower.endsWith(".pdf") || mime.includes("pdf")) {
      const parser = new PDFParse({ data: buffer });
      const result = await parser.getText();
      return result.text;
    }
    if (lower.endsWith(".txt") || lower.endsWith(".md") || mime.startsWith("text/")) {
      return buffer.toString("utf-8");
    }
    return buffer.toString("utf-8").slice(0, 50000);
  } catch (err) {
    console.error(`Failed to extract text from ${filename}:`, err);
    return "";
  }
}
