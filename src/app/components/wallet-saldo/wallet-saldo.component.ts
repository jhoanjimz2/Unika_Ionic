import { CommonModule }                             from '@angular/common';
import { Component, inject }                        from '@angular/core';
import { CardComponent }                            from '../card/card.component';
import { IonicModule, ModalController }             from '@ionic/angular';
import { WalletService }                            from 'src/app/services/wallet.service';
import { Wallet }                                   from 'src/app/interfaces/wallet/wallet';
import { Observable, Subscription }                 from 'rxjs';
import { FormattNumberPipe }                        from 'src/app/pipes/formatt-number.pipe';
import { BuyNikComponent }                          from '../buy-nik/buy-nik.component';
import { OptionsRechargeComponent }                 from 'src/app/modals/options-recharge/options-recharge.component';
import { ProjectsService }                          from 'src/app/services/projects.service';
import { Project }                                  from 'src/app/interfaces/wallet/wallet-distribution';
import { AuthenticationService }                    from 'src/app/auth/service/authentication.service';
import { User }                                     from 'src/app/interfaces/roles/user';

@Component({
  selector: 'app-wallet-saldo',
  templateUrl: './wallet-saldo.component.html',
  styleUrls: ['./wallet-saldo.component.scss'],
  imports: [CommonModule, CardComponent, IonicModule, FormattNumberPipe],
})
export class WalletSaldoComponent {
  private walletService = inject(WalletService);
  private projectsService = inject(ProjectsService);
  private modalController = inject(ModalController);
  private authenticationService = inject(AuthenticationService);

  subscriptions: Subscription[] = [];

  showSaldoAtm: boolean = false;
  showSaldoNik: boolean = false;

  user: User = {} as User;
  walletAtm: Wallet = {} as Wallet;
  tokenNiks: Project = {} as Project;
  lastUpdateDate: Date | null = null;

  constructor() {
    this.autoSubscribe(this.authenticationService.getUser(), v => {
      this.user = v;
    });
    this.autoSubscribe(this.projectsService.getMyAllProjects(), v => {
      this.tokenNiks = v.allProjects?.find(r => r.initial === 'NIK') ?? {} as Project;
      this.lastUpdateDate = new Date();
    });
    this.autoSubscribe(this.walletService.getMyWalletAtm(), v => {
      this.walletAtm = v;
      this.lastUpdateDate = new Date();
    });
    this.autoSubscribe(this.walletService.getShowSaldo(), v => {
      this.showSaldoAtm = v.showSaldoAtm;
      this.showSaldoNik = v.showSaldoToken;
    });
    this.walletService.loadDataWallets();
  }

  private autoSubscribe<T>(obs$: Observable<T>, setter: (v: T) => void) {
    const sub = obs$.subscribe(setter);
    this.subscriptions.push(sub);
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(s => s.unsubscribe());
  }

  reloadData() {
    this.walletService.loadDataWallets();
    this.projectsService.myAllProjects(this.user.userID!);
  }

  getFormattedDate(): string {
    if (!this.lastUpdateDate) return 'Never';

    const now = new Date();
    const diff = now.getTime() - this.lastUpdateDate.getTime();
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    if (seconds < 60) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;

    return this.lastUpdateDate.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  toggleSaldoAtm() {
    this.showSaldoAtm = !this.showSaldoAtm;
    this.updateShowSaldo();
  }

  toggleSaldoToken() {
    this.showSaldoNik = !this.showSaldoNik;
    this.updateShowSaldo();
  }

  updateShowSaldo() {
    this.walletService.setShowSaldoOptions({
      showSaldoAtm: this.showSaldoAtm,
      showSaldoToken: this.showSaldoNik,
    });
  }

  async modalBuyNik() {
    const modal = await this.modalController.create({
      component: BuyNikComponent,
      backdropDismiss: true,
      componentProps: {},
      cssClass: 'modal-100vh-no-radius',
    });
    await modal.present();
  }

  async modalOptionsRecharge() {
    const modal = await this.modalController.create({
      component: OptionsRechargeComponent,
      cssClass: 'modal-60vh',
      backdropDismiss: true,
      componentProps: { wallet: this.walletAtm },
    });
    await modal.present();
  }
}
