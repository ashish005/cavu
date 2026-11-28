import {Component, EventEmitter, Input, OnInit, Output, TemplateRef, ViewChild} from '@angular/core';
import {FormArray, FormBuilder, FormGroup, Validators} from "@angular/forms";
import {ACTION_ENUM} from "@app-global";
import {BusinessHostConfig} from "../domains/business-host.serializer";
import {environment} from "@app-environments";
import {BusinessService} from "../services/business.service";
import {BusinessAPIResolver} from "../services/api.resolver";

@Component({
  templateUrl: 'templates/create-edit-business.html',
  styles: [`:host {display: contents;}`],
  standalone: false
})
export class CreateEditBusinessView implements OnInit {
  @ViewChild('footerTemplate', { static: true }) public footerTemplate: TemplateRef<any>;
  businessForm: FormGroup;
  submitted: boolean = false;
  @Input() id: any;
  @Input() set data(val: any) {
    this.patchForm(val);
  }
  get actionType (){ return (this.id) ? ACTION_ENUM.UPDATE: ACTION_ENUM.ADD; };
  @Output() onOk: EventEmitter<any>= new EventEmitter<any>();

  get hostConfigsForm() { return this.businessForm.get('hostConfigs') as FormArray; }
  get hostItems() { return (this.hostConfigsForm.controls as FormGroup[]); }

  // unique suggested host: biz-<random>.enrator.com in prod, biz-<random>.localhost:4200 in dev
  private generateHostName(): string {
    const prefix = 'biz-' + Math.random().toString(36).slice(2, 8);
    return environment.production ? `${prefix}.enrator.com` : `${prefix}.localhost:4200`;
  }

  addHostConfig() { this.hostConfigsForm.push(this.formHostConfig(new BusinessHostConfig({ hostName: this.generateHostName() }))); }

  removeHostConfig(index) { this.hostConfigsForm.removeAt(index); }

  disableControls: boolean;

  constructor(private formBuilder: FormBuilder,
              private businessService: BusinessService,
              public apiResolver: BusinessAPIResolver) {
    this.viewType = this.manage.create;
    this.businessForm = this.formBuilder.group({
      name: [null, Validators.required],
      address: [null, Validators.required],

      countryId: [null, Validators.required],
      softwareId: [null, Validators.required],
      orgBusinessTypeId: [null, Validators.required],

      establishedDate: [null],

      contactPersonName: [null, Validators.required],
      contactPersonMobile: [null, Validators.required],
      contactPersonEmail: ['', [Validators.required, Validators.email]],

      userName: [null, Validators.required],

      isLocked: [false],

      orgUnitId: [''],
      hostConfigs: this.formBuilder.array([], [this.hostConfigsValidator])
    });
  }

  // at least one hosting row with a domain URL is required
  private hostConfigsValidator(control: FormArray) {
    const hasHost = control.controls.some(r => !!r.get('hostName')?.value);
    return hasHost ? null : { requiredHost: true };
  }

  formHostConfig(data: BusinessHostConfig){
      const { id, isUnderConstruction, enable, hostName } = data;
      return this.formBuilder.group(<any>{
          id: [id],
          isUnderConstruction: [isUnderConstruction],
          enable: [enable],
          hostName: [hostName, Validators.required]
      });
  }

  activeNavId: number = 1;
  manage: any = {
    create:{ type:'create' },
    edit:{ type:'edit' }
  };
  navList: Array<any> = [
    {id:1, name: "New Business"}
  ];

  viewType: any;

  updateNav(nav){
    this.activeNavId = nav.id;
  }

  ngOnInit(): void {
    this.disableControls = !!this.id;
    if (this.id) {
      this.businessService.getById(this.id).subscribe(data => {
        if (data) this.patchForm(data);
      });
    }
    if (this.hostConfigsForm.length === 0) {
      this.hostConfigsForm.push(this.formHostConfig(new BusinessHostConfig({ hostName: this.generateHostName() })));
    }
  }

  // Business types are scoped to the selected software when available
  get businessTypeItems(): Array<any> {
    const softwareId = this.businessForm?.get('softwareId')?.value;
    const software = this.apiResolver?.masterType?.getSoftwareById?.(softwareId);
    return software?.businessTypes?.length
      ? software.businessTypes
      : (this.apiResolver?.masterType?.tenantTypes || []);
  }

  private toDateInput(val: any): string | null {
    return val ? String(val).slice(0, 10) : null;
  }

  private patchForm(data: any) {
    const hostConfigs = data?.hostConfigs || data?.hostConfig || [];
    this.hostConfigsForm.clear();
    (hostConfigs.length ? hostConfigs : [new BusinessHostConfig({ hostName: this.generateHostName() })])
      .forEach(h => this.hostConfigsForm.push(this.formHostConfig(h)));

    if (!data) return;

    this.businessForm.patchValue({
      name: data.name,
      address: data.address,
      countryId: data.countryId,
      softwareId: data.softwareId,
      orgBusinessTypeId: data.orgBusinessTypeId ?? data.businessTypeId,
      licenseNo: data.licenseNo,
      validFromDate: this.toDateInput(data.validFromDate ?? data.validFrom),
      validToDate: this.toDateInput(data.validToDate ?? data.validTo),
      establishedDate: this.toDateInput(data.establishedDate),
      contactPersonName: data.contactPersonName,
      contactPersonMobile: data.contactPersonMobile,
      contactPersonEmail: data.contactPersonEmail,
      isLocked: data.isLocked ?? false,
      orgUnitId: data.orgUnitId ?? data.id
    });

    if (data.userName || data.ownerUserName) {
      this.businessForm.get('userName')?.setValue('***********');
      this.businessForm.get('userName')?.setValidators(null);
      this.businessForm.get('userName')?.disable();
      this.businessForm.get('userName')?.updateValueAndValidity();
    }
  }

  get formCountryId(){ return this.businessForm.get('countryId'); }
  get formSoftwareId(){ return this.businessForm.get('softwareId'); }
  get formBusinessTypeId(){ return this.businessForm.get('orgBusinessTypeId'); }

  updateCountryId(val){ this.formCountryId.setValue(val); }
  updateSoftwareId(val){
    this.formSoftwareId.setValue(val);
    // business type list depends on the software - reset if it no longer applies
    const items = this.businessTypeItems;
    if (items.length && !items.some((i: any) => i.id == this.businessForm.get('orgBusinessTypeId')?.value)) {
      this.businessForm.get('orgBusinessTypeId')?.setValue(null);
    }
  }
  updateBusinessTypeId(val){ this.formBusinessTypeId.setValue(val); }

  // convenience getter for easy access to form fields
  get f() { return this.businessForm.controls; }

  private buildPayload() {
    const v = this.businessForm.getRawValue();
    // backend TenantHostName.Normalize requires a bare host: no scheme, path or trailing dot
    const toHostName = (h: any) => String(h || '')
      .trim()
      .replace(/^[a-z]+:\/\//i, '')
      .split('/')[0]
      .split('?')[0]
      .replace(/\.$/, '')
      .toLowerCase();

    const hostConfigs = (v.hostConfigs || [])
      .map((h: any) => ({ ...h, hostName: toHostName(h.hostName) }))
      .filter((h: any) => h.hostName)
      .map((h: any) => ({
        id: h.id ?? null,
        hostName: h.hostName,
        enable: !!h.enable,
        isUnderConstruction: !!h.isUnderConstruction
      }));

    const payload: any = {
      name: v.name,
      address: v.address,
      countryId: v.countryId,
      softwareId: v.softwareId,
      businessTypeId: v.orgBusinessTypeId,
      licenseNo: v.licenseNo,
      validFromDate: v.validFromDate,
      validToDate: v.validToDate,
      establishedDate: v.establishedDate,
      contactPersonName: v.contactPersonName,
      contactPersonMobile: v.contactPersonMobile,
      contactPersonEmail: v.contactPersonEmail,
      isLocked: v.isLocked,
      hostConfigs
    };

    // masked username on edit must not be sent back
    if (v.userName && v.userName !== '***********') {
      payload.ownerUserName = v.userName;
    }

    if (this.actionType === ACTION_ENUM.ADD) {
      // TrialTenantReq shape: first host becomes the origin, rest are additional origins
      payload.origin = hostConfigs[0]?.hostName || null;
      payload.otherOrigins = hostConfigs.slice(1).map((h: any) => h.hostName);
      payload.useDemoOrigin = !!payload.origin;
    }

    return payload;
  }

  onSubmit(businessForm) {
    this.submitted = true;
    this.businessForm.markAllAsTouched();
    // stop here if form is invalid - all field errors are now visible
    if (businessForm.invalid) {
      return;
    }

    const performAction = (resp)=> {
      this.submitted = false;
      this.onOk.emit(true);
    };

    const failure = ()=> {
      this.submitted = false;
    };

    const payload = this.buildPayload();
    if(this.actionType == ACTION_ENUM.UPDATE) {
      this.businessService.update(this.id, payload).subscribe(performAction, failure);
    } else if(this.actionType == ACTION_ENUM.ADD) {
      this.businessService.create(payload).subscribe(performAction, failure);
    }
  }
}
