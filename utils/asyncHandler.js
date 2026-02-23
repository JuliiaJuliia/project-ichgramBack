// utils/asyncHandler.js
// Ловим все ошибки в async функциях и передаем их в next()
module.exports = fn => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
  