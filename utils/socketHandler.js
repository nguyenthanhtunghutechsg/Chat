
let { Server } = require('socket.io')
let jwt = require('jsonwebtoken');
const Message = require('../schemas/message');

module.exports = {
    createSocket: function (server) {
        let io = new Server(server);
        io.on('connection', (socket) => {
            let token = socket.handshake.auth.token;
            let userId = jwt.decode(token)._id;
            socket.join(userId)
            io.to(userId).emit('welcome', {
                message: userId
            })
            socket.on("chat", async (message) => {
                let newMessage = await new Message({
                    to: message.to,
                    from: userId,
                    text: message.message
                }).save()
                console.log(newMessage);
                io.to(String(newMessage.from)).emit('newmessage', newMessage);
                io.to(String(newMessage.to)).emit('newmessage', newMessage);
            })
        })
    }
}