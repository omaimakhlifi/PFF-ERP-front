import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CdkDragDrop, DragDropModule } from '@angular/cdk/drag-drop';
import { SharedModule } from 'src/app/theme/shared/shared.module';
import { Categorie } from '../../models';
import { StockService } from '../../stock.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-categorie-card',
  standalone: true,
  imports: [CommonModule, DragDropModule, SharedModule,],
  templateUrl: './categorie-card.component.html',
  styleUrl: './categorie-card.component.scss'
})
export class CategorieCardComponent {
  @Input() categorie!: Categorie;
  @Input() level: number = 0;

  @Output() dropOnCategorie = new EventEmitter<number>();
  @Output() clickedAsParent = new EventEmitter<number>();

  @Output() editCategorie = new EventEmitter<Categorie>();
  @Output() deleteCategorie = new EventEmitter<Categorie>();

 


  onEdit(event: MouseEvent): void {
  event.stopPropagation();
  this.editCategorie.emit(this.categorie);
}

onDelete(event: MouseEvent): void {
  event.stopPropagation(); // évite la propagation vers la carte
  this.deleteCategorie.emit(this.categorie); // envoie la catégorie à supprimer
}

  onClickAsParent(): void {
    this.clickedAsParent.emit(this.categorie.id);
  }
  expanded = false;
  toggle() {
    this.expanded = !this.expanded;
  }
 
 trackById(index: number, item: Categorie): number {
    return item.id;
  }

}
