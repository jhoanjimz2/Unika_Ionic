import { CommonModule }                          from '@angular/common';
import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  ElementRef,
  Input,
  ViewChild,
} from '@angular/core';
import { IonContent, IonIcon }                   from '@ionic/angular/standalone';
import { ModalController }                       from '@ionic/angular';
import { ToastrService }                         from 'ngx-toastr';
import { Subscription }                          from 'rxjs';
import { BuyTokenService }                       from 'src/app/services/buy-token.service';
import { WalletService }                         from 'src/app/services/wallet.service';
import { Project }                               from 'src/app/interfaces/projects/project';
import { Wallet }                                from 'src/app/interfaces/wallet/wallet';
import { TransferRecharge }                      from 'src/app/interfaces/wallet/transfer-recharge.interface';
import { FormattNumberPipe }                     from 'src/app/pipes/formatt-number.pipe';
import { TransferRechargeSuccessfullyComponent } from '../transfer-recharge-successfully/transfer-recharge-successfully.component';

@Component({
  selector: 'app-wire-transfer-info',
  templateUrl: './wire-transfer-info.component.html',
  styleUrls: ['./wire-transfer-info.component.scss'],
  imports: [IonIcon, IonContent, CommonModule, FormattNumberPipe],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class WireTransferInfoComponent {
  @Input() buyNik: boolean = false;
  @ViewChild('swiperContainer', { static: true })
  swiperContainer!: ElementRef<any>;

  swiperInstance: any;

  subscriptions: Subscription[] = [];
  project: Project | null = null;
  quantity: string = '';
  wallet: Wallet = {} as Wallet;
  amount: number = 0;
  cause: string = '';
  date = new Date();

  constructor(
    private modalCtrl: ModalController,
    private buyTokenService: BuyTokenService,
    private toastr: ToastrService,
    private walletService: WalletService
  ) {
    const proyectSub = this.buyTokenService.getProjectSelect.subscribe(
      (project) => {
        this.project = project;
      }
    );
    const quantitySub = this.buyTokenService.quantity.subscribe((quantity) => {
      this.quantity = quantity;
    });
    this.subscriptions.push(proyectSub, quantitySub);

    const randomNum = Math.random() * 10000000;
    this.cause = Math.round(randomNum).toString().padStart(7, '0');

    this.walletService.getMyWalletAtm().subscribe({
      next: (wallet: Wallet) => {
        this.wallet = wallet;
      },
    });
  }
  ngOnDestroy(): void {
    this.subscriptions.forEach((s) => s.unsubscribe());
  }

  ngAfterViewInit(): void {
    customElements.whenDefined('swiper-container').then(() => {
      this.swiperInstance = this.swiperContainer.nativeElement.swiper;
    });
  }

  goBack() {
    this.modalCtrl.dismiss();
  }

  confirm() {
    this.amount = this.totalPrice;

    const transferRecharge: TransferRecharge = {
      addressee: 'Cohesion LDA',
      iban: 'LT90 3250 0046 3563 5045',
      bicSwift: 'REVOLT21',
      transactionId: this.cause,
      amount: this.amount,
      walletTo: this.wallet.id!,
      reason: `Purchase of ${this.parsedQuantity} tokens for project ${
        this.project?.initial || ''
      }`,
    };
    this.walletService.createTransferRecharge(transferRecharge).subscribe({
      next: async (response: TransferRecharge) => {
        this.swiperInstance.slideTo(1, 300);
        return;
        this.modalCtrl.dismiss();
        const arrayId = response.id!.split('-');
        const idTransaction = arrayId[arrayId.length - 1];
        const modal = await this.modalCtrl.create({
          component: TransferRechargeSuccessfullyComponent,
          cssClass: 'modal-full-screen',
          backdropDismiss: true,
          componentProps: {
            amount: this.amount,
            idTransaction,
          },
        });
        await modal.present();
      },
      error: (error) => {
        console.error('Error creating transfer recharge:', error);
        this.toastr.error('Failed to process transfer', '', {
          timeOut: 3000,
          positionClass: 'toast-bottom-center',
        });
      },
    });
  }

  async copyToClipboard(
    text: string,
    removeSpaces: boolean = false
  ): Promise<void> {
    try {
      const textToCopy = removeSpaces ? text.replace(/\s+/g, '') : text;
      await navigator.clipboard.writeText(textToCopy);

      this.toastr.success('Text copied to clipboard successfully!', '', {
        timeOut: 2000,
        positionClass: 'toast-bottom-center',
      });
    } catch (err) {
      console.error('Error copying to clipboard:', err);

      this.toastr.error('Failed to copy text to clipboard', '', {
        timeOut: 3000,
        positionClass: 'toast-bottom-center',
      });
    }
  }

  async home() {
    let topModal = await this.modalCtrl.getTop();

    while (topModal) {
      await this.modalCtrl.dismiss();
      topModal = await this.modalCtrl.getTop();
    }
  }
  get parsedQuantity(): number {
    if (!this.quantity) return 0;
    const parsed = parseFloat(this.quantity.replace(',', '.'));
    return isNaN(parsed) ? 0 : parsed;
  }
  get totalPrice(): number {
    return (
      this.parsedQuantity *
      Number(this.project?.metadataStages?.[0]?.tokenPrice ?? 0)
    );
  }
}
