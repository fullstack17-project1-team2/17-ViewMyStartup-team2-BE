import HttpException from "./HttpException.js";

export default class GatewayTimeoutException extends HttpException {
  constructor(
    message = "외부 서비스 응답 시간이 초과되었습니다.",
    code = "GATEWAY_TIMEOUT",
  ) {
    super(504, message, code);
  }
}
