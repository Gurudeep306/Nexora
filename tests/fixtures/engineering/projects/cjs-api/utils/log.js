module.exports = function log(...parts) {
  console.log(new Date().toISOString(), ...parts)
}
