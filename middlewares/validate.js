import { create } from "superstruct";

export default function validate(struct, source = "body") {
  return function (req, res, next) {
    try {
      // 1. 요청 데이터 변환 및 검증
      const validatedData = create(req[source], struct);

      // 2. 검증된 데이터를 별도 객체에 저장
      req.validated ??= {};

      req.validated[source] = validatedData;

      // 3. 다음 미들웨어 또는 Controller 실행
      next();
    } catch (error) {
      // 4. 에러 처리 미들웨어로 전달
      next(error);
    }
  };
}
