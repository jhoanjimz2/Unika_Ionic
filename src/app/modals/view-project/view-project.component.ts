import { Component }                     from '@angular/core';
import { Observable, Subscription }      from 'rxjs';
import { Project }                       from 'src/app/interfaces/projects/project';
import { BuyTokenService }               from 'src/app/services/buy-token.service';
import { ModalController }               from '@ionic/angular';
import { IonContent }                    from "@ionic/angular/standalone";
import { HeaderComponent }               from 'src/app/components/header/header.component';
import { CommonModule }                  from '@angular/common';
import { BarSelectComponent }            from './components/bar-select/bar-select.component';
import { ContentRendererComponent }      from './components/content-renderer/content-renderer.component';
import { PurchaseComponent }             from './components/purchase/purchase.component';
import { ContentRendererSlideComponent } from "./components/content-renderer-slide/content-renderer-slide.component";
import { ProcessPayTokenComponent }      from '../process-pay-token/process-pay-token.component';
import { SimulatorComponent }            from "src/app/components/simulator/simulator.component";
import { FinanceComponent }              from './components/finance/finance.component';
import { FooterActionsComponent }        from './components/footer-actions/footer-actions.component';

@Component({
  selector: 'app-view-project',
  templateUrl: './view-project.component.html',
  styleUrls: ['./view-project.component.scss'],
  imports: [
    IonContent,
    HeaderComponent,
    CommonModule,
    BarSelectComponent,
    ContentRendererComponent,
    PurchaseComponent,
    ContentRendererSlideComponent,
    FinanceComponent,
    SimulatorComponent,
    FooterActionsComponent
  ]
})
export class ViewProjectComponent {
  subscriptions: Subscription[] = [];
  project: Project | null = null;
  quantity: string = '1';
  option: string = 'info';
  purchases: any[] = [];

  constructor(
    private buyTokenService: BuyTokenService,
    private modalCtrl: ModalController
  ) {
    this.autoSubscribe(this.buyTokenService.getProjectSelect, v => this.project = v);
    this.setQuantity()
  }
  private autoSubscribe<T>(obs$: Observable<T>, setter: (v: T) => void) {
    const sub = obs$.subscribe(setter);
    this.subscriptions.push(sub);
  }
  ngOnDestroy(): void {
    this.subscriptions.forEach(s => s.unsubscribe());
  }
  ngOnInit() {
    console.log(this.project)
  }









  optionSelected(event: any) {
    this.option = event;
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
