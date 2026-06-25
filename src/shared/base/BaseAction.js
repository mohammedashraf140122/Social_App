/**
 * Action Design Pattern — كل action = use case واحد
 */
class BaseAction {
  async execute(_input, _context) {
    throw new Error(`${this.constructor.name}.execute() must be implemented`);
  }

  run(input, context = {}) {
    return this.execute(input, context);
  }
}

module.exports = BaseAction;
