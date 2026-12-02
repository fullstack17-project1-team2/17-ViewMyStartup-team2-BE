import HttpException from "./HttpException.js";

export default class InternalServerException extends HttpException {
  constructor(
    message = "서버 내부 오류가 발생했습니다.",
    code = "INTERNAL_ERROR",
  ) {
    super(500, message, code);
  }
}
