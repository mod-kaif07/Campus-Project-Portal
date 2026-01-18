class ErrorHandler extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
  }
}

const errorMiddleware = (err, req, res, next) => {
  console.log("=== ERROR CAUGHT IN MIDDLEWARE ===");
  console.log("Error Name:", err.name);
  console.log("Error Message:", err.message);
  console.log("Error Stack:", err.stack);
  console.log("Error Object:", err);
  console.log("===================================");
  
  err.statusCode = err.statusCode || 500;
  err.message = err.message || "Internal Server Error";

  // Mongo duplicate key
  if (err.code === 11000) {
    err = new ErrorHandler(
      `Duplicate ${Object.keys(err.keyValue)} entered`,
      400
    );
  }

  if (err.name === "jsonWebTokenError") {
    const message = `Json Web Token is Invalid, Try Again`;
    err = new ErrorHandler(message, 400);
  }

  if (err.name === "TokenExpiredError") {
    const message = `Json Web Token is Expired, Try Again`;
    err = new ErrorHandler(message, 400);
  }
  if (err.name === "CastError") {
    const message = `Resource not found. Invalid: ${err.path}`;
    err = new ErrorHandler(message, 400);
  }

  const errormessage =
    err.errors && Object.keys(err.errors).length > 0
      ? Object.values(err.errors)
          .map((values) => values.message)
          .join(", ")
      : err.message;

  return res.status(err.statusCode).json({
    success: false,
    message: errormessage,
    stack: process.env.NODE_ENV === "development" ? err.stack : undefined,
  });
};

export { ErrorHandler, errorMiddleware };
