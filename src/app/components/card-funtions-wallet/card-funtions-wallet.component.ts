import { Component, OnInit }            from '@angular/core';
import { IonicModule, ModalController } from '@ionic/angular';
import { CardComponent }                from '../card/card.component';
import { ActionsSendComponent }         from 'src/app/pages/tabs/wallet/components/actions-send/actions-send.component';
import { ActionsReceiveComponent }      from 'src/app/pages/tabs/wallet/components/actions-receive/actions-receive.component';
import { Wallet }                       from 'src/app/interfaces/wallet/wallet';
import { WalletService }                from 'src/app/services/wallet.service';
import { User }                         from 'src/app/interfaces/roles/user';
import { WithdrawComponent }            from 'src/app/pages/tabs/wallet/components/withdraw/withdraw.component';
import { MovementsComponent }           from 'src/app/pages/tabs/wallet/components/movements/movements.component';
import { IdentityGateService }          from 'src/app/services/Identity-gate.service';

@Component({
  selector: 'app-card-funtions-wallet',
  templateUrl: './card-funtions-wallet.component.html',
  styleUrls: ['./card-funtions-wallet.component.scss'],
  imports: [IonicModule, CardComponent]
})
export class CardFuntionsWalletComponent {
  wallets: Wallet[] = [];
  wallet: Wallet = {} as Wallet;
  user: User = {} as User;

  constructor(
    private modalCtrl: ModalController,
    private walletService: WalletService,
    private identityGate: IdentityGateService
  ) {
  }

  ngOnInit() {
    this.user = JSON.parse(localStorage.getItem('appUnika_user')!);
    this.getWallets();
  }

  getWallets() {
    this.walletService.findWalletsByUserId(this.user.userID!).subscribe({
      next: (response) => {
        this.wallets = response;
        this.getDefaultWallet();
      },
    });
  }
  getDefaultWallet() {
    const defaultWallet = this.wallets.find((wallet) => wallet.default);
    this.wallet = defaultWallet ? defaultWallet : this.wallets[0];
    localStorage.setItem('walletSelected', JSON.stringify(this.wallet));
  }




  async openModalActionsSend() {
    const modal = await this.modalCtrl.create({
      component: ActionsSendComponent,
      cssClass: ['radius-modals', 'modal-65vh'],
      componentProps: { walletFrom: this.wallet },
      breakpoints: [0,1],
      initialBreakpoint: 1
    })
    await modal.present();
  }
  async openModalActionsReceive() {
    const modal = await this.modalCtrl.create({
      component: ActionsReceiveComponent,
      cssClass: ['radius-modals', 'modal-65vh'],
      componentProps: { walletFrom: this.wallet },
      breakpoints: [0,1],
      initialBreakpoint: 1
    })
    await modal.present();
  }
  async openModalMovements() {
    const modal = await this.modalCtrl.create({
      component: MovementsComponent,
      componentProps: { wallet: this.wallet }
    })
    await modal.present();
  }
  async openModalWithdraw() {
    const verified = await this.identityGate.check();
    if (!verified) return;
    const modal = await this.modalCtrl.create({
      component: WithdrawComponent,
      componentProps: { wallet: this.wallet }
    })
    await modal.present();
  }

}
