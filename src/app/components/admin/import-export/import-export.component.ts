import { Component, ChangeDetectionStrategy, ElementRef, ViewChild } from '@angular/core';
import { ImportExportService } from '@app/services/import-export.service';
import { ButtonModule } from '@openng/optimus-ui/button';

@Component({
  imports: [ButtonModule],
  selector: 'app-import-export',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './import-export.component.scss',
  templateUrl: './import-export.component.html',
})
export class ImportExportComponent {
  @ViewChild('fileInput') private fileInput?: ElementRef<HTMLInputElement>;

  public selectedFile: File | null = null;
  public importing = false;
  public exporting = false;
  public importMessage: { type: 'success' | 'error'; text: string } | null = null;
  public exportError: string | null = null;

  constructor(private importExportService: ImportExportService) { }

  public onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.selectedFile = input.files?.[0] ?? null;
    this.importMessage = null;
  }

  public importOpml(): void {
    if (!this.selectedFile) {
      return;
    }
    this.importing = true;
    this.importMessage = null;
    this.importExportService.import(this.selectedFile).subscribe({
      next: () => {
        this.importing = false;
        this.importMessage = { type: 'success', text: 'OPML file imported successfully.' };
        this.selectedFile = null;
        if (this.fileInput) {
          this.fileInput.nativeElement.value = '';
        }
      },
      error: () => {
        this.importing = false;
        this.importMessage = { type: 'error', text: 'An error occurred while importing the file.' };
      }
    });
  }

  public exportOpml(): void {
    this.exporting = true;
    this.exportError = null;
    this.importExportService.export().subscribe({
      next: (blob) => {
        this.exporting = false;
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'shay-feeds.opml';
        link.click();
        URL.revokeObjectURL(url);
      },
      error: () => {
        this.exporting = false;
        this.exportError = 'An error occurred while exporting the file.';
      }
    });
  }
}
