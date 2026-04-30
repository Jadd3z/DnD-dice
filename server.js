import express from "express";
import {callAgent} from "./agent.js";

const app = express();
app.use(express.json());
app.use(express.static("public"));

app.post("/api/chat", async (req, res) => {
    const {prompt, userId} = req.body;
    const result = await callAgent(prompt, userId);
    res.json(result);
});

app.listen(3000, () => console.log("RPG Server started on http://localhost:3000"));