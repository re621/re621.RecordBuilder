export class UtilEvents {

  /**
     * Execute all handlers for the specified module event
     * @param name Event selector
     * @param data Event data
     */
  public static trigger(name: string, data?: any): void {
    $(document).trigger(name, data);
  }

}
