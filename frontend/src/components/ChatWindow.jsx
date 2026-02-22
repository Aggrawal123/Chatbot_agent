import { useEffect, useState } from "react";
import socket from "../socket";

export default function ChatWindow({ user }) {
    const [messages, setMessages] = useState([]);
    const [text, setText] = useState("");

    useEffect(() => {
        socket.emit("join_chat", user.userId);

        socket.on("chat_message", (msg) => {
            setMessages((prev) => [...prev, msg]);
        });

        return () => {
            socket.off("chat_message");
        };
    }, [user]);

    const sendMessage = () => {
        if (!text.trim()) return;

        socket.emit("agent_message", {
            userId: user.userId,
            message: text
        });

        // Removed optimistic update to prevent duplicates since server echoes manually
        setText("");
    };

    return (
        <div className="chat-window">
            <div className="chat-header">
                <h2>{user.name}</h2>
                <div className="chat-header__status">Active</div>
            </div>

            <div className="chat-messages">
                {messages.map((m, i) => (
                    <div
                        key={i}
                        className={`message ${m.sender === "Agent" ? "message--agent" : "message--candidate"
                            }`}
                    >
                        <div className="message__sender">{m.sender}</div>
                        {m.message}
                    </div>
                ))}
            </div>

            <div className="chat-input-area">
                <input
                    className="chat-input"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Type a message..."
                    onKeyPress={(e) => e.key === "Enter" && sendMessage()}
                />
                <button className="chat-send-btn" onClick={sendMessage}>
                    Send
                </button>
            </div>
        </div>
    );
}
