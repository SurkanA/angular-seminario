import { Component, ElementRef, ViewChild, AfterViewInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NewsService } from '../../../../../services/news.service';
import { News } from '../../../../../interface/news';
import Quill from 'quill';

@Component({
  selector: 'app-admin-noticias-actualizar',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './admin-noticias-actualizar.html',
  styleUrl: './admin-noticias-actualizar.css',
})
export class AdminNoticiasActualizar implements AfterViewInit {
  private route = inject(ActivatedRoute);
  private newsService = inject(NewsService);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  @ViewChild('editorContainer') editorContainer!: ElementRef;
  quill!: Quill;

  newsId = '';
  createdAt: Date = new Date();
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

    this.route.paramMap.subscribe((params) => {
      this.newsId = params.get('id') ?? '';
      this.newsService.getById(this.newsId).subscribe({
        next: (newsItem) => {
          if (newsItem) {
            this.createdAt = newsItem.createdAt;
            this.newsForm.patchValue({
              title: newsItem.title,
              tagsString: newsItem.tags.join(', '),
              imageUrl: newsItem.imageUrl,
              contentHtml: newsItem.contentHtml
            });
            if (newsItem.imageUrl && newsItem.imageUrl !== '/images/news/placeholder.png') {
              this.imagePreview.set(newsItem.imageUrl);
            }
            if (newsItem.contentHtml) {
              this.quill.root.innerHTML = newsItem.contentHtml;
            }
          } else {
            alert('Noticia no encontrada');
            this.router.navigate(['/admin/noticias']);
          }
        },
        error: () => {
          alert('Error al cargar la noticia');
          this.router.navigate(['/admin/noticias']);
        }
      });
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

  onSave() {
    if (this.newsForm.invalid) {
      this.newsForm.markAllAsTouched();
      return;
    }

    const formVal = this.newsForm.value;
    const tags = (formVal.tagsString || '')
      .split(',')
      .map((t: string) => t.trim().toLowerCase())
      .filter((t: string) => t.length > 0);

    const updatedNews: News = {
      id: this.newsId,
      title: formVal.title.trim(),
      imageUrl: formVal.imageUrl || '/images/news/placeholder.png',
      tags: tags.length > 0 ? tags : ['institucional'],
      contentHtml: formVal.contentHtml,
      createdAt: this.createdAt,
    };

    this.newsService.update(updatedNews).subscribe({
      next: () => {
        this.router.navigate(['/admin/noticias']);
      }
    });
  }
}
