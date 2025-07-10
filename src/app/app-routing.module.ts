// Angular Import
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

// project import
import { AdminComponent } from './theme/layout/admin/admin.component';
import { GuestComponent } from './theme/layout/guest/guest.component';

const routes: Routes = [
  // Redirection par défaut vers /auth/signin
  {
    path: '',
    redirectTo: '/auth/signin',
    pathMatch: 'full'
  },

  {
    path: '',
    component: AdminComponent,
    children: [
      {
        path: '',
        redirectTo: '/analytics',
        pathMatch: 'full'
      },
      {
        path: 'analytics',
        loadComponent: () => import('./demo/dashboard/dash-analytics.component')
      },
      {
        path: 'component',
        loadChildren: () => import('./demo/ui-element/ui-basic.module').then((m) => m.UiBasicModule)
      },
      {
        path: 'users',
        loadChildren: () => import('./users/user-management.module').then((m) => m.UserManagementModule)
      },
      {
        path: 'admin/users',
        loadComponent: () =>
          import('./users/all-users-admin/all-users-admin.component').then(m => m.AllUsersAdminComponent)
      },
      {
        path: 'admin/users/add',
        loadComponent: () =>
          import('./users/user-create/user-create.component').then(m => m.UserCreateComponent)
      },
      {
        path: 'test',
        loadComponent: () =>
          import('./demo/test/test.component').then(m => m.TestComponent)
      },

      {
        path: 'stock/categorie/all',
        loadComponent: () =>
          import('./stock/categories/categorie-tree/categorie-tree.component').then(m => m.CategorieTreeComponent)
      },

      {
        path: 'stock/products/all',
        loadComponent: () =>
          import('./stock/produits/all-products/all-products.component').then(m => m.AllProductsComponent)
      },
      {
        path: 'stock/bon-entry',
        loadComponent: () =>
          import('./stock/bon-entry/stock-entry/stock-entry.component').then(m => m.StockEntryComponent)
      },
      {
        path: 'stock/bon-entree/:id',
        loadComponent: () =>
          import('./stock/bon-entry/bon-entree-detail/bon-entree-detail.component').then(m => m.BonEntreeDetailComponent)
      },
      {
        path: 'stock/commandes/:id',
        loadComponent: () =>
          import('./stock/achats/commande-detail/commande-detail.component').then(m => m.CommandeDetailComponent)
      },
      {
        path: 'stock/fournisseurs/:id',
        loadComponent: () =>
          import('./stock/fournisseurs/detail-fournisseur/detail-fournisseur.component').then(m => m.DetailFournisseurComponent)
      },
       {
        path: 'stock/fournisseurs',
        loadComponent: () =>
          import('./stock/fournisseurs/all-fournisseurs/all-fournisseurs.component').then(m => m.AllFournisseursComponent)
      },
        { path: 'products/:id/stock-card', loadComponent: () =>
          import('./stock/mouvement/card-stock/card-stock.component').then(m => m.CardStockComponent)
      },
      {
        path: 'stock/commandes',
        loadComponent: () =>
          import('./stock/achats/bon-commandes/bon-commandes.component').then(m => m.BonCommandesComponent)
      },
      {
        path: 'stock/delivery-notes',
        loadComponent: () =>
          import('./vente/bon-sortie/bon-sortie.component').then(m => m.BonSortieComponent)
      },
      {
        path: 'stock/commandes-clients',
        loadComponent: () =>
          import('./vente/commande-client/commande-client.component').then(m => m.CommandeClientComponent)
      },
      {
        path: 'stock/clients',
        loadComponent: () =>
          import('./vente/client/client.component').then(m => m.ClientComponent)
      },
      {
        path: 'stock/mouvement',
        loadComponent: () =>
          import('./stock/mouvement/mouvement-stock/mouvement-stock.component').then(m => m.MouvementStockComponent)
      },
      {
        path: 'admin/entreprise',
        loadComponent: () =>
          import('./users/all-entreprises/all-entreprises.component').then(m => m.AllEntreprisesComponent)
      },

      {
        path: 'chart',
        loadComponent: () => import('./demo/chart-maps/core-apex.component')
      },
      {
        path: 'forms',
        loadComponent: () => import('./demo/forms/form-elements/form-elements.component')
      },
      {
        path: 'tables',
        loadComponent: () => import('./demo/tables/tbl-bootstrap/tbl-bootstrap.component')
      },
      {
        path: 'sample-page',
        loadComponent: () => import('./demo/other/sample-page/sample-page.component')
      }
    ]
  },
  {
    path: '',
    component: GuestComponent,
    children: [
      {
        path: 'auth/signup',
        loadComponent: () => import('./demo/pages/authentication/sign-up/sign-up.component')
      },
      {
        path: 'auth/signin',
        loadComponent: () => import('./demo/pages/authentication/sign-in/sign-in.component')
      }
    ]
  }
];


@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
