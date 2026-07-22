/* Type definitions for the Danbooru Javascript methods */

import XM from "./XM";

export default class Danbooru {

  private static _cachedModules: any;
  private static get Modules (): any {
    if (!this._cachedModules) this._cachedModules = XM.Window["Danbooru"];
    return this._cachedModules;
  }

  private static get hasModules (): boolean {
    return !!this.Modules && Object.keys(this.Modules).length > 0;
  }

  public static Toast = {
    notice (text: string, timeout = 0) {
      if (!Danbooru.hasModules) return;
      Danbooru.Modules.Toast.notice(text, timeout);
    },

    alert (text: string) {
      if (!Danbooru.hasModules) return;
      Danbooru.Modules.Toast.alert(text);
    },
  };

  public static get DTextFormatter () { return this.Modules?.DTextFormatter; }

  /** The page-side jQuery instance. Required when interacting with page-side jQuery state (e.g. `.data()`), since the userscript runs in a sandbox with its own jQuery. */
  public static get jQuery (): typeof $ | undefined { return XM.Window["jQuery"]; }
}
