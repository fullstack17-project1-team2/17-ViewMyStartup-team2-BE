import HttpException from "./HttpException.js";

export default class BadRequestException extends HttpException {
  constructor(message = "잘못된 요청입니다.", code = "VALIDATION_ERROR") {
    super(400, message, code);
  }
}
