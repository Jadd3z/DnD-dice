import {AzureChatOpenAI} from "@langchain/openai";
import {createAgent} from "langchain";
import {MemorySaver} from "@langchain/langgraph";
import * as z from "zod";
import {searchRules, rollDice} from "./tools.js";

const myToolResponse = z.object({
    message: z.string().describe("The message to the user"),
    toolsUsed: z.array(z.string()).describe("List of tools used")
});

const checkpointer = new MemorySaver();
const model = new AzureChatOpenAI({
    temperature: 0.2,
    azureOpenAIApiDeploymentName: process.env.AZURE_OPENAI_API_DEPLOYMENT_NAME
});

const agent = createAgent({
    model: model,
    tools: [searchRules, rollDice],
    checkpointer: checkpointer,
    responseFormat: myToolResponse,
    systemPrompt: "You are a Dungeon Master Assistant. This campaign uses custom homebrew rules and items. " +
        "You must ALWAYS use the search_rpg_rules tool to look up items, lore, or rules before answering, " +
        "even if you think you already know the answer. " +
        "If a user asks to roll a die, use the roll_dice tool."
});

export async function callAgent(prompt, threadId) {
    console.log(`--- User ${threadId}: ${prompt} ---`);
    try {
        const result = await agent.invoke(
            {messages: [{role: "user", content: prompt}]},
            {configurable: {thread_id: threadId}}
        );
        return result.structuredResponse;
    } catch (error) {
        console.error("Azure OpenAI error:", error);
        return {message: "Sorry, I lost my rulebook.", toolsUsed: []};
    }
}