import { Component, OnDestroy, OnInit }     from '@angular/core';
import { IonicModule }                      from '@ionic/angular';
import { FormsModule }                      from '@angular/forms';
import { CommonModule }                     from '@angular/common';
import { ModalController, AlertController } from '@ionic/angular';

import { Subscription }                     from 'rxjs';

import { HeaderComponent }                  from '../header/header.component';
import { Project }                          from 'src/app/interfaces/projects/project';
import { ProjectsService }                  from 'src/app/services/projects.service';
import { WalletService }                    from 'src/app/services/wallet.service';
import { BuyTokenService }                  from 'src/app/services/buy-token.service';
import { Wallet }                           from 'src/app/interfaces/wallet/wallet';
import { FormattNumberPipe }                from 'src/app/pipes/formatt-number.pipe';
import { ProcessPayTokenComponent }         from 'src/app/modals/process-pay-token/process-pay-token.component';
import { AuthenticationService }            from 'src/app/auth/service/authentication.service';
import { User }                             from 'src/app/interfaces/roles/user';

@Component({
  selector: 'app-buy-nik',
  templateUrl: './buy-nik.component.html',
  styleUrls: ['./buy-nik.component.scss'],
  imports: [
    IonicModule,
    HeaderComponent,
    CommonModule,
    FormsModule,
    FormattNumberPipe,
  ],
})
export class BuyNikComponent implements OnInit, OnDestroy {
  investmentAmount: string = '';
  allProjects: Project[] = [];
  subscriptions: Subscription[] = [];
  project: Project = {} as Project;
  selectedProjectId: string = '';
  leverageValue: number = 1;
  walletAtm: Wallet = {} as Wallet;
  user: User = {} as User;
  userSubscription: Subscription | undefined;

  constructor(
    private readonly projectsService: ProjectsService,
    private readonly walletService: WalletService,
    private readonly modalCtrl: ModalController,
    private readonly alertCtrl: AlertController,
    private readonly buyTokenService: BuyTokenService,
    private readonly authenticationService: AuthenticationService
  ) {}

  ngOnInit() {
    const projectsSub = this.projectsService
      .getAllProjects()
      .subscribe((response: any) => {
        this.allProjects = response.filter((project: Project) => project.isNik);
        if (this.allProjects.length > 0) {
          this.selectedProjectId = this.allProjects[0].id;
          this.project = this.allProjects[0];
        }
      });

    const walletAtmSub = this.walletService
      .getMyWalletAtm()
      .subscribe((response: any) => {
        this.walletAtm = response;
      });

    this.subscriptions.push(projectsSub, walletAtmSub);
    this.projectsService.allProjects();
    this.walletService.loadDataWallets();

    this.userSubscription = this.authenticationService
      .getUser()
      .subscribe((userData: User) => {
        this.user = userData;
      });

    if (this.userSubscription) {
      this.subscriptions.push(this.userSubscription);
    }
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((s) => s.unsubscribe());
  }

  pinFormatter(value: number) {
    return `${value}`;
  }

  formatCurrency(event: any) {
    let value = event.target.value;
    value = value.replace(/[^\d]/g, '');

    if (value === '') {
      this.investmentAmount = '';
      event.target.value = '';
      return;
    }

    const numericValue = parseInt(value);
    const formatted = this.formatNumberForInput(numericValue);

    this.investmentAmount = formatted;
    event.target.value = formatted;
  }

  private formatNumberForInput(value: number): string {
    const euros = Math.floor(value / 100);
    const cents = value % 100;
    let formattedEuros = euros.toString();

    formattedEuros = formattedEuros.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

    return `${formattedEuros},${cents.toString().padStart(2, '0')}`;
  }

  private formatNumber(value: number): string {
    return this.formatNumberForInput(value);
  }

  onInputFocus(event: any) {
    event.target.select();
  }

  onProjectChange(event: any) {
    const selectedId = event.detail.value;
    this.selectedProjectId = selectedId;

    const selectedProject = this.allProjects.find((p) => p.id === selectedId);

    if (selectedProject) {
      this.project = selectedProject;
      console.log('Proyecto seleccionado:', this.project);
    }
  }

  onLeverageChange(event: any) {
    this.leverageValue = event.detail.value;
  }

  calculateInvestmentValue(): string {
    const totalValue = this.calculateInvestmentValueNumeric();

    return this.formatNumberForInput(Math.round(totalValue * 100));
  }
  calculateTotalTokens(): string {
    const investmentValue = this.calculateInvestmentValueNumeric();
    const price =
      this.project?.metadataStages?.[0]?.tokenPrice || this.project.price || 1;

    if (investmentValue === 0 || price === 0) {
      return '0,00000';
    }

    const tokens = investmentValue / price;

    const formattedTokens = tokens.toFixed(5);
    const [integerPart, decimalPart] = formattedTokens.split('.');
    const formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

    return `${formattedInteger},${decimalPart}`;
  }
  getTotalPurchaseAmount(): string {
    // Debe ser igual a calculateInvestmentValue()
    return this.calculateInvestmentValue();
  }

  private calculateInvestmentValueNumeric(): number {
    const cleanAmount = this.investmentAmount.replace(/[^\d]/g, '');
    const numericAmount = cleanAmount ? parseInt(cleanAmount) / 100 : 0;

    return numericAmount * this.leverageValue;
  }

  getWalletAmount(): number {
    return this.walletAtm?.balance || 0;
  }

  getProjectPrice(): number {
    return (
      this.project?.metadataStages?.[0]?.tokenPrice || this.project.price || 0
    );
  }

  isBuyButtonEnabled(): boolean {
    if (!this.investmentAmount || this.investmentAmount.trim() === '') {
      return false;
    }

    // Convertir el valor formateado a número para verificar si es mayor a 0
    const cleanAmount = this.investmentAmount.replace(/[^\d]/g, '');
    const numericAmount = cleanAmount ? parseInt(cleanAmount) / 100 : 0;

    return numericAmount > 0;
  }

  async processPayToken() {
    this.buyTokenService.getProjectSelect = this.project;

    const tokensToDisplay = this.calculateTotalTokens();
    const cleanTokens = tokensToDisplay
      .replace(/[^\d,]/g, '')
      .replace(',', '.');
    const numericTokens = parseFloat(cleanTokens) || 0;
    const finalPrice =
      this.project?.metadataStages?.[0]?.tokenPrice || this.project.price || 1;
    this.buyTokenService.quantity = numericTokens.toString();

    const modal = await this.modalCtrl.create({
      component: ProcessPayTokenComponent,
      componentProps: {
        buyNik: true
      },
      cssClass: ['radius-modals', 'modal-65vh'],
      breakpoints: [0, 1],
      initialBreakpoint: 1,
    });
    await modal.present();
  }

  getUserLevelRange(): number {
    return this.user?.levelRange || 30;
  }

  async sendLeverageRequest() {
    const alert = await this.alertCtrl.create({
      message:
        'We have received your request. We will send you a notification if it is approved. Best regards.',
      buttons: ['OK'],
    });
    await alert.present();
  }
}
