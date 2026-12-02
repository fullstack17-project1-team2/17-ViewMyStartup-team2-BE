import HttpException from "./HttpException.js";

export default class TooManyRequestsException extends HttpException {
  constructor(
    message = "요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.",
    code = "RATE_LIMITED",
  ) {
    super(429, message, code);
  }
}
