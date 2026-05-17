import { CommonModule }     from '@angular/common';
import { Component, Input } from '@angular/core';

export interface ContentSection {
  title: string;
  parrafo: string;
  sections: ContentSection[];
  img: string;
}

@Component({
  selector: 'app-content-renderer',
  templateUrl: './content-renderer.component.html',
  styleUrls: ['./content-renderer.component.scss'],
  imports: [CommonModule]
})
export class ContentRendererComponent {
  @Input() sections: ContentSection[] = [];
  @Input() level: number = 1;
}
