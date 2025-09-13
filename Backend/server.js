const app = require('./src/app')
const { createServer } = require("http");
const { Server } = require("socket.io");
const generateResponse = require('./src/service/ai.service');
const { text } = require('stream/consumers');


const httpServer = createServer(app)
const io = new Server(httpServer, { 
  cors:{
    origin: "http://localhost:5173"
  }
 });

const chatHistory = [{
  role: "user",
  parts: [{ text: 'Who is Virat Kohli' }]
},
{
  role: "model",
  parts: [
    {
      text: "Virat Kohli is an Indian international cricketer and former captain of the Indian national cricket team. He is widely regarded as one of the greatest batsmen of all time. Here's a breakdown of his key aspects:\n\n*   **Batsman:** Primarily known for his exceptional batting skills, especially in One Day International (ODI) and Test cricket. He holds numerous records in both formats.\n*   **Former Captain:** He captained the Indian national team across all three formats (Test, ODI, and T20 International). Under his leadership, India achieved significant success, including reaching the top of the Test rankings.\n*   **Achievements:** Kohli has amassed a remarkable list of achievements, including:\n    *   Most centuries in ODI cricket (above 49)\n    *   Fastest to reach numerous milestones in terms of runs in both ODI and Test cricket.\n    *   Leading run-scorer in T20 Internationals for India.\n    *   Many player of the series and player of the match awards.\n    *   Arjuna Award in 2013\n    *   Rajiv Gandhi Khel Ratna Award in 2018 (India's highest sporting honor)\n    *   Padma Shri in 2017\n*   **Style and Personality:** Kohli is known for his aggressive and passionate style of play. He is a highly driven and competitive individual, both on and off the field.\n*   **Popularity:** He is one of the most popular and recognizable cricketers globally, with a massive fan following."
    }
  ]
}
]


io.on("connection", (socket) => {
  console.log("A user Connected")

  socket.on("disconnect", () => {
    console.log('A user Disconnected')
  })

  socket.on("ai-message", async (data) => {


    chatHistory.push({
      role: "user",
      parts: [{ text: data }]
    })

    console.log("AI Message Received" , data)
    const response = await generateResponse(chatHistory);
    console.log("AI response:", response)
    socket.emit("ai-message-response", response)
  })
});


httpServer.listen(3000, () => {
  console.log("Server Running on port 3000")
})