# Swagger / OpenAPI

- 명세는 swagger.js와 각 routes/*.js의 @openapi JSDoc 주석으로 관리합니다.
- API 서버에 DB를 연결한 뒤 http://localhost:3000/api-docs 에서 확인합니다.
- DB 없이 문서만 확인하려면 npm run docs를 실행하고 http://localhost:3002/api-docs 를 엽니다.
- swagger-ui-express가 UI 리소스를 제공하므로 CDN 연결 없이 동작합니다.
- 명세 기준: VMS API 1.2.1.
