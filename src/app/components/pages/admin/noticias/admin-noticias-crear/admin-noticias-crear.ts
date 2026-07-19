import { Component, ElementRef, ViewChild, AfterViewInit, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NewsService } from '../../../../../services/news.service';
import { News } from '../../../../../interface/news';
import Quill from 'quill';

@Component({
  selector: 'app-admin-noticias-crear',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './admin-noticias-crear.html',
  styleUrl: './admin-noticias-crear.css',
})
export class AdminNoticiasCrear implements AfterViewInit {
  private newsService = inject(NewsService);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  @ViewChild('editorContainer') editorContainer!: ElementRef;
  quill!: Quill;

  isDragOver = signal(false);
  imagePreview = signal<string | null>(null);

  newsForm: FormGroup = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(5)]],
    tagsString: [''],
    imageUrl: [''],
    contentHtml: ['', [Validators.required, Validators.minLength(10)]]
  });

  get f() {
    return this.newsForm.controls;
  }

  ngAfterViewInit() {
    this.quill = new Quill(this.editorContainer.nativeElement, {
      theme: 'snow',
      modules: {
        toolbar: [
          [{ header: [1, 2, 3, false] }],
          ['bold', 'italic', 'underline', 'strike'],
          ['link', 'blockquote', 'code-block'],
          [{ list: 'ordered' }, { list: 'bullet' }],
          ['clean'],
        ],
      },
      placeholder: 'Escriba el contenido de la noticia aquí...',
    });

    this.quill.on('text-change', () => {
      const text = this.quill.getText().trim();
      const html = this.quill.root.innerHTML;
      this.newsForm.patchValue({
        contentHtml: text ? html : ''
      });
      this.newsForm.get('contentHtml')?.markAsTouched();
    });
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    this.isDragOver.set(true);
  }

  onDragLeave(event: DragEvent) {
    event.preventDefault();
    this.isDragOver.set(false);
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    this.isDragOver.set(false);

    if (event.dataTransfer?.files && event.dataTransfer.files.length > 0) {
      const file = event.dataTransfer.files[0];
      this.handleFile(file);
    }
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      this.handleFile(file);
    }
  }

  private handleFile(file: File) {
    if (!file.type.startsWith('image/')) {
      alert('Por favor seleccione únicamente archivos de imagen.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      this.imagePreview.set(result);
      this.newsForm.patchValue({ imageUrl: result });
    };
    reader.readAsDataURL(file);
  }

  onPublish() {
    if (this.newsForm.invalid) {
      this.newsForm.markAllAsTouched();
      return;
    }

    const formVal = this.newsForm.value;
    const tags = (formVal.tagsString || '')
      .split(',')
      .map((t: string) => t.trim().toLowerCase())
      .filter((t: string) => t.length > 0);

    const newNews: News = {
      id:
        formVal.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '') +
        '-' +
        Date.now(),
      title: formVal.title.trim(),
      imageUrl: formVal.imageUrl || '/images/news/placeholder.png',
      tags: tags.length > 0 ? tags : ['institucional'],
      contentHtml: formVal.contentHtml,
      createdAt: new Date(),
    };

    this.newsService.add(newNews).subscribe({
      next: () => {
        this.router.navigate(['/admin/noticias']);
      }
    });
  }
}
