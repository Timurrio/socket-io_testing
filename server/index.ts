import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import cors from "cors";

interface Message {
  userId: string;
  text: string;
}

const app = express();
const server = createServer(app);

app.use(cors());
app.use(express.json());

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
  },
});

const chatHistory: Message[] = [];

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.emit("chatHistory", chatHistory);

  socket.on("message", (text: string) => {
    const message = { userId: socket.id, text };

    chatHistory.push(message);

    if (chatHistory.length > 50) chatHistory.shift();

    io.emit("message", message);
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

const PORT = 3000;
server.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
