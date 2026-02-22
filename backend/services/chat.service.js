const { PrismaClient } = require("@prisma/client");
const socket = require("../socket"); // adjust path if needed

const prisma = new PrismaClient();

// Detect greeting
const isGreeting = (text) => {
    return /^(hi|hello|hey|hii|hiii)\b/i.test(text.trim());
};

// Extract name & phone
const extractDetails = (text) => {
    const name = text.match(/name\s*:\s*(.+)/i)?.[1]?.trim();
    const phone = text.match(/phone\s*:\s*([0-9]{10,15})/i)?.[1]?.trim();
    return { name, phone };
};

const handleChat = async (userId, message) => {
    const isObject = typeof userId === 'object' && userId !== null && !message;
    const finalUserId = isObject ? userId.userId : userId;
    const finalMessage = isObject ? userId.message : message;

    // Note: The controller passes (userId, message) or ({userId, message}) depending on implementation.
    // Based on controller: const response = await handleChat(userId, message);
    // Based on original service: export const handleChat = async ({ userId, message }) => { ... }
    // There is a mismatch. The controller calls `handleChat(userId, message)`, but the service expects an object `{ userId, message }`.
    // I will fix the service to accept arguments correctly as per the controller's call. 

    const userMessage = finalMessage.trim();

    // 🆕 FIRST MESSAGE
    if (!finalUserId) {
        if (!isGreeting(userMessage)) {
            return {
                reply: "👋 Please say Hi to start the conversation."
            };
        }

        const user = await prisma.chatUser.create({ data: {} });

        await prisma.chatSession.create({
            data: {
                userId: user.id,
                step: 0
            }
        });

        return {
            userId: user.id,
            reply:
                "Hi 👋 Welcome to our Job Portal!\n\n" +
                "Please enter your details in this format:\n\n" +
                "Name: Your Name\nPhone: 9876543210"
        };
    }

    const session = await prisma.chatSession.findUnique({
        where: { userId: finalUserId }
    });

    if (!session) {
        return { reply: "Session not found. Please start again." };
    }

    // STEP 0 → GET NAME + PHONE TOGETHER
    if (session.step === 0) {
        const { name, phone } = extractDetails(userMessage);

        if (!name || !phone) {
            return {
                reply:
                    "❌ Invalid format.\n\nPlease enter like this:\n" +
                    "Name: Your Name\nPhone: 9876543210"
            };
        }

        const user = await prisma.chatUser.update({
            where: { id: finalUserId },
            data: {
                name,
                phone,
                status: "WAITING"
            }
        });

        // 🔔 Notify agents
        socket.notifyAgents({
            userId: finalUserId,
            name: user.name,
            phone: user.phone
        });

        await prisma.chatSession.update({
            where: { userId: finalUserId },
            data: { step: 1 }
        });

        return {
            reply: "Thank you! A support agent will join shortly."
        };
    }

    // 🔔 Notify agent if chatting
    // If the user sends a message via REST while in a chat, relay it to the WebSocket room
    socket.emitToRoom(finalUserId, "chat_message", {
        sender: "Candidate",
        message: userMessage
    });

    return { reply: "Please wait, agent is connecting..." };
};

module.exports = { handleChat };
