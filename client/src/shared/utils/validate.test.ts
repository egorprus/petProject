import { email, minLength, required } from "./validate";

describe("required", () => {
  it("fails on empty string", () => {
    expect(required("")).toBe("Required");
  });

  it("passes on any value", () => {
    expect(required("a")).toBeUndefined();
  });
});

describe("minLength", () => {
  const min3 = minLength(3);

  it("fails when shorter than min", () => {
    expect(min3("ab")).toBe("min length is 3");
  });

  it("passes on exactly min and longer", () => {
    expect(min3("abc")).toBeUndefined();
    expect(min3("abcd")).toBeUndefined();
  });
});

describe("email", () => {
  it("is optional: empty value passes", () => {
    expect(email("")).toBeUndefined();
  });

  it.each(["user@mail.com", "bass@mail.com", "s.s@sub.domain.org"])("accepts %s", (value) => {
    expect(email(value)).toBeUndefined();
  });

  it.each([
    "plainaddress",
    "no-at.com",
    "user@nodot",
    "user name@mail.com",
    "user@@mail.com",
  ])("rejects %s", (value) => {
    expect(email(value)).toBe("invalid email");
  });
});
