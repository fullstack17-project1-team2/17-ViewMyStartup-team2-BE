import HttpException from "./HttpException.js";

export default class BadGatewayException extends HttpException {
  constructor(
    message = "외부 서비스에서 정상적인 응답을 받지 못했습니다.",
    code = "BAD_GATEWAY",
  ) {
    super(502, message, code);
  }
}
