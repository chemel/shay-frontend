import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { MenuModule } from '@openng/optimus-ui/menu';
import { MenuItem } from '@openng/optimus-ui/api';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '@app/services/auth.service';


@Component({
  selector: 'app-toolbar',
  imports: [MenuModule, RouterLink, RouterLinkActive],
  templateUrl: './toolbar.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./toolbar.component.css']
})
export class ToolbarComponent implements OnInit {
  public isUserAuthenticated: boolean = false;

  public items: MenuItem[] = [
    {
      label: 'Gestion',
      items: [
        {
          label: 'Gérer les flux',
          icon: 'pi pi-list',
          routerLink: '/admin/feeds'
        },
        {
          label: 'Gérer les catégories',
          icon: 'pi pi-tags',
          routerLink: '/admin/categories'
        },
        {
          label: 'Import / Export OPML',
          icon: 'pi pi-upload',
          routerLink: '/admin/import-export'
        }
      ]
    },
    {
      separator: true
    },
    {
      label: 'Compte',
      items: [
        {
          label: 'Compte',
          icon: 'pi pi-user',
          routerLink: '/account'
        },
        {
          label: 'Déconnexion',
          icon: 'pi pi-sign-out',
          routerLink: '/logout'
        }
      ]
    }
  ];

  constructor(
    private authService: AuthService
  ) {

  }

  ngOnInit(): void {
    this.authService.user.subscribe(user => {
      this.isUserAuthenticated = user.isAuthenticated();
    });
  }
}
