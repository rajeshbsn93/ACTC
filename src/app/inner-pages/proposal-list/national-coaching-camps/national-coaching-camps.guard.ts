import { inject } from "@angular/core";
import { ActivatedRouteSnapshot, UrlSegment } from "@angular/router";
import { EncryptionService } from "src/app/_common/services/encryption.service";

export const nccModuleGuard = (state: ActivatedRouteSnapshot, urlSegArr: Array<UrlSegment>) => {
    const _encrypt = inject(EncryptionService);

    return urlSegArr.filter(val => val.path === 'ncc').length > 0 ? true : false;
}
