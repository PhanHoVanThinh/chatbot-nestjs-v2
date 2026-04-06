import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export const getSocket = (): Socket => {
  if (!socket) {
    socket = io('http://localhost:3030/chat', {
      transports: ['websocket'],
      autoConnect: true,
    });
  }
  return socket;
};

export const joinConversation = (conv_id: string) => {
  getSocket().emit('join', { conversation_id: conv_id });
};

export const sendSocketMessage = (conv_id: string, content: string, org_id: string) => {
  getSocket().emit('message', { conversation_id: conv_id, content, org_id });
};

export const onMessage = (cb: (msg: any) => void) => {
  getSocket().on('message', cb);
  return () => getSocket().off('message', cb);
};

export const disconnectSocket = () => {
  socket?.disconnect();
  socket = null;
};
