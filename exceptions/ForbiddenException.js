import HttpException from "./HttpException.js";

export default class ForbiddenException extends HttpException {
  constructor(message = "접근 권한이 없습니다.", code = "FORBIDDEN") {
    super(403, message, code);
  }
}
