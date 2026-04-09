const express = require("express");
const http = require("http");
const mongoose = require("mongoose");
const { Server } = require("socket.io");

const Message = require("./models/Message.js");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

// ✅ MongoDB connection
mongoose.connect("mongodb://127.0.0.1:27017/focusChat")
  .then(() => {
    console.log("MongoDB Connected");
  })
  .catch((err) => {
    console.log(err);
  });

// ✅ SOCKET CONNECTION
io.on("connection", async (socket) => {
  console.log("User connected");

  // ✅ SEND OLD MESSAGES
  const messages = await Message.find();
  socket.emit("load messages", messages);

  socket.on("chat message", async (msg) => {
    const newMsg = new Message(msg);
    await newMsg.save();

    io.emit("chat message", msg);
  });

  // ✅ DISCONNECT FIX (INSIDE)
  socket.on("disconnect", () => {
    console.log("User disconnected");
  });
});

// ✅ SERVER START
server.listen(3000, () => {
  console.log("Server running on port 3000");
});