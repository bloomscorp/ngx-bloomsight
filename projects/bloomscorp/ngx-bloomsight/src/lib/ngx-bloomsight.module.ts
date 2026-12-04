import {ModuleWithProviders, NgModule} from '@angular/core';
import {NgxBloomsightComponent} from './ngx-bloomsight.component';
import {BloomsightEventService} from './service/bloomsight-event.service';
import {BloomsightConfig} from './type/bloomsight-config';
import {BloomsightMailService} from './service/bloomsight-mail.service';



@NgModule({
    declarations: [
        NgxBloomsightComponent
    ],
    imports: [
    ],
    exports: [
        NgxBloomsightComponent
    ]
})
export class NgxBloomsightModule {
    
    static forRoot(bloomsightConfig: BloomsightConfig): ModuleWithProviders<NgxBloomsightModule> {

        return {
            ngModule: NgxBloomsightModule,
            providers: [
                BloomsightEventService, 
                BloomsightMailService, 
                {provide: 'bloomsightConfig', useValue: bloomsightConfig}
            ]
        };
    }
}
