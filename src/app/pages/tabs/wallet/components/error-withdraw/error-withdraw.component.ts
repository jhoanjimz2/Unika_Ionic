import { Component, Input, OnInit }      from '@angular/core';
import { ModalController }                                         from '@ionic/angular';
import { SuccessfullyWithdrawComponent }                           from '../successfully-withdraw/successfully-withdraw.component';
import { WithdrawTransfer }                                        from 'src/app/interfaces/wallet/withdraw-transfer';
import { IBankAccount }                                            from 'src/app/interfaces/bank-account/bank-account.interface';
import { WalletService }                                           from 'src/app/services/wallet.service';
import { IonContent, IonCard, IonCardContent, IonText, IonButton } from '@ionic/angular/standalone';

@Component({
  selector: 'app-error-withdraw',
  templateUrl: './error-withdraw.component.html',
  styleUrls: ['./error-withdraw.component.scss'],
  imports: [
    IonContent,
    IonCard,
    IonCardContent,
    IonText,
    IonButton,

  ]
})
export class ErrorWithdrawComponent implements OnInit {
  @Input() transferRequets: WithdrawTransfer | undefined;
  @Input() idTransaction: string = '';
  @Input() bankAccount: IBankAccount = {} as IBankAccount;

  constructor(
    private modalController: ModalController,
    private walletService: WalletService
  ) {}

  ngOnInit() {}

  backToHome() {
    this.modalController.dismiss();
  }

  withdraw() {
    this.walletService.createWithdrawTransfer(this.transferRequets!).subscribe({
      next: async (response) => {
        this.modalController.dismiss();
        const modal = await this.modalController.create({
          component: SuccessfullyWithdrawComponent,
          backdropDismiss: true,
          componentProps: {
            bankAccount: this.bankAccount,
            amount: this.transferRequets?.amount,
            idTransaction: response.transactionId,
          },
          cssClass: 'modal-full-screen',
        });
        await modal.present();
      },
    });
  }
}
