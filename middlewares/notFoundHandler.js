import NotFoundException from "../exceptions/NotFoundException.js";

export default function notFoundHandler(req, res, next) {
  next(
    new NotFoundException("요청한 API 경로를 찾을 수 없습니다.", "NOT_FOUND"),
  );
}
