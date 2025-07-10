export interface NavigationItem {
  id: string;
  title: string;
  type: 'item' | 'collapse' | 'group';
  translate?: string;
  icon?: string;
  hidden?: boolean;
  url?: string;
  classes?: string;
  exactMatch?: boolean;
  external?: boolean;
  target?: boolean;
  breadcrumbs?: boolean;
  badge?: {
    title?: string;
    type?: string;
  };
  children?: NavigationItem[];
  visibleToAll?: boolean;
  requiredRoles?: string[];
}

export const NavigationItems: NavigationItem[] = [
  {
    id: 'dashboard-group',
    title: 'Accueil',
    type: 'group',
    icon: 'feather icon-home',
    visibleToAll: true,
    children: [
      {
        id: 'dashboard',
        title: 'Dashboard',
        type: 'item',
        url: '/analytics',
        icon: 'feather icon-activity' // ✅ meilleure icône pour un tableau de bord (graphique dynamique)
      }
    ]
  },
  {
    id: 'stock-management',
    title: 'Stock & Produits',
    type: 'group',
    icon: 'feather icon-layers', // ✅ parfait pour évoquer l’inventaire
    requiredRoles: ['Stock_MANAGER'],
    children: [
      {
        id: 'stock-categories',
        title: 'Catégories',
        type: 'item',
        url: 'stock/categorie/all',
        icon: 'feather icon-layers' // 📁 plus pertinent que "folder" pour la notion de catégorie de stock
      },
      {
        id: 'stock-products',
        title: 'Produits',
        type: 'item',
        url: 'stock/products/all',
        icon: 'feather icon-package' 
      },
      {
        id: 'stock-group',
        title: 'Stock',
        type: 'collapse',
        icon: 'feather icon-box', // ✅ symbolise un entrepôt/stock
        children: [
          {
            id: 'stock-mouvement',
            title: 'Mouvements',
            type: 'item',
            url: 'stock/mouvement',
            icon: 'feather icon-shuffle' // 🔄 exprime le mouvement
          },
          {
            id: 'stock-entry',
            title: 'Entrées',
            type: 'item',
            url: 'stock/bon-entry',
            icon: 'feather icon-log-in' // ✅ cohérent pour une entrée
          },
          {
            id: 'stock-exit',
            title: 'Sorties',
            type: 'item',
            url: 'stock/delivery-notes',
            icon: 'feather icon-log-out' // ✅ cohérent pour une sortie
          }
        ]
      }
    ]
  },
  {
    id: 'achat-management',
    title: 'Achats & Fournisseurs',
    type: 'group',
    icon: 'feather icon-shopping-bag', // 🛍️ plus adapté qu’icon-shopping-cart pour un module d’achats
    requiredRoles: ['Stock_MANAGER'],
    children: [
      {
        id: 'Commandes',
        title: 'Bons de commande',
        type: 'item',
        url: 'stock/commandes',
        icon: 'feather icon-file-text' // 📄 document pour une commande
      },
      {
        id: 'fournisseurs',
        title: 'Fournisseurs',
        type: 'item',
        url: 'stock/fournisseurs',
        icon: 'feather icon-users' // ✈️ ou 📤 pour exprimer l’expédition, la logistique

      }
    ]
  },
  {
    id: 'ventes-management',
    title: 'Ventes & Clients',
    type: 'group',
    icon: 'feather icon-shopping-cart', // ✅ approprié pour la vente
    requiredRoles: ['Stock_MANAGER'],
    children: [
      {
        id: 'ventes',
        title: 'Commandes-clients',
        type: 'item',
        url: 'stock/commandes-clients',
        icon: 'feather icon-file-text' // 📄 document pour commande client
      },
      {
        id: 'clients',
        title: 'Clients',
        type: 'item',
        url: 'stock/clients',
        icon: 'feather icon-users' // 👥 parfait pour les clients
      }
    ]
  },
  {
    id: 'user-management',
    title: 'Utilisateurs',
    type: 'group',
    icon: 'feather icon-users',
    requiredRoles: ['ADMIN', 'SUPER_ADMIN'],
    children: [
      {
        id: 'users',
        title: 'Utilisateurs',
        type: 'item',
        url: 'admin/users',
        icon: 'feather icon-user' // 👤
      },
      {
        id: 'roles',
        title: 'Rôles & Permissions',
        type: 'item',
        url: '/roles',
        icon: 'feather icon-shield' // 🛡️ meilleur que lock pour exprimer rôles/permissions
      }
    ]
  },
  {
    id: 'entreprise-management',
    title: 'Entreprises',
    type: 'group',
    icon: 'feather icon-briefcase', // 💼
    requiredRoles: ['SUPER_ADMIN'],
    children: [
      {
        id: 'entreprises',
        title: 'Entreprises',
        type: 'item',
        url: 'admin/entreprise',
        icon: 'feather icon-briefcase' // 💼
      }
    ]
  }
];
