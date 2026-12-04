const {GoogleGenAI}= require("@google/genai");
const ai=new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,});
    const aiconfig={
        ai:ai,
        model:process.env.GEMEINI_MODE,
    }
    module.exports=aiconfig;