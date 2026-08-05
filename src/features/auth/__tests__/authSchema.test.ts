import { describe, it, expect } from "vitest";
import { registerSchema, loginSchema } from "../schemas/authSchema";

describe("registerSchema", () => {
  const validPassword = "Password1!";

  it("accepts valid input", () => {
    const result = registerSchema.safeParse({
      name: "John",
      email: "john@example.com",
      password: validPassword,
      confirmPassword: validPassword,
    });
    expect(result.success).toBe(true);
  });

  it("rejects short name", () => {
    const result = registerSchema.safeParse({
      name: "J",
      email: "john@example.com",
      password: validPassword,
      confirmPassword: validPassword,
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid email", () => {
    const result = registerSchema.safeParse({
      name: "John",
      email: "not-an-email",
      password: validPassword,
      confirmPassword: validPassword,
    });
    expect(result.success).toBe(false);
  });

  it("rejects short password", () => {
    const result = registerSchema.safeParse({
      name: "John",
      email: "john@example.com",
      password: "Ab1!",
      confirmPassword: "Ab1!",
    });
    expect(result.success).toBe(false);
  });

  it("rejects password without uppercase", () => {
    const result = registerSchema.safeParse({
      name: "John",
      email: "john@example.com",
      password: "lowercase1!",
      confirmPassword: "lowercase1!",
    });
    expect(result.success).toBe(false);
  });

  it("rejects password without lowercase", () => {
    const result = registerSchema.safeParse({
      name: "John",
      email: "john@example.com",
      password: "UPPERCASE1!",
      confirmPassword: "UPPERCASE1!",
    });
    expect(result.success).toBe(false);
  });

  it("rejects password without numbers", () => {
    const result = registerSchema.safeParse({
      name: "John",
      email: "john@example.com",
      password: "NoNumbers!!",
      confirmPassword: "NoNumbers!!",
    });
    expect(result.success).toBe(false);
  });

  it("rejects password without special character", () => {
    const result = registerSchema.safeParse({
      name: "John",
      email: "john@example.com",
      password: "NoSpecial1",
      confirmPassword: "NoSpecial1",
    });
    expect(result.success).toBe(false);
  });

  it("rejects overly long password", () => {
    const result = registerSchema.safeParse({
      name: "John",
      email: "john@example.com",
      password: "A".repeat(120) + "1!",
      confirmPassword: "A".repeat(120) + "1!",
    });
    expect(result.success).toBe(false);
  });

  it("rejects empty fields", () => {
    const result = registerSchema.safeParse({
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    });
    expect(result.success).toBe(false);
  });

  it("rejects mismatched passwords", () => {
    const result = registerSchema.safeParse({
      name: "John",
      email: "john@example.com",
      password: validPassword,
      confirmPassword: "Different1!",
    });
    expect(result.success).toBe(false);
  });

  it("rejects missing confirmPassword", () => {
    const result = registerSchema.safeParse({
      name: "John",
      email: "john@example.com",
      password: validPassword,
    });
    expect(result.success).toBe(false);
  });

  it("accepts password with all special characters", () => {
    const result = registerSchema.safeParse({
      name: "John",
      email: "john@example.com",
      password: "Test@123$",
      confirmPassword: "Test@123$",
    });
    expect(result.success).toBe(true);
  });
});

describe("loginSchema", () => {
  it("accepts valid input", () => {
    const result = loginSchema.safeParse({
      email: "john@example.com",
      password: "password123",
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid email", () => {
    const result = loginSchema.safeParse({
      email: "bad-email",
      password: "password123",
    });
    expect(result.success).toBe(false);
  });

  it("rejects empty password", () => {
    const result = loginSchema.safeParse({
      email: "john@example.com",
      password: "",
    });
    expect(result.success).toBe(false);
  });
});
