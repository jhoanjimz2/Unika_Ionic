import { CommonModule }                             from '@angular/common';
import { Component }                                from '@angular/core';
import { IonContent, IonInput, IonIcon, IonButton } from "@ionic/angular/standalone";
import { Subscription }                             from 'rxjs';
import { HeaderComponent }                          from 'src/app/components/header/header.component';
import { Project }                                  from 'src/app/interfaces/projects/project';
import { BuyTokenService }                          from 'src/app/services/buy-token.service';
import { ModalController }                          from '@ionic/angular';
import { ProcessPayTokenComponent }                 from '../process-pay-token/process-pay-token.component';
import { FormattNumberPipe }                        from 'src/app/pipes/formatt-number.pipe';
import { DecimalValidatorDirective }                from 'src/app/directives/decimal-validator.directive';
import { FormsModule }                              from '@angular/forms';
import { WalletService }                            from 'src/app/services/wallet.service';
import { SimulatorComponent }                       from "src/app/components/simulator/simulator.component";

@Component({
  selector: 'app-buy-token',
  templateUrl: './buy-token.component.html',
  styleUrls: ['./buy-token.component.scss'],
  imports: [
    HeaderComponent,
    IonContent,
    CommonModule,
    FormattNumberPipe,
    FormsModule,
    SimulatorComponent
]
})
export class BuyTokenComponent {

  subscriptions: Subscription[] = [];
  project: Project | null = null;
  quantity: string = '1';

  constructor(
    private buyTokenService: BuyTokenService,
    private modalCtrl: ModalController,
    private walletService: WalletService
  ) {
    const proyectSub = this.buyTokenService.getProjectSelect.subscribe(project => {
      this.project = project;
    });
    this.subscriptions.push(proyectSub);
    this.setQuantity();
    this.walletService.loadDataWallets()
  }
  ngOnDestroy(): void {
    this.subscriptions.forEach(s => s.unsubscribe());
  }
  setQuantity() {
    this.buyTokenService.quantity = this.quantity;
  }

  async processPayToken() {
    this.buyTokenService.getProjectSelect = this.project;
    const modal = await this.modalCtrl.create({
      component: ProcessPayTokenComponent,
      cssClass: ['radius-modals', 'modal-65vh'],
      breakpoints: [0,1],
      initialBreakpoint: 1
    })
    await modal.present();
  }


}
