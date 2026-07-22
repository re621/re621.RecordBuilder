export default class UtilID {
  private static uniqueIDs: Set<string> = new Set();

  /**
   * Creates a random string of letters, to be used as an ID.
   * @param length String length. Defaults to 8
   * @param unique If false, simply returns a randomized string
   */
  public static make (length = 8, unique = true): string {
    if (!unique) return getRandomString(length);

    let uniqueID: string;
    do {
      uniqueID = getRandomString(length);
    } while (UtilID.uniqueIDs.has(uniqueID));
    UtilID.uniqueIDs.add(uniqueID);
    return uniqueID;

    function getRandomString (length: number): string {
      let result = "";
      const chars
          = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",
        charLength = chars.length;
      for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * charLength));
      }
      return result;
    }
  }
}
