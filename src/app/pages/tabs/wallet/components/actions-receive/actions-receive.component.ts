import { Component, Input }           from '@angular/core';
import { IonIcon, IonContent }        from '@ionic/angular/standalone';
import { Company }                    from 'src/app/interfaces/roles/company';
import { User }                       from 'src/app/interfaces/roles/user';
import { Wallet }                     from 'src/app/interfaces/wallet/wallet';
import { ModalController }            from '@ionic/angular';
import { KeyboardAtmComponent }       from '../keyboard-atm/keyboard-atm.component';
import { ContactsComponent }          from '../contacts/contacts.component';
import { QrCodeComponent }            from 'src/app/pages/tabs/wallet/components/qr-code/qr-code.component';
import { GenerateQrCodeComponent }    from '../generate-qr-code/generate-qr-code.component';

@Component({
  selector: 'app-actions-receive',
  templateUrl: './actions-receive.component.html',
  styleUrls: ['./actions-receive.component.scss'],
  imports: [
    IonIcon,
    IonContent
  ]
})
export class ActionsReceiveComponent {
  userTo: User = {} as User;
  companyTo: Company = {} as Company;
  @Input() walletFrom: Wallet = {} as Wallet;
  @Input() walletTo: Wallet = {} as Wallet;
  isBussines = false;

  constructor(private modalController: ModalController) {}

  async modalQrCode() {
    this.modalController.dismiss();
    const modal = await this.modalController.create({
      component: QrCodeComponent,
      backdropDismiss: true,
      componentProps: {
        data: `${this.walletFrom.userId}-${this.walletFrom.prog}`,
      },
    });
    await modal.present();
  }
  async modalKeyboard() {
    const modal = await this.modalController.create({
      component: KeyboardAtmComponent,
      backdropDismiss: true,
      componentProps: { balance: this.walletFrom.balance },
    });
    await modal.present();
    const { data } = await modal.onDidDismiss();
    if (!data) return;
    const amount = parseFloat(data.amount);
    this.generateQR(amount);
  }
  async generateQR(amount: number) {
    const data = {
      wallet: `${this.walletFrom.userId}-${this.walletFrom.prog}`,
      amount,
    };
    this.modalController.dismiss();
    const modal = await this.modalController.create({
      component: GenerateQrCodeComponent,
      backdropDismiss: true,
      componentProps: {
        data: JSON.stringify(data),
      },
    });
    await modal.present();
  }
  async modalContacts() {
    this.modalController.dismiss();
    const modal = await this.modalController.create({
      component: ContactsComponent,
      backdropDismiss: true,
      componentProps: {
        walletTo: this.walletFrom,
        transactionType: 'receive',
        walletFrom: this.walletTo,
      },
      cssClass: 'modal-full-screen',
    });
    await modal.present();
    const { data } = await modal.onDidDismiss();
  }

}
