export interface UserConfiguration {
  language: string;
  homeUrl: string;
  themeId: number;
  uiSetting: OrgTheme;
  showDashboardStatistics: boolean;
  showDashboardNotifications: boolean;
  showDashboardTodo: boolean;
  showDashboardBanner: boolean;
}

export class OrgTheme {
    fontId: number;
    font: string;
    id: number | string;
    fixedAside: boolean;
    fixedContent: boolean;
    foldedAside: boolean;
    boxed: boolean;
    name: string;
    code: string;

    constructor(model: any = {}) {
        const { id, name, code, fontId, font, fixedAside, fixedContent, foldedAside, boxed} = model;

        this.id = model.id;
        this.fontId = fontId;
        this.font = font;
        this.fixedAside = fixedAside;
        this.fixedContent = fixedContent;
        this.foldedAside = foldedAside;
        this.boxed = boxed;
        this.name = name;
        this.code = code;
    }
}

export class OrgThemeSerializer {
    fromJson(json: any): OrgTheme {
        return new OrgTheme(json);
    }

    toJson(data: any): any {
        return {
            fixedAside: data.fixedAside,
            fixedContent: data.fixedContent,
            foldedAside: data.foldedAside,
            boxed: data.boxed,
            code: data.code,
            name: data.name,
            fontId: data.fontId
        };
    }
}
