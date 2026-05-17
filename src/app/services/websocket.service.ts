// websocket.service.ts
import { Injectable }                  from '@angular/core';
import { Manager, Socket }             from 'socket.io-client';
import { BehaviorSubject, Observable } from 'rxjs';
import { environment }                 from 'src/environments/environment';
import { User }                        from '../interfaces/user/user.interface';
import { BroadcastMessage }            from '../interfaces/websocket/broadcast-message.interface';

@Injectable({
  providedIn: 'root',
})
export class TokenTradingWebsocketService {
  serverIsOnline = false;
  socket: Socket | undefined;

  private socketTokenTrading!: BehaviorSubject<any>;

  constructor() {
    this.socketTokenTrading = new BehaviorSubject(null);
  }

  conectToServer(token: string) {
    const manager = new Manager(environment.wsUrl, {
      transports: ['websocket'],
      extraHeaders: {
        authentication: token,
      },
    });
    this.socket = manager.socket('/');
    this.addListeners(this.socket);
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = undefined;
    }
  }

  addListeners(socket: Socket) {
    socket.on('connect', () => {
      this.serverIsOnline = true;
    });

    socket.on('disconnect', (reason) => {
      this.serverIsOnline = false;
    });

    socket.on('connect_error', (error) => {
    });

    socket.on('broadcastMessage', (data: BroadcastMessage) => {
      console.log(data)
      // this.socketTokenTradingSet(data);
      if (data.type === 'tokenTrading') {
        this.socketTokenTradingSet(data);
      }
    });
  }

  socketTokenTradingWatch(): Observable<any> {
    return this.socketTokenTrading.asObservable();
  }

  socketTokenTradingSet(data: any) {
    try {
      const projectId = data.payload?.projectTokenTrading?.project?.id;
      const enhancedPayload = {
        ...data.payload,
        projectId: projectId
      };
      this.socketTokenTrading.next(enhancedPayload);
    } catch (error) {
    }
  }
}
