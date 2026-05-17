import { Component, inject }           from '@angular/core';
import { CommonModule }                from '@angular/common';
import { FormsModule }                 from '@angular/forms';
import { IonContent }                  from '@ionic/angular/standalone';
import { HeaderComponent }             from 'src/app/components/header/header.component';
import { WalletSaldoComponent }        from 'src/app/components/wallet-saldo/wallet-saldo.component';
import { WalletDistributionComponent } from 'src/app/components/wallet-distribution/wallet-distribution.component';
import { AllQuotasComponent }          from 'src/app/components/all-quotas/all-quotas.component';
import { MapaComponent }               from 'src/app/components/mapa/mapa.component';
import { AuthenticationService }       from 'src/app/auth/service/authentication.service';
import { User }                        from 'src/app/interfaces/roles/user';
import { Subscription }                from 'rxjs';
import { ListProjectsStagesComponent } from 'src/app/components/list-projects-stages/list-projects-stages.component';
import { ProjectsService }             from 'src/app/services/projects.service';
import { Project }                     from 'src/app/interfaces/projects/project';
import { PublicityComponent }          from 'src/app/components/publicity/publicity.component';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone: true,
  imports: [
    IonContent,
    CommonModule,
    FormsModule,
    HeaderComponent,
    WalletSaldoComponent,
    WalletDistributionComponent,
    AllQuotasComponent,
    PublicityComponent,
    MapaComponent,
    ListProjectsStagesComponent
  ]
})
export class HomePage {
  subscriptions: Subscription[] = [];
  allProjectsStages: Project[] = [];
  user: User = {} as User;

  private authenticationService = inject(AuthenticationService)

  constructor(
    private projectsService: ProjectsService
  ) {
    const userSub = this.authenticationService.getUser().subscribe((response: any)=>{
      this.user = response;
    })
    this.projectsService.allProjectsStages(3, 1).subscribe({
      next: (response) => {
        this.allProjectsStages = response.data;
      }
    })
    this.subscriptions.push(userSub);
  }
  ngOnDestroy(): void {
    this.subscriptions.forEach(s => s.unsubscribe());
  }

}
