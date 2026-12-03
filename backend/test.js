import { readFile } from 'node:fs/promises';
import { PDFParse } from 'pdf-parse';

const buffer = await readFile('C:\\Users\\stdev\\Desktop\\project_Q\\data\\Kuroshio_Test_Energy_Report_Q3_2026.pdf');

const parser = new PDFParse({ data: buffer });

try {
    const result = await parser.getText();
    console.log("filename:", filename);
    console.log("Total pages:", result.total);
    for (let i = 0; i < result.pages.length; i++) {
        console.log(`Page ${i + 1}:`, result.pages[i]);
    }
} finally {
    await parser.destroy();
}