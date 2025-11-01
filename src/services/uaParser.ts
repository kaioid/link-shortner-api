import UAParser from "ua-parser-js";

export function parseUA(uaString: string) {
  const parser = new UAParser(uaString);
  const result = parser.getResult();
  return {
    browser: result.browser,
    os: result.os,
    device: result.device
  };
}
