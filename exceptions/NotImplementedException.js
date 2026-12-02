import HttpException from "./HttpException.js";

export default class NotImplementedException extends HttpException {
  constructor(
    message = "아직 구현되지 않은 기능입니다.",
    code = "NOT_IMPLEMENTED",
  ) {
    super(501, message, code);
  }
}
