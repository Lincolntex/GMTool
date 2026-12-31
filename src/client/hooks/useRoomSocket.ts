import { useCallback, useEffect, useRef, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import type {
  ParticipantsUpdate,
  PingInfo,
  PointerInfo,
  PublicRoom,
  Role,
  RoomState,
  SocketAck,
  SpotlightMode,
  TokenInfo,
} from '../../shared/types';

interface UseRoomSocketOptions {
  roomId: string | null;
  role: Role;
  participantToken?: string;
  initialRoom?: PublicRoom | null;
}

export function useRoomSocket({
  roomId,
  role,
  participantToken,
  initialRoom,
}: UseRoomSocketOptions) {
  const [room, setRoom] = useState<PublicRoom | null>(initialRoom ?? null);
  const [pointers, setPointers] = useState<Record<string, PointerInfo>>({});
  const [pings, setPings] = useState<PingInfo[]>([]);
  const [connected, setConnected] = useState(false);
  const [ended, setEnded] = useState(false);
  const [kicked, setKicked] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [selfId, setSelfId] = useState<string | null>(null);
  const [charactersVersion, setCharactersVersion] = useState(0);
  const [inventoryVersion, setInventoryVersion] = useState(0);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    setRoom(initialRoom ?? null);
    setPointers({});
    setPings([]);
    setEnded(false);
    setKicked(false);
    setError(null);
    setSelfId(null);
    setCharactersVersion(0);
    setInventoryVersion(0);
    // The room identity is the reset boundary. The initial room is set by its parent.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId]);

  useEffect(() => {
    if (!roomId) return;

    const nextSocket = io({
      path: '/socket.io',
      withCredentials: true,
      transports: ['websocket', 'polling'],
    });
    setSocket(nextSocket);

    const handleConnect = () => {
      setConnected(true);
      setError(null);
      nextSocket.emit(
        'room:join',
        role === 'gm'
          ? { roomId, role: 'gm' }
          : { roomId, role: 'player', participantToken },
      );
    };

    const handleDisconnect = () => {
      setConnected(false);
    };

    const handleRoomState = (payload: RoomState) => {
      setRoom(payload.room);
      setPointers(payload.pointers ?? {});
      setSelfId(payload.participantId ?? null);
      setEnded(false);
      setError(null);
    };

    const handleTokensChanged = (tokens: TokenInfo[]) => {
      if (role === 'gm') {
        // The GM also receives gm:tokens:changed with adversary HP/Stress.
        // Preserve known GM-only fields when the player-facing broadcast lands.
        setRoom((previous) => {
          if (!previous) return previous;
          const existing = new Map(
            previous.tokens.map((token) => [token.id, token]),
          );
          return {
            ...previous,
            tokens: tokens.map((token) => {
              const old = existing.get(token.id);
              return old
                ? {
                    ...token,
                    adversaryId: old.adversaryId,
                    adversaryHpCurrent: old.adversaryHpCurrent,
                    adversaryStressCurrent: old.adversaryStressCurrent,
                  }
                : token;
            }),
          };
        });
        return;
      }
      setRoom((previous) => (previous ? { ...previous, tokens } : previous));
    };

    const handleGmTokensChanged = (tokens: TokenInfo[]) => {
      setRoom((previous) => (previous ? { ...previous, tokens } : previous));
    };

    const handleGridChanged = ({ visible }: { visible: boolean }) => {
      setRoom((previous) => (previous ? { ...previous, gridVisible: visible } : previous));
    };

    const handleCharactersChanged = () => {
      setCharactersVersion((current) => current + 1);
    };

    const handleInventoryChanged = () => {
      setInventoryVersion((current) => current + 1);
    };

    const handleSpotlightChanged = ({ spotlight }: { spotlight: SpotlightMode }) => {
      setRoom((previous) => (previous ? { ...previous, spotlight } : previous));
    };

    const handleCombatChanged = ({ active }: { active: boolean }) => {
      setRoom((previous) => (previous ? { ...previous, combat: active } : previous));
    };

    const handleRestChanged = ({ active }: { active: boolean }) => {
      setRoom((previous) => (previous ? { ...previous, rest: active } : previous));
    };

    const handleFearChanged = ({ fear }: { fear: number }) => {
      setRoom((previous) => (previous ? { ...previous, fear } : previous));
    };

    const handleGmSceneChanged = (nextRoom: PublicRoom) => {
      setRoom(nextRoom);
      setPointers({});
      setPings([]);
    };

    const handleParticipants = (payload: ParticipantsUpdate) => {
      setRoom((previous) =>
        previous
          ? {
              ...previous,
              participants: payload.participants,
              gmConnected: payload.gmConnected,
            }
          : previous,
      );
    };

    const handlePointer = (pointer: PointerInfo) => {
      setPointers((previous) => ({ ...previous, [pointer.participantId]: pointer }));
    };

    const handlePointerEnd = ({ participantId }: { participantId: string }) => {
      setPointers((previous) => {
        const next = { ...previous };
        delete next[participantId];
        return next;
      });
    };

    const handlePing = (ping: PingInfo) => {
      setPings((previous) => [...previous.slice(-19), ping]);
      const timer = window.setTimeout(() => {
        setPings((previous) => previous.filter((item) => item.id !== ping.id));
      }, 1400);
      timers.current.push(timer);
    };

    const handleSceneChanged = (nextRoom: PublicRoom) => {
      setRoom(nextRoom);
      setPointers({});
      setPings([]);
    };

    const handleEnded = () => {
      setEnded(true);
      setConnected(false);
      nextSocket.disconnect();
    };

    const handleKicked = () => {
      setKicked(true);
      setConnected(false);
      nextSocket.disconnect();
    };

    const handleRoomError = (message: string) => {
      setError(message);
    };

    const handleConnectError = (connectError: Error) => {
      setError(connectError.message || 'Unable to connect to the session.');
    };

    nextSocket.on('connect', handleConnect);
    nextSocket.on('disconnect', handleDisconnect);
    nextSocket.on('room:state', handleRoomState);
    nextSocket.on('participants:update', handleParticipants);
    nextSocket.on('pointer:update', handlePointer);
    nextSocket.on('pointer:end', handlePointerEnd);
    nextSocket.on('pointer:ping', handlePing);
    nextSocket.on('tokens:changed', handleTokensChanged);
    nextSocket.on('gm:tokens:changed', handleGmTokensChanged);
    nextSocket.on('characters:changed', handleCharactersChanged);
    nextSocket.on('inventory:changed', handleInventoryChanged);
    nextSocket.on('grid:changed', handleGridChanged);
    nextSocket.on('spotlight:changed', handleSpotlightChanged);
    nextSocket.on('combat:changed', handleCombatChanged);
    nextSocket.on('rest:changed', handleRestChanged);
    nextSocket.on('fear:changed', handleFearChanged);
    nextSocket.on('scene:changed', handleSceneChanged);
    nextSocket.on('gm:scene:changed', handleGmSceneChanged);
    nextSocket.on('session:ended', handleEnded);
    nextSocket.on('participant:kicked', handleKicked);
    nextSocket.on('room:error', handleRoomError);
    nextSocket.on('connect_error', handleConnectError);

    return () => {
      for (const timer of timers.current) window.clearTimeout(timer);
      timers.current = [];
      nextSocket.disconnect();
      setSocket(null);
    };
  }, [roomId, role, participantToken]);

  const request = useCallback(
    (event: string, payload: unknown): Promise<SocketAck> =>
      new Promise((resolve) => {
        if (!socket || !socket.connected) {
          resolve({ ok: false, error: 'Not connected to the session.' });
          return;
        }
        socket.emit(event, payload, (response: SocketAck) => {
          resolve(response ?? { ok: false, error: 'The table did not respond.' });
        });
      }),
    [socket],
  );

  return {
    room,
    pointers,
    pings,
    connected,
    ended,
    kicked,
    error,
    socket,
    selfId,
    charactersVersion,
    inventoryVersion,
    request,
  };
}
