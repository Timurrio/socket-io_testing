import { useEffect, useState } from "react";
import { io } from "socket.io-client";

interface Message {
  userId: string;
  text: string;
}

const socket = io("http://localhost:3000");

function App() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [myId, setMyId] = useState("");

  useEffect(() => {
    socket.on("connect", () => {
      setMyId(socket.id);
    });

    socket.on("chatHistory", (history: Message[]) => {
      setMessages(history);
    });

    socket.on("message", (msg: Message) => {
      setMessages((prev) => [...prev, msg]);
    });

    return () => {
      socket.off("message");
      socket.off("chatHistory");
      socket.off("connect");
    };
  }, []);

  const sendMessage = () => {
    if (message.trim()) {
      socket.emit("message", message);
      setMessage("");
    }
  };

  const shortId = (id: string) => id.slice(0, 6);

  return (
    <div style={{ padding: "2rem", fontFamily: "sans-serif" }}>
      <h2>💬 Socket.IO Chat</h2>

      <div>
        <input
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type a message..."
          style={{ padding: "0.5rem", width: "250px" }}
        />
        <button onClick={sendMessage} style={{ marginLeft: "0.5rem" }}>
          Send
        </button>
      </div>

      <ul style={{ marginTop: "1rem" }}>
        {messages.map((msg, i) => (
          <li
            key={i}
            style={{
              color: msg.userId === myId ? "blue" : "black",
            }}
          >
            <strong>[User #{shortId(msg.userId)}]</strong> {msg.text}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;
