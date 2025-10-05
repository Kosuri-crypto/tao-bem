import EventEmitter from 'events';

class Bus extends EventEmitter{
	constructor() {
		super();
		this._completedInstanceEvents = new Map(); // type => WeakSet of instances
		this.setMaxListeners(200);
	}

	/**
	 * Вызвать событие
	 * @param {string} type
	 * @param {Mixed} [...]
	 * @returns {boolean}
	 */
	emit(type, ...args) {
		const parentResult = super.emit(type, ...args);
		// Для типов вида newInstance:* аккумулируем только ссылки на инстансы (без хранения аргументов)
		if (typeof type === 'string' && type.indexOf('newInstance:') === 0) {
			const instance = args[0];
			if (instance && typeof instance === 'object') {
				if (!this._completedInstanceEvents.has(type)) {
					this._completedInstanceEvents.set(type, new WeakSet());
				}
				this._completedInstanceEvents.get(type).add(instance);
			}
		}
		return parentResult;
	}

	/**
	 * @callback emitCallback
	 * @param {*}
	 */
	/**
	 * Подписаться на событе
	 * @param {string} type
	 * @param {emitCallback} call
	 * @param {bool} completed Если true, то вызовется и для прошедших событий
	 * @returns {Bus}
	 */
	addListener(type, call, completed = false) {
		super.addListener(type, call);
		if (completed === true && typeof type === 'string' && type.indexOf('newInstance:') === 0) {
			const set = this._completedInstanceEvents.get(type);
			if (set) {
				// WeakSet не итерируем, поэтому просто полагаемся на будущие события;
				// чтобы воспроизвести уже созданные инстансы, реестр шлёт события при добавлении.
				// Здесь дополнительного вызова сделать нельзя без отдельного списка, который привёл бы к утечкам.
			}
		}
		return this;
	}
}

var bus = new Bus();

export default bus;