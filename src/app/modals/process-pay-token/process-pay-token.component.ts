import { Component, Input }          from '@angular/core';
import { IonContent, IonIcon }       from '@ionic/angular/standalone';
import { Subscription }              from 'rxjs';
import { BuyTokenService }           from 'src/app/services/buy-token.service';
import { ModalController }           from '@ionic/angular';
import { Project }                   from 'src/app/interfaces/projects/project';
import { Wallet }                    from 'src/app/interfaces/wallet/wallet';
import { WalletService }             from 'src/app/services/wallet.service';
import { FormattNumberPipe }         from 'src/app/pipes/formatt-number.pipe';
import { CommonModule }              from '@angular/common';
import { PaymentSuccessComponent }   from '../payment-success/payment-success.component';
import { TypePayment }               from 'src/app/interfaces/payment/type-payment';
import { WireTransferInfoComponent } from '../wire-transfer-info/wire-transfer-info.component';
import { ProjectsService }           from 'src/app/services/projects.service';

@Component({
  selector: 'app-process-pay-token',
  templateUrl: './process-pay-token.component.html',
  styleUrls: ['./process-pay-token.component.scss'],
  imports: [IonIcon, IonContent, FormattNumberPipe, CommonModule],
})
export class ProcessPayTokenComponent {
  @Input() buyNik: boolean = false;
  subscriptions: Subscription[] = [];
  project: Project | null = null;
  quantity: string = '';
  walletAtm: Wallet = {} as Wallet;
  showSaldoAtm: boolean = false;

  typePaymentMethod: TypePayment = TypePayment.ATM;
  TypePayment = TypePayment;

  allProjectsStages: Project[] = [];

  constructor(
    private buyTokenService: BuyTokenService,
    private modalCtrl: ModalController,
    private walletService: WalletService,
    private projectsService: ProjectsService
  ) {
    const proyectSub = this.buyTokenService.getProjectSelect.subscribe(
      (project) => {
        this.project = project;
      }
    );
    const quantitySub = this.buyTokenService.quantity.subscribe((quantity) => {
      this.quantity = quantity;
    });
    const walletAtmSub = this.walletService
      .getMyWalletAtm()
      .subscribe((response: any) => {
        this.walletAtm = response;
      });
    const projectsSub = this.projectsService.getAllProjectsStages.subscribe(
      (response: any) => {
        this.allProjectsStages = response;
      }
    );
    this.subscriptions.push(proyectSub, walletAtmSub, quantitySub, projectsSub);
  }
  ngOnDestroy(): void {
    this.subscriptions.forEach((s) => s.unsubscribe());
  }
  toggleSaldoAtm() {
    this.showSaldoAtm = !this.showSaldoAtm;
  }
  cancel() {
    this.modalCtrl.dismiss();
  }
  payNow() {
    this.modalCtrl.dismiss();
    if (this.typePaymentMethod === TypePayment.ATM) this.buyToken();
    if (this.typePaymentMethod === TypePayment.WIRE_TRANSFER)
      this.openModalWireTransferInfo();
  }
  async openModalPaymentSuccess() {
    const modal = await this.modalCtrl.create({
      component: PaymentSuccessComponent,
      componentProps: {
        buyNik: this.buyNik
      },
      cssClass: ['radius-modals', 'modal-65vh'],
      breakpoints: [0, 1],
      initialBreakpoint: 1,
    });
    await modal.present();
  }
  async openModalWireTransferInfo() {
    const modal = await this.modalCtrl.create({
      component: WireTransferInfoComponent,
      componentProps: {
        buyNik: this.buyNik
      },
      cssClass: ['radius-modals', 'modal-75vh'],
      breakpoints: [0, 1],
      initialBreakpoint: 1,
    });
    await modal.present();
  }

  get parsedQuantity(): number {
    if (!this.quantity) return 0;

    const parsed = parseFloat(this.quantity.replace(',', '.'));

    return isNaN(parsed) ? 0 : parsed;
  }
  get totalPrice(): number {
    const tokenPrice = Number(
      this.project?.metadataStages?.[0]?.tokenPrice ?? 0
    );
    const projectPrice = Number(this.project?.price ?? 0);
    const finalPrice = tokenPrice || projectPrice || 0;
    const total = this.parsedQuantity * finalPrice;

    return total;
  }

  buyToken() {
    this.buyTokenService
      .buyToken({
        amount: this.parsedQuantity,
        walletFromAtm: this.walletAtm.id!,
        project: {
          id: this.project!.id,
        },
      })
      .subscribe({
        next: (response) => {
          const user = JSON.parse(localStorage.getItem('appUnika_user')!);
          this.walletService.loadDataWallets();
          this.projectsService.myAllProjects(user.userID!);
          this.openModalPaymentSuccess();
          const index = this.allProjectsStages.findIndex(
            (p) => p.id === this.project?.id
          );
          if (index !== -1 && this.project) {
            const updatedProject = {
              ...this.project,
              tokensAvailable:
                parseFloat(
                  String(this.project.tokensAvailable).replace(',', '.')
                ) - this.parsedQuantity,
            };

            this.allProjectsStages[index] = updatedProject;

            this.projectsService.getAllProjectsStages = [
              ...this.allProjectsStages,
            ];

            this.project = updatedProject;
            this.buyTokenService.getProjectSelect = updatedProject;
          }
        },
      });
  }
}
