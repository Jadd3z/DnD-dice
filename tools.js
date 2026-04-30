import {tool} from "@langchain/core/tools";
import {z} from "zod";
import {FaissStore} from "@langchain/community/vectorstores/faiss";
import {AzureOpenAIEmbeddings} from "@langchain/openai";

export const searchRules = tool(
    async ({query}) => {
        console.log(`Searching RPG rulebook for: ${query}`);


        const embeddings = new AzureOpenAIEmbeddings({
            azureOpenAIApiDeploymentName: process.env.AZURE_OPENAI_API_EMBEDDINGS_DEPLOYMENT_NAME
        });

        try {

            const vectorStore = await FaissStore.load("documents", embeddings);


            const results = await vectorStore.similaritySearch(query, 2);


            return results.map(doc => doc.pageContent).join("\n\n");
        } catch (error) {
            console.error("Error searching database:", error);
            return "I could not find the rulebook. Did you run save.js?";
        }
    },
    {
        name: "search_rpg_rules",
        description: "Search the RPG rulebook for ANY information, including rules, custom items, lore, homebrew content, and mechanics. Use this for every question.",
        schema: z.object({
            query: z.string().describe("The search query to look for in the rulebook"),
        }),
    }
);
export const rollDice = tool(
    ({sides}) => {
        console.log(`Rolling a d${sides}!`);
        const result = Math.floor(Math.random() * sides) + 1;
        return `The dice lands on a ${result}!`;
    },
    {
        name: "roll_dice",
        description: "Roll a physical die with a specified number of sides (e.g., 20 for a d20, 6 for a d6).",
        schema: z.object({
            sides: z.number().describe("The number of sides on the die"),
        }),
    }
);