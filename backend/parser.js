import { PDFParse } from 'pdf-parse';
import { createChunks } from './chunk.js';


export async function parsePDF(pdfBuffer, filename) {

    const parser = new PDFParse({ data: pdfBuffer });
    const allChunks = [];

    try {
        const result = await parser.getText();

        console.log("Pages extracted:", result.total);
        console.log("Filename:", filename);

        for (const page of result.pages) {

            const chunks= createChunks(
                page.text,
                filename,
                page.num
            );
            allChunks.push(...chunks);
        }

        return allChunks;

    } finally {
        await parser.destroy();
    }
}



// console.log("Total chunks:", chunks.length);
// console.log("First chunk:", chunks[0]);