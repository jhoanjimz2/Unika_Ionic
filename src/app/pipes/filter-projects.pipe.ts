import { Pipe, PipeTransform } from '@angular/core';
import { Project }             from '../interfaces/projects/project';


export interface FilterList {
  name:        string;
  type_id:     string;
  category_id: string;
}

@Pipe({
  name: 'filterProjects',
  standalone: true
})
export class FilterProjectsPipe implements PipeTransform {

  transform(projects: Project[], filters: FilterList): Project[] {
    if (!projects || !filters) return projects;

    return projects.filter(project => {
      const matchName = filters.name ? project.name.toLowerCase().includes(filters.name.toLowerCase()) : true;
      const matchType = filters.type_id ? project.type === filters.type_id : true;
      const matchCategory = filters.category_id ? project.category?.id === filters.category_id : true;

      return matchName && matchType && matchCategory;
    });
  }

}
