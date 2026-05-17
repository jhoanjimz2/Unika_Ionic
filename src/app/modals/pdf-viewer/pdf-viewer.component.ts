// pdf-viewer.component.ts
import { Component, Input, OnInit }                  from '@angular/core';
import { CommonModule }                              from '@angular/common';
import { HeaderComponent }                           from 'src/app/components/header/header.component';
import { IonContent, IonFabButton, IonFab, IonIcon } from '@ionic/angular/standalone';
import { NgxSpinnerService }                         from 'ngx-spinner';
import { NgxExtendedPdfViewerModule }                from 'ngx-extended-pdf-viewer';
import { HttpClient }                                from '@angular/common/http';
import { addIcons }                                  from 'ionicons';
import { downloadOutline }                           from 'ionicons/icons';

@Component({
  selector: 'app-pdf-viewer',
  standalone: true,
  imports: [
    CommonModule,
    HeaderComponent,
    IonContent,
    NgxExtendedPdfViewerModule,
    IonFabButton,
    IonFab,
    IonIcon
  ],
  templateUrl: './pdf-viewer.component.html',
  styleUrls: ['./pdf-viewer.component.scss'],
})
export class PdfViewerComponent implements OnInit {
  @Input({ required: true }) pdfPath!: string;
  @Input() pdfFileName: string = 'documento.pdf';

  constructor(
    private spinner: NgxSpinnerService,
    private http: HttpClient
  ) {
    this.spinner.show();
    addIcons({ downloadOutline });
  }

  ngOnInit() {
    console.log('PDF Path recibido:', this.pdfPath);
  }

  onPdfLoaded() {
    console.log('✅ PDF cargado correctamente');
    setTimeout(() => {
      this.spinner.hide();
    }, 300);
  }

  onPdfLoadError(error: any) {
    console.error('❌ Error al cargar el PDF:', error);
    this.spinner.hide();
  }

  downloadPdf() {
    this.http.get(this.pdfPath, { responseType: 'blob' }).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = this.pdfFileName;
        link.click();
        window.URL.revokeObjectURL(url);
        console.log('✅ PDF descargado');
      },
      error: (error) => {
        console.error('❌ Error al descargar PDF:', error);
      }
    });
  }
}
