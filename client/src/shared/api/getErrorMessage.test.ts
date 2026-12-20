import { getErrorMessage } from "./getErrorMessage";

describe("getErrorMessage", () => {
  it("takes the first express-validator message", () => {
    const err = { status: 400, data: [{ msg: "Пароль слишком короткий" }, { msg: "second" }] };
    expect(getErrorMessage(err)).toBe("Пароль слишком короткий");
  });

  it("takes { message } from the body", () => {
    expect(getErrorMessage({ status: 403, data: { message: "Неверный пароль" } })).toBe(
      "Неверный пароль"
    );
  });

  it("falls back to the status code", () => {
    expect(getErrorMessage({ status: 500, data: "<html>Internal</html>" })).toBe(
      "Ошибка сервера (500)"
    );
  });

  it("returns a generic message for network errors and unknown values", () => {
    expect(getErrorMessage({ data: "Network Error" })).toBe("Что-то пошло не так");
    expect(getErrorMessage(new Error("boom"))).toBe("Что-то пошло не так");
    expect(getErrorMessage(undefined)).toBe("Что-то пошло не так");
  });
});
