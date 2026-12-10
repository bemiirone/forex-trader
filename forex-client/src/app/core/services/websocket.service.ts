import { Injectable, OnDestroy } from '@angular/core';
import { Observable, share } from 'rxjs';
import { io, Socket } from 'socket.io-client';
import { ForexTick, JoinRoomPayload } from '@shared/models';

@Injectable({
  providedIn: 'root'
})
export class ForexWebSocketService implements OnDestroy {
  private socket: Socket;

  // The shared Observable stream of ticks
  public ticks$: Observable<ForexTick>;

  constructor() {
    // 1. Initialize Socket.io client
    this.socket = io('http://localhost:3000', {
      transports: ['websocket'], // Force WebSocket (skip polling for lower latency)
      reconnection: true,
      reconnectionDelay: 1000
    });

    // 2. Wrap the Socket.io 'tick' event in an RxJS Observable
    this.ticks$ = new Observable<ForexTick>(observer => {
      this.socket.on('tick', (data: ForexTick) => {
        observer.next(data);
      });

      this.socket.on('connect_error', (err) => {
        console.error('Socket connection error:', err);
      });

      // Cleanup when unsubscribed
      return () => this.socket.disconnect();
    }).pipe(
      // Share the subscription so multiple components/effects 
      // don't create multiple socket connections
      share() 
    );
  }

  // Tell the backend we want to listen to a specific currency pair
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