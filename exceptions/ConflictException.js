import HttpException from "./HttpException.js";

export default class ConflictException extends HttpException {
  constructor(
    message = "현재 데이터 상태와 충돌하는 요청입니다.",
    code = "CONFLICT",
  ) {
    super(409, message, code);
  }
}
