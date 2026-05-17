import { Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, inject, ViewChild } from '@angular/core';
import { CommonModule }                                                     from '@angular/common';
import { CardComponent }                                                    from '../card/card.component';
import { AuthenticationService }                                            from 'src/app/auth/service/authentication.service';
import { User }                                                             from 'src/app/interfaces/roles/user';
import { Subscription }                                                     from 'rxjs';
import { WalletDistribution }                                               from 'src/app/interfaces/wallet/wallet-distribution';
import { ShortCurrencyPipe }                                                from 'src/app/pipes/short-currency.pipe';
import { FormattNumberPipe }                                                from "../../pipes/formatt-number.pipe";
import { ProjectsService }                                                  from 'src/app/services/projects.service';
import { ModalController }                                                  from '@ionic/angular';
import { ProjectOrdersModalComponent }                                      from 'src/app/modals/project-orders-modal/project-orders-modal.component';

@Component({
  selector: 'app-wallet-distribution',
  imports: [CommonModule, CardComponent, ShortCurrencyPipe, FormattNumberPipe],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './wallet-distribution.component.html',
  styleUrls: ['./wallet-distribution.component.scss'],
})
export class WalletDistributionComponent {
  @ViewChild('swiperContainer', { static: true }) swiperContainer!: ElementRef<any>;
  subscriptions: Subscription[] = [];
  user: User = {} as User;
  private projectsService = inject(ProjectsService)
  private authenticationService = inject(AuthenticationService)
  private modalCtrl = inject(ModalController)

  myAllProjects: WalletDistribution | null = {} as WalletDistribution;
  lastUpdateDate: Date | null = null;

  constructor() {
    const userSub = this.authenticationService.getUser().subscribe((response: any)=>{
      this.user = response;
    })
    const walletDisSub = this.projectsService.getMyAllProjects().subscribe((response: any)=>{
      this.myAllProjects = response;
      this.lastUpdateDate = new Date();
    })
    this.projectsService.myAllProjects(this.user.userID!)
    this.subscriptions.push(userSub, walletDisSub);
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(s => s.unsubscribe());
  }

  reloadData() {
    this.projectsService.myAllProjects(this.user.userID!)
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


    async openModalViewProyect(project: any) {
      const modal = await this.modalCtrl.create({
        component: ProjectOrdersModalComponent,
        cssClass: ['modal-fullscreen'],
        componentProps: { project }
      });
      await modal.present();
    }
}
