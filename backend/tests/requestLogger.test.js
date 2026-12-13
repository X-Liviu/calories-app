const { requestLogger } = require("../utils/middleware");

describe("requestLogger", () => {
  const nodeEnv = process.env.NODE_ENV;
  afterEach(() => {
    process.env.NODE_ENV = nodeEnv;
    jest.restoreAllMocks();
  });

  test("hides every password field of the body, the profile ones too", () => {
    // En los tests el logger no escribe nada: se simula otro entorno.
    process.env.NODE_ENV = "development";
    const log = jest.spyOn(console, "log").mockImplementation(() => {});
    const next = jest.fn();
    const body = {
      name: "Ana",
      password: "Secret123!",
      currentPassword: "Secret123!",
      newPassword: "Newpass123!",
      newPasswordRepeated: "Newpass123!",
    };

    requestLogger({ method: "PUT", path: "/", body }, {}, next);

    const logged = log.mock.calls.find(([label]) => label === "Body:  ")[1];
    expect(logged).toEqual({
      name: "Ana",
      password: "***",
      currentPassword: "***",
      newPassword: "***",
      newPasswordRepeated: "***",
    });
    // El cuerpo de la petición no cambia: solo la copia que se escribe.
    expect(body.newPassword).toBe("Newpass123!");
    expect(next).toHaveBeenCalled();
  });
});
