import Util from "./Util";

export class UtilDOM {
  /**
   * Adds the given style to the document and returns the injected style element
   * @param css string CSS styles
   */
  public static addStyle (css: string): JQuery<HTMLElement> {
    return $("<style>")
      .attr({
        id: Util.ID.make(),
        type: "text/css",
      })
      .html(css)
      .appendTo("head");
  }

  /** Sets up a container to load modals into */
  public static setupDialogContainer (): void {
    $("<div>").attr("id", "rerb-container").prependTo("body");
  }

  protected static readonly SETTINGS_TARGET: string = ".nav-tools";
  /**
   * Adds a button to the top-right of the navbar
   * @param config Button configuration
   * @param {string} [target=UtilDOM.SETTINGS_TARGET] Target element
   * @param {boolean} [prepend=false] Prepend to `target`, or append?
   */
  public static addSettingsButton (
    config: SettingsButton,
    target: string,
    prepend?: boolean,
  ): JQuery<HTMLElement>;
  /**
   * Adds a button to the top-right of the navbar
   * @param config Button configuration
   * @param {boolean} [prepend=false] Prepend to `SETTINGS_TARGET`, or append?
   */
  public static addSettingsButton (
    config: SettingsButton,
    prepend?: boolean,
  ): JQuery<HTMLElement>;
  /**
   * Adds a button to the top-right of the navbar
   * @param config Button configuration
   * @param {string | boolean} [target=UtilDOM.SETTINGS_TARGET] Target element
   * @param prepend Prepend to `target`, or append?
   */
  public static addSettingsButton (
    config: SettingsButton,
    target: string | boolean = this.SETTINGS_TARGET,
    prepend = false,
  ): JQuery<HTMLElement> {
    if (typeof target !== "string") {
      prepend = target;
      target = UtilDOM.SETTINGS_TARGET;
    }
    if (config.name === undefined) config.name = "T";
    if (config.href === undefined) config.href = "";
    if (config.title === undefined) config.title = "";

    if (config.tabClass === undefined) config.tabClass = "";
    if (config.linkClass === undefined) config.linkClass = "";

    if (config.attr === undefined) config.attr = {};

    const $tab = $(`<li class="nav-rerb-${config.id}">`)[
      prepend ? "prependTo" : "appendTo"
    ](target);
    const $link = $("<a>")
      .html(
        config.icon ? `${config.icon}<span>${config.name}</span>` : config.name,
      )
      .attr({
        title: config.title,
        id: config.id,
      })
      .appendTo($tab);

    if (config.onClick !== undefined)
      $link.on("click", () => {
        config.onClick?.($link);
      });

    if (config.href) {
      $link.attr("href", config.href);
    }
    if (config.tabClass) {
      $tab.addClass(config.tabClass);
    }
    if (config.linkClass) {
      $link.addClass(config.linkClass);
    }
    if (config.attr) {
      $link.attr(config.attr);
    }

    return $link;
  }
}

export interface SettingsButton {
  /** Unique button ID */
  id: string;

  /** Text inside the link */
  name?: string;
  icon?: string;
  /** Link address */
  href?: string;
  /** Hover text */
  title?: string;

  /** Extra class to append to the tab */
  tabClass?: string;
  /** Extra class to append to the link */
  linkClass?: string;

  /** Name-value pairs of the attribute to set */
  attr?: { [prop: string]: string };

  onClick?: ($element: JQuery<HTMLElement>) => void;
}
