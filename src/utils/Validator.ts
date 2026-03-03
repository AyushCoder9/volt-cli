export class Validator {
  
  static isNonEmpty(value: string, fieldName = "Value"): void {
    if (!value || value.trim().length === 0) {
      throw new Error(`${fieldName} cannot be empty.`);
    }
  }
  
  static isValidGithubUsername(username: string): void {
    const regex = /^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/;
    if (!regex.test(username)) {
      throw new Error(
        `"${username}" is not a valid GitHub username. Must be alphanumeric (hyphens allowed, no leading/trailing).`
      );
    }
  }
  
  static isValidDate(dateStr: string): void {
    const regex = /^\d{4}-\d{2}-\d{2}$/;
    if (!regex.test(dateStr)) {
      throw new Error(`"${dateStr}" is not a valid date. Use format: YYYY-MM-DD`);
    }
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) {
      throw new Error(`"${dateStr}" is not a real date.`);
    }
  }
  
  static isSafeMathExpression(expr: string): void {
    const forbidden = /[a-zA-Z_$]/;
    const safe = /^[\d\s\+\-\*\/\(\)\.\^%,]+$/;
    if (!safe.test(expr) && forbidden.test(expr)) {
      const allowedFunctions =
        /^[\d\s\+\-\*\/\(\)\.\^%,sqrt|sin|cos|tan|log|exp|abs|ceil|floor|round|pi|e|min|max|pow]+$/;
      if (!allowedFunctions.test(expr.replace(/\s/g, ""))) {
        throw new Error(`Expression contains unsupported characters: "${expr}"`);
      }
    }
  }
  
  static isValidHashAlgo(algo: string): void {
    const supported = ["md5", "sha1", "sha256", "sha512"];
    if (!supported.includes(algo.toLowerCase())) {
      throw new Error(
        `Unsupported hash algorithm "${algo}". Choose from: ${supported.join(", ")}`
      );
    }
  }
  
  static isValidCityName(city: string): void {
    if (city.trim().length < 2) {
      throw new Error(`City name "${city}" is too short. Please enter a valid city name.`);
    }
    if (city.trim().length > 100) {
      throw new Error(`City name "${city}" is too long.`);
    }
  }
  
  static isValidName(name: string): void {
    if (name.trim().length < 1) {
      throw new Error("Name cannot be empty.");
    }
    if (name.trim().length > 50) {
      throw new Error("Name is too long (max 50 characters).");
    }
  }
  
  static isValidTimezone(tz: string): boolean {
    try {
      Intl.DateTimeFormat(undefined, { timeZone: tz });
      return true;
    } catch {
      return false;
    }
  }
}
