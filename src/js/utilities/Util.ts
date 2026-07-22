// import Debug from "../models/Debug";
import { UtilDOM } from "./UtilDOM";
import { UtilEvents } from "./UtilEvents";
import UtilID from "./UtilID";

/**
 * Common utilities used in other modules
 */
export default class Util {
  public static DOM = UtilDOM;
  public static Events = UtilEvents;
  public static ID = UtilID;

  /**
   * Returns a promise that is fulfilled after the specified time period elapses
   * @param time Time period, in milliseconds
   */
  public static async sleep (time: number): Promise<void> {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve();
      }, time);
    });
  }
}
