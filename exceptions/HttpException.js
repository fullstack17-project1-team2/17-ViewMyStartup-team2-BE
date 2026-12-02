export default class HttpException extends Error {
  constructor(statusCode, message, code = "INTERNAL_ERROR") {
    super(message);

    this.statusCode = statusCode;
    this.code = code;
    this.name = this.constructor.name;
  }
}
