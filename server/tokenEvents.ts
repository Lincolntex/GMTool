import type { Server } from 'socket.io';
import { publicTokens, type Room } from './rooms';

/**
 * Players receive token positions/visibility only; the GM socket room receives
 * the full token payload including adversary HP/Stress state.
 */
export function broadcastRoomTokens(io: Server, room: Room): void {
  io.to(room.id).emit('tokens:changed', publicTokens(room));
  io.to(`${room.id}:gm`).emit(
    'gm:tokens:changed',
    publicTokens(room, { includeAdversaryState: true }),
  );
}
