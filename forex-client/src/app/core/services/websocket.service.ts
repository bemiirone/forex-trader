import { Injectable, OnDestroy } from '@angular/core';
import { Observable, share } from 'rxjs';
import { io, Socket } from 'socket.io-client';
import { ForexTick, JoinRoomPayload } from '@shared/models';

@Injectable({ providedIn: 'root' })
export class ForexWebSocketService implements OnDestroy {
  private socket: Socket;
  public ticks$: Observable<ForexTick>;

  constructor() {
    this.socket = io('http://localhost:3000', {
      transports: ['websocket'],
      reconnection: true,
      reconnectionDelay: 1000
    });

    this.ticks$ = new Observable<ForexTick>(observer => {
      this.socket.on('tick', (data: ForexTick) => observer.next(data));

      this.socket.on('connect', () => console.log('✅ WebSocket connected'));
      this.socket.on('disconnect', () => console.log('❌ WebSocket disconnected'));

      return () => this.socket.disconnect();
    }).pipe(share());
  }

  joinPair(symbol: string): void {
    const payload: JoinRoomPayload = { symbol };
    this.socket.emit('join_pair', payload);
  }

  leavePair(symbol: string): void {
    this.socket.emit('leave_pair', { symbol });
  }

  ngOnDestroy(): void {
    this.socket.disconnect();
  }
}