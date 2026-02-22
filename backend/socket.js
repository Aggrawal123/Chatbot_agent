let io;

module.exports = {
    init: (server) => {
        io = require("socket.io")(server, {
            cors: { origin: "*" }
        });

        io.on("connection", (socket) => {
            console.log("🟢 Socket connected:", socket.id);

            // Agent joins AGENTS room
            socket.on("join_agent", () => {
                socket.join("AGENTS");
                console.log("👨‍💻 Agent joined AGENTS room");
            });

            // Agent or candidate joins a specific chat room
            socket.on("join_chat", (userId) => {
                socket.join(userId);
                console.log(`💬 Joined chat room: ${userId}`);
            });

            // Agent sends message
            socket.on("agent_message", ({ userId, message }) => {
                io.to(userId).emit("chat_message", {
                    sender: "Agent",
                    message
                });
            });

            // Candidate sends message
            socket.on("candidate_message", ({ userId, message }) => {
                io.to(userId).emit("chat_message", {
                    sender: "Candidate",
                    message
                });
            });

            socket.on("disconnect", () => {
                console.log("🔴 Socket disconnected:", socket.id);
            });
        });
    },

    // Notify all agents that a candidate is waiting
    notifyAgents: (payload) => {
        console.log("🔔 Candidate waiting:", payload);
        if (io) {
            io.to("AGENTS").emit("candidate_waiting", payload);
        }
    },

    // Emit event to specific room
    emitToRoom: (roomId, event, payload) => {
        if (io) {
            io.to(roomId).emit(event, payload);
        }
    }
};
