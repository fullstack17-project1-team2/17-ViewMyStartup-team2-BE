// BigInt 데이터를 JSON 응답용 문자열로 변환
export default function serializeBigInt(data) {
  if (data === undefined) {
    return null;
  }

  return JSON.parse(
    JSON.stringify(data, (key, value) => {
      if (typeof value === "bigint") {
        return value.toString();
      }

      return value;
    }),
  );
}
