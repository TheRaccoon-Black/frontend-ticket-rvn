import { Injectable } from '@angular/core';
import { CanActivate, CanActivateChild, ActivatedRouteSnapshot, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

const ROLE_HIERARCHY: Record<string, number> = { USER: 1, STAFF: 2, ADMIN: 3 };

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate, CanActivateChild {
  constructor(private authService: AuthService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    return this.checkAuth(route);
  }

  canActivateChild(route: ActivatedRouteSnapshot): boolean {
    return this.checkAuth(route);
  }

  private checkAuth(route: ActivatedRouteSnapshot): boolean {
    if (!this.authService.hasToken()) {
      this.router.navigate(['/login'], { queryParams: { returnUrl: route.url[0]?.path || '' } });
      return false;
    }

    // Walk up the route tree to collect data (children inherit from parent)
    let requiredRole: string | undefined;
    let current: ActivatedRouteSnapshot | null = route;
    while (current) {
      if (current.data['role']) {
        requiredRole = current.data['role'] as string;
        break;
      }
      current = current.firstChild ? current.firstChild : (current as any)._parent ?? null;
    }

    if (requiredRole) {
      const user = this.authService.getCurrentUser();
      const userLevel = user ? ROLE_HIERARCHY[user.role] ?? 0 : 0;
      const requiredLevel = ROLE_HIERARCHY[requiredRole] ?? 0;
      if (userLevel < requiredLevel) {
        this.router.navigate(['/unauthorized']);
        return false;
      }
    }
    return true;
  }
}
