const { OpenAI } = require('openai');

let openaiClient = null;

function getOpenAIClient() {
    const apiKey = (process.env.OPENAI_API_KEY || '').trim();
    if (!apiKey) {
        return null;
    }
    if (!openaiClient) {
        openaiClient = new OpenAI({ apiKey });
    }
    return openaiClient;
}

exports.getAIResponse = async (userMessage) => {
    try {
        const openai = getOpenAIClient();
        if (!openai) {
            throw new Error("Chưa cấu hình OPENAI_API_KEY trên máy chủ");
        }
        const completion = await openai.chat.completions.create({
            messages: [{ role: "user", content: userMessage }],
            model: "gpt-4o", // Hoặc gpt-3.5-turbo
        });
        return completion.choices[0].message.content;
    } catch (error) {
        console.error("OpenAI Error:", error);
        throw new Error("Không thể kết nối với AI");
    }
};