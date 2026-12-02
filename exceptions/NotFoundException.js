import HttpException from "./HttpException.js";

export default class NotFoundException extends HttpException {
  constructor(
    message = "요청한 데이터를 찾을 수 없습니다.",
    code = "NOT_FOUND",
  ) {
    super(404, message, code);
  }
}
