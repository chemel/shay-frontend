import { Component, ChangeDetectionStrategy, ElementRef, ViewChild } from '@angular/core';
import { NgClass } from '@angular/common';
import { ImportExportService } from '@app/services/import-export.service';
import { AdminNavComponent } from '../admin-nav/admin-nav.component';

@Component({
  imports: [NgClass, AdminNavComponent],
  selector: 'app-import-export',
  changeDetection: ChangeDetectionStrategy.Eager,
  host: { class: 'block h-[calc(100vh-64px)] overflow-y-auto bg-slate-50' },
  styleUrl: './import-export.component.scss',
  templateUrl: './import-export.component.html',
})
export class ImportExportComponent {
  @ViewChild('fileInput') private fileInput?: ElementRef<HTMLInputElement>;

  public selectedFile: File | null = null;
  public importing = false;
  public exporting = false;
  public dragging = false;
  public importMessage: { type: 'success' | 'error'; text: string } | null = null;
  public exportError: string | null = null;

  constructor(private importExportService: ImportExportService) { }

  public onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.setFile(input.files?.[0] ?? null);
  }

  public onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.dragging = true;
  }

  public onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragging = false;
    this.setFile(event.dataTransfer?.files?.[0] ?? null);
  }

  public formatSize(bytes: number): string {
    return bytes < 1024 ? `${bytes} o` : `${(bytes / 1024).toFixed(1)} Ko`;
  }

  private setFile(file: File | null): void {
    this.selectedFile = file;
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
        this.importMessage = { type: 'success', text: 'Fichier OPML importé avec succès.' };
        this.selectedFile = null;
        if (this.fileInput) {
          this.fileInput.nativeElement.value = '';
        }
      },
      error: () => {
        this.importing = false;
        this.importMessage = { type: 'error', text: "Une erreur est survenue lors de l'import." };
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
        this.exportError = "Une erreur est survenue lors de l'export.";
      }
    });
  }
}
