import { Component, input, output, signal } from '@angular/core';

@Component({
  selector: 'app-delete-button',
  standalone: true,
  imports: [],
  templateUrl: './delete-button.html',
  styleUrl: './delete-button.css',
})
export class DeleteButton {
  itemLabel = input<string>('');
  title = input<string>('Eliminar');
  isDeleting = input<boolean>(false);

  confirmed = output<void>();

  isOpen = signal(false);

  openConfirm(event: MouseEvent) {
    event.stopPropagation();
    this.isOpen.set(true);
  }

  cancel(event?: MouseEvent) {
    event?.stopPropagation();
    this.isOpen.set(false);
  }

  confirm(event: MouseEvent) {
    event.stopPropagation();
    this.isOpen.set(false);
    this.confirmed.emit();
  }
}
