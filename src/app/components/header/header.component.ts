import { CommonModule }                                from '@angular/common';
import { Component, EventEmitter, Input, Output }      from '@angular/core';
import { IonicModule, ModalController, NavController } from '@ionic/angular';
import { Subscription }                                from 'rxjs';
import { AuthenticationService }                       from 'src/app/auth/service/authentication.service';
import { User }                                        from 'src/app/interfaces/roles/user';
import { ImagePipe }                                   from 'src/app/pipes/image.pipe';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss'],
  imports: [IonicModule, CommonModule, ImagePipe]
})
export class HeaderComponent {
  @Input() logo = true;
  @Input() border = false;
  @Input() search: boolean = false;
  @Input() notification: boolean = false;
  @Input() community: boolean = false;
  @Input() profile: boolean = false;
  @Input() backIcon: boolean = false;
  @Input() modalDismiss: boolean = false;
  @Input() urlBack: string = '';
  @Input() valueEmit: any = '';

  @Output() emitAnyValue: EventEmitter<any> = new EventEmitter<any>();

  user: User = {} as User;
  subscriptions: Subscription[] = [];

  constructor(
    private modalCtrl: ModalController,
    private authenticationService: AuthenticationService,
    private navController: NavController
  ) {
    const userSub = this.authenticationService.getUser().subscribe((response: any)=>{
      this.user = response;
    })
    this.subscriptions.push(userSub);
  }
  ngOnDestroy(): void {
    this.subscriptions.forEach(s => s.unsubscribe());
  }

  back() {
    if (this.valueEmit) {
      this.emitAnyValue.emit(this.valueEmit);
      return;
    }

    if (this.modalDismiss) {
      this.modalCtrl.dismiss();
      return;
    }

    if (this.urlBack) {
      this.navController.navigateBack([this.urlBack]);
      return;
    }

    this.navController.back();
  }

  async goCommunity() {
    this.navController.navigateRoot(['tabs/community']);
  }
}
