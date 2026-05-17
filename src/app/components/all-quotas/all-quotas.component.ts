import { Component }       from '@angular/core';
import { CardComponent }   from '../card/card.component';
import { CommonModule }    from '@angular/common';
import { Subscription }    from 'rxjs';
import { Project }         from 'src/app/interfaces/wallet/wallet-distribution';
import { ProjectsService } from 'src/app/services/projects.service';
import { IonicModule }     from "@ionic/angular";
import { RouterLink }      from '@angular/router';

@Component({
  selector: 'app-all-quotas',
  templateUrl: './all-quotas.component.html',
  styleUrls: ['./all-quotas.component.scss'],
  imports: [CardComponent, CommonModule, IonicModule, RouterLink]
})
export class AllQuotasComponent {

  subscriptions: Subscription[] = [];
  allProjects: Project[] = []

  constructor(
    private projectsService: ProjectsService,
  ) {
    const projectsSub = this.projectsService.getAllProjects().subscribe((response: any)=>{
      this.allProjects = response;
    })
    this.subscriptions.push(projectsSub);
    this.projectsService.allProjects()
  }
  ngOnDestroy(): void {
    this.subscriptions.forEach(s => s.unsubscribe());
  }


}
