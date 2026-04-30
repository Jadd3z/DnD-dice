import fs from "fs";
import {RecursiveCharacterTextSplitter} from "@langchain/textsplitters";
import {AzureOpenAIEmbeddings} from "@langchain/openai";
import {FaissStore} from "@langchain/community/vectorstores/faiss";

async function createVectorStore() {
    console.log("1. Loading documents...");


    const fileNames = ["rules.txt", "spells.txt", "monsters.txt"];
    let allText = [];

   
    for (const file of fileNames) {

        const text = fs.readFileSync(file, "utf-8");
        allText.push(text);
    }

    console.log("2. Splitting text into chunks...");
    const splitter = new RecursiveCharacterTextSplitter({
        chunkSize: 200,
        chunkOverlap: 20,
    });


    const chunks = await splitter.createDocuments(allText);

    console.log("3. Connecting to Azure Embeddings...");
    const embeddings = new AzureOpenAIEmbeddings({
        azureOpenAIApiDeploymentName: process.env.AZURE_OPENAI_API_EMBEDDINGS_DEPLOYMENT_NAME
    });

    console.log("4. Generating vectors and saving to FAISS...");
    const vectorStore = await FaissStore.fromDocuments(chunks, embeddings);
    await vectorStore.save("documents");

    console.log("Vector database successfully created in the 'documents' folder!");
}

createVectorStore();