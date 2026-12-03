export function createChunks(text, filename, pagenum){
    
    const chunkSize=1200
    const overlap=200
    const chunks=[]

    let start=0

    while(start<text.length){
        
        const part=text.slice(start, start+chunkSize)

        chunks.push({
            text:part,
            filename: filename,
            pagenum: pagenum

        });
        start += chunkSize - overlap;
    }
    return chunks;
}


// const test = "A".repeat(3000);

// const res= createChunks(test, "testfile.pdf", 1);

// console.log(res.map(chunk=>chunk.text.length));

