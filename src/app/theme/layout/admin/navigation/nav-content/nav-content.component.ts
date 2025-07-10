// angular import
import { Component, OnInit, inject, output } from '@angular/core';
import { Location, LocationStrategy } from '@angular/common';

// project import
import { environment } from 'src/environments/environment';
import { NavigationItem, NavigationItems } from '../navigation';
import { SharedModule } from 'src/app/theme/shared/shared.module';
import { NavCollapseComponent } from './nav-collapse/nav-collapse.component';
import { NavGroupComponent } from './nav-group/nav-group.component';
import { NavItemComponent } from './nav-item/nav-item.component';
import { AuthService, User } from 'src/app/services/auth.service';

@Component({
  selector: 'app-nav-content',
  imports: [SharedModule, NavCollapseComponent, NavGroupComponent, NavItemComponent],
  templateUrl: './nav-content.component.html',
  styleUrls: ['./nav-content.component.scss']
})
export class NavContentComponent implements OnInit {
  private location = inject(Location);
  private locationStrategy = inject(LocationStrategy);

  title = 'Demo application for version numbering';
  currentApplicationVersion = environment.appVersion;
  password='';
  email="";
  navigations: NavigationItem[] = [];
  windowWidth = window.innerWidth;
  NavMobCollapse = output();

  userRole: string | null = null;
  filteredNavigationItems: NavigationItem[] = [];

  constructor(private authService: AuthService) {}

  ngOnInit() {
    if (this.windowWidth < 992) {
      document.querySelector('.pcoded-navbar')?.classList.add('menupos-static');
    }
    this.authService.currentUser$.subscribe(user => {
    if (user) {
      this.userRole = user.role;
      this.filteredNavigationItems = this.filterNavigationItems(user.role);
    }
  });
   

    
  }
 




filterNavigationItems(role: string | null): NavigationItem[] {
    if (!role) return [];

    return NavigationItems.filter(item => {
      // Items visibles par tous
      if (item.visibleToAll) return true;
      
      // Items avec restriction de rôle
      if (item.requiredRoles) {
        return item.requiredRoles.includes(role);
      }
      
      // Par défaut non visible
      return false;
    }).map(item => ({
      ...item,
      children: item.children ? [...item.children] : undefined
    }));
  }

  navMob() {
    if (this.windowWidth < 992 && document.querySelector('app-navigation.pcoded-navbar')?.classList.contains('mob-open')) {
      this.NavMobCollapse.emit();
    }
  }

  fireOutClick() {
    let current_url = this.location.path();
    const baseHref = this.locationStrategy.getBaseHref();
    if (baseHref) {
      current_url = baseHref + this.location.path();
    }
    const link = "a.nav-link[ href='" + current_url + "' ]";
    const ele = document.querySelector(link);
    if (ele !== null && ele !== undefined) {
      const parent = ele.parentElement;
      const up_parent = parent?.parentElement?.parentElement;
      const last_parent = up_parent?.parentElement;
      if (parent?.classList.contains('pcoded-hasmenu')) {
        parent.classList.add('pcoded-trigger');
        parent.classList.add('active');
      } else if (up_parent?.classList.contains('pcoded-hasmenu')) {
        up_parent.classList.add('pcoded-trigger');
        up_parent.classList.add('active');
      } else if (last_parent?.classList.contains('pcoded-hasmenu')) {
        last_parent.classList.add('pcoded-trigger');
        last_parent.classList.add('active');
      }
    }
  }
}