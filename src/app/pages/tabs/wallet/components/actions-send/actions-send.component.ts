import { Component, Input }     from '@angular/core';
import { IonContent, IonIcon }  from "@ionic/angular/standalone";
import { ModalController }      from '@ionic/angular';
import { switchMap }            from 'rxjs';
import { UserService }          from 'src/app/services/user.service';
import { WalletService }        from 'src/app/services/wallet.service';
import { User }                 from 'src/app/interfaces/roles/user';
import { Company }              from 'src/app/interfaces/roles/company';
import { Wallet }               from 'src/app/interfaces/wallet/wallet';
import { CompanyService }       from 'src/app/services/company.service';
import { Contact }              from 'src/app/interfaces/contact/contact.interface';

import { ScanQrComponent }      from 'src/app/modals/scan-qr/scan-qr.component';
import { KeyboardAtmComponent } from '../keyboard-atm/keyboard-atm.component';
import { TransferComponent }    from '../transfer/transfer.component';
import { ContactsComponent }    from '../contacts/contacts.component';
import { WalletIDComponent }    from '../wallet-id/wallet-id.component';

@Component({
  selector: 'app-actions-send',
  templateUrl: './actions-send.component.html',
  styleUrls: ['./actions-send.component.scss'],
  imports: [
    IonIcon,
    IonContent
  ]
})
export class ActionsSendComponent {
  userTo: User = {} as User;
  companyTo: Company = {} as Company;
  @Input() walletFrom: Wallet = {} as Wallet;
  walletTo: Wallet = {} as Wallet;
  isBussines = false;

  constructor(
    private modalCtrl: ModalController,
    private userService: UserService,
    private walletService: WalletService,
    private companyService: CompanyService
  ) { }


  async modalQrScan() {
    this.modalCtrl.dismiss();
    const modal = await this.modalCtrl.create({
      component: ScanQrComponent,
      backdropDismiss: true,
      componentProps: {},
    });
    await modal.present();
    const { data } = await modal.onDidDismiss();
    if (!data) return;
    let amount = 0;
    let wallet = '';
    const qrValue: string = data.qrValue;
    if (qrValue.includes('amount') && qrValue.includes('wallet')) {
      const dataQrValue = JSON.parse(qrValue);
      wallet = dataQrValue.wallet;
      amount = dataQrValue.amount;
    }
    this.getWalletByUserIdAndProg(wallet ? wallet : qrValue, amount);
  }

  getWalletByUserIdAndProg(code: string, amount: number) {
    this.walletService
      .findWalletByUserIdAndProg(code)
      .pipe(
        switchMap((wallet) => {
          this.walletTo = wallet;
          const checkUserIdTo = wallet.userId.charAt(wallet.userId.length - 1);
          if (checkUserIdTo === 'B' || checkUserIdTo === 'P') {
            this.isBussines = true;
            return this.companyService.getCompanyByUserId(wallet.userId);
          }
          return this.userService.getUserByUserID(wallet.userId);
        })
      )
      .subscribe((response) => {
        if (this.isBussines) this.companyTo = response as Company;
        if (!this.isBussines) this.userTo = response as User;

        if (amount) {
          this.modalTransfer(amount);
          return;
        }
        this.modalKeyboard();
      });
  }

  async modalKeyboard() {
    const modal = await this.modalCtrl.create({
      component: KeyboardAtmComponent,
      backdropDismiss: true,
      componentProps: { balance: this.walletFrom.balance },
    });
    await modal.present();
    const { data } = await modal.onDidDismiss();
    if (!data) return;
    const amount = parseFloat(data.amount);
    this.modalTransfer(amount);
  }

  async modalTransfer(amount: number) {
    const contact: Contact = {
      name: !this.isBussines
        ? `${this.userTo.profile?.name} ${this.userTo.profile?.lastName}`
        : `${this.companyTo.profile?.name}`,
      user: this.userTo,
      company: this.companyTo,
      isBussines: this.isBussines,
    };
    const modal = await this.modalCtrl.create({
      component: TransferComponent,
      backdropDismiss: true,
      componentProps: {
        amount,
        contact,
        walletFrom: this.walletFrom,
        walletTo: this.walletTo,
        transactionType: 'send',
      },
      cssClass: 'modal-full-screen',
    });
    await modal.present();
  }

  async modalContacts() {
    this.modalCtrl.dismiss();
    const modal = await this.modalCtrl.create({
      component: ContactsComponent,
      backdropDismiss: true,
      componentProps: {
        walletFrom: this.walletFrom,
        transactionType: 'send',
      },
      cssClass: 'modal-full-screen',
    });
    await modal.present();
    const { data } = await modal.onDidDismiss();
  }

  async modalWalletId() {
    this.modalCtrl.dismiss();
    const modal = await this.modalCtrl.create({
      component: WalletIDComponent,
      backdropDismiss: true,
      componentProps: { walletFrom: this.walletFrom },
    });
    await modal.present();
    const { data } = await modal.onDidDismiss();
  }


}
