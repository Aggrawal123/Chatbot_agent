const express = require("express");
const cors = require("cors");
const http = require("http");
require("dotenv").config();

const chatRoutes = require("./routes/chat.routes");
const socket = require("./socket");

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/chat", chatRoutes);

const server = http.createServer(app);
socket.init(server);

server.listen(process.env.PORT, () => {
    console.log(`🚀 Server running on port ${process.env.PORT}`);
});
