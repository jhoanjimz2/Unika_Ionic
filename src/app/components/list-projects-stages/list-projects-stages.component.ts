import { Component, Input }   from '@angular/core';
import { TokenCardComponent } from '../token-card/token-card.component';
import { Project }            from 'src/app/interfaces/projects/project';
import { CommonModule }       from '@angular/common';
import { Router }             from '@angular/router';
import { FilterProjectsPipe } from 'src/app/pipes/filter-projects.pipe';

export interface FilterList {
  name:        string;
  type_id:     string;
  category_id: string;
}

@Component({
  selector: 'app-list-projects-stages',
  templateUrl: './list-projects-stages.component.html',
  styleUrls: ['./list-projects-stages.component.scss'],
  standalone: true,
  imports: [
    TokenCardComponent,
    CommonModule,
    FilterProjectsPipe
  ]
})
export class ListProjectsStagesComponent {
  @Input() buttons: boolean = true;
  @Input() showButtonAll: boolean = false;
  @Input() showAllProjects: boolean = false;
  @Input() allProjectsStages: Project[] = [];
  @Input() filterList: FilterList = { name: '', type_id: '', category_id: '' };

  filteredProjects: Project[] = [];

  constructor(
    private router: Router
  ) {}

  goAll() {
    this.router.navigateByUrl('/tabs/new-co', { replaceUrl: false });
  }
}
