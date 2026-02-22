const { handleChat } = require("../services/chat.service");

exports.chatHandler = async (req, res) => {
    const { userId, message } = req.body;

    if (!message) {
        return res.status(400).json({ error: "Message required" });
    }

    const response = await handleChat(userId, message);
    res.json(response);
};
