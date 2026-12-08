// \0rolldown/runtime.js
var e = (e, t) => () => (t || (e((t = { exports: {} }).exports, t, t.exports), e = null), t.exports), t = 1e3, n = 1001, r = 1002, i = 1006, a = 1008, o = 1009, s = 1015, c = 1023, l = 2300, u = 2301, d = 2302, f = 2303, p = 2400, m = 2401, h = 2402, g = "srgb", _ = "srgb-linear", v = "linear", y = "srgb", b = 7680, x = 35044, S = 2e3;
function C(e) {
	for (let t = e.length - 1; t >= 0; --t) if (e[t] >= 65535) return !0;
	return !1;
}
function w(e) {
	return ArrayBuffer.isView(e) && !(e instanceof DataView);
}
function T(e) {
	return document.createElementNS("http://www.w3.org/1999/xhtml", e);
}
var E = {};
function D(e) {
	let t = e[0];
	if (typeof t == "string" && t.startsWith("TSL:")) {
		let t = e[1];
		t && t.isStackTrace ? e[0] += " " + t.getLocation() : e[1] = "Stack trace not available. Enable \"THREE.Node.captureStackTrace\" to capture stack traces.";
	}
	return e;
}
function O(...e) {
	e = D(e);
	let t = "THREE." + e.shift();
	{
		let n = e[0];
		n && n.isStackTrace ? console.warn(n.getError(t)) : console.warn(t, ...e);
	}
}
function k(...e) {
	e = D(e);
	let t = "THREE." + e.shift();
	{
		let n = e[0];
		n && n.isStackTrace ? console.error(n.getError(t)) : console.error(t, ...e);
	}
}
function A(...e) {
	let t = e.join(" ");
	t in E || (E[t] = !0, O(...e));
}
var j = class {
	addEventListener(e, t) {
		this._listeners === void 0 && (this._listeners = {});
		let n = this._listeners;
		n[e] === void 0 && (n[e] = []), n[e].indexOf(t) === -1 && n[e].push(t);
	}
	hasEventListener(e, t) {
		let n = this._listeners;
		return n !== void 0 && n[e] !== void 0 && n[e].indexOf(t) !== -1;
	}
	removeEventListener(e, t) {
		let n = this._listeners;
		if (n === void 0) return;
		let r = n[e];
		if (r !== void 0) {
			let e = r.indexOf(t);
			e !== -1 && r.splice(e, 1);
		}
	}
	dispatchEvent(e) {
		let t = this._listeners;
		if (t === void 0) return;
		let n = t[e.type];
		if (n !== void 0) {
			e.target = this;
			let t = n.slice(0);
			for (let n = 0, r = t.length; n < r; n++) t[n].call(this, e);
			e.target = null;
		}
	}
}, M = /* @__PURE__ */ "00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff".split("."), ee = 1234567, N = Math.PI / 180, te = 180 / Math.PI;
function P() {
	let e = Math.random() * 4294967295 | 0, t = Math.random() * 4294967295 | 0, n = Math.random() * 4294967295 | 0, r = Math.random() * 4294967295 | 0;
	return (M[e & 255] + M[e >> 8 & 255] + M[e >> 16 & 255] + M[e >> 24 & 255] + "-" + M[t & 255] + M[t >> 8 & 255] + "-" + M[t >> 16 & 15 | 64] + M[t >> 24 & 255] + "-" + M[n & 63 | 128] + M[n >> 8 & 255] + "-" + M[n >> 16 & 255] + M[n >> 24 & 255] + M[r & 255] + M[r >> 8 & 255] + M[r >> 16 & 255] + M[r >> 24 & 255]).toLowerCase();
}
function F(e, t, n) {
	return Math.max(t, Math.min(n, e));
}
function ne(e, t) {
	return (e % t + t) % t;
}
function re(e, t, n, r, i) {
	return r + (e - t) * (i - r) / (n - t);
}
function ie(e, t, n) {
	return e === t ? 0 : (n - e) / (t - e);
}
function I(e, t, n) {
	return (1 - n) * e + n * t;
}
function ae(e, t, n, r) {
	return I(e, t, 1 - Math.exp(-n * r));
}
function oe(e, t = 1) {
	return t - Math.abs(ne(e, t * 2) - t);
}
function se(e, t, n) {
	return e <= t ? 0 : e >= n ? 1 : (e = (e - t) / (n - t), e * e * (3 - 2 * e));
}
function ce(e, t, n) {
	return e <= t ? 0 : e >= n ? 1 : (e = (e - t) / (n - t), e * e * e * (e * (e * 6 - 15) + 10));
}
function le(e, t) {
	return e + Math.floor(Math.random() * (t - e + 1));
}
function ue(e, t) {
	return e + Math.random() * (t - e);
}
function de(e) {
	return e * (.5 - Math.random());
}
function fe(e) {
	e !== void 0 && (ee = e);
	let t = ee += 1831565813;
	return t = Math.imul(t ^ t >>> 15, t | 1), t ^= t + Math.imul(t ^ t >>> 7, t | 61), ((t ^ t >>> 14) >>> 0) / 4294967296;
}
function pe(e) {
	return e * N;
}
function me(e) {
	return e * te;
}
function he(e) {
	return e > 0 && Number.isInteger(e) && 2 ** Math.round(Math.log2(e)) === e;
}
function ge(e) {
	return 2 ** Math.ceil(Math.log(e) / Math.LN2);
}
function _e(e) {
	return 2 ** Math.floor(Math.log(e) / Math.LN2);
}
function ve(e, t, n, r, i) {
	let a = Math.cos, o = Math.sin, s = a(n / 2), c = o(n / 2), l = a((t + r) / 2), u = o((t + r) / 2), d = a((t - r) / 2), f = o((t - r) / 2), p = a((r - t) / 2), m = o((r - t) / 2);
	switch (i) {
		case "XYX":
			e.set(s * u, c * d, c * f, s * l);
			break;
		case "YZY":
			e.set(c * f, s * u, c * d, s * l);
			break;
		case "ZXZ":
			e.set(c * d, c * f, s * u, s * l);
			break;
		case "XZX":
			e.set(s * u, c * m, c * p, s * l);
			break;
		case "YXY":
			e.set(c * p, s * u, c * m, s * l);
			break;
		case "ZYZ":
			e.set(c * m, c * p, s * u, s * l);
			break;
		default: O("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: " + i);
	}
}
function ye(e) {
	switch (e.constructor) {
		case Uint32Array: return 4294967295;
		case Uint16Array: return 65535;
		case Uint8Array:
		case Uint8ClampedArray: return 255;
		case Int32Array: return 2147483647;
		case Int16Array: return 32767;
		case Int8Array: return 127;
		default: return;
	}
}
function be(e, t) {
	if (t.constructor === Float32Array) return e;
	let n = ye(t);
	if (n === void 0) throw Error("THREE.MathUtils: Invalid component type.");
	return Math.max(e / n, -1);
}
function xe(e, t) {
	if (t.constructor === Float32Array) return e;
	let n = ye(t);
	if (n === void 0) throw Error("THREE.MathUtils: Invalid component type.");
	return Math.round(e * n);
}
var Se = {
	DEG2RAD: N,
	RAD2DEG: te,
	generateUUID: P,
	clamp: F,
	euclideanModulo: ne,
	mapLinear: re,
	inverseLerp: ie,
	lerp: I,
	damp: ae,
	pingpong: oe,
	smoothstep: se,
	smootherstep: ce,
	randInt: le,
	randFloat: ue,
	randFloatSpread: de,
	seededRandom: fe,
	degToRad: pe,
	radToDeg: me,
	isPowerOfTwo: he,
	ceilPowerOfTwo: ge,
	floorPowerOfTwo: _e,
	setQuaternionFromProperEuler: ve,
	normalize: xe,
	denormalize: be
}, Ce = class {
	static {
		this.prototype.isVector2 = !0;
	}
	constructor(e = 0, t = 0) {
		this.x = e, this.y = t;
	}
	get width() {
		return this.x;
	}
	set width(e) {
		this.x = e;
	}
	get height() {
		return this.y;
	}
	set height(e) {
		this.y = e;
	}
	set(e, t) {
		return this.x = e, this.y = t, this;
	}
	setScalar(e) {
		return this.x = e, this.y = e, this;
	}
	setX(e) {
		return this.x = e, this;
	}
	setY(e) {
		return this.y = e, this;
	}
	setComponent(e, t) {
		switch (e) {
			case 0:
				this.x = t;
				break;
			case 1:
				this.y = t;
				break;
			default: throw Error("THREE.Vector2: index is out of range: " + e);
		}
		return this;
	}
	getComponent(e) {
		switch (e) {
			case 0: return this.x;
			case 1: return this.y;
			default: throw Error("THREE.Vector2: index is out of range: " + e);
		}
	}
	clone() {
		return new this.constructor(this.x, this.y);
	}
	copy(e) {
		return this.x = e.x, this.y = e.y, this;
	}
	add(e) {
		return this.x += e.x, this.y += e.y, this;
	}
	addScalar(e) {
		return this.x += e, this.y += e, this;
	}
	addVectors(e, t) {
		return this.x = e.x + t.x, this.y = e.y + t.y, this;
	}
	addScaledVector(e, t) {
		return this.x += e.x * t, this.y += e.y * t, this;
	}
	sub(e) {
		return this.x -= e.x, this.y -= e.y, this;
	}
	subScalar(e) {
		return this.x -= e, this.y -= e, this;
	}
	subVectors(e, t) {
		return this.x = e.x - t.x, this.y = e.y - t.y, this;
	}
	multiply(e) {
		return this.x *= e.x, this.y *= e.y, this;
	}
	multiplyScalar(e) {
		return this.x *= e, this.y *= e, this;
	}
	divide(e) {
		return this.x /= e.x, this.y /= e.y, this;
	}
	divideScalar(e) {
		return this.multiplyScalar(1 / e);
	}
	applyMatrix3(e) {
		let t = this.x, n = this.y, r = e.elements;
		return this.x = r[0] * t + r[3] * n + r[6], this.y = r[1] * t + r[4] * n + r[7], this;
	}
	min(e) {
		return this.x = Math.min(this.x, e.x), this.y = Math.min(this.y, e.y), this;
	}
	max(e) {
		return this.x = Math.max(this.x, e.x), this.y = Math.max(this.y, e.y), this;
	}
	clamp(e, t) {
		return this.x = F(this.x, e.x, t.x), this.y = F(this.y, e.y, t.y), this;
	}
	clampScalar(e, t) {
		return this.x = F(this.x, e, t), this.y = F(this.y, e, t), this;
	}
	clampLength(e, t) {
		let n = this.length();
		return this.divideScalar(n || 1).multiplyScalar(F(n, e, t));
	}
	floor() {
		return this.x = Math.floor(this.x), this.y = Math.floor(this.y), this;
	}
	ceil() {
		return this.x = Math.ceil(this.x), this.y = Math.ceil(this.y), this;
	}
	round() {
		return this.x = Math.round(this.x), this.y = Math.round(this.y), this;
	}
	roundToZero() {
		return this.x = Math.trunc(this.x), this.y = Math.trunc(this.y), this;
	}
	negate() {
		return this.x = -this.x, this.y = -this.y, this;
	}
	dot(e) {
		return this.x * e.x + this.y * e.y;
	}
	cross(e) {
		return this.x * e.y - this.y * e.x;
	}
	lengthSq() {
		return this.x * this.x + this.y * this.y;
	}
	length() {
		return Math.sqrt(this.x * this.x + this.y * this.y);
	}
	manhattanLength() {
		return Math.abs(this.x) + Math.abs(this.y);
	}
	normalize() {
		return this.divideScalar(this.length() || 1);
	}
	angle() {
		return Math.atan2(-this.y, -this.x) + Math.PI;
	}
	angleTo(e) {
		let t = Math.sqrt(this.lengthSq() * e.lengthSq());
		if (t === 0) return Math.PI / 2;
		let n = this.dot(e) / t;
		return Math.acos(F(n, -1, 1));
	}
	distanceTo(e) {
		return Math.sqrt(this.distanceToSquared(e));
	}
	distanceToSquared(e) {
		let t = this.x - e.x, n = this.y - e.y;
		return t * t + n * n;
	}
	manhattanDistanceTo(e) {
		return Math.abs(this.x - e.x) + Math.abs(this.y - e.y);
	}
	setLength(e) {
		return this.normalize().multiplyScalar(e);
	}
	lerp(e, t) {
		return this.x += (e.x - this.x) * t, this.y += (e.y - this.y) * t, this;
	}
	lerpVectors(e, t, n) {
		return this.x = e.x + (t.x - e.x) * n, this.y = e.y + (t.y - e.y) * n, this;
	}
	equals(e) {
		return e.x === this.x && e.y === this.y;
	}
	fromArray(e, t = 0) {
		return this.x = e[t], this.y = e[t + 1], this;
	}
	toArray(e = [], t = 0) {
		return e[t] = this.x, e[t + 1] = this.y, e;
	}
	fromBufferAttribute(e, t) {
		return this.x = e.getX(t), this.y = e.getY(t), this;
	}
	rotateAround(e, t) {
		let n = Math.cos(t), r = Math.sin(t), i = this.x - e.x, a = this.y - e.y;
		return this.x = i * n - a * r + e.x, this.y = i * r + a * n + e.y, this;
	}
	random() {
		return this.x = Math.random(), this.y = Math.random(), this;
	}
	*[Symbol.iterator]() {
		yield this.x, yield this.y;
	}
}, we = class {
	constructor(e = 0, t = 0, n = 0, r = 1) {
		this.isQuaternion = !0, this._x = e, this._y = t, this._z = n, this._w = r;
	}
	static slerpFlat(e, t, n, r, i, a, o) {
		let s = n[r + 0], c = n[r + 1], l = n[r + 2], u = n[r + 3], d = i[a + 0], f = i[a + 1], p = i[a + 2], m = i[a + 3];
		if (u !== m || s !== d || c !== f || l !== p) {
			let e = s * d + c * f + l * p + u * m;
			e < 0 && (d = -d, f = -f, p = -p, m = -m, e = -e);
			let t = 1 - o;
			if (e < .9995) {
				let n = Math.acos(e), r = Math.sin(n);
				t = Math.sin(t * n) / r, o = Math.sin(o * n) / r, s = s * t + d * o, c = c * t + f * o, l = l * t + p * o, u = u * t + m * o;
			} else {
				s = s * t + d * o, c = c * t + f * o, l = l * t + p * o, u = u * t + m * o;
				let e = 1 / Math.sqrt(s * s + c * c + l * l + u * u);
				s *= e, c *= e, l *= e, u *= e;
			}
		}
		e[t] = s, e[t + 1] = c, e[t + 2] = l, e[t + 3] = u;
	}
	static multiplyQuaternionsFlat(e, t, n, r, i, a) {
		let o = n[r], s = n[r + 1], c = n[r + 2], l = n[r + 3], u = i[a], d = i[a + 1], f = i[a + 2], p = i[a + 3];
		return e[t] = o * p + l * u + s * f - c * d, e[t + 1] = s * p + l * d + c * u - o * f, e[t + 2] = c * p + l * f + o * d - s * u, e[t + 3] = l * p - o * u - s * d - c * f, e;
	}
	get x() {
		return this._x;
	}
	set x(e) {
		this._x = e, this._onChangeCallback();
	}
	get y() {
		return this._y;
	}
	set y(e) {
		this._y = e, this._onChangeCallback();
	}
	get z() {
		return this._z;
	}
	set z(e) {
		this._z = e, this._onChangeCallback();
	}
	get w() {
		return this._w;
	}
	set w(e) {
		this._w = e, this._onChangeCallback();
	}
	set(e, t, n, r) {
		return this._x = e, this._y = t, this._z = n, this._w = r, this._onChangeCallback(), this;
	}
	clone() {
		return new this.constructor(this._x, this._y, this._z, this._w);
	}
	copy(e) {
		return this._x = e.x, this._y = e.y, this._z = e.z, this._w = e.w, this._onChangeCallback(), this;
	}
	setFromEuler(e, t = !0) {
		let n = e._x, r = e._y, i = e._z, a = e._order, o = Math.cos, s = Math.sin, c = o(n / 2), l = o(r / 2), u = o(i / 2), d = s(n / 2), f = s(r / 2), p = s(i / 2);
		switch (a) {
			case "XYZ":
				this._x = d * l * u + c * f * p, this._y = c * f * u - d * l * p, this._z = c * l * p + d * f * u, this._w = c * l * u - d * f * p;
				break;
			case "YXZ":
				this._x = d * l * u + c * f * p, this._y = c * f * u - d * l * p, this._z = c * l * p - d * f * u, this._w = c * l * u + d * f * p;
				break;
			case "ZXY":
				this._x = d * l * u - c * f * p, this._y = c * f * u + d * l * p, this._z = c * l * p + d * f * u, this._w = c * l * u - d * f * p;
				break;
			case "ZYX":
				this._x = d * l * u - c * f * p, this._y = c * f * u + d * l * p, this._z = c * l * p - d * f * u, this._w = c * l * u + d * f * p;
				break;
			case "YZX":
				this._x = d * l * u + c * f * p, this._y = c * f * u + d * l * p, this._z = c * l * p - d * f * u, this._w = c * l * u - d * f * p;
				break;
			case "XZY":
				this._x = d * l * u - c * f * p, this._y = c * f * u - d * l * p, this._z = c * l * p + d * f * u, this._w = c * l * u + d * f * p;
				break;
			default: O("Quaternion: .setFromEuler() encountered an unknown order: " + a);
		}
		return t === !0 && this._onChangeCallback(), this;
	}
	setFromAxisAngle(e, t) {
		let n = t / 2, r = Math.sin(n);
		return this._x = e.x * r, this._y = e.y * r, this._z = e.z * r, this._w = Math.cos(n), this._onChangeCallback(), this;
	}
	setFromRotationMatrix(e) {
		let t = e.elements, n = t[0], r = t[4], i = t[8], a = t[1], o = t[5], s = t[9], c = t[2], l = t[6], u = t[10], d = n + o + u;
		if (d > 0) {
			let e = .5 / Math.sqrt(d + 1);
			this._w = .25 / e, this._x = (l - s) * e, this._y = (i - c) * e, this._z = (a - r) * e;
		} else if (n > o && n > u) {
			let e = 2 * Math.sqrt(1 + n - o - u);
			this._w = (l - s) / e, this._x = .25 * e, this._y = (r + a) / e, this._z = (i + c) / e;
		} else if (o > u) {
			let e = 2 * Math.sqrt(1 + o - n - u);
			this._w = (i - c) / e, this._x = (r + a) / e, this._y = .25 * e, this._z = (s + l) / e;
		} else {
			let e = 2 * Math.sqrt(1 + u - n - o);
			this._w = (a - r) / e, this._x = (i + c) / e, this._y = (s + l) / e, this._z = .25 * e;
		}
		return this._onChangeCallback(), this;
	}
	setFromUnitVectors(e, t) {
		let n = e.dot(t) + 1;
		return n < 1e-8 ? (n = 0, Math.abs(e.x) > Math.abs(e.z) ? (this._x = -e.y, this._y = e.x, this._z = 0, this._w = n) : (this._x = 0, this._y = -e.z, this._z = e.y, this._w = n)) : (this._x = e.y * t.z - e.z * t.y, this._y = e.z * t.x - e.x * t.z, this._z = e.x * t.y - e.y * t.x, this._w = n), this.normalize();
	}
	angleTo(e) {
		return 2 * Math.acos(Math.abs(F(this.dot(e), -1, 1)));
	}
	rotateTowards(e, t) {
		let n = this.angleTo(e);
		if (n === 0) return this;
		let r = Math.min(1, t / n);
		return this.slerp(e, r), this;
	}
	identity() {
		return this.set(0, 0, 0, 1);
	}
	invert() {
		return this.conjugate();
	}
	conjugate() {
		return this._x *= -1, this._y *= -1, this._z *= -1, this._onChangeCallback(), this;
	}
	dot(e) {
		return this._x * e._x + this._y * e._y + this._z * e._z + this._w * e._w;
	}
	lengthSq() {
		return this._x * this._x + this._y * this._y + this._z * this._z + this._w * this._w;
	}
	length() {
		return Math.sqrt(this._x * this._x + this._y * this._y + this._z * this._z + this._w * this._w);
	}
	normalize() {
		let e = this.length();
		return e === 0 ? (this._x = 0, this._y = 0, this._z = 0, this._w = 1) : (e = 1 / e, this._x *= e, this._y *= e, this._z *= e, this._w *= e), this._onChangeCallback(), this;
	}
	multiply(e) {
		return this.multiplyQuaternions(this, e);
	}
	premultiply(e) {
		return this.multiplyQuaternions(e, this);
	}
	multiplyQuaternions(e, t) {
		let n = e._x, r = e._y, i = e._z, a = e._w, o = t._x, s = t._y, c = t._z, l = t._w;
		return this._x = n * l + a * o + r * c - i * s, this._y = r * l + a * s + i * o - n * c, this._z = i * l + a * c + n * s - r * o, this._w = a * l - n * o - r * s - i * c, this._onChangeCallback(), this;
	}
	slerp(e, t) {
		let n = e._x, r = e._y, i = e._z, a = e._w, o = this.dot(e);
		o < 0 && (n = -n, r = -r, i = -i, a = -a, o = -o);
		let s = 1 - t;
		if (o < .9995) {
			let e = Math.acos(o), c = Math.sin(e);
			s = Math.sin(s * e) / c, t = Math.sin(t * e) / c, this._x = this._x * s + n * t, this._y = this._y * s + r * t, this._z = this._z * s + i * t, this._w = this._w * s + a * t, this._onChangeCallback();
		} else this._x = this._x * s + n * t, this._y = this._y * s + r * t, this._z = this._z * s + i * t, this._w = this._w * s + a * t, this.normalize();
		return this;
	}
	slerpQuaternions(e, t, n) {
		return this.copy(e).slerp(t, n);
	}
	random() {
		let e = 2 * Math.PI * Math.random(), t = 2 * Math.PI * Math.random(), n = Math.random(), r = Math.sqrt(1 - n), i = Math.sqrt(n);
		return this.set(r * Math.sin(e), r * Math.cos(e), i * Math.sin(t), i * Math.cos(t));
	}
	equals(e) {
		return e._x === this._x && e._y === this._y && e._z === this._z && e._w === this._w;
	}
	fromArray(e, t = 0) {
		return this._x = e[t], this._y = e[t + 1], this._z = e[t + 2], this._w = e[t + 3], this._onChangeCallback(), this;
	}
	toArray(e = [], t = 0) {
		return e[t] = this._x, e[t + 1] = this._y, e[t + 2] = this._z, e[t + 3] = this._w, e;
	}
	fromBufferAttribute(e, t) {
		return this._x = e.getX(t), this._y = e.getY(t), this._z = e.getZ(t), this._w = e.getW(t), this._onChangeCallback(), this;
	}
	toJSON() {
		return this.toArray();
	}
	_onChange(e) {
		return this._onChangeCallback = e, this;
	}
	_onChangeCallback() {}
	*[Symbol.iterator]() {
		yield this._x, yield this._y, yield this._z, yield this._w;
	}
}, L = class {
	static {
		this.prototype.isVector3 = !0;
	}
	constructor(e = 0, t = 0, n = 0) {
		this.x = e, this.y = t, this.z = n;
	}
	set(e, t, n) {
		return n === void 0 && (n = this.z), this.x = e, this.y = t, this.z = n, this;
	}
	setScalar(e) {
		return this.x = e, this.y = e, this.z = e, this;
	}
	setX(e) {
		return this.x = e, this;
	}
	setY(e) {
		return this.y = e, this;
	}
	setZ(e) {
		return this.z = e, this;
	}
	setComponent(e, t) {
		switch (e) {
			case 0:
				this.x = t;
				break;
			case 1:
				this.y = t;
				break;
			case 2:
				this.z = t;
				break;
			default: throw Error("THREE.Vector3: index is out of range: " + e);
		}
		return this;
	}
	getComponent(e) {
		switch (e) {
			case 0: return this.x;
			case 1: return this.y;
			case 2: return this.z;
			default: throw Error("THREE.Vector3: index is out of range: " + e);
		}
	}
	clone() {
		return new this.constructor(this.x, this.y, this.z);
	}
	copy(e) {
		return this.x = e.x, this.y = e.y, this.z = e.z, this;
	}
	add(e) {
		return this.x += e.x, this.y += e.y, this.z += e.z, this;
	}
	addScalar(e) {
		return this.x += e, this.y += e, this.z += e, this;
	}
	addVectors(e, t) {
		return this.x = e.x + t.x, this.y = e.y + t.y, this.z = e.z + t.z, this;
	}
	addScaledVector(e, t) {
		return this.x += e.x * t, this.y += e.y * t, this.z += e.z * t, this;
	}
	sub(e) {
		return this.x -= e.x, this.y -= e.y, this.z -= e.z, this;
	}
	subScalar(e) {
		return this.x -= e, this.y -= e, this.z -= e, this;
	}
	subVectors(e, t) {
		return this.x = e.x - t.x, this.y = e.y - t.y, this.z = e.z - t.z, this;
	}
	multiply(e) {
		return this.x *= e.x, this.y *= e.y, this.z *= e.z, this;
	}
	multiplyScalar(e) {
		return this.x *= e, this.y *= e, this.z *= e, this;
	}
	multiplyVectors(e, t) {
		return this.x = e.x * t.x, this.y = e.y * t.y, this.z = e.z * t.z, this;
	}
	applyEuler(e) {
		return this.applyQuaternion(Ee.setFromEuler(e));
	}
	applyAxisAngle(e, t) {
		return this.applyQuaternion(Ee.setFromAxisAngle(e, t));
	}
	applyMatrix3(e) {
		let t = this.x, n = this.y, r = this.z, i = e.elements;
		return this.x = i[0] * t + i[3] * n + i[6] * r, this.y = i[1] * t + i[4] * n + i[7] * r, this.z = i[2] * t + i[5] * n + i[8] * r, this;
	}
	applyNormalMatrix(e) {
		return this.applyMatrix3(e).normalize();
	}
	applyMatrix4(e) {
		let t = this.x, n = this.y, r = this.z, i = e.elements, a = 1 / (i[3] * t + i[7] * n + i[11] * r + i[15]);
		return this.x = (i[0] * t + i[4] * n + i[8] * r + i[12]) * a, this.y = (i[1] * t + i[5] * n + i[9] * r + i[13]) * a, this.z = (i[2] * t + i[6] * n + i[10] * r + i[14]) * a, this;
	}
	applyQuaternion(e) {
		let t = this.x, n = this.y, r = this.z, i = e.x, a = e.y, o = e.z, s = e.w, c = 2 * (a * r - o * n), l = 2 * (o * t - i * r), u = 2 * (i * n - a * t);
		return this.x = t + s * c + a * u - o * l, this.y = n + s * l + o * c - i * u, this.z = r + s * u + i * l - a * c, this;
	}
	project(e) {
		return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix);
	}
	unproject(e) {
		return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld);
	}
	transformDirection(e) {
		let t = this.x, n = this.y, r = this.z, i = e.elements;
		return this.x = i[0] * t + i[4] * n + i[8] * r, this.y = i[1] * t + i[5] * n + i[9] * r, this.z = i[2] * t + i[6] * n + i[10] * r, this.normalize();
	}
	divide(e) {
		return this.x /= e.x, this.y /= e.y, this.z /= e.z, this;
	}
	divideScalar(e) {
		return this.multiplyScalar(1 / e);
	}
	min(e) {
		return this.x = Math.min(this.x, e.x), this.y = Math.min(this.y, e.y), this.z = Math.min(this.z, e.z), this;
	}
	max(e) {
		return this.x = Math.max(this.x, e.x), this.y = Math.max(this.y, e.y), this.z = Math.max(this.z, e.z), this;
	}
	clamp(e, t) {
		return this.x = F(this.x, e.x, t.x), this.y = F(this.y, e.y, t.y), this.z = F(this.z, e.z, t.z), this;
	}
	clampScalar(e, t) {
		return this.x = F(this.x, e, t), this.y = F(this.y, e, t), this.z = F(this.z, e, t), this;
	}
	clampLength(e, t) {
		let n = this.length();
		return this.divideScalar(n || 1).multiplyScalar(F(n, e, t));
	}
	floor() {
		return this.x = Math.floor(this.x), this.y = Math.floor(this.y), this.z = Math.floor(this.z), this;
	}
	ceil() {
		return this.x = Math.ceil(this.x), this.y = Math.ceil(this.y), this.z = Math.ceil(this.z), this;
	}
	round() {
		return this.x = Math.round(this.x), this.y = Math.round(this.y), this.z = Math.round(this.z), this;
	}
	roundToZero() {
		return this.x = Math.trunc(this.x), this.y = Math.trunc(this.y), this.z = Math.trunc(this.z), this;
	}
	negate() {
		return this.x = -this.x, this.y = -this.y, this.z = -this.z, this;
	}
	dot(e) {
		return this.x * e.x + this.y * e.y + this.z * e.z;
	}
	lengthSq() {
		return this.x * this.x + this.y * this.y + this.z * this.z;
	}
	length() {
		return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z);
	}
	manhattanLength() {
		return Math.abs(this.x) + Math.abs(this.y) + Math.abs(this.z);
	}
	normalize() {
		return this.divideScalar(this.length() || 1);
	}
	setLength(e) {
		return this.normalize().multiplyScalar(e);
	}
	lerp(e, t) {
		return this.x += (e.x - this.x) * t, this.y += (e.y - this.y) * t, this.z += (e.z - this.z) * t, this;
	}
	lerpVectors(e, t, n) {
		return this.x = e.x + (t.x - e.x) * n, this.y = e.y + (t.y - e.y) * n, this.z = e.z + (t.z - e.z) * n, this;
	}
	cross(e) {
		return this.crossVectors(this, e);
	}
	crossVectors(e, t) {
		let n = e.x, r = e.y, i = e.z, a = t.x, o = t.y, s = t.z;
		return this.x = r * s - i * o, this.y = i * a - n * s, this.z = n * o - r * a, this;
	}
	projectOnVector(e) {
		let t = e.lengthSq();
		if (t === 0) return this.set(0, 0, 0);
		let n = e.dot(this) / t;
		return this.copy(e).multiplyScalar(n);
	}
	projectOnPlane(e) {
		return Te.copy(this).projectOnVector(e), this.sub(Te);
	}
	reflect(e) {
		return this.sub(Te.copy(e).multiplyScalar(2 * this.dot(e)));
	}
	angleTo(e) {
		let t = Math.sqrt(this.lengthSq() * e.lengthSq());
		if (t === 0) return Math.PI / 2;
		let n = this.dot(e) / t;
		return Math.acos(F(n, -1, 1));
	}
	distanceTo(e) {
		return Math.sqrt(this.distanceToSquared(e));
	}
	distanceToSquared(e) {
		let t = this.x - e.x, n = this.y - e.y, r = this.z - e.z;
		return t * t + n * n + r * r;
	}
	manhattanDistanceTo(e) {
		return Math.abs(this.x - e.x) + Math.abs(this.y - e.y) + Math.abs(this.z - e.z);
	}
	setFromSpherical(e) {
		return this.setFromSphericalCoords(e.radius, e.phi, e.theta);
	}
	setFromSphericalCoords(e, t, n) {
		let r = Math.sin(t) * e;
		return this.x = r * Math.sin(n), this.y = Math.cos(t) * e, this.z = r * Math.cos(n), this;
	}
	setFromCylindrical(e) {
		return this.setFromCylindricalCoords(e.radius, e.theta, e.y);
	}
	setFromCylindricalCoords(e, t, n) {
		return this.x = e * Math.sin(t), this.y = n, this.z = e * Math.cos(t), this;
	}
	setFromMatrixPosition(e) {
		let t = e.elements;
		return this.x = t[12], this.y = t[13], this.z = t[14], this;
	}
	setFromMatrixScale(e) {
		let t = this.setFromMatrixColumn(e, 0).length(), n = this.setFromMatrixColumn(e, 1).length(), r = this.setFromMatrixColumn(e, 2).length();
		return this.x = t, this.y = n, this.z = r, this;
	}
	setFromMatrixColumn(e, t) {
		return this.fromArray(e.elements, t * 4);
	}
	setFromMatrix3Column(e, t) {
		return this.fromArray(e.elements, t * 3);
	}
	setFromEuler(e) {
		return this.x = e._x, this.y = e._y, this.z = e._z, this;
	}
	setFromColor(e) {
		return this.x = e.r, this.y = e.g, this.z = e.b, this;
	}
	equals(e) {
		return e.x === this.x && e.y === this.y && e.z === this.z;
	}
	fromArray(e, t = 0) {
		return this.x = e[t], this.y = e[t + 1], this.z = e[t + 2], this;
	}
	toArray(e = [], t = 0) {
		return e[t] = this.x, e[t + 1] = this.y, e[t + 2] = this.z, e;
	}
	fromBufferAttribute(e, t) {
		return this.x = e.getX(t), this.y = e.getY(t), this.z = e.getZ(t), this;
	}
	random() {
		return this.x = Math.random(), this.y = Math.random(), this.z = Math.random(), this;
	}
	randomDirection() {
		let e = Math.random() * Math.PI * 2, t = Math.random() * 2 - 1, n = Math.sqrt(1 - t * t);
		return this.x = n * Math.cos(e), this.y = t, this.z = n * Math.sin(e), this;
	}
	*[Symbol.iterator]() {
		yield this.x, yield this.y, yield this.z;
	}
}, Te = /*@__PURE__*/ new L(), Ee = /*@__PURE__*/ new we(), De = class {
	static {
		this.prototype.isMatrix3 = !0;
	}
	constructor(e, t, n, r, i, a, o, s, c) {
		this.elements = [
			1,
			0,
			0,
			0,
			1,
			0,
			0,
			0,
			1
		], e !== void 0 && this.set(e, t, n, r, i, a, o, s, c);
	}
	set(e, t, n, r, i, a, o, s, c) {
		let l = this.elements;
		return l[0] = e, l[1] = r, l[2] = o, l[3] = t, l[4] = i, l[5] = s, l[6] = n, l[7] = a, l[8] = c, this;
	}
	identity() {
		return this.set(1, 0, 0, 0, 1, 0, 0, 0, 1), this;
	}
	copy(e) {
		let t = this.elements, n = e.elements;
		return t[0] = n[0], t[1] = n[1], t[2] = n[2], t[3] = n[3], t[4] = n[4], t[5] = n[5], t[6] = n[6], t[7] = n[7], t[8] = n[8], this;
	}
	extractBasis(e, t, n) {
		return e.setFromMatrix3Column(this, 0), t.setFromMatrix3Column(this, 1), n.setFromMatrix3Column(this, 2), this;
	}
	setFromMatrix4(e) {
		let t = e.elements;
		return this.set(t[0], t[4], t[8], t[1], t[5], t[9], t[2], t[6], t[10]), this;
	}
	multiply(e) {
		return this.multiplyMatrices(this, e);
	}
	premultiply(e) {
		return this.multiplyMatrices(e, this);
	}
	multiplyMatrices(e, t) {
		let n = e.elements, r = t.elements, i = this.elements, a = n[0], o = n[3], s = n[6], c = n[1], l = n[4], u = n[7], d = n[2], f = n[5], p = n[8], m = r[0], h = r[3], g = r[6], _ = r[1], v = r[4], y = r[7], b = r[2], x = r[5], S = r[8];
		return i[0] = a * m + o * _ + s * b, i[3] = a * h + o * v + s * x, i[6] = a * g + o * y + s * S, i[1] = c * m + l * _ + u * b, i[4] = c * h + l * v + u * x, i[7] = c * g + l * y + u * S, i[2] = d * m + f * _ + p * b, i[5] = d * h + f * v + p * x, i[8] = d * g + f * y + p * S, this;
	}
	multiplyScalar(e) {
		let t = this.elements;
		return t[0] *= e, t[3] *= e, t[6] *= e, t[1] *= e, t[4] *= e, t[7] *= e, t[2] *= e, t[5] *= e, t[8] *= e, this;
	}
	determinant() {
		let e = this.elements, t = e[0], n = e[1], r = e[2], i = e[3], a = e[4], o = e[5], s = e[6], c = e[7], l = e[8];
		return t * a * l - t * o * c - n * i * l + n * o * s + r * i * c - r * a * s;
	}
	invert() {
		let e = this.elements, t = e[0], n = e[1], r = e[2], i = e[3], a = e[4], o = e[5], s = e[6], c = e[7], l = e[8], u = l * a - o * c, d = o * s - l * i, f = c * i - a * s, p = t * u + n * d + r * f;
		if (p === 0) return this.set(0, 0, 0, 0, 0, 0, 0, 0, 0);
		let m = 1 / p;
		return e[0] = u * m, e[1] = (r * c - l * n) * m, e[2] = (o * n - r * a) * m, e[3] = d * m, e[4] = (l * t - r * s) * m, e[5] = (r * i - o * t) * m, e[6] = f * m, e[7] = (n * s - c * t) * m, e[8] = (a * t - n * i) * m, this;
	}
	transpose() {
		let e, t = this.elements;
		return e = t[1], t[1] = t[3], t[3] = e, e = t[2], t[2] = t[6], t[6] = e, e = t[5], t[5] = t[7], t[7] = e, this;
	}
	getNormalMatrix(e) {
		return this.setFromMatrix4(e).invert().transpose();
	}
	transposeIntoArray(e) {
		let t = this.elements;
		return e[0] = t[0], e[1] = t[3], e[2] = t[6], e[3] = t[1], e[4] = t[4], e[5] = t[7], e[6] = t[2], e[7] = t[5], e[8] = t[8], this;
	}
	setUvTransform(e, t, n, r, i, a, o) {
		let s = Math.cos(i), c = Math.sin(i);
		return this.set(n * s, n * c, -n * (s * a + c * o) + a + e, -r * c, r * s, -r * (-c * a + s * o) + o + t, 0, 0, 1), this;
	}
	scale(e, t) {
		return A("Matrix3: .scale() is deprecated. Use .makeScale() instead."), this.premultiply(Oe.makeScale(e, t)), this;
	}
	rotate(e) {
		return A("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."), this.premultiply(Oe.makeRotation(-e)), this;
	}
	translate(e, t) {
		return A("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."), this.premultiply(Oe.makeTranslation(e, t)), this;
	}
	makeTranslation(e, t) {
		return e.isVector2 ? this.set(1, 0, e.x, 0, 1, e.y, 0, 0, 1) : this.set(1, 0, e, 0, 1, t, 0, 0, 1), this;
	}
	makeRotation(e) {
		let t = Math.cos(e), n = Math.sin(e);
		return this.set(t, -n, 0, n, t, 0, 0, 0, 1), this;
	}
	makeScale(e, t) {
		return this.set(e, 0, 0, 0, t, 0, 0, 0, 1), this;
	}
	equals(e) {
		let t = this.elements, n = e.elements;
		for (let e = 0; e < 9; e++) if (t[e] !== n[e]) return !1;
		return !0;
	}
	fromArray(e, t = 0) {
		for (let n = 0; n < 9; n++) this.elements[n] = e[n + t];
		return this;
	}
	toArray(e = [], t = 0) {
		let n = this.elements;
		return e[t] = n[0], e[t + 1] = n[1], e[t + 2] = n[2], e[t + 3] = n[3], e[t + 4] = n[4], e[t + 5] = n[5], e[t + 6] = n[6], e[t + 7] = n[7], e[t + 8] = n[8], e;
	}
	clone() {
		return new this.constructor().fromArray(this.elements);
	}
}, Oe = /*@__PURE__*/ new De(), ke = /*@__PURE__*/ new De().set(.4123908, .3575843, .1804808, .212639, .7151687, .0721923, .0193308, .1191948, .9505322), Ae = /*@__PURE__*/ new De().set(3.2409699, -1.5373832, -.4986108, -.9692436, 1.8759675, .0415551, .0556301, -.203977, 1.0569715);
function je() {
	let e = {
		enabled: !0,
		workingColorSpace: _,
		spaces: {},
		convert: function(e, t, n) {
			return this.enabled === !1 || t === n || !t || !n || (this.spaces[t].transfer === "srgb" && (e.r = Ne(e.r), e.g = Ne(e.g), e.b = Ne(e.b)), this.spaces[t].primaries !== this.spaces[n].primaries && (e.applyMatrix3(this.spaces[t].toXYZ), e.applyMatrix3(this.spaces[n].fromXYZ)), this.spaces[n].transfer === "srgb" && (e.r = Pe(e.r), e.g = Pe(e.g), e.b = Pe(e.b))), e;
		},
		workingToColorSpace: function(e, t) {
			return this.convert(e, this.workingColorSpace, t);
		},
		colorSpaceToWorking: function(e, t) {
			return this.convert(e, t, this.workingColorSpace);
		},
		getPrimaries: function(e) {
			return this.spaces[e].primaries;
		},
		getTransfer: function(e) {
			return e === "" ? v : this.spaces[e].transfer;
		},
		getToneMappingMode: function(e) {
			return this.spaces[e].outputColorSpaceConfig.toneMappingMode || "standard";
		},
		getLuminanceCoefficients: function(e, t = this.workingColorSpace) {
			return e.fromArray(this.spaces[t].luminanceCoefficients);
		},
		define: function(e) {
			Object.assign(this.spaces, e);
		},
		_getMatrix: function(e, t, n) {
			return e.copy(this.spaces[n].fromXYZ).multiply(this.spaces[t].toXYZ);
		},
		_getDrawingBufferColorSpace: function(e) {
			return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace;
		},
		_getUnpackColorSpace: function(e = this.workingColorSpace) {
			return this.spaces[e].workingColorSpaceConfig.unpackColorSpace;
		}
	}, t = [
		.64,
		.33,
		.3,
		.6,
		.15,
		.06
	], n = [
		.2126,
		.7152,
		.0722
	], r = [.3127, .329];
	return e.define({
		[_]: {
			primaries: t,
			whitePoint: r,
			transfer: v,
			toXYZ: ke,
			fromXYZ: Ae,
			luminanceCoefficients: n,
			workingColorSpaceConfig: { unpackColorSpace: g },
			outputColorSpaceConfig: { drawingBufferColorSpace: g }
		},
		[g]: {
			primaries: t,
			whitePoint: r,
			transfer: y,
			toXYZ: ke,
			fromXYZ: Ae,
			luminanceCoefficients: n,
			outputColorSpaceConfig: { drawingBufferColorSpace: g }
		}
	}), e;
}
var Me = /*@__PURE__*/ je();
function Ne(e) {
	return e < .04045 ? e * .0773993808 : (e * .9478672986 + .0521327014) ** 2.4;
}
function Pe(e) {
	return e < .0031308 ? e * 12.92 : 1.055 * e ** .41666 - .055;
}
var Fe, Ie = class {
	static getDataURL(e, t = "image/png") {
		if (/^data:/i.test(e.src) || typeof HTMLCanvasElement > "u") return e.src;
		let n;
		if (e instanceof HTMLCanvasElement) n = e;
		else {
			Fe === void 0 && (Fe = T("canvas")), Fe.width = e.width, Fe.height = e.height;
			let t = Fe.getContext("2d");
			e instanceof ImageData ? t.putImageData(e, 0, 0) : t.drawImage(e, 0, 0, e.width, e.height), n = Fe;
		}
		return n.toDataURL(t);
	}
	static sRGBToLinear(e) {
		if (typeof HTMLImageElement < "u" && e instanceof HTMLImageElement || typeof HTMLCanvasElement < "u" && e instanceof HTMLCanvasElement || typeof ImageBitmap < "u" && e instanceof ImageBitmap) {
			let t = T("canvas");
			t.width = e.width, t.height = e.height;
			let n = t.getContext("2d");
			n.drawImage(e, 0, 0, e.width, e.height);
			let r = n.getImageData(0, 0, e.width, e.height), i = r.data;
			for (let e = 0; e < i.length; e++) i[e] = Ne(i[e] / 255) * 255;
			return n.putImageData(r, 0, 0), t;
		}
		if (e.data) {
			let t = e.data.slice(0);
			for (let e = 0; e < t.length; e++) t instanceof Uint8Array || t instanceof Uint8ClampedArray ? t[e] = Math.floor(Ne(t[e] / 255) * 255) : t[e] = Ne(t[e]);
			return {
				data: t,
				width: e.width,
				height: e.height
			};
		}
		return O("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."), e;
	}
}, Le = 0, Re = class {
	constructor(e = null) {
		this.isTextureSource = !0, Object.defineProperty(this, "id", { value: Le++ }), this.uuid = P(), this.data = e, this.dataReady = !0, this.version = 0;
	}
	getSize(e) {
		let t = this.data;
		return typeof HTMLVideoElement < "u" && t instanceof HTMLVideoElement ? e.set(t.videoWidth, t.videoHeight, 0) : typeof VideoFrame < "u" && t instanceof VideoFrame ? e.set(t.displayWidth, t.displayHeight, 0) : t === null ? e.set(0, 0, 0) : e.set(t.width || 0, t.height || 0, t.depth || 0), e;
	}
	set needsUpdate(e) {
		e === !0 && this.version++;
	}
	toJSON(e) {
		let t = e === void 0 || typeof e == "string";
		if (!t && e.images[this.uuid] !== void 0) return e.images[this.uuid];
		let n = {
			uuid: this.uuid,
			url: ""
		}, r = this.data;
		if (r !== null) {
			let e;
			if (Array.isArray(r)) {
				e = [];
				for (let t = 0, n = r.length; t < n; t++) r[t].isDataTexture ? e.push(ze(r[t].image)) : e.push(ze(r[t]));
			} else e = ze(r);
			n.url = e;
		}
		return t || (e.images[this.uuid] = n), n;
	}
};
function ze(e) {
	return typeof HTMLImageElement < "u" && e instanceof HTMLImageElement || typeof HTMLCanvasElement < "u" && e instanceof HTMLCanvasElement || typeof ImageBitmap < "u" && e instanceof ImageBitmap ? Ie.getDataURL(e) : e.data ? {
		data: Array.from(e.data),
		width: e.width,
		height: e.height,
		type: e.data.constructor.name
	} : (O("Texture: Unable to serialize Texture."), {});
}
var Be = 0, Ve = /*@__PURE__*/ new L(), He = class e extends j {
	constructor(t = e.DEFAULT_IMAGE, r = e.DEFAULT_MAPPING, s = n, l = n, u = i, d = a, f = c, p = o, m = e.DEFAULT_ANISOTROPY, h = "") {
		super(), this.isTexture = !0, Object.defineProperty(this, "id", { value: Be++ }), this.uuid = P(), this.name = "", this.source = new Re(t), this.mipmaps = [], this.mapping = r, this.channel = 0, this.wrapS = s, this.wrapT = l, this.magFilter = u, this.minFilter = d, this.anisotropy = m, this.format = f, this.internalFormat = null, this.type = p, this.offset = new Ce(0, 0), this.repeat = new Ce(1, 1), this.center = new Ce(0, 0), this.rotation = 0, this.matrixAutoUpdate = !0, this.matrix = new De(), this.generateMipmaps = !0, this.mipmapsAutoUpdate = !0, this.premultiplyAlpha = !1, this.flipY = !0, this.unpackAlignment = 4, this.colorSpace = h, this.userData = {}, this.updateRanges = [], this.version = 0, this.onUpdate = null, this.renderTarget = null, this.isRenderTargetTexture = !1, this.isArrayTexture = !!(t && t.depth && t.depth > 1), this.pmremVersion = 0, this.isPMREMTexture = !1, this.normalized = !1;
	}
	get width() {
		return this.source.getSize(Ve).x;
	}
	get height() {
		return this.source.getSize(Ve).y;
	}
	get depth() {
		return this.source.getSize(Ve).z;
	}
	get image() {
		return this.source.data;
	}
	set image(e) {
		this.source.data = e;
	}
	updateMatrix() {
		this.matrix.setUvTransform(this.offset.x, this.offset.y, this.repeat.x, this.repeat.y, this.rotation, this.center.x, this.center.y);
	}
	addUpdateRange(e, t) {
		this.updateRanges.push({
			start: e,
			count: t
		});
	}
	clearUpdateRanges() {
		this.updateRanges.length = 0;
	}
	clone() {
		return new this.constructor().copy(this);
	}
	copy(e) {
		return this.name = e.name, this.source = e.source, this.mipmaps = e.mipmaps.slice(0), this.mapping = e.mapping, this.channel = e.channel, this.wrapS = e.wrapS, this.wrapT = e.wrapT, this.magFilter = e.magFilter, this.minFilter = e.minFilter, this.anisotropy = e.anisotropy, this.format = e.format, this.internalFormat = e.internalFormat, this.type = e.type, this.normalized = e.normalized, this.offset.copy(e.offset), this.repeat.copy(e.repeat), this.center.copy(e.center), this.rotation = e.rotation, this.matrixAutoUpdate = e.matrixAutoUpdate, this.matrix.copy(e.matrix), this.generateMipmaps = e.generateMipmaps, this.mipmapsAutoUpdate = e.mipmapsAutoUpdate, this.premultiplyAlpha = e.premultiplyAlpha, this.flipY = e.flipY, this.unpackAlignment = e.unpackAlignment, this.colorSpace = e.colorSpace, this.renderTarget = e.renderTarget, this.isRenderTargetTexture = e.isRenderTargetTexture, this.isPMREMTexture = e.isPMREMTexture, this.isArrayTexture = e.isArrayTexture, this.userData = JSON.parse(JSON.stringify(e.userData)), this.needsUpdate = !0, this;
	}
	setValues(e) {
		for (let t in e) {
			let n = e[t];
			if (n === void 0) {
				O(`Texture.setValues(): parameter '${t}' has value of undefined.`);
				continue;
			}
			let r = this[t];
			r === void 0 ? O(`Texture.setValues(): property '${t}' does not exist.`) : r && n && r.isVector2 && n.isVector2 || r && n && r.isVector3 && n.isVector3 || r && n && r.isMatrix3 && n.isMatrix3 ? r.copy(n) : this[t] = n;
		}
	}
	toJSON(e) {
		let t = e === void 0 || typeof e == "string";
		if (!t && e.textures[this.uuid] !== void 0) return e.textures[this.uuid];
		let n = {
			metadata: {
				version: 4.7,
				type: "Texture",
				generator: "Texture.toJSON"
			},
			uuid: this.uuid,
			name: this.name,
			image: this.source.toJSON(e).uuid,
			mapping: this.mapping,
			channel: this.channel,
			repeat: [this.repeat.x, this.repeat.y],
			offset: [this.offset.x, this.offset.y],
			center: [this.center.x, this.center.y],
			rotation: this.rotation,
			wrap: [this.wrapS, this.wrapT],
			format: this.format,
			internalFormat: this.internalFormat,
			type: this.type,
			normalized: this.normalized,
			colorSpace: this.colorSpace,
			minFilter: this.minFilter,
			magFilter: this.magFilter,
			anisotropy: this.anisotropy,
			flipY: this.flipY,
			generateMipmaps: this.generateMipmaps,
			mipmapsAutoUpdate: this.mipmapsAutoUpdate,
			premultiplyAlpha: this.premultiplyAlpha,
			unpackAlignment: this.unpackAlignment
		};
		return Object.keys(this.userData).length > 0 && (n.userData = this.userData), t || (e.textures[this.uuid] = n), n;
	}
	dispose() {
		this.dispatchEvent({ type: "dispose" });
	}
	transformUv(e) {
		if (this.mapping !== 300) return e;
		if (e.applyMatrix3(this.matrix), e.x < 0 || e.x > 1) switch (this.wrapS) {
			case t:
				e.x -= Math.floor(e.x);
				break;
			case n:
				e.x = e.x < 0 ? 0 : 1;
				break;
			case r: Math.abs(Math.floor(e.x) % 2) === 1 ? e.x = Math.ceil(e.x) - e.x : e.x -= Math.floor(e.x);
		}
		if (e.y < 0 || e.y > 1) switch (this.wrapT) {
			case t:
				e.y -= Math.floor(e.y);
				break;
			case n:
				e.y = e.y < 0 ? 0 : 1;
				break;
			case r: Math.abs(Math.floor(e.y) % 2) === 1 ? e.y = Math.ceil(e.y) - e.y : e.y -= Math.floor(e.y);
		}
		return this.flipY && (e.y = 1 - e.y), e;
	}
	set needsUpdate(e) {
		e === !0 && (this.version++, this.source.needsUpdate = !0);
	}
	set needsPMREMUpdate(e) {
		e === !0 && this.pmremVersion++;
	}
};
He.DEFAULT_IMAGE = null, He.DEFAULT_MAPPING = 300, He.DEFAULT_ANISOTROPY = 1;
var Ue = class {
	static {
		this.prototype.isVector4 = !0;
	}
	constructor(e = 0, t = 0, n = 0, r = 1) {
		this.x = e, this.y = t, this.z = n, this.w = r;
	}
	get width() {
		return this.z;
	}
	set width(e) {
		this.z = e;
	}
	get height() {
		return this.w;
	}
	set height(e) {
		this.w = e;
	}
	set(e, t, n, r) {
		return this.x = e, this.y = t, this.z = n, this.w = r, this;
	}
	setScalar(e) {
		return this.x = e, this.y = e, this.z = e, this.w = e, this;
	}
	setX(e) {
		return this.x = e, this;
	}
	setY(e) {
		return this.y = e, this;
	}
	setZ(e) {
		return this.z = e, this;
	}
	setW(e) {
		return this.w = e, this;
	}
	setComponent(e, t) {
		switch (e) {
			case 0:
				this.x = t;
				break;
			case 1:
				this.y = t;
				break;
			case 2:
				this.z = t;
				break;
			case 3:
				this.w = t;
				break;
			default: throw Error("THREE.Vector4: index is out of range: " + e);
		}
		return this;
	}
	getComponent(e) {
		switch (e) {
			case 0: return this.x;
			case 1: return this.y;
			case 2: return this.z;
			case 3: return this.w;
			default: throw Error("THREE.Vector4: index is out of range: " + e);
		}
	}
	clone() {
		return new this.constructor(this.x, this.y, this.z, this.w);
	}
	copy(e) {
		return this.x = e.x, this.y = e.y, this.z = e.z, this.w = e.w === void 0 ? 1 : e.w, this;
	}
	add(e) {
		return this.x += e.x, this.y += e.y, this.z += e.z, this.w += e.w, this;
	}
	addScalar(e) {
		return this.x += e, this.y += e, this.z += e, this.w += e, this;
	}
	addVectors(e, t) {
		return this.x = e.x + t.x, this.y = e.y + t.y, this.z = e.z + t.z, this.w = e.w + t.w, this;
	}
	addScaledVector(e, t) {
		return this.x += e.x * t, this.y += e.y * t, this.z += e.z * t, this.w += e.w * t, this;
	}
	sub(e) {
		return this.x -= e.x, this.y -= e.y, this.z -= e.z, this.w -= e.w, this;
	}
	subScalar(e) {
		return this.x -= e, this.y -= e, this.z -= e, this.w -= e, this;
	}
	subVectors(e, t) {
		return this.x = e.x - t.x, this.y = e.y - t.y, this.z = e.z - t.z, this.w = e.w - t.w, this;
	}
	multiply(e) {
		return this.x *= e.x, this.y *= e.y, this.z *= e.z, this.w *= e.w, this;
	}
	multiplyScalar(e) {
		return this.x *= e, this.y *= e, this.z *= e, this.w *= e, this;
	}
	applyMatrix4(e) {
		let t = this.x, n = this.y, r = this.z, i = this.w, a = e.elements;
		return this.x = a[0] * t + a[4] * n + a[8] * r + a[12] * i, this.y = a[1] * t + a[5] * n + a[9] * r + a[13] * i, this.z = a[2] * t + a[6] * n + a[10] * r + a[14] * i, this.w = a[3] * t + a[7] * n + a[11] * r + a[15] * i, this;
	}
	divide(e) {
		return this.x /= e.x, this.y /= e.y, this.z /= e.z, this.w /= e.w, this;
	}
	divideScalar(e) {
		return this.multiplyScalar(1 / e);
	}
	setAxisAngleFromQuaternion(e) {
		this.w = 2 * Math.acos(e.w);
		let t = Math.sqrt(1 - e.w * e.w);
		return t < 1e-4 ? (this.x = 1, this.y = 0, this.z = 0) : (this.x = e.x / t, this.y = e.y / t, this.z = e.z / t), this;
	}
	setAxisAngleFromRotationMatrix(e) {
		let t, n, r, i, a = .01, o = .1, s = e.elements, c = s[0], l = s[4], u = s[8], d = s[1], f = s[5], p = s[9], m = s[2], h = s[6], g = s[10];
		if (Math.abs(l - d) < a && Math.abs(u - m) < a && Math.abs(p - h) < a) {
			if (Math.abs(l + d) < o && Math.abs(u + m) < o && Math.abs(p + h) < o && Math.abs(c + f + g - 3) < o) return this.set(1, 0, 0, 0), this;
			t = Math.PI;
			let e = (c + 1) / 2, s = (f + 1) / 2, _ = (g + 1) / 2, v = (l + d) / 4, y = (u + m) / 4, b = (p + h) / 4;
			return e > s && e > _ ? e < a ? (n = 0, r = .707106781, i = .707106781) : (n = Math.sqrt(e), r = v / n, i = y / n) : s > _ ? s < a ? (n = .707106781, r = 0, i = .707106781) : (r = Math.sqrt(s), n = v / r, i = b / r) : _ < a ? (n = .707106781, r = .707106781, i = 0) : (i = Math.sqrt(_), n = y / i, r = b / i), this.set(n, r, i, t), this;
		}
		let _ = Math.sqrt((h - p) * (h - p) + (u - m) * (u - m) + (d - l) * (d - l));
		return Math.abs(_) < .001 && (_ = 1), this.x = (h - p) / _, this.y = (u - m) / _, this.z = (d - l) / _, this.w = Math.acos((c + f + g - 1) / 2), this;
	}
	setFromMatrixPosition(e) {
		let t = e.elements;
		return this.x = t[12], this.y = t[13], this.z = t[14], this.w = t[15], this;
	}
	min(e) {
		return this.x = Math.min(this.x, e.x), this.y = Math.min(this.y, e.y), this.z = Math.min(this.z, e.z), this.w = Math.min(this.w, e.w), this;
	}
	max(e) {
		return this.x = Math.max(this.x, e.x), this.y = Math.max(this.y, e.y), this.z = Math.max(this.z, e.z), this.w = Math.max(this.w, e.w), this;
	}
	clamp(e, t) {
		return this.x = F(this.x, e.x, t.x), this.y = F(this.y, e.y, t.y), this.z = F(this.z, e.z, t.z), this.w = F(this.w, e.w, t.w), this;
	}
	clampScalar(e, t) {
		return this.x = F(this.x, e, t), this.y = F(this.y, e, t), this.z = F(this.z, e, t), this.w = F(this.w, e, t), this;
	}
	clampLength(e, t) {
		let n = this.length();
		return this.divideScalar(n || 1).multiplyScalar(F(n, e, t));
	}
	floor() {
		return this.x = Math.floor(this.x), this.y = Math.floor(this.y), this.z = Math.floor(this.z), this.w = Math.floor(this.w), this;
	}
	ceil() {
		return this.x = Math.ceil(this.x), this.y = Math.ceil(this.y), this.z = Math.ceil(this.z), this.w = Math.ceil(this.w), this;
	}
	round() {
		return this.x = Math.round(this.x), this.y = Math.round(this.y), this.z = Math.round(this.z), this.w = Math.round(this.w), this;
	}
	roundToZero() {
		return this.x = Math.trunc(this.x), this.y = Math.trunc(this.y), this.z = Math.trunc(this.z), this.w = Math.trunc(this.w), this;
	}
	negate() {
		return this.x = -this.x, this.y = -this.y, this.z = -this.z, this.w = -this.w, this;
	}
	dot(e) {
		return this.x * e.x + this.y * e.y + this.z * e.z + this.w * e.w;
	}
	lengthSq() {
		return this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w;
	}
	length() {
		return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w);
	}
	manhattanLength() {
		return Math.abs(this.x) + Math.abs(this.y) + Math.abs(this.z) + Math.abs(this.w);
	}
	normalize() {
		return this.divideScalar(this.length() || 1);
	}
	setLength(e) {
		return this.normalize().multiplyScalar(e);
	}
	lerp(e, t) {
		return this.x += (e.x - this.x) * t, this.y += (e.y - this.y) * t, this.z += (e.z - this.z) * t, this.w += (e.w - this.w) * t, this;
	}
	lerpVectors(e, t, n) {
		return this.x = e.x + (t.x - e.x) * n, this.y = e.y + (t.y - e.y) * n, this.z = e.z + (t.z - e.z) * n, this.w = e.w + (t.w - e.w) * n, this;
	}
	equals(e) {
		return e.x === this.x && e.y === this.y && e.z === this.z && e.w === this.w;
	}
	fromArray(e, t = 0) {
		return this.x = e[t], this.y = e[t + 1], this.z = e[t + 2], this.w = e[t + 3], this;
	}
	toArray(e = [], t = 0) {
		return e[t] = this.x, e[t + 1] = this.y, e[t + 2] = this.z, e[t + 3] = this.w, e;
	}
	fromBufferAttribute(e, t) {
		return this.x = e.getX(t), this.y = e.getY(t), this.z = e.getZ(t), this.w = e.getW(t), this;
	}
	random() {
		return this.x = Math.random(), this.y = Math.random(), this.z = Math.random(), this.w = Math.random(), this;
	}
	*[Symbol.iterator]() {
		yield this.x, yield this.y, yield this.z, yield this.w;
	}
}, We = class e {
	static {
		this.prototype.isMatrix4 = !0;
	}
	constructor(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h) {
		this.elements = [
			1,
			0,
			0,
			0,
			0,
			1,
			0,
			0,
			0,
			0,
			1,
			0,
			0,
			0,
			0,
			1
		], e !== void 0 && this.set(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h);
	}
	set(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h) {
		let g = this.elements;
		return g[0] = e, g[4] = t, g[8] = n, g[12] = r, g[1] = i, g[5] = a, g[9] = o, g[13] = s, g[2] = c, g[6] = l, g[10] = u, g[14] = d, g[3] = f, g[7] = p, g[11] = m, g[15] = h, this;
	}
	identity() {
		return this.set(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1), this;
	}
	clone() {
		return new e().fromArray(this.elements);
	}
	copy(e) {
		let t = this.elements, n = e.elements;
		return t[0] = n[0], t[1] = n[1], t[2] = n[2], t[3] = n[3], t[4] = n[4], t[5] = n[5], t[6] = n[6], t[7] = n[7], t[8] = n[8], t[9] = n[9], t[10] = n[10], t[11] = n[11], t[12] = n[12], t[13] = n[13], t[14] = n[14], t[15] = n[15], this;
	}
	copyPosition(e) {
		let t = this.elements, n = e.elements;
		return t[12] = n[12], t[13] = n[13], t[14] = n[14], this;
	}
	setFromMatrix3(e) {
		let t = e.elements;
		return this.set(t[0], t[3], t[6], 0, t[1], t[4], t[7], 0, t[2], t[5], t[8], 0, 0, 0, 0, 1), this;
	}
	extractBasis(e, t, n) {
		return this.determinantAffine() === 0 ? (e.set(1, 0, 0), t.set(0, 1, 0), n.set(0, 0, 1), this) : (e.setFromMatrixColumn(this, 0), t.setFromMatrixColumn(this, 1), n.setFromMatrixColumn(this, 2), this);
	}
	makeBasis(e, t, n) {
		return this.set(e.x, t.x, n.x, 0, e.y, t.y, n.y, 0, e.z, t.z, n.z, 0, 0, 0, 0, 1), this;
	}
	extractRotation(e) {
		if (e.determinantAffine() === 0) return this.identity();
		let t = this.elements, n = e.elements, r = 1 / Ge.setFromMatrixColumn(e, 0).length(), i = 1 / Ge.setFromMatrixColumn(e, 1).length(), a = 1 / Ge.setFromMatrixColumn(e, 2).length();
		return t[0] = n[0] * r, t[1] = n[1] * r, t[2] = n[2] * r, t[3] = 0, t[4] = n[4] * i, t[5] = n[5] * i, t[6] = n[6] * i, t[7] = 0, t[8] = n[8] * a, t[9] = n[9] * a, t[10] = n[10] * a, t[11] = 0, t[12] = 0, t[13] = 0, t[14] = 0, t[15] = 1, this;
	}
	makeRotationFromEuler(e) {
		let t = this.elements, n = e.x, r = e.y, i = e.z, a = Math.cos(n), o = Math.sin(n), s = Math.cos(r), c = Math.sin(r), l = Math.cos(i), u = Math.sin(i);
		if (e.order === "XYZ") {
			let e = a * l, n = a * u, r = o * l, i = o * u;
			t[0] = s * l, t[4] = -s * u, t[8] = c, t[1] = n + r * c, t[5] = e - i * c, t[9] = -o * s, t[2] = i - e * c, t[6] = r + n * c, t[10] = a * s;
		} else if (e.order === "YXZ") {
			let e = s * l, n = s * u, r = c * l, i = c * u;
			t[0] = e + i * o, t[4] = r * o - n, t[8] = a * c, t[1] = a * u, t[5] = a * l, t[9] = -o, t[2] = n * o - r, t[6] = i + e * o, t[10] = a * s;
		} else if (e.order === "ZXY") {
			let e = s * l, n = s * u, r = c * l, i = c * u;
			t[0] = e - i * o, t[4] = -a * u, t[8] = r + n * o, t[1] = n + r * o, t[5] = a * l, t[9] = i - e * o, t[2] = -a * c, t[6] = o, t[10] = a * s;
		} else if (e.order === "ZYX") {
			let e = a * l, n = a * u, r = o * l, i = o * u;
			t[0] = s * l, t[4] = r * c - n, t[8] = e * c + i, t[1] = s * u, t[5] = i * c + e, t[9] = n * c - r, t[2] = -c, t[6] = o * s, t[10] = a * s;
		} else if (e.order === "YZX") {
			let e = a * s, n = a * c, r = o * s, i = o * c;
			t[0] = s * l, t[4] = i - e * u, t[8] = r * u + n, t[1] = u, t[5] = a * l, t[9] = -o * l, t[2] = -c * l, t[6] = n * u + r, t[10] = e - i * u;
		} else if (e.order === "XZY") {
			let e = a * s, n = a * c, r = o * s, i = o * c;
			t[0] = s * l, t[4] = -u, t[8] = c * l, t[1] = e * u + i, t[5] = a * l, t[9] = n * u - r, t[2] = r * u - n, t[6] = o * l, t[10] = i * u + e;
		}
		return t[3] = 0, t[7] = 0, t[11] = 0, t[12] = 0, t[13] = 0, t[14] = 0, t[15] = 1, this;
	}
	makeRotationFromQuaternion(e) {
		return this.compose(qe, e, Je);
	}
	lookAt(e, t, n) {
		let r = this.elements;
		return Ze.subVectors(e, t), Ze.lengthSq() === 0 && (Ze.z = 1), Ze.normalize(), Ye.crossVectors(n, Ze), Ye.lengthSq() === 0 && (Math.abs(n.z) === 1 ? Ze.x += 1e-4 : Ze.z += 1e-4, Ze.normalize(), Ye.crossVectors(n, Ze)), Ye.normalize(), Xe.crossVectors(Ze, Ye), r[0] = Ye.x, r[4] = Xe.x, r[8] = Ze.x, r[1] = Ye.y, r[5] = Xe.y, r[9] = Ze.y, r[2] = Ye.z, r[6] = Xe.z, r[10] = Ze.z, this;
	}
	multiply(e) {
		return this.multiplyMatrices(this, e);
	}
	premultiply(e) {
		return this.multiplyMatrices(e, this);
	}
	multiplyMatrices(e, t) {
		let n = e.elements, r = t.elements, i = this.elements, a = n[0], o = n[4], s = n[8], c = n[12], l = n[1], u = n[5], d = n[9], f = n[13], p = n[2], m = n[6], h = n[10], g = n[14], _ = n[3], v = n[7], y = n[11], b = n[15], x = r[0], S = r[4], C = r[8], w = r[12], T = r[1], E = r[5], D = r[9], O = r[13], k = r[2], A = r[6], j = r[10], M = r[14], ee = r[3], N = r[7], te = r[11], P = r[15];
		return i[0] = a * x + o * T + s * k + c * ee, i[4] = a * S + o * E + s * A + c * N, i[8] = a * C + o * D + s * j + c * te, i[12] = a * w + o * O + s * M + c * P, i[1] = l * x + u * T + d * k + f * ee, i[5] = l * S + u * E + d * A + f * N, i[9] = l * C + u * D + d * j + f * te, i[13] = l * w + u * O + d * M + f * P, i[2] = p * x + m * T + h * k + g * ee, i[6] = p * S + m * E + h * A + g * N, i[10] = p * C + m * D + h * j + g * te, i[14] = p * w + m * O + h * M + g * P, i[3] = _ * x + v * T + y * k + b * ee, i[7] = _ * S + v * E + y * A + b * N, i[11] = _ * C + v * D + y * j + b * te, i[15] = _ * w + v * O + y * M + b * P, this;
	}
	multiplyScalar(e) {
		let t = this.elements;
		return t[0] *= e, t[4] *= e, t[8] *= e, t[12] *= e, t[1] *= e, t[5] *= e, t[9] *= e, t[13] *= e, t[2] *= e, t[6] *= e, t[10] *= e, t[14] *= e, t[3] *= e, t[7] *= e, t[11] *= e, t[15] *= e, this;
	}
	determinant() {
		let e = this.elements, t = e[0], n = e[4], r = e[8], i = e[12], a = e[1], o = e[5], s = e[9], c = e[13], l = e[2], u = e[6], d = e[10], f = e[14], p = e[3], m = e[7], h = e[11], g = e[15], _ = s * f - c * d, v = o * f - c * u, y = o * d - s * u, b = a * f - c * l, x = a * d - s * l, S = a * u - o * l;
		return t * (m * _ - h * v + g * y) - n * (p * _ - h * b + g * x) + r * (p * v - m * b + g * S) - i * (p * y - m * x + h * S);
	}
	determinantAffine() {
		let e = this.elements, t = e[0], n = e[4], r = e[8], i = e[1], a = e[5], o = e[9], s = e[2], c = e[6], l = e[10];
		return t * (a * l - o * c) - n * (i * l - o * s) + r * (i * c - a * s);
	}
	transpose() {
		let e = this.elements, t;
		return t = e[1], e[1] = e[4], e[4] = t, t = e[2], e[2] = e[8], e[8] = t, t = e[6], e[6] = e[9], e[9] = t, t = e[3], e[3] = e[12], e[12] = t, t = e[7], e[7] = e[13], e[13] = t, t = e[11], e[11] = e[14], e[14] = t, this;
	}
	setPosition(e, t, n) {
		let r = this.elements;
		return e.isVector3 ? (r[12] = e.x, r[13] = e.y, r[14] = e.z) : (r[12] = e, r[13] = t, r[14] = n), this;
	}
	invert() {
		let e = this.elements, t = e[0], n = e[1], r = e[2], i = e[3], a = e[4], o = e[5], s = e[6], c = e[7], l = e[8], u = e[9], d = e[10], f = e[11], p = e[12], m = e[13], h = e[14], g = e[15], _ = t * o - n * a, v = t * s - r * a, y = t * c - i * a, b = n * s - r * o, x = n * c - i * o, S = r * c - i * s, C = l * m - u * p, w = l * h - d * p, T = l * g - f * p, E = u * h - d * m, D = u * g - f * m, O = d * g - f * h, k = _ * O - v * D + y * E + b * T - x * w + S * C;
		if (k === 0) return this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
		let A = 1 / k;
		return e[0] = (o * O - s * D + c * E) * A, e[1] = (r * D - n * O - i * E) * A, e[2] = (m * S - h * x + g * b) * A, e[3] = (d * x - u * S - f * b) * A, e[4] = (s * T - a * O - c * w) * A, e[5] = (t * O - r * T + i * w) * A, e[6] = (h * y - p * S - g * v) * A, e[7] = (l * S - d * y + f * v) * A, e[8] = (a * D - o * T + c * C) * A, e[9] = (n * T - t * D - i * C) * A, e[10] = (p * x - m * y + g * _) * A, e[11] = (u * y - l * x - f * _) * A, e[12] = (o * w - a * E - s * C) * A, e[13] = (t * E - n * w + r * C) * A, e[14] = (m * v - p * b - h * _) * A, e[15] = (l * b - u * v + d * _) * A, this;
	}
	scale(e) {
		let t = this.elements, n = e.x, r = e.y, i = e.z;
		return t[0] *= n, t[4] *= r, t[8] *= i, t[1] *= n, t[5] *= r, t[9] *= i, t[2] *= n, t[6] *= r, t[10] *= i, t[3] *= n, t[7] *= r, t[11] *= i, this;
	}
	getMaxScaleOnAxis() {
		let e = this.elements, t = e[0] * e[0] + e[1] * e[1] + e[2] * e[2], n = e[4] * e[4] + e[5] * e[5] + e[6] * e[6], r = e[8] * e[8] + e[9] * e[9] + e[10] * e[10];
		return Math.sqrt(Math.max(t, n, r));
	}
	makeTranslation(e, t, n) {
		return e.isVector3 ? this.set(1, 0, 0, e.x, 0, 1, 0, e.y, 0, 0, 1, e.z, 0, 0, 0, 1) : this.set(1, 0, 0, e, 0, 1, 0, t, 0, 0, 1, n, 0, 0, 0, 1), this;
	}
	makeRotationX(e) {
		let t = Math.cos(e), n = Math.sin(e);
		return this.set(1, 0, 0, 0, 0, t, -n, 0, 0, n, t, 0, 0, 0, 0, 1), this;
	}
	makeRotationY(e) {
		let t = Math.cos(e), n = Math.sin(e);
		return this.set(t, 0, n, 0, 0, 1, 0, 0, -n, 0, t, 0, 0, 0, 0, 1), this;
	}
	makeRotationZ(e) {
		let t = Math.cos(e), n = Math.sin(e);
		return this.set(t, -n, 0, 0, n, t, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1), this;
	}
	makeRotationAxis(e, t) {
		let n = Math.cos(t), r = Math.sin(t), i = 1 - n, a = e.x, o = e.y, s = e.z, c = i * a, l = i * o;
		return this.set(c * a + n, c * o - r * s, c * s + r * o, 0, c * o + r * s, l * o + n, l * s - r * a, 0, c * s - r * o, l * s + r * a, i * s * s + n, 0, 0, 0, 0, 1), this;
	}
	makeScale(e, t, n) {
		return this.set(e, 0, 0, 0, 0, t, 0, 0, 0, 0, n, 0, 0, 0, 0, 1), this;
	}
	makeShear(e, t, n, r, i, a) {
		return this.set(1, n, i, 0, e, 1, a, 0, t, r, 1, 0, 0, 0, 0, 1), this;
	}
	compose(e, t, n) {
		let r = this.elements, i = t._x, a = t._y, o = t._z, s = t._w, c = i + i, l = a + a, u = o + o, d = i * c, f = i * l, p = i * u, m = a * l, h = a * u, g = o * u, _ = s * c, v = s * l, y = s * u, b = n.x, x = n.y, S = n.z;
		return r[0] = (1 - (m + g)) * b, r[1] = (f + y) * b, r[2] = (p - v) * b, r[3] = 0, r[4] = (f - y) * x, r[5] = (1 - (d + g)) * x, r[6] = (h + _) * x, r[7] = 0, r[8] = (p + v) * S, r[9] = (h - _) * S, r[10] = (1 - (d + m)) * S, r[11] = 0, r[12] = e.x, r[13] = e.y, r[14] = e.z, r[15] = 1, this;
	}
	decompose(e, t, n) {
		let r = this.elements;
		e.x = r[12], e.y = r[13], e.z = r[14];
		let i = this.determinantAffine();
		if (i === 0) return n.set(1, 1, 1), t.identity(), this;
		let a = Ge.set(r[0], r[1], r[2]).length(), o = Ge.set(r[4], r[5], r[6]).length(), s = Ge.set(r[8], r[9], r[10]).length();
		i < 0 && (a = -a), Ke.copy(this);
		let c = 1 / a, l = 1 / o, u = 1 / s;
		return Ke.elements[0] *= c, Ke.elements[1] *= c, Ke.elements[2] *= c, Ke.elements[4] *= l, Ke.elements[5] *= l, Ke.elements[6] *= l, Ke.elements[8] *= u, Ke.elements[9] *= u, Ke.elements[10] *= u, t.setFromRotationMatrix(Ke), n.x = a, n.y = o, n.z = s, this;
	}
	makePerspective(e, t, n, r, i, a, o = S, s = !1) {
		let c = this.elements, l = 2 * i / (t - e), u = 2 * i / (n - r), d = (t + e) / (t - e), f = (n + r) / (n - r), p, m;
		if (s) p = i / (a - i), m = a * i / (a - i);
		else if (o === 2e3) p = -(a + i) / (a - i), m = -2 * a * i / (a - i);
		else if (o === 2001) p = -a / (a - i), m = -a * i / (a - i);
		else throw Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: " + o);
		return c[0] = l, c[4] = 0, c[8] = d, c[12] = 0, c[1] = 0, c[5] = u, c[9] = f, c[13] = 0, c[2] = 0, c[6] = 0, c[10] = p, c[14] = m, c[3] = 0, c[7] = 0, c[11] = -1, c[15] = 0, this;
	}
	makeOrthographic(e, t, n, r, i, a, o = S, s = !1) {
		let c = this.elements, l = 2 / (t - e), u = 2 / (n - r), d = -(t + e) / (t - e), f = -(n + r) / (n - r), p, m;
		if (s) p = 1 / (a - i), m = a / (a - i);
		else if (o === 2e3) p = -2 / (a - i), m = -(a + i) / (a - i);
		else if (o === 2001) p = -1 / (a - i), m = -i / (a - i);
		else throw Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: " + o);
		return c[0] = l, c[4] = 0, c[8] = 0, c[12] = d, c[1] = 0, c[5] = u, c[9] = 0, c[13] = f, c[2] = 0, c[6] = 0, c[10] = p, c[14] = m, c[3] = 0, c[7] = 0, c[11] = 0, c[15] = 1, this;
	}
	equals(e) {
		let t = this.elements, n = e.elements;
		for (let e = 0; e < 16; e++) if (t[e] !== n[e]) return !1;
		return !0;
	}
	fromArray(e, t = 0) {
		for (let n = 0; n < 16; n++) this.elements[n] = e[n + t];
		return this;
	}
	toArray(e = [], t = 0) {
		let n = this.elements;
		return e[t] = n[0], e[t + 1] = n[1], e[t + 2] = n[2], e[t + 3] = n[3], e[t + 4] = n[4], e[t + 5] = n[5], e[t + 6] = n[6], e[t + 7] = n[7], e[t + 8] = n[8], e[t + 9] = n[9], e[t + 10] = n[10], e[t + 11] = n[11], e[t + 12] = n[12], e[t + 13] = n[13], e[t + 14] = n[14], e[t + 15] = n[15], e;
	}
}, Ge = /*@__PURE__*/ new L(), Ke = /*@__PURE__*/ new We(), qe = /*@__PURE__*/ new L(0, 0, 0), Je = /*@__PURE__*/ new L(1, 1, 1), Ye = /*@__PURE__*/ new L(), Xe = /*@__PURE__*/ new L(), Ze = /*@__PURE__*/ new L(), Qe = /*@__PURE__*/ new We(), $e = /*@__PURE__*/ new we(), et = class e {
	constructor(t = 0, n = 0, r = 0, i = e.DEFAULT_ORDER) {
		this.isEuler = !0, this._x = t, this._y = n, this._z = r, this._order = i;
	}
	get x() {
		return this._x;
	}
	set x(e) {
		this._x = e, this._onChangeCallback();
	}
	get y() {
		return this._y;
	}
	set y(e) {
		this._y = e, this._onChangeCallback();
	}
	get z() {
		return this._z;
	}
	set z(e) {
		this._z = e, this._onChangeCallback();
	}
	get order() {
		return this._order;
	}
	set order(e) {
		this._order = e, this._onChangeCallback();
	}
	set(e, t, n, r = this._order) {
		return this._x = e, this._y = t, this._z = n, this._order = r, this._onChangeCallback(), this;
	}
	clone() {
		return new this.constructor(this._x, this._y, this._z, this._order);
	}
	copy(e) {
		return this._x = e._x, this._y = e._y, this._z = e._z, this._order = e._order, this._onChangeCallback(), this;
	}
	setFromRotationMatrix(e, t = this._order, n = !0) {
		let r = e.elements, i = r[0], a = r[4], o = r[8], s = r[1], c = r[5], l = r[9], u = r[2], d = r[6], f = r[10];
		switch (t) {
			case "XYZ":
				this._y = Math.asin(F(o, -1, 1)), Math.abs(o) < .9999999 ? (this._x = Math.atan2(-l, f), this._z = Math.atan2(-a, i)) : (this._x = Math.atan2(d, c), this._z = 0);
				break;
			case "YXZ":
				this._x = Math.asin(-F(l, -1, 1)), Math.abs(l) < .9999999 ? (this._y = Math.atan2(o, f), this._z = Math.atan2(s, c)) : (this._y = Math.atan2(-u, i), this._z = 0);
				break;
			case "ZXY":
				this._x = Math.asin(F(d, -1, 1)), Math.abs(d) < .9999999 ? (this._y = Math.atan2(-u, f), this._z = Math.atan2(-a, c)) : (this._y = 0, this._z = Math.atan2(s, i));
				break;
			case "ZYX":
				this._y = Math.asin(-F(u, -1, 1)), Math.abs(u) < .9999999 ? (this._x = Math.atan2(d, f), this._z = Math.atan2(s, i)) : (this._x = 0, this._z = Math.atan2(-a, c));
				break;
			case "YZX":
				this._z = Math.asin(F(s, -1, 1)), Math.abs(s) < .9999999 ? (this._x = Math.atan2(-l, c), this._y = Math.atan2(-u, i)) : (this._x = 0, this._y = Math.atan2(o, f));
				break;
			case "XZY":
				this._z = Math.asin(-F(a, -1, 1)), Math.abs(a) < .9999999 ? (this._x = Math.atan2(d, c), this._y = Math.atan2(o, i)) : (this._x = Math.atan2(-l, f), this._y = 0);
				break;
			default: O("Euler: .setFromRotationMatrix() encountered an unknown order: " + t);
		}
		return this._order = t, n === !0 && this._onChangeCallback(), this;
	}
	setFromQuaternion(e, t, n) {
		return Qe.makeRotationFromQuaternion(e), this.setFromRotationMatrix(Qe, t, n);
	}
	setFromVector3(e, t = this._order) {
		return this.set(e.x, e.y, e.z, t);
	}
	reorder(e) {
		return $e.setFromEuler(this), this.setFromQuaternion($e, e);
	}
	equals(e) {
		return e._x === this._x && e._y === this._y && e._z === this._z && e._order === this._order;
	}
	fromArray(e) {
		return this._x = e[0], this._y = e[1], this._z = e[2], e[3] !== void 0 && (this._order = e[3]), this._onChangeCallback(), this;
	}
	toArray(e = [], t = 0) {
		return e[t] = this._x, e[t + 1] = this._y, e[t + 2] = this._z, e[t + 3] = this._order, e;
	}
	_onChange(e) {
		return this._onChangeCallback = e, this;
	}
	_onChangeCallback() {}
	*[Symbol.iterator]() {
		yield this._x, yield this._y, yield this._z, yield this._order;
	}
};
et.DEFAULT_ORDER = "XYZ";
var tt = class {
	constructor() {
		this.mask = 1;
	}
	set(e) {
		this.mask = 1 << e >>> 0;
	}
	enable(e) {
		this.mask |= 1 << e;
	}
	enableAll() {
		this.mask = -1;
	}
	toggle(e) {
		this.mask ^= 1 << e;
	}
	disable(e) {
		this.mask &= ~(1 << e);
	}
	disableAll() {
		this.mask = 0;
	}
	test(e) {
		return (this.mask & e.mask) !== 0;
	}
	isEnabled(e) {
		return !!(this.mask & 1 << e);
	}
}, nt = 0, rt = /*@__PURE__*/ new L(), it = /*@__PURE__*/ new we(), at = /*@__PURE__*/ new We(), ot = /*@__PURE__*/ new L(), st = /*@__PURE__*/ new L(), ct = /*@__PURE__*/ new L(), lt = /*@__PURE__*/ new we(), ut = /*@__PURE__*/ new L(1, 0, 0), dt = /*@__PURE__*/ new L(0, 1, 0), ft = /*@__PURE__*/ new L(0, 0, 1), pt = { type: "added" }, mt = { type: "removed" }, ht = {
	type: "childadded",
	child: null
}, gt = {
	type: "childremoved",
	child: null
}, _t = class e extends j {
	constructor() {
		super(), this.isObject3D = !0, Object.defineProperty(this, "id", { value: nt++ }), this.uuid = P(), this.name = "", this.type = "Object3D", this.parent = null, this.children = [], this.up = e.DEFAULT_UP.clone();
		let t = new L(), n = new et(), r = new we(), i = new L(1, 1, 1);
		function a() {
			r.setFromEuler(n, !1);
		}
		function o() {
			n.setFromQuaternion(r, void 0, !1);
		}
		n._onChange(a), r._onChange(o), Object.defineProperties(this, {
			position: {
				configurable: !0,
				enumerable: !0,
				value: t
			},
			rotation: {
				configurable: !0,
				enumerable: !0,
				value: n
			},
			quaternion: {
				configurable: !0,
				enumerable: !0,
				value: r
			},
			scale: {
				configurable: !0,
				enumerable: !0,
				value: i
			},
			modelViewMatrix: { value: new We() },
			normalMatrix: { value: new De() }
		}), this.matrix = new We(), this.matrixWorld = new We(), this.matrixAutoUpdate = e.DEFAULT_MATRIX_AUTO_UPDATE, this.matrixWorldAutoUpdate = e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE, this.matrixWorldNeedsUpdate = !1, this.layers = new tt(), this.visible = !0, this.castShadow = !1, this.receiveShadow = !1, this.frustumCulled = !0, this.renderOrder = 0, this.animations = [], this.customDepthMaterial = void 0, this.customDistanceMaterial = void 0, this.static = !1, this.userData = {}, this.pivot = null;
	}
	onBeforeShadow() {}
	onAfterShadow() {}
	onBeforeRender() {}
	onAfterRender() {}
	applyMatrix4(e) {
		this.matrixAutoUpdate && this.updateMatrix(), this.matrix.premultiply(e), this.matrix.decompose(this.position, this.quaternion, this.scale), this.pivot !== null && this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot);
	}
	applyQuaternion(e) {
		return this.quaternion.premultiply(e), this;
	}
	setRotationFromAxisAngle(e, t) {
		this.quaternion.setFromAxisAngle(e, t);
	}
	setRotationFromEuler(e) {
		this.quaternion.setFromEuler(e, !0);
	}
	setRotationFromMatrix(e) {
		this.quaternion.setFromRotationMatrix(e);
	}
	setRotationFromQuaternion(e) {
		this.quaternion.copy(e);
	}
	rotateOnAxis(e, t) {
		return it.setFromAxisAngle(e, t), this.quaternion.multiply(it), this;
	}
	rotateOnWorldAxis(e, t) {
		return it.setFromAxisAngle(e, t), this.quaternion.premultiply(it), this;
	}
	rotateX(e) {
		return this.rotateOnAxis(ut, e);
	}
	rotateY(e) {
		return this.rotateOnAxis(dt, e);
	}
	rotateZ(e) {
		return this.rotateOnAxis(ft, e);
	}
	translateOnAxis(e, t) {
		return rt.copy(e).applyQuaternion(this.quaternion), this.position.add(rt.multiplyScalar(t)), this;
	}
	translateX(e) {
		return this.translateOnAxis(ut, e);
	}
	translateY(e) {
		return this.translateOnAxis(dt, e);
	}
	translateZ(e) {
		return this.translateOnAxis(ft, e);
	}
	localToWorld(e) {
		return this.updateWorldMatrix(!0, !1), e.applyMatrix4(this.matrixWorld);
	}
	worldToLocal(e) {
		return this.updateWorldMatrix(!0, !1), e.applyMatrix4(at.copy(this.matrixWorld).invert());
	}
	lookAt(e, t, n) {
		e.isVector3 ? ot.copy(e) : ot.set(e, t, n);
		let r = this.parent;
		this.updateWorldMatrix(!0, !1), st.setFromMatrixPosition(this.matrixWorld), this.isCamera || this.isLight ? at.lookAt(st, ot, this.up) : at.lookAt(ot, st, this.up), this.quaternion.setFromRotationMatrix(at), r && (at.extractRotation(r.matrixWorld), it.setFromRotationMatrix(at), this.quaternion.premultiply(it.invert()));
	}
	add(e) {
		if (arguments.length > 1) {
			for (let e = 0; e < arguments.length; e++) this.add(arguments[e]);
			return this;
		}
		return e === this ? (k("Object3D.add: object can't be added as a child of itself.", e), this) : (e && e.isObject3D ? (e.removeFromParent(), e.parent = this, this.children.push(e), e.dispatchEvent(pt), ht.child = e, this.dispatchEvent(ht), ht.child = null) : k("Object3D.add: object not an instance of THREE.Object3D.", e), this);
	}
	remove(e) {
		if (arguments.length > 1) {
			for (let e = 0; e < arguments.length; e++) this.remove(arguments[e]);
			return this;
		}
		let t = this.children.indexOf(e);
		return t !== -1 && (e.parent = null, this.children.splice(t, 1), e.dispatchEvent(mt), gt.child = e, this.dispatchEvent(gt), gt.child = null), this;
	}
	removeFromParent() {
		let e = this.parent;
		return e !== null && e.remove(this), this;
	}
	clear() {
		return this.remove(...this.children);
	}
	attach(e) {
		return this.updateWorldMatrix(!0, !1), at.copy(this.matrixWorld).invert(), e.parent !== null && (e.parent.updateWorldMatrix(!0, !1), at.multiply(e.parent.matrixWorld)), e.applyMatrix4(at), e.removeFromParent(), e.parent = this, this.children.push(e), e.updateWorldMatrix(!1, !0), e.dispatchEvent(pt), ht.child = e, this.dispatchEvent(ht), ht.child = null, this;
	}
	getObjectById(e) {
		return this.getObjectByProperty("id", e);
	}
	getObjectByName(e) {
		return this.getObjectByProperty("name", e);
	}
	getObjectByProperty(e, t) {
		if (this[e] === t) return this;
		for (let n = 0, r = this.children.length; n < r; n++) {
			let r = this.children[n].getObjectByProperty(e, t);
			if (r !== void 0) return r;
		}
	}
	getObjectsByProperty(e, t, n = []) {
		this[e] === t && n.push(this);
		let r = this.children;
		for (let i = 0, a = r.length; i < a; i++) r[i].getObjectsByProperty(e, t, n);
		return n;
	}
	getWorldPosition(e) {
		return this.updateWorldMatrix(!0, !1), e.setFromMatrixPosition(this.matrixWorld);
	}
	getWorldQuaternion(e) {
		return this.updateWorldMatrix(!0, !1), this.matrixWorld.decompose(st, e, ct), e;
	}
	getWorldScale(e) {
		return this.updateWorldMatrix(!0, !1), this.matrixWorld.decompose(st, lt, e), e;
	}
	getWorldDirection(e) {
		this.updateWorldMatrix(!0, !1);
		let t = this.matrixWorld.elements;
		return e.set(t[8], t[9], t[10]).normalize();
	}
	raycast() {}
	intersectsFrustum() {
		return !0;
	}
	traverse(e) {
		e(this);
		let t = this.children;
		for (let n = 0, r = t.length; n < r; n++) t[n].traverse(e);
	}
	traverseVisible(e) {
		if (this.visible === !1) return;
		e(this);
		let t = this.children;
		for (let n = 0, r = t.length; n < r; n++) t[n].traverseVisible(e);
	}
	traverseAncestors(e) {
		let t = this.parent;
		t !== null && (e(t), t.traverseAncestors(e));
	}
	updateMatrix() {
		this.matrix.compose(this.position, this.quaternion, this.scale);
		let e = this.pivot;
		if (e !== null) {
			let t = e.x, n = e.y, r = e.z, i = this.matrix.elements;
			i[12] += t - i[0] * t - i[4] * n - i[8] * r, i[13] += n - i[1] * t - i[5] * n - i[9] * r, i[14] += r - i[2] * t - i[6] * n - i[10] * r;
		}
		this.matrixWorldNeedsUpdate = !0;
	}
	updateMatrixWorld(e) {
		this.matrixAutoUpdate && this.updateMatrix(), (this.matrixWorldNeedsUpdate || e) && (this.matrixWorldAutoUpdate === !0 && (this.parent === null ? this.matrixWorld.copy(this.matrix) : this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix)), this.matrixWorldNeedsUpdate = !1, e = !0);
		let t = this.children;
		for (let n = 0, r = t.length; n < r; n++) t[n].updateMatrixWorld(e);
	}
	updateWorldMatrix(e, t, n = !1) {
		let r = this.parent;
		if (e === !0 && r !== null && r.updateWorldMatrix(!0, !1), this.matrixAutoUpdate && this.updateMatrix(), (this.matrixWorldNeedsUpdate || n) && (this.matrixWorldAutoUpdate === !0 && (this.parent === null ? this.matrixWorld.copy(this.matrix) : this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix)), this.matrixWorldNeedsUpdate = !1, n = !0), t === !0) {
			let e = this.children;
			for (let t = 0, r = e.length; t < r; t++) e[t].updateWorldMatrix(!1, !0, n);
		}
	}
	toJSON(e) {
		let t = e === void 0 || typeof e == "string", n = {};
		t && (e = {
			geometries: {},
			materials: {},
			textures: {},
			images: {},
			shapes: {},
			skeletons: {},
			animations: {},
			nodes: {}
		}, n.metadata = {
			version: 4.7,
			type: "Object",
			generator: "Object3D.toJSON"
		});
		let r = {};
		r.uuid = this.uuid, r.type = this.type, r.name = this.name, r.castShadow = this.castShadow, r.receiveShadow = this.receiveShadow, r.visible = this.visible, r.frustumCulled = this.frustumCulled, r.renderOrder = this.renderOrder, r.static = this.static, r.matrixAutoUpdate = this.matrixAutoUpdate, Object.keys(this.userData).length > 0 && (r.userData = this.userData), r.layers = this.layers.mask, r.matrix = this.matrix.toArray(), r.up = this.up.toArray(), this.pivot !== null && (r.pivot = this.pivot.toArray()), this.morphTargetDictionary !== void 0 && (r.morphTargetDictionary = Object.assign({}, this.morphTargetDictionary)), this.morphTargetInfluences !== void 0 && (r.morphTargetInfluences = this.morphTargetInfluences.slice()), this.isInstancedMesh && (r.type = "InstancedMesh", r.count = this.count, r.instanceMatrix = this.instanceMatrix.toJSON(), this.instanceColor !== null && (r.instanceColor = this.instanceColor.toJSON())), this.isBatchedMesh && (r.type = "BatchedMesh", r.perObjectFrustumCulled = this.perObjectFrustumCulled, r.sortObjects = this.sortObjects, r.drawRanges = this._drawRanges, r.reservedRanges = this._reservedRanges, r.geometryInfo = this._geometryInfo.map((e) => ({
			...e,
			boundingBox: e.boundingBox ? e.boundingBox.toJSON() : void 0,
			boundingSphere: e.boundingSphere ? e.boundingSphere.toJSON() : void 0
		})), r.instanceInfo = this._instanceInfo.map((e) => ({ ...e })), r.availableInstanceIds = this._availableInstanceIds.slice(), r.availableGeometryIds = this._availableGeometryIds.slice(), r.nextIndexStart = this._nextIndexStart, r.nextVertexStart = this._nextVertexStart, r.geometryCount = this._geometryCount, r.maxInstanceCount = this._maxInstanceCount, r.maxVertexCount = this._maxVertexCount, r.maxIndexCount = this._maxIndexCount, r.geometryInitialized = this._geometryInitialized, r.matricesTexture = this._matricesTexture.toJSON(e), r.indirectTexture = this._indirectTexture.toJSON(e), this._colorsTexture !== null && (r.colorsTexture = this._colorsTexture.toJSON(e)), this.boundingSphere !== null && (r.boundingSphere = this.boundingSphere.toJSON()), this.boundingBox !== null && (r.boundingBox = this.boundingBox.toJSON()));
		function i(t, n) {
			return t[n.uuid] === void 0 && (t[n.uuid] = n.toJSON(e)), n.uuid;
		}
		if (this.isScene) this.background && (this.background.isColor ? r.background = this.background.toJSON() : this.background.isTexture && (r.background = this.background.toJSON(e).uuid)), this.environment && this.environment.isTexture && this.environment.isRenderTargetTexture !== !0 && (r.environment = this.environment.toJSON(e).uuid);
		else if (this.isMesh || this.isLine || this.isPoints) {
			r.geometry = i(e.geometries, this.geometry);
			let t = this.geometry.parameters;
			if (t !== void 0 && t.shapes !== void 0) {
				let n = t.shapes;
				if (Array.isArray(n)) for (let t = 0, r = n.length; t < r; t++) {
					let r = n[t];
					i(e.shapes, r);
				}
				else i(e.shapes, n);
			}
		}
		if (this.isSkinnedMesh && (r.bindMode = this.bindMode, r.bindMatrix = this.bindMatrix.toArray(), this.skeleton !== void 0 && (i(e.skeletons, this.skeleton), r.skeleton = this.skeleton.uuid)), this.material !== void 0) {
			if (Array.isArray(this.material)) {
				let t = [];
				for (let n = 0, r = this.material.length; n < r; n++) t.push(i(e.materials, this.material[n]));
				r.material = t;
			} else r.material = i(e.materials, this.material);
		}
		if (this.children.length > 0) {
			r.children = [];
			for (let t = 0; t < this.children.length; t++) r.children.push(this.children[t].toJSON(e).object);
		}
		if (this.animations.length > 0) {
			r.animations = [];
			for (let t = 0; t < this.animations.length; t++) {
				let n = this.animations[t];
				r.animations.push(i(e.animations, n));
			}
		}
		if (t) {
			let t = a(e.geometries), r = a(e.materials), i = a(e.textures), o = a(e.images), s = a(e.shapes), c = a(e.skeletons), l = a(e.animations), u = a(e.nodes);
			t.length > 0 && (n.geometries = t), r.length > 0 && (n.materials = r), i.length > 0 && (n.textures = i), o.length > 0 && (n.images = o), s.length > 0 && (n.shapes = s), c.length > 0 && (n.skeletons = c), l.length > 0 && (n.animations = l), u.length > 0 && (n.nodes = u);
		}
		return n.object = r, n;
		function a(e) {
			let t = [];
			for (let n in e) {
				let r = e[n];
				delete r.metadata, t.push(r);
			}
			return t;
		}
	}
	clone(e) {
		return new this.constructor().copy(this, e);
	}
	copy(e, t = !0) {
		if (this.name = e.name, this.up.copy(e.up), this.position.copy(e.position), this.rotation.order = e.rotation.order, this.quaternion.copy(e.quaternion), this.scale.copy(e.scale), this.pivot = e.pivot === null ? null : e.pivot.clone(), this.matrix.copy(e.matrix), this.matrixWorld.copy(e.matrixWorld), this.matrixAutoUpdate = e.matrixAutoUpdate, this.matrixWorldAutoUpdate = e.matrixWorldAutoUpdate, this.matrixWorldNeedsUpdate = e.matrixWorldNeedsUpdate, this.layers.mask = e.layers.mask, this.visible = e.visible, this.castShadow = e.castShadow, this.receiveShadow = e.receiveShadow, this.frustumCulled = e.frustumCulled, this.renderOrder = e.renderOrder, this.static = e.static, this.animations = e.animations.slice(), this.userData = JSON.parse(JSON.stringify(e.userData)), t === !0) for (let t = 0; t < e.children.length; t++) {
			let n = e.children[t];
			this.add(n.clone());
		}
		return this;
	}
	dispose() {
		this.dispatchEvent({ type: "dispose" });
	}
};
_t.DEFAULT_UP = /*@__PURE__*/ new L(0, 1, 0), _t.DEFAULT_MATRIX_AUTO_UPDATE = !0, _t.DEFAULT_MATRIX_WORLD_AUTO_UPDATE = !0;
var vt = {
	aliceblue: 15792383,
	antiquewhite: 16444375,
	aqua: 65535,
	aquamarine: 8388564,
	azure: 15794175,
	beige: 16119260,
	bisque: 16770244,
	black: 0,
	blanchedalmond: 16772045,
	blue: 255,
	blueviolet: 9055202,
	brown: 10824234,
	burlywood: 14596231,
	cadetblue: 6266528,
	chartreuse: 8388352,
	chocolate: 13789470,
	coral: 16744272,
	cornflowerblue: 6591981,
	cornsilk: 16775388,
	crimson: 14423100,
	cyan: 65535,
	darkblue: 139,
	darkcyan: 35723,
	darkgoldenrod: 12092939,
	darkgray: 11119017,
	darkgreen: 25600,
	darkgrey: 11119017,
	darkkhaki: 12433259,
	darkmagenta: 9109643,
	darkolivegreen: 5597999,
	darkorange: 16747520,
	darkorchid: 10040012,
	darkred: 9109504,
	darksalmon: 15308410,
	darkseagreen: 9419919,
	darkslateblue: 4734347,
	darkslategray: 3100495,
	darkslategrey: 3100495,
	darkturquoise: 52945,
	darkviolet: 9699539,
	deeppink: 16716947,
	deepskyblue: 49151,
	dimgray: 6908265,
	dimgrey: 6908265,
	dodgerblue: 2003199,
	firebrick: 11674146,
	floralwhite: 16775920,
	forestgreen: 2263842,
	fuchsia: 16711935,
	gainsboro: 14474460,
	ghostwhite: 16316671,
	gold: 16766720,
	goldenrod: 14329120,
	gray: 8421504,
	green: 32768,
	greenyellow: 11403055,
	grey: 8421504,
	honeydew: 15794160,
	hotpink: 16738740,
	indianred: 13458524,
	indigo: 4915330,
	ivory: 16777200,
	khaki: 15787660,
	lavender: 15132410,
	lavenderblush: 16773365,
	lawngreen: 8190976,
	lemonchiffon: 16775885,
	lightblue: 11393254,
	lightcoral: 15761536,
	lightcyan: 14745599,
	lightgoldenrodyellow: 16448210,
	lightgray: 13882323,
	lightgreen: 9498256,
	lightgrey: 13882323,
	lightpink: 16758465,
	lightsalmon: 16752762,
	lightseagreen: 2142890,
	lightskyblue: 8900346,
	lightslategray: 7833753,
	lightslategrey: 7833753,
	lightsteelblue: 11584734,
	lightyellow: 16777184,
	lime: 65280,
	limegreen: 3329330,
	linen: 16445670,
	magenta: 16711935,
	maroon: 8388608,
	mediumaquamarine: 6737322,
	mediumblue: 205,
	mediumorchid: 12211667,
	mediumpurple: 9662683,
	mediumseagreen: 3978097,
	mediumslateblue: 8087790,
	mediumspringgreen: 64154,
	mediumturquoise: 4772300,
	mediumvioletred: 13047173,
	midnightblue: 1644912,
	mintcream: 16121850,
	mistyrose: 16770273,
	moccasin: 16770229,
	navajowhite: 16768685,
	navy: 128,
	oldlace: 16643558,
	olive: 8421376,
	olivedrab: 7048739,
	orange: 16753920,
	orangered: 16729344,
	orchid: 14315734,
	palegoldenrod: 15657130,
	palegreen: 10025880,
	paleturquoise: 11529966,
	palevioletred: 14381203,
	papayawhip: 16773077,
	peachpuff: 16767673,
	peru: 13468991,
	pink: 16761035,
	plum: 14524637,
	powderblue: 11591910,
	purple: 8388736,
	rebeccapurple: 6697881,
	red: 16711680,
	rosybrown: 12357519,
	royalblue: 4286945,
	saddlebrown: 9127187,
	salmon: 16416882,
	sandybrown: 16032864,
	seagreen: 3050327,
	seashell: 16774638,
	sienna: 10506797,
	silver: 12632256,
	skyblue: 8900331,
	slateblue: 6970061,
	slategray: 7372944,
	slategrey: 7372944,
	snow: 16775930,
	springgreen: 65407,
	steelblue: 4620980,
	tan: 13808780,
	teal: 32896,
	thistle: 14204888,
	tomato: 16737095,
	turquoise: 4251856,
	violet: 15631086,
	wheat: 16113331,
	white: 16777215,
	whitesmoke: 16119285,
	yellow: 16776960,
	yellowgreen: 10145074
}, yt = {
	h: 0,
	s: 0,
	l: 0
}, bt = {
	h: 0,
	s: 0,
	l: 0
};
function xt(e, t, n) {
	return n < 0 && (n += 1), n > 1 && --n, n < 1 / 6 ? e + (t - e) * 6 * n : n < 1 / 2 ? t : n < 2 / 3 ? e + (t - e) * 6 * (2 / 3 - n) : e;
}
var St = class {
	constructor(e, t, n) {
		return this.isColor = !0, this.r = 1, this.g = 1, this.b = 1, this.set(e, t, n);
	}
	set(e, t, n) {
		if (t === void 0 && n === void 0) {
			let t = e;
			t && t.isColor ? this.copy(t) : typeof t == "number" ? this.setHex(t) : typeof t == "string" && this.setStyle(t);
		} else this.setRGB(e, t, n);
		return this;
	}
	setScalar(e) {
		return this.r = e, this.g = e, this.b = e, this;
	}
	setHex(e, t = g) {
		return e = Math.floor(e), this.r = (e >> 16 & 255) / 255, this.g = (e >> 8 & 255) / 255, this.b = (e & 255) / 255, Me.colorSpaceToWorking(this, t), this;
	}
	setRGB(e, t, n, r = Me.workingColorSpace) {
		return this.r = e, this.g = t, this.b = n, Me.colorSpaceToWorking(this, r), this;
	}
	setHSL(e, t, n, r = Me.workingColorSpace) {
		if (e = ne(e, 1), t = F(t, 0, 1), n = F(n, 0, 1), t === 0) this.r = this.g = this.b = n;
		else {
			let r = n <= .5 ? n * (1 + t) : n + t - n * t, i = 2 * n - r;
			this.r = xt(i, r, e + 1 / 3), this.g = xt(i, r, e), this.b = xt(i, r, e - 1 / 3);
		}
		return Me.colorSpaceToWorking(this, r), this;
	}
	setStyle(e, t = g) {
		function n(t) {
			t !== void 0 && parseFloat(t) < 1 && O("Color: Alpha component of " + e + " will be ignored.");
		}
		let r;
		if (r = /^(\w+)\(([^\)]*)\)/.exec(e)) {
			let i, a = r[1], o = r[2];
			switch (a) {
				case "rgb":
				case "rgba":
					if (i = /^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o)) return n(i[4]), this.setRGB(Math.min(255, parseInt(i[1], 10)) / 255, Math.min(255, parseInt(i[2], 10)) / 255, Math.min(255, parseInt(i[3], 10)) / 255, t);
					if (i = /^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o)) return n(i[4]), this.setRGB(Math.min(100, parseFloat(i[1])) / 100, Math.min(100, parseFloat(i[2])) / 100, Math.min(100, parseFloat(i[3])) / 100, t);
					break;
				case "hsl":
				case "hsla":
					if (i = /^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o)) return n(i[4]), this.setHSL(parseFloat(i[1]) / 360, parseFloat(i[2]) / 100, parseFloat(i[3]) / 100, t);
					break;
				default: O("Color: Unknown color model " + e);
			}
		} else if (r = /^\#([A-Fa-f\d]+)$/.exec(e)) {
			let n = r[1], i = n.length;
			if (i === 3) return this.setRGB(parseInt(n.charAt(0), 16) / 15, parseInt(n.charAt(1), 16) / 15, parseInt(n.charAt(2), 16) / 15, t);
			if (i === 6) return this.setHex(parseInt(n, 16), t);
			O("Color: Invalid hex color " + e);
		} else if (e && e.length > 0) return this.setColorName(e, t);
		return this;
	}
	setColorName(e, t = g) {
		let n = vt[e.toLowerCase()];
		return n === void 0 ? O("Color: Unknown color " + e) : this.setHex(n, t), this;
	}
	clone() {
		return new this.constructor(this.r, this.g, this.b);
	}
	copy(e) {
		return this.r = e.r, this.g = e.g, this.b = e.b, this;
	}
	copySRGBToLinear(e) {
		return this.r = Ne(e.r), this.g = Ne(e.g), this.b = Ne(e.b), this;
	}
	copyLinearToSRGB(e) {
		return this.r = Pe(e.r), this.g = Pe(e.g), this.b = Pe(e.b), this;
	}
	convertSRGBToLinear() {
		return this.copySRGBToLinear(this), this;
	}
	convertLinearToSRGB() {
		return this.copyLinearToSRGB(this), this;
	}
	getHex(e = g) {
		return Me.workingToColorSpace(Ct.copy(this), e), Math.round(F(Ct.r * 255, 0, 255)) * 65536 + Math.round(F(Ct.g * 255, 0, 255)) * 256 + Math.round(F(Ct.b * 255, 0, 255));
	}
	getHexString(e = g) {
		return ("000000" + this.getHex(e).toString(16)).slice(-6);
	}
	getHSL(e, t = Me.workingColorSpace) {
		Me.workingToColorSpace(Ct.copy(this), t);
		let n = Ct.r, r = Ct.g, i = Ct.b, a = Math.max(n, r, i), o = Math.min(n, r, i), s, c, l = (o + a) / 2;
		if (o === a) s = 0, c = 0;
		else {
			let e = a - o;
			switch (c = l <= .5 ? e / (a + o) : e / (2 - a - o), a) {
				case n:
					s = (r - i) / e + (r < i ? 6 : 0);
					break;
				case r:
					s = (i - n) / e + 2;
					break;
				case i: s = (n - r) / e + 4;
			}
			s /= 6;
		}
		return e.h = s, e.s = c, e.l = l, e;
	}
	getRGB(e, t = Me.workingColorSpace) {
		return Me.workingToColorSpace(Ct.copy(this), t), e.r = Ct.r, e.g = Ct.g, e.b = Ct.b, e;
	}
	getStyle(e = g) {
		Me.workingToColorSpace(Ct.copy(this), e);
		let t = Ct.r, n = Ct.g, r = Ct.b;
		return e === "srgb" ? `rgb(${Math.round(t * 255)},${Math.round(n * 255)},${Math.round(r * 255)})` : `color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`;
	}
	offsetHSL(e, t, n) {
		return this.getHSL(yt), this.setHSL(yt.h + e, yt.s + t, yt.l + n);
	}
	add(e) {
		return this.r += e.r, this.g += e.g, this.b += e.b, this;
	}
	addColors(e, t) {
		return this.r = e.r + t.r, this.g = e.g + t.g, this.b = e.b + t.b, this;
	}
	addScalar(e) {
		return this.r += e, this.g += e, this.b += e, this;
	}
	sub(e) {
		return this.r = Math.max(0, this.r - e.r), this.g = Math.max(0, this.g - e.g), this.b = Math.max(0, this.b - e.b), this;
	}
	multiply(e) {
		return this.r *= e.r, this.g *= e.g, this.b *= e.b, this;
	}
	multiplyScalar(e) {
		return this.r *= e, this.g *= e, this.b *= e, this;
	}
	lerp(e, t) {
		return this.r += (e.r - this.r) * t, this.g += (e.g - this.g) * t, this.b += (e.b - this.b) * t, this;
	}
	lerpColors(e, t, n) {
		return this.r = e.r + (t.r - e.r) * n, this.g = e.g + (t.g - e.g) * n, this.b = e.b + (t.b - e.b) * n, this;
	}
	lerpHSL(e, t) {
		this.getHSL(yt), e.getHSL(bt);
		let n = I(yt.h, bt.h, t), r = I(yt.s, bt.s, t), i = I(yt.l, bt.l, t);
		return this.setHSL(n, r, i), this;
	}
	setFromVector3(e) {
		return this.r = e.x, this.g = e.y, this.b = e.z, this;
	}
	applyMatrix3(e) {
		let t = this.r, n = this.g, r = this.b, i = e.elements;
		return this.r = i[0] * t + i[3] * n + i[6] * r, this.g = i[1] * t + i[4] * n + i[7] * r, this.b = i[2] * t + i[5] * n + i[8] * r, this;
	}
	equals(e) {
		return e.r === this.r && e.g === this.g && e.b === this.b;
	}
	fromArray(e, t = 0) {
		return this.r = e[t], this.g = e[t + 1], this.b = e[t + 2], this;
	}
	toArray(e = [], t = 0) {
		return e[t] = this.r, e[t + 1] = this.g, e[t + 2] = this.b, e;
	}
	fromBufferAttribute(e, t) {
		return this.r = e.getX(t), this.g = e.getY(t), this.b = e.getZ(t), this;
	}
	toJSON() {
		return this.getHex();
	}
	*[Symbol.iterator]() {
		yield this.r, yield this.g, yield this.b;
	}
}, Ct = /*@__PURE__*/ new St();
St.NAMES = vt;
var wt = /*@__PURE__*/ new L(), Tt = /*@__PURE__*/ new L(), Et = /*@__PURE__*/ new L(), Dt = /*@__PURE__*/ new L(), Ot = /*@__PURE__*/ new L(), kt = /*@__PURE__*/ new L(), At = /*@__PURE__*/ new L(), jt = /*@__PURE__*/ new L(), Mt = /*@__PURE__*/ new L(), Nt = /*@__PURE__*/ new L(), Pt = /*@__PURE__*/ new Ue(), Ft = /*@__PURE__*/ new Ue(), It = /*@__PURE__*/ new Ue(), Lt = class e {
	constructor(e = new L(), t = new L(), n = new L()) {
		this.a = e, this.b = t, this.c = n;
	}
	static getNormal(e, t, n, r) {
		r.subVectors(n, t), wt.subVectors(e, t), r.cross(wt);
		let i = r.lengthSq();
		return i > 0 ? r.multiplyScalar(1 / Math.sqrt(i)) : r.set(0, 0, 0);
	}
	static getBarycoord(e, t, n, r, i) {
		wt.subVectors(r, t), Tt.subVectors(n, t), Et.subVectors(e, t);
		let a = wt.dot(wt), o = wt.dot(Tt), s = wt.dot(Et), c = Tt.dot(Tt), l = Tt.dot(Et), u = a * c - o * o;
		if (u === 0) return i.set(0, 0, 0), null;
		let d = 1 / u, f = (c * s - o * l) * d, p = (a * l - o * s) * d;
		return i.set(1 - f - p, p, f);
	}
	static containsPoint(e, t, n, r) {
		return this.getBarycoord(e, t, n, r, Dt) !== null && Dt.x >= 0 && Dt.y >= 0 && Dt.x + Dt.y <= 1;
	}
	static getInterpolation(e, t, n, r, i, a, o, s) {
		return this.getBarycoord(e, t, n, r, Dt) === null ? (s.x = 0, s.y = 0, "z" in s && (s.z = 0), "w" in s && (s.w = 0), null) : (s.setScalar(0), s.addScaledVector(i, Dt.x), s.addScaledVector(a, Dt.y), s.addScaledVector(o, Dt.z), s);
	}
	static getInterpolatedAttribute(e, t, n, r, i, a) {
		return Pt.setScalar(0), Ft.setScalar(0), It.setScalar(0), Pt.fromBufferAttribute(e, t), Ft.fromBufferAttribute(e, n), It.fromBufferAttribute(e, r), a.setScalar(0), a.addScaledVector(Pt, i.x), a.addScaledVector(Ft, i.y), a.addScaledVector(It, i.z), a;
	}
	static isFrontFacing(e, t, n, r) {
		return wt.subVectors(n, t), Tt.subVectors(e, t), wt.cross(Tt).dot(r) < 0;
	}
	set(e, t, n) {
		return this.a.copy(e), this.b.copy(t), this.c.copy(n), this;
	}
	setFromPointsAndIndices(e, t, n, r) {
		return this.a.copy(e[t]), this.b.copy(e[n]), this.c.copy(e[r]), this;
	}
	setFromAttributeAndIndices(e, t, n, r) {
		return this.a.fromBufferAttribute(e, t), this.b.fromBufferAttribute(e, n), this.c.fromBufferAttribute(e, r), this;
	}
	clone() {
		return new this.constructor().copy(this);
	}
	copy(e) {
		return this.a.copy(e.a), this.b.copy(e.b), this.c.copy(e.c), this;
	}
	getArea() {
		return wt.subVectors(this.c, this.b), Tt.subVectors(this.a, this.b), wt.cross(Tt).length() * .5;
	}
	getMidpoint(e) {
		return e.addVectors(this.a, this.b).add(this.c).multiplyScalar(1 / 3);
	}
	getNormal(t) {
		return e.getNormal(this.a, this.b, this.c, t);
	}
	getPlane(e) {
		return e.setFromCoplanarPoints(this.a, this.b, this.c);
	}
	getBarycoord(t, n) {
		return e.getBarycoord(t, this.a, this.b, this.c, n);
	}
	getInterpolation(t, n, r, i, a) {
		return e.getInterpolation(t, this.a, this.b, this.c, n, r, i, a);
	}
	containsPoint(t) {
		return e.containsPoint(t, this.a, this.b, this.c);
	}
	isFrontFacing(t) {
		return e.isFrontFacing(this.a, this.b, this.c, t);
	}
	intersectsBox(e) {
		return e.intersectsTriangle(this);
	}
	closestPointToPoint(e, t) {
		let n = this.a, r = this.b, i = this.c, a, o;
		Ot.subVectors(r, n), kt.subVectors(i, n), jt.subVectors(e, n);
		let s = Ot.dot(jt), c = kt.dot(jt);
		if (s <= 0 && c <= 0) return t.copy(n);
		Mt.subVectors(e, r);
		let l = Ot.dot(Mt), u = kt.dot(Mt);
		if (l >= 0 && u <= l) return t.copy(r);
		let d = s * u - l * c;
		if (d <= 0 && s >= 0 && l <= 0 && s - l > 0) return a = s / (s - l), t.copy(n).addScaledVector(Ot, a);
		Nt.subVectors(e, i);
		let f = Ot.dot(Nt), p = kt.dot(Nt);
		if (p >= 0 && f <= p) return t.copy(i);
		let m = f * c - s * p;
		if (m <= 0 && c >= 0 && p <= 0) return o = c / (c - p), t.copy(n).addScaledVector(kt, o);
		let h = l * p - f * u;
		if (h <= 0 && u - l >= 0 && f - p >= 0) return At.subVectors(i, r), o = (u - l) / (u - l + (f - p)), t.copy(r).addScaledVector(At, o);
		let g = 1 / (h + m + d);
		return a = m * g, o = d * g, t.copy(n).addScaledVector(Ot, a).addScaledVector(kt, o);
	}
	equals(e) {
		return e.a.equals(this.a) && e.b.equals(this.b) && e.c.equals(this.c);
	}
}, Rt = class {
	constructor(e = new L(Infinity, Infinity, Infinity), t = new L(-Infinity, -Infinity, -Infinity)) {
		this.isBox3 = !0, this.min = e, this.max = t;
	}
	set(e, t) {
		return this.min.copy(e), this.max.copy(t), this;
	}
	setFromArray(e) {
		this.makeEmpty();
		for (let t = 0, n = e.length; t < n; t += 3) this.expandByPoint(Bt.fromArray(e, t));
		return this;
	}
	setFromBufferAttribute(e) {
		this.makeEmpty();
		for (let t = 0, n = e.count; t < n; t++) this.expandByPoint(Bt.fromBufferAttribute(e, t));
		return this;
	}
	setFromPoints(e) {
		this.makeEmpty();
		for (let t = 0, n = e.length; t < n; t++) this.expandByPoint(e[t]);
		return this;
	}
	setFromCenterAndSize(e, t) {
		let n = Bt.copy(t).multiplyScalar(.5);
		return this.min.copy(e).sub(n), this.max.copy(e).add(n), this;
	}
	setFromObject(e, t = !1) {
		return this.makeEmpty(), this.expandByObject(e, t);
	}
	clone() {
		return new this.constructor().copy(this);
	}
	copy(e) {
		return this.min.copy(e.min), this.max.copy(e.max), this;
	}
	makeEmpty() {
		return this.min.x = this.min.y = this.min.z = Infinity, this.max.x = this.max.y = this.max.z = -Infinity, this;
	}
	isEmpty() {
		return this.max.x < this.min.x || this.max.y < this.min.y || this.max.z < this.min.z;
	}
	getCenter(e) {
		return this.isEmpty() ? e.set(0, 0, 0) : e.addVectors(this.min, this.max).multiplyScalar(.5);
	}
	getSize(e) {
		return this.isEmpty() ? e.set(0, 0, 0) : e.subVectors(this.max, this.min);
	}
	expandByPoint(e) {
		return this.min.min(e), this.max.max(e), this;
	}
	expandByVector(e) {
		return this.min.sub(e), this.max.add(e), this;
	}
	expandByScalar(e) {
		return this.min.addScalar(-e), this.max.addScalar(e), this;
	}
	expandByObject(e, t = !1) {
		e.updateWorldMatrix(!1, !1);
		let n = e.geometry;
		if (n !== void 0) {
			let r = n.getAttribute("position");
			if (t === !0 && r !== void 0 && e.isInstancedMesh !== !0 && e.isBatchedMesh !== !0) for (let t = 0, n = r.count; t < n; t++) e.isMesh === !0 ? e.getVertexPosition(t, Bt) : Bt.fromBufferAttribute(r, t), Bt.applyMatrix4(e.matrixWorld), this.expandByPoint(Bt);
			else e.boundingBox === void 0 ? (n.boundingBox === null && n.computeBoundingBox(), Vt.copy(n.boundingBox)) : (e.boundingBox === null && e.computeBoundingBox(), Vt.copy(e.boundingBox)), Vt.applyMatrix4(e.matrixWorld), this.union(Vt);
		}
		let r = e.children;
		for (let e = 0, n = r.length; e < n; e++) this.expandByObject(r[e], t);
		return this;
	}
	containsPoint(e) {
		return e.x >= this.min.x && e.x <= this.max.x && e.y >= this.min.y && e.y <= this.max.y && e.z >= this.min.z && e.z <= this.max.z;
	}
	containsBox(e) {
		return this.min.x <= e.min.x && e.max.x <= this.max.x && this.min.y <= e.min.y && e.max.y <= this.max.y && this.min.z <= e.min.z && e.max.z <= this.max.z;
	}
	getParameter(e, t) {
		return t.set((e.x - this.min.x) / (this.max.x - this.min.x), (e.y - this.min.y) / (this.max.y - this.min.y), (e.z - this.min.z) / (this.max.z - this.min.z));
	}
	intersectsBox(e) {
		return e.max.x >= this.min.x && e.min.x <= this.max.x && e.max.y >= this.min.y && e.min.y <= this.max.y && e.max.z >= this.min.z && e.min.z <= this.max.z;
	}
	intersectsSphere(e) {
		return this.clampPoint(e.center, Bt), Bt.distanceToSquared(e.center) <= e.radius * e.radius;
	}
	intersectsPlane(e) {
		let t, n;
		return e.normal.x > 0 ? (t = e.normal.x * this.min.x, n = e.normal.x * this.max.x) : (t = e.normal.x * this.max.x, n = e.normal.x * this.min.x), e.normal.y > 0 ? (t += e.normal.y * this.min.y, n += e.normal.y * this.max.y) : (t += e.normal.y * this.max.y, n += e.normal.y * this.min.y), e.normal.z > 0 ? (t += e.normal.z * this.min.z, n += e.normal.z * this.max.z) : (t += e.normal.z * this.max.z, n += e.normal.z * this.min.z), t <= -e.constant && n >= -e.constant;
	}
	intersectsTriangle(e) {
		if (this.isEmpty()) return !1;
		this.getCenter(Jt), Yt.subVectors(this.max, Jt), Ht.subVectors(e.a, Jt), Ut.subVectors(e.b, Jt), Wt.subVectors(e.c, Jt), Gt.subVectors(Ut, Ht), Kt.subVectors(Wt, Ut), qt.subVectors(Ht, Wt);
		let t = [
			0,
			-Gt.z,
			Gt.y,
			0,
			-Kt.z,
			Kt.y,
			0,
			-qt.z,
			qt.y,
			Gt.z,
			0,
			-Gt.x,
			Kt.z,
			0,
			-Kt.x,
			qt.z,
			0,
			-qt.x,
			-Gt.y,
			Gt.x,
			0,
			-Kt.y,
			Kt.x,
			0,
			-qt.y,
			qt.x,
			0
		];
		return !Qt(t, Ht, Ut, Wt, Yt) || (t = [
			1,
			0,
			0,
			0,
			1,
			0,
			0,
			0,
			1
		], !Qt(t, Ht, Ut, Wt, Yt)) ? !1 : (Xt.crossVectors(Gt, Kt), t = [
			Xt.x,
			Xt.y,
			Xt.z
		], Qt(t, Ht, Ut, Wt, Yt));
	}
	clampPoint(e, t) {
		return t.copy(e).clamp(this.min, this.max);
	}
	distanceToPoint(e) {
		return this.clampPoint(e, Bt).distanceTo(e);
	}
	getBoundingSphere(e) {
		return this.isEmpty() ? e.makeEmpty() : (this.getCenter(e.center), e.radius = this.getSize(Bt).length() * .5), e;
	}
	intersect(e) {
		return this.min.max(e.min), this.max.min(e.max), this.isEmpty() && this.makeEmpty(), this;
	}
	union(e) {
		return this.min.min(e.min), this.max.max(e.max), this;
	}
	applyMatrix4(e) {
		return this.isEmpty() || (zt[0].set(this.min.x, this.min.y, this.min.z).applyMatrix4(e), zt[1].set(this.min.x, this.min.y, this.max.z).applyMatrix4(e), zt[2].set(this.min.x, this.max.y, this.min.z).applyMatrix4(e), zt[3].set(this.min.x, this.max.y, this.max.z).applyMatrix4(e), zt[4].set(this.max.x, this.min.y, this.min.z).applyMatrix4(e), zt[5].set(this.max.x, this.min.y, this.max.z).applyMatrix4(e), zt[6].set(this.max.x, this.max.y, this.min.z).applyMatrix4(e), zt[7].set(this.max.x, this.max.y, this.max.z).applyMatrix4(e), this.setFromPoints(zt)), this;
	}
	translate(e) {
		return this.min.add(e), this.max.add(e), this;
	}
	equals(e) {
		return e.min.equals(this.min) && e.max.equals(this.max);
	}
	toJSON() {
		return {
			min: this.min.toArray(),
			max: this.max.toArray()
		};
	}
	fromJSON(e) {
		return this.min.fromArray(e.min), this.max.fromArray(e.max), this;
	}
}, zt = [
	/*@__PURE__*/ new L(),
	/*@__PURE__*/ new L(),
	/*@__PURE__*/ new L(),
	/*@__PURE__*/ new L(),
	/*@__PURE__*/ new L(),
	/*@__PURE__*/ new L(),
	/*@__PURE__*/ new L(),
	/*@__PURE__*/ new L()
], Bt = /*@__PURE__*/ new L(), Vt = /*@__PURE__*/ new Rt(), Ht = /*@__PURE__*/ new L(), Ut = /*@__PURE__*/ new L(), Wt = /*@__PURE__*/ new L(), Gt = /*@__PURE__*/ new L(), Kt = /*@__PURE__*/ new L(), qt = /*@__PURE__*/ new L(), Jt = /*@__PURE__*/ new L(), Yt = /*@__PURE__*/ new L(), Xt = /*@__PURE__*/ new L(), Zt = /*@__PURE__*/ new L();
function Qt(e, t, n, r, i) {
	for (let a = 0, o = e.length - 3; a <= o; a += 3) {
		Zt.fromArray(e, a);
		let o = i.x * Math.abs(Zt.x) + i.y * Math.abs(Zt.y) + i.z * Math.abs(Zt.z), s = t.dot(Zt), c = n.dot(Zt), l = r.dot(Zt);
		if (Math.max(-Math.max(s, c, l), Math.min(s, c, l)) > o) return !1;
	}
	return !0;
}
var R = /*@__PURE__*/ new L(), $t = /*@__PURE__*/ new Ce(), en = 0, tn = class extends j {
	constructor(e, t, n = !1) {
		if (super(), Array.isArray(e)) throw TypeError("THREE.BufferAttribute: array should be a Typed Array.");
		this.isBufferAttribute = !0, Object.defineProperty(this, "id", { value: en++ }), this.name = "", this.array = e, this.itemSize = t, this.count = e === void 0 ? 0 : e.length / t, this.normalized = n, this.usage = x, this.updateRanges = [], this.gpuType = s, this.version = 0, this._normalizationScale = e === void 0 ? void 0 : ye(e);
	}
	onUploadCallback() {}
	set needsUpdate(e) {
		e === !0 && this.version++;
	}
	setUsage(e) {
		return this.usage = e, this;
	}
	addUpdateRange(e, t) {
		this.updateRanges.push({
			start: e,
			count: t
		});
	}
	clearUpdateRanges() {
		this.updateRanges.length = 0;
	}
	copy(e) {
		return this.name = e.name, this.array = new e.array.constructor(e.array), this.itemSize = e.itemSize, this.count = e.count, this.normalized = e.normalized, this.usage = e.usage, this.gpuType = e.gpuType, this._normalizationScale = e._normalizationScale, this;
	}
	copyAt(e, t, n) {
		e *= this.itemSize, n *= t.itemSize;
		for (let r = 0, i = this.itemSize; r < i; r++) this.array[e + r] = t.array[n + r];
		return this;
	}
	copyArray(e) {
		return this.array.set(e), this;
	}
	applyMatrix3(e) {
		if (this.itemSize === 2) for (let t = 0, n = this.count; t < n; t++) $t.fromBufferAttribute(this, t), $t.applyMatrix3(e), this.setXY(t, $t.x, $t.y);
		else if (this.itemSize === 3) for (let t = 0, n = this.count; t < n; t++) R.fromBufferAttribute(this, t), R.applyMatrix3(e), this.setXYZ(t, R.x, R.y, R.z);
		return this;
	}
	applyMatrix4(e) {
		for (let t = 0, n = this.count; t < n; t++) R.fromBufferAttribute(this, t), R.applyMatrix4(e), this.setXYZ(t, R.x, R.y, R.z);
		return this;
	}
	applyNormalMatrix(e) {
		for (let t = 0, n = this.count; t < n; t++) R.fromBufferAttribute(this, t), R.applyNormalMatrix(e), this.setXYZ(t, R.x, R.y, R.z);
		return this;
	}
	transformDirection(e) {
		for (let t = 0, n = this.count; t < n; t++) R.fromBufferAttribute(this, t), R.transformDirection(e), this.setXYZ(t, R.x, R.y, R.z);
		return this;
	}
	set(e, t = 0) {
		return this.array.set(e, t), this;
	}
	getComponent(e, t) {
		let n = this.array[e * this.itemSize + t];
		return this.normalized && (n = this._denormalize(n)), n;
	}
	setComponent(e, t, n) {
		return this.normalized && (n = this._normalize(n)), this.array[e * this.itemSize + t] = n, this;
	}
	getX(e) {
		let t = this.array[e * this.itemSize];
		return this.normalized && (t = this._denormalize(t)), t;
	}
	setX(e, t) {
		return this.normalized && (t = this._normalize(t)), this.array[e * this.itemSize] = t, this;
	}
	getY(e) {
		let t = this.array[e * this.itemSize + 1];
		return this.normalized && (t = this._denormalize(t)), t;
	}
	setY(e, t) {
		return this.normalized && (t = this._normalize(t)), this.array[e * this.itemSize + 1] = t, this;
	}
	getZ(e) {
		let t = this.array[e * this.itemSize + 2];
		return this.normalized && (t = this._denormalize(t)), t;
	}
	setZ(e, t) {
		return this.normalized && (t = this._normalize(t)), this.array[e * this.itemSize + 2] = t, this;
	}
	getW(e) {
		let t = this.array[e * this.itemSize + 3];
		return this.normalized && (t = this._denormalize(t)), t;
	}
	setW(e, t) {
		return this.normalized && (t = this._normalize(t)), this.array[e * this.itemSize + 3] = t, this;
	}
	setXY(e, t, n) {
		return e *= this.itemSize, this.normalized && (t = this._normalize(t), n = this._normalize(n)), this.array[e + 0] = t, this.array[e + 1] = n, this;
	}
	setXYZ(e, t, n, r) {
		return e *= this.itemSize, this.normalized && (t = this._normalize(t), n = this._normalize(n), r = this._normalize(r)), this.array[e + 0] = t, this.array[e + 1] = n, this.array[e + 2] = r, this;
	}
	setXYZW(e, t, n, r, i) {
		return e *= this.itemSize, this.normalized && (t = this._normalize(t), n = this._normalize(n), r = this._normalize(r), i = this._normalize(i)), this.array[e + 0] = t, this.array[e + 1] = n, this.array[e + 2] = r, this.array[e + 3] = i, this;
	}
	onUpload(e) {
		return this.onUploadCallback = e, this;
	}
	clone() {
		return new this.constructor(this.array, this.itemSize).copy(this);
	}
	toJSON() {
		let e = {
			itemSize: this.itemSize,
			type: this.array.constructor.name,
			array: Array.from(this.array),
			normalized: this.normalized
		};
		return e.name = this.name, e.usage = this.usage, e.gpuType = this.gpuType, e;
	}
	dispose() {
		this.dispatchEvent({ type: "dispose" });
	}
	_denormalize(e) {
		let t = this._normalizationScale;
		return t === void 0 ? be(e, this.array) : Math.max(e / t, -1);
	}
	_normalize(e) {
		let t = this._normalizationScale;
		return t === void 0 ? xe(e, this.array) : Math.round(e * t);
	}
}, nn = class extends tn {
	constructor(e, t, n) {
		super(new Uint16Array(e), t, n);
	}
}, rn = class extends tn {
	constructor(e, t, n) {
		super(new Uint32Array(e), t, n);
	}
}, an = class extends tn {
	constructor(e, t, n) {
		super(new Float32Array(e), t, n);
	}
}, on = /*@__PURE__*/ new Rt(), sn = /*@__PURE__*/ new L(), cn = /*@__PURE__*/ new L(), ln = class {
	constructor(e = new L(), t = -1) {
		this.isSphere = !0, this.center = e, this.radius = t;
	}
	set(e, t) {
		return this.center.copy(e), this.radius = t, this;
	}
	setFromPoints(e, t) {
		let n = this.center;
		t === void 0 ? on.setFromPoints(e).getCenter(n) : n.copy(t);
		let r = 0;
		for (let t = 0, i = e.length; t < i; t++) r = Math.max(r, n.distanceToSquared(e[t]));
		return this.radius = Math.sqrt(r), this;
	}
	copy(e) {
		return this.center.copy(e.center), this.radius = e.radius, this;
	}
	isEmpty() {
		return this.radius < 0;
	}
	makeEmpty() {
		return this.center.set(0, 0, 0), this.radius = -1, this;
	}
	containsPoint(e) {
		return e.distanceToSquared(this.center) <= this.radius * this.radius;
	}
	distanceToPoint(e) {
		return e.distanceTo(this.center) - this.radius;
	}
	intersectsSphere(e) {
		let t = this.radius + e.radius;
		return e.center.distanceToSquared(this.center) <= t * t;
	}
	intersectsBox(e) {
		return e.intersectsSphere(this);
	}
	intersectsPlane(e) {
		return Math.abs(e.distanceToPoint(this.center)) <= this.radius;
	}
	clampPoint(e, t) {
		let n = this.center.distanceToSquared(e);
		return t.copy(e), n > this.radius * this.radius && (t.sub(this.center).normalize(), t.multiplyScalar(this.radius).add(this.center)), t;
	}
	getBoundingBox(e) {
		return this.isEmpty() ? (e.makeEmpty(), e) : (e.set(this.center, this.center), e.expandByScalar(this.radius), e);
	}
	applyMatrix4(e) {
		return this.center.applyMatrix4(e), this.radius *= e.getMaxScaleOnAxis(), this;
	}
	translate(e) {
		return this.center.add(e), this;
	}
	expandByPoint(e) {
		if (this.isEmpty()) return this.center.copy(e), this.radius = 0, this;
		sn.subVectors(e, this.center);
		let t = sn.lengthSq();
		if (t > this.radius * this.radius) {
			let e = Math.sqrt(t), n = (e - this.radius) * .5;
			this.center.addScaledVector(sn, n / e), this.radius += n;
		}
		return this;
	}
	union(e) {
		return e.isEmpty() ? this : this.isEmpty() ? (this.copy(e), this) : (this.center.equals(e.center) === !0 ? this.radius = Math.max(this.radius, e.radius) : (cn.subVectors(e.center, this.center).setLength(e.radius), this.expandByPoint(sn.copy(e.center).add(cn)), this.expandByPoint(sn.copy(e.center).sub(cn))), this);
	}
	equals(e) {
		return e.center.equals(this.center) && e.radius === this.radius;
	}
	clone() {
		return new this.constructor().copy(this);
	}
	toJSON() {
		return {
			radius: this.radius,
			center: this.center.toArray()
		};
	}
	fromJSON(e) {
		return this.radius = e.radius, this.center.fromArray(e.center), this;
	}
}, un = 0, dn = /*@__PURE__*/ new We(), fn = /*@__PURE__*/ new _t(), pn = /*@__PURE__*/ new L(), mn = /*@__PURE__*/ new Rt(), hn = /*@__PURE__*/ new Rt(), gn = /*@__PURE__*/ new L(), _n = class e extends j {
	constructor() {
		super(), this.isBufferGeometry = !0, Object.defineProperty(this, "id", { value: un++ }), this.uuid = P(), this.name = "", this.type = "BufferGeometry", this.index = null, this.indirect = null, this.indirectOffset = 0, this.attributes = {}, this.morphAttributes = {}, this.morphTargetsRelative = !1, this.groups = [], this.boundingBox = null, this.boundingSphere = null, this.drawRange = {
			start: 0,
			count: Infinity
		}, this.userData = {}, this._transformed = !1;
	}
	getIndex() {
		return this.index;
	}
	setIndex(e) {
		return this.index = Array.isArray(e) ? new (C(e) ? rn : nn)(e, 1) : e, this;
	}
	setIndirect(e, t = 0) {
		return this.indirect = e, this.indirectOffset = t, this;
	}
	getIndirect() {
		return this.indirect;
	}
	getAttribute(e) {
		return this.attributes[e];
	}
	setAttribute(e, t) {
		return this.attributes[e] = t, this;
	}
	deleteAttribute(e) {
		return delete this.attributes[e], this;
	}
	hasAttribute(e) {
		return this.attributes[e] !== void 0;
	}
	addGroup(e, t, n = 0) {
		this.groups.push({
			start: e,
			count: t,
			materialIndex: n
		});
	}
	clearGroups() {
		this.groups = [];
	}
	setDrawRange(e, t) {
		this.drawRange.start = e, this.drawRange.count = t;
	}
	applyMatrix4(e) {
		let t = this.attributes.position;
		t !== void 0 && (t.applyMatrix4(e), t.needsUpdate = !0);
		let n = this.attributes.normal;
		if (n !== void 0) {
			let t = new De().getNormalMatrix(e);
			n.applyNormalMatrix(t), n.needsUpdate = !0;
		}
		let r = this.attributes.tangent;
		return r !== void 0 && (r.transformDirection(e), r.needsUpdate = !0), this.boundingBox !== null && this.computeBoundingBox(), this.boundingSphere !== null && this.computeBoundingSphere(), this._transformed = !0, this;
	}
	applyQuaternion(e) {
		return dn.makeRotationFromQuaternion(e), this.applyMatrix4(dn), this;
	}
	rotateX(e) {
		return dn.makeRotationX(e), this.applyMatrix4(dn), this;
	}
	rotateY(e) {
		return dn.makeRotationY(e), this.applyMatrix4(dn), this;
	}
	rotateZ(e) {
		return dn.makeRotationZ(e), this.applyMatrix4(dn), this;
	}
	translate(e, t, n) {
		return dn.makeTranslation(e, t, n), this.applyMatrix4(dn), this;
	}
	scale(e, t, n) {
		return dn.makeScale(e, t, n), this.applyMatrix4(dn), this;
	}
	lookAt(e) {
		return fn.lookAt(e), fn.updateMatrix(), this.applyMatrix4(fn.matrix), this;
	}
	center() {
		return this.computeBoundingBox(), this.boundingBox.getCenter(pn).negate(), this.translate(pn.x, pn.y, pn.z), this;
	}
	setFromPoints(e) {
		let t = this.getAttribute("position");
		if (t === void 0) {
			let t = [];
			for (let n = 0, r = e.length; n < r; n++) {
				let r = e[n];
				t.push(r.x, r.y, r.z || 0);
			}
			this.setAttribute("position", new an(t, 3));
		} else {
			let n = Math.min(e.length, t.count);
			for (let r = 0; r < n; r++) {
				let n = e[r];
				t.setXYZ(r, n.x, n.y, n.z || 0);
			}
			e.length > t.count && O("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."), t.needsUpdate = !0;
		}
		return this;
	}
	computeBoundingBox() {
		this.boundingBox === null && (this.boundingBox = new Rt());
		let e = this.attributes.position, t = this.morphAttributes.position;
		if (e && e.isGLBufferAttribute) k("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.", this), this.boundingBox.set(new L(-Infinity, -Infinity, -Infinity), new L(Infinity, Infinity, Infinity));
		else {
			if (e !== void 0) {
				if (this.boundingBox.setFromBufferAttribute(e), t) for (let e = 0, n = t.length; e < n; e++) {
					let n = t[e];
					mn.setFromBufferAttribute(n), this.morphTargetsRelative ? (gn.addVectors(this.boundingBox.min, mn.min), this.boundingBox.expandByPoint(gn), gn.addVectors(this.boundingBox.max, mn.max), this.boundingBox.expandByPoint(gn)) : (this.boundingBox.expandByPoint(mn.min), this.boundingBox.expandByPoint(mn.max));
				}
			} else this.boundingBox.makeEmpty();
			(isNaN(this.boundingBox.min.x) || isNaN(this.boundingBox.min.y) || isNaN(this.boundingBox.min.z)) && k("BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The \"position\" attribute is likely to have NaN values.", this);
		}
	}
	computeBoundingSphere() {
		this.boundingSphere === null && (this.boundingSphere = new ln());
		let e = this.attributes.position, t = this.morphAttributes.position;
		if (e && e.isGLBufferAttribute) k("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.", this), this.boundingSphere.set(new L(), Infinity);
		else if (e) {
			let n = this.boundingSphere.center;
			if (mn.setFromBufferAttribute(e), t) for (let e = 0, n = t.length; e < n; e++) {
				let n = t[e];
				hn.setFromBufferAttribute(n), this.morphTargetsRelative ? (gn.addVectors(mn.min, hn.min), mn.expandByPoint(gn), gn.addVectors(mn.max, hn.max), mn.expandByPoint(gn)) : (mn.expandByPoint(hn.min), mn.expandByPoint(hn.max));
			}
			mn.getCenter(n);
			let r = 0;
			for (let t = 0, i = e.count; t < i; t++) gn.fromBufferAttribute(e, t), r = Math.max(r, n.distanceToSquared(gn));
			if (t) for (let i = 0, a = t.length; i < a; i++) {
				let a = t[i], o = this.morphTargetsRelative;
				for (let t = 0, i = a.count; t < i; t++) gn.fromBufferAttribute(a, t), o && (pn.fromBufferAttribute(e, t), gn.add(pn)), r = Math.max(r, n.distanceToSquared(gn));
			}
			this.boundingSphere.radius = Math.sqrt(r), isNaN(this.boundingSphere.radius) && k("BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The \"position\" attribute is likely to have NaN values.", this);
		}
	}
	computeTangents() {
		let e = this.index, t = this.attributes;
		if (e === null || t.position === void 0 || t.normal === void 0 || t.uv === void 0) {
			k("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");
			return;
		}
		let n = t.position, r = t.normal, i = t.uv, a = this.getAttribute("tangent");
		(a === void 0 || a.count !== n.count) && (a = new tn(new Float32Array(4 * n.count), 4), this.setAttribute("tangent", a));
		let o = [], s = [], c = new Uint8Array(n.count);
		for (let e = 0; e < n.count; e++) o[e] = new L(), s[e] = new L();
		let l = new L(), u = new L(), d = new L(), f = new Ce(), p = new Ce(), m = new Ce(), h = new L(), g = new L();
		function _(e, t, r) {
			c[e] = c[t] = c[r] = 1, l.fromBufferAttribute(n, e), u.fromBufferAttribute(n, t), d.fromBufferAttribute(n, r), f.fromBufferAttribute(i, e), p.fromBufferAttribute(i, t), m.fromBufferAttribute(i, r), u.sub(l), d.sub(l), p.sub(f), m.sub(f);
			let a = 1 / (p.x * m.y - m.x * p.y);
			isFinite(a) && (h.copy(u).multiplyScalar(m.y).addScaledVector(d, -p.y).multiplyScalar(a), g.copy(d).multiplyScalar(p.x).addScaledVector(u, -m.x).multiplyScalar(a), o[e].add(h), o[t].add(h), o[r].add(h), s[e].add(g), s[t].add(g), s[r].add(g));
		}
		let v = this.groups;
		v.length === 0 && (v = [{
			start: 0,
			count: e.count
		}]);
		for (let t = 0, n = v.length; t < n; ++t) {
			let n = v[t], r = n.start, i = n.count;
			for (let t = r, n = r + i; t < n; t += 3) _(e.getX(t + 0), e.getX(t + 1), e.getX(t + 2));
		}
		let y = new L(), b = new L(), x = new L(), S = new L();
		function C(e) {
			x.fromBufferAttribute(r, e), S.copy(x);
			let t = o[e];
			y.copy(t), y.sub(x.multiplyScalar(x.dot(t))).normalize(), b.crossVectors(S, t);
			let n = b.dot(s[e]) < 0 ? -1 : 1;
			a.setXYZW(e, y.x, y.y, y.z, n);
		}
		for (let e = 0, t = n.count; e < t; ++e) c[e] && C(e);
		this._transformed = !0;
	}
	computeVertexNormals() {
		let e = this.index, t = this.getAttribute("position");
		if (t !== void 0) {
			let n = this.getAttribute("normal");
			if (n === void 0 || n.count !== t.count) n = new tn(new Float32Array(t.count * 3), 3), this.setAttribute("normal", n);
			else for (let e = 0, t = n.count; e < t; e++) n.setXYZ(e, 0, 0, 0);
			let r = new L(), i = new L(), a = new L(), o = new L(), s = new L(), c = new L(), l = new L(), u = new L();
			if (e) for (let d = 0, f = e.count; d < f; d += 3) {
				let f = e.getX(d + 0), p = e.getX(d + 1), m = e.getX(d + 2);
				r.fromBufferAttribute(t, f), i.fromBufferAttribute(t, p), a.fromBufferAttribute(t, m), l.subVectors(a, i), u.subVectors(r, i), l.cross(u), o.fromBufferAttribute(n, f), s.fromBufferAttribute(n, p), c.fromBufferAttribute(n, m), o.add(l), s.add(l), c.add(l), n.setXYZ(f, o.x, o.y, o.z), n.setXYZ(p, s.x, s.y, s.z), n.setXYZ(m, c.x, c.y, c.z);
			}
			else for (let e = 0, o = t.count; e < o; e += 3) r.fromBufferAttribute(t, e + 0), i.fromBufferAttribute(t, e + 1), a.fromBufferAttribute(t, e + 2), l.subVectors(a, i), u.subVectors(r, i), l.cross(u), n.setXYZ(e + 0, l.x, l.y, l.z), n.setXYZ(e + 1, l.x, l.y, l.z), n.setXYZ(e + 2, l.x, l.y, l.z);
			this.normalizeNormals(), n.needsUpdate = !0;
		}
	}
	normalizeNormals() {
		let e = this.attributes.normal;
		for (let t = 0, n = e.count; t < n; t++) gn.fromBufferAttribute(e, t), gn.normalize(), e.setXYZ(t, gn.x, gn.y, gn.z);
	}
	toNonIndexed() {
		function t(e, t) {
			let n = e.array, r = e.itemSize, i = e.normalized, a = new n.constructor(t.length * r), o = 0, s = 0;
			for (let i = 0, c = t.length; i < c; i++) {
				o = e.isInterleavedBufferAttribute ? t[i] * e.data.stride + e.offset : t[i] * r;
				for (let e = 0; e < r; e++) a[s++] = n[o++];
			}
			return new tn(a, r, i);
		}
		if (this.index === null) return O("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."), this;
		let n = new e(), r = this.index.array, i = this.attributes;
		for (let e in i) {
			let a = i[e], o = t(a, r);
			n.setAttribute(e, o);
		}
		let a = this.morphAttributes;
		for (let e in a) {
			let i = [], o = a[e];
			for (let e = 0, n = o.length; e < n; e++) {
				let n = o[e], a = t(n, r);
				i.push(a);
			}
			n.morphAttributes[e] = i;
		}
		n.morphTargetsRelative = this.morphTargetsRelative;
		let o = this.groups;
		for (let e = 0, t = o.length; e < t; e++) {
			let t = o[e];
			n.addGroup(t.start, t.count, t.materialIndex);
		}
		return n;
	}
	toJSON() {
		let e = { metadata: {
			version: 4.7,
			type: "BufferGeometry",
			generator: "BufferGeometry.toJSON"
		} };
		if (e.uuid = this.uuid, e.type = this.parameters !== void 0 && this._transformed === !0 ? "BufferGeometry" : this.type, e.name = this.name, Object.keys(this.userData).length > 0 && (e.userData = this.userData), this.parameters !== void 0 && this._transformed !== !0) {
			let t = this.parameters;
			for (let n in t) t[n] !== void 0 && (e[n] = t[n]);
			return e;
		}
		e.data = { attributes: {} };
		let t = this.index;
		t !== null && (e.data.index = {
			type: t.array.constructor.name,
			array: Array.prototype.slice.call(t.array)
		});
		let n = this.attributes;
		for (let t in n) {
			let r = n[t];
			e.data.attributes[t] = r.toJSON(e.data);
		}
		let r = {}, i = !1;
		for (let t in this.morphAttributes) {
			let n = this.morphAttributes[t], a = [];
			for (let t = 0, r = n.length; t < r; t++) {
				let r = n[t];
				a.push(r.toJSON(e.data));
			}
			a.length > 0 && (r[t] = a, i = !0);
		}
		i && (e.data.morphAttributes = r, e.data.morphTargetsRelative = this.morphTargetsRelative);
		let a = this.groups;
		a.length > 0 && (e.data.groups = JSON.parse(JSON.stringify(a)));
		let o = this.boundingSphere;
		return o !== null && (e.data.boundingSphere = o.toJSON()), e;
	}
	clone() {
		return new this.constructor().copy(this);
	}
	copy(e) {
		this.index = null, this.attributes = {}, this.morphAttributes = {}, this.groups = [], this.boundingBox = null, this.boundingSphere = null;
		let t = {};
		this.name = e.name;
		let n = e.index;
		n !== null && this.setIndex(n.clone());
		let r = e.attributes;
		for (let e in r) {
			let n = r[e];
			this.setAttribute(e, n.clone(t));
		}
		let i = e.morphAttributes;
		for (let e in i) {
			let n = [], r = i[e];
			for (let e = 0, i = r.length; e < i; e++) n.push(r[e].clone(t));
			this.morphAttributes[e] = n;
		}
		this.morphTargetsRelative = e.morphTargetsRelative;
		let a = e.groups;
		for (let e = 0, t = a.length; e < t; e++) {
			let t = a[e];
			this.addGroup(t.start, t.count, t.materialIndex);
		}
		let o = e.boundingBox;
		o !== null && (this.boundingBox = o.clone());
		let s = e.boundingSphere;
		return s !== null && (this.boundingSphere = s.clone()), this.drawRange.start = e.drawRange.start, this.drawRange.count = e.drawRange.count, this.userData = e.userData, this._transformed = e._transformed, this;
	}
	dispose() {
		this.dispatchEvent({ type: "dispose" });
	}
}, vn = /*@__PURE__*/ new L(), yn = /*@__PURE__*/ new L(), bn = /*@__PURE__*/ new De(), xn = class {
	constructor(e = new L(1, 0, 0), t = 0) {
		this.isPlane = !0, this.normal = e, this.constant = t;
	}
	set(e, t) {
		return this.normal.copy(e), this.constant = t, this;
	}
	setComponents(e, t, n, r) {
		return this.normal.set(e, t, n), this.constant = r, this;
	}
	setFromNormalAndCoplanarPoint(e, t) {
		return this.normal.copy(e), this.constant = -t.dot(this.normal), this;
	}
	setFromCoplanarPoints(e, t, n) {
		let r = vn.subVectors(n, t).cross(yn.subVectors(e, t)).normalize();
		return this.setFromNormalAndCoplanarPoint(r, e), this;
	}
	copy(e) {
		return this.normal.copy(e.normal), this.constant = e.constant, this;
	}
	normalize() {
		let e = 1 / this.normal.length();
		return this.normal.multiplyScalar(e), this.constant *= e, this;
	}
	negate() {
		return this.constant *= -1, this.normal.negate(), this;
	}
	distanceToPoint(e) {
		return this.normal.dot(e) + this.constant;
	}
	distanceToSphere(e) {
		return this.distanceToPoint(e.center) - e.radius;
	}
	projectPoint(e, t) {
		return t.copy(e).addScaledVector(this.normal, -this.distanceToPoint(e));
	}
	intersectLine(e, t, n = !0) {
		let r = e.delta(vn), i = this.normal.dot(r);
		if (i === 0) return this.distanceToPoint(e.start) === 0 ? t.copy(e.start) : null;
		let a = -(e.start.dot(this.normal) + this.constant) / i;
		return n === !0 && (a < 0 || a > 1) ? null : t.copy(e.start).addScaledVector(r, a);
	}
	intersectsLine(e) {
		let t = this.distanceToPoint(e.start), n = this.distanceToPoint(e.end);
		return t < 0 && n > 0 || n < 0 && t > 0;
	}
	intersectsBox(e) {
		return e.intersectsPlane(this);
	}
	intersectsSphere(e) {
		return e.intersectsPlane(this);
	}
	coplanarPoint(e) {
		return e.copy(this.normal).multiplyScalar(-this.constant);
	}
	applyMatrix4(e, t) {
		let n = t || bn.getNormalMatrix(e), r = this.coplanarPoint(vn).applyMatrix4(e), i = this.normal.applyMatrix3(n).normalize();
		return this.constant = -r.dot(i), this;
	}
	translate(e) {
		return this.constant -= e.dot(this.normal), this;
	}
	equals(e) {
		return e.normal.equals(this.normal) && e.constant === this.constant;
	}
	clone() {
		return new this.constructor().copy(this);
	}
	toJSON() {
		return {
			normal: this.normal.toArray(),
			constant: this.constant
		};
	}
	fromJSON(e) {
		return this.normal.fromArray(e.normal), this.constant = e.constant, this;
	}
}, Sn = 0, Cn = class extends j {
	constructor() {
		super(), this.isMaterial = !0, Object.defineProperty(this, "id", { value: Sn++ }), this.uuid = P(), this.name = "", this.type = "Material", this.blending = 1, this.side = 0, this.vertexColors = !1, this.opacity = 1, this.transparent = !1, this.alphaHash = !1, this.blendSrc = 204, this.blendDst = 205, this.blendEquation = 100, this.blendSrcAlpha = null, this.blendDstAlpha = null, this.blendEquationAlpha = null, this.blendColor = new St(0, 0, 0), this.blendAlpha = 0, this.depthFunc = 3, this.depthTest = !0, this.depthWrite = !0, this.stencilWriteMask = 255, this.stencilFunc = 519, this.stencilRef = 0, this.stencilFuncMask = 255, this.stencilFail = b, this.stencilZFail = b, this.stencilZPass = b, this.stencilWrite = !1, this.clippingPlanes = null, this.clipIntersection = !1, this.clipShadows = !1, this.shadowSide = null, this.colorWrite = !0, this.precision = null, this.polygonOffset = !1, this.polygonOffsetFactor = 0, this.polygonOffsetUnits = 0, this.dithering = !1, this.alphaToCoverage = !1, this.premultipliedAlpha = !1, this.forceSinglePass = !1, this.allowOverride = !0, this.visible = !0, this.toneMapped = !0, this.userData = {}, this.version = 0, this._alphaTest = 0;
	}
	get alphaTest() {
		return this._alphaTest;
	}
	set alphaTest(e) {
		this._alphaTest > 0 != e > 0 && this.version++, this._alphaTest = e;
	}
	onBeforeRender() {}
	onBeforeCompile() {}
	customProgramCacheKey() {
		return this.onBeforeCompile.toString();
	}
	setValues(e) {
		if (e !== void 0) for (let t in e) {
			let n = e[t];
			if (n === void 0) {
				O(`Material: parameter '${t}' has value of undefined.`);
				continue;
			}
			let r = this[t];
			r === void 0 ? O(`Material: '${t}' is not a property of THREE.${this.type}.`) : r && r.isColor ? r.set(n) : r && r.isVector2 && n && n.isVector2 || r && r.isEuler && n && n.isEuler || r && r.isVector3 && n && n.isVector3 ? r.copy(n) : this[t] = n;
		}
	}
	toJSON(e) {
		let t = e === void 0 || typeof e == "string";
		t && (e = {
			textures: {},
			images: {}
		});
		let n = { metadata: {
			version: 4.7,
			type: "Material",
			generator: "Material.toJSON"
		} };
		n.uuid = this.uuid, n.type = this.type, n.blending = this.blending, n.side = this.side, n.shadowSide = this.shadowSide, n.vertexColors = this.vertexColors, n.opacity = this.opacity, n.transparent = this.transparent, n.blendSrc = this.blendSrc, n.blendDst = this.blendDst, n.blendEquation = this.blendEquation, n.blendSrcAlpha = this.blendSrcAlpha, n.blendDstAlpha = this.blendDstAlpha, n.blendEquationAlpha = this.blendEquationAlpha, n.blendColor = this.blendColor.getHex(), n.blendAlpha = this.blendAlpha, n.depthFunc = this.depthFunc, n.depthTest = this.depthTest, n.depthWrite = this.depthWrite, n.colorWrite = this.colorWrite, n.clipIntersection = this.clipIntersection, n.clipShadows = this.clipShadows, n.stencilWriteMask = this.stencilWriteMask, n.stencilFunc = this.stencilFunc, n.stencilRef = this.stencilRef, n.stencilFuncMask = this.stencilFuncMask, n.stencilFail = this.stencilFail, n.stencilZFail = this.stencilZFail, n.stencilZPass = this.stencilZPass, n.stencilWrite = this.stencilWrite, n.polygonOffset = this.polygonOffset, n.polygonOffsetFactor = this.polygonOffsetFactor, n.polygonOffsetUnits = this.polygonOffsetUnits, n.dithering = this.dithering, n.alphaTest = this.alphaTest, n.alphaHash = this.alphaHash, n.alphaToCoverage = this.alphaToCoverage, n.premultipliedAlpha = this.premultipliedAlpha, n.forceSinglePass = this.forceSinglePass, n.allowOverride = this.allowOverride, n.visible = this.visible, n.toneMapped = this.toneMapped, n.name = this.name, this.color && this.color.isColor && (n.color = this.color.getHex()), this.roughness !== void 0 && (n.roughness = this.roughness), this.metalness !== void 0 && (n.metalness = this.metalness), this.sheen !== void 0 && (n.sheen = this.sheen), this.sheenColor && this.sheenColor.isColor && (n.sheenColor = this.sheenColor.getHex()), this.sheenRoughness !== void 0 && (n.sheenRoughness = this.sheenRoughness), this.emissive && this.emissive.isColor && (n.emissive = this.emissive.getHex()), this.emissiveIntensity !== void 0 && (n.emissiveIntensity = this.emissiveIntensity), this.specular && this.specular.isColor && (n.specular = this.specular.getHex()), this.specularIntensity !== void 0 && (n.specularIntensity = this.specularIntensity), this.specularColor && this.specularColor.isColor && (n.specularColor = this.specularColor.getHex()), this.shininess !== void 0 && (n.shininess = this.shininess), this.clearcoat !== void 0 && (n.clearcoat = this.clearcoat), this.clearcoatRoughness !== void 0 && (n.clearcoatRoughness = this.clearcoatRoughness), this.diffuseRoughness !== void 0 && (n.diffuseRoughness = this.diffuseRoughness), this.diffuseRoughnessMap && this.diffuseRoughnessMap.isTexture && (n.diffuseRoughnessMap = this.diffuseRoughnessMap.toJSON(e).uuid), this.clearcoatMap && this.clearcoatMap.isTexture && (n.clearcoatMap = this.clearcoatMap.toJSON(e).uuid), this.clearcoatRoughnessMap && this.clearcoatRoughnessMap.isTexture && (n.clearcoatRoughnessMap = this.clearcoatRoughnessMap.toJSON(e).uuid), this.clearcoatNormalMap && this.clearcoatNormalMap.isTexture && (n.clearcoatNormalMap = this.clearcoatNormalMap.toJSON(e).uuid, n.clearcoatNormalScale = this.clearcoatNormalScale.toArray()), this.sheenColorMap && this.sheenColorMap.isTexture && (n.sheenColorMap = this.sheenColorMap.toJSON(e).uuid), this.sheenRoughnessMap && this.sheenRoughnessMap.isTexture && (n.sheenRoughnessMap = this.sheenRoughnessMap.toJSON(e).uuid), this.dispersion !== void 0 && (n.dispersion = this.dispersion), this.retroreflectivity !== void 0 && (n.retroreflectivity = this.retroreflectivity), this.iridescence !== void 0 && (n.iridescence = this.iridescence), this.iridescenceIOR !== void 0 && (n.iridescenceIOR = this.iridescenceIOR), this.iridescenceThicknessMinimum !== void 0 && (n.iridescenceThicknessMinimum = this.iridescenceThicknessMinimum), this.iridescenceThicknessMaximum !== void 0 && (n.iridescenceThicknessMaximum = this.iridescenceThicknessMaximum), this.iridescenceMap && this.iridescenceMap.isTexture && (n.iridescenceMap = this.iridescenceMap.toJSON(e).uuid), this.iridescenceThicknessMap && this.iridescenceThicknessMap.isTexture && (n.iridescenceThicknessMap = this.iridescenceThicknessMap.toJSON(e).uuid), this.anisotropy !== void 0 && (n.anisotropy = this.anisotropy), this.anisotropyRotation !== void 0 && (n.anisotropyRotation = this.anisotropyRotation), this.anisotropyMap && this.anisotropyMap.isTexture && (n.anisotropyMap = this.anisotropyMap.toJSON(e).uuid), this.map && this.map.isTexture && (n.map = this.map.toJSON(e).uuid), this.matcap && this.matcap.isTexture && (n.matcap = this.matcap.toJSON(e).uuid), this.alphaMap && this.alphaMap.isTexture && (n.alphaMap = this.alphaMap.toJSON(e).uuid), this.lightMap && this.lightMap.isTexture && (n.lightMap = this.lightMap.toJSON(e).uuid, n.lightMapIntensity = this.lightMapIntensity), this.aoMap && this.aoMap.isTexture && (n.aoMap = this.aoMap.toJSON(e).uuid, n.aoMapIntensity = this.aoMapIntensity), this.bumpMap && this.bumpMap.isTexture && (n.bumpMap = this.bumpMap.toJSON(e).uuid, n.bumpScale = this.bumpScale), this.normalMap && this.normalMap.isTexture && (n.normalMap = this.normalMap.toJSON(e).uuid, n.normalMapType = this.normalMapType, n.normalScale = this.normalScale.toArray()), this.displacementMap && this.displacementMap.isTexture && (n.displacementMap = this.displacementMap.toJSON(e).uuid, n.displacementScale = this.displacementScale, n.displacementBias = this.displacementBias), this.roughnessMap && this.roughnessMap.isTexture && (n.roughnessMap = this.roughnessMap.toJSON(e).uuid), this.metalnessMap && this.metalnessMap.isTexture && (n.metalnessMap = this.metalnessMap.toJSON(e).uuid), this.emissiveMap && this.emissiveMap.isTexture && (n.emissiveMap = this.emissiveMap.toJSON(e).uuid), this.specularMap && this.specularMap.isTexture && (n.specularMap = this.specularMap.toJSON(e).uuid), this.specularIntensityMap && this.specularIntensityMap.isTexture && (n.specularIntensityMap = this.specularIntensityMap.toJSON(e).uuid), this.specularColorMap && this.specularColorMap.isTexture && (n.specularColorMap = this.specularColorMap.toJSON(e).uuid), this.envMap && this.envMap.isTexture && (n.envMap = this.envMap.toJSON(e).uuid, this.combine !== void 0 && (n.combine = this.combine)), this.envMapRotation !== void 0 && (n.envMapRotation = this.envMapRotation.toArray()), this.envMapIntensity !== void 0 && (n.envMapIntensity = this.envMapIntensity), this.reflectivity !== void 0 && (n.reflectivity = this.reflectivity), this.refractionRatio !== void 0 && (n.refractionRatio = this.refractionRatio), this.gradientMap && this.gradientMap.isTexture && (n.gradientMap = this.gradientMap.toJSON(e).uuid), this.transmission !== void 0 && (n.transmission = this.transmission), this.transmissionMap && this.transmissionMap.isTexture && (n.transmissionMap = this.transmissionMap.toJSON(e).uuid), this.thickness !== void 0 && (n.thickness = this.thickness), this.thicknessMap && this.thicknessMap.isTexture && (n.thicknessMap = this.thicknessMap.toJSON(e).uuid), this.attenuationDistance !== void 0 && (n.attenuationDistance = this.attenuationDistance), this.attenuationColor !== void 0 && (n.attenuationColor = this.attenuationColor.getHex()), this.size !== void 0 && (n.size = this.size), this.sizeAttenuation !== void 0 && (n.sizeAttenuation = this.sizeAttenuation), Array.isArray(this.clippingPlanes) && this.clippingPlanes.length > 0 && (n.clippingPlanes = this.clippingPlanes.map((e) => e.toJSON())), this.rotation !== void 0 && (n.rotation = this.rotation), this.depthPacking !== void 0 && (n.depthPacking = this.depthPacking), this.linewidth !== void 0 && (n.linewidth = this.linewidth), this.linecap !== void 0 && (n.linecap = this.linecap), this.linejoin !== void 0 && (n.linejoin = this.linejoin), this.dashSize !== void 0 && (n.dashSize = this.dashSize), this.gapSize !== void 0 && (n.gapSize = this.gapSize), this.scale !== void 0 && (n.scale = this.scale), this.wireframe !== void 0 && (n.wireframe = this.wireframe), this.wireframeLinewidth !== void 0 && (n.wireframeLinewidth = this.wireframeLinewidth), this.wireframeLinecap !== void 0 && (n.wireframeLinecap = this.wireframeLinecap), this.wireframeLinejoin !== void 0 && (n.wireframeLinejoin = this.wireframeLinejoin), this.flatShading !== void 0 && (n.flatShading = this.flatShading), this.fog !== void 0 && (n.fog = this.fog), Object.keys(this.userData).length > 0 && (n.userData = this.userData);
		function r(e) {
			let t = [];
			for (let n in e) {
				let r = e[n];
				delete r.metadata, t.push(r);
			}
			return t;
		}
		if (t) {
			let t = r(e.textures), i = r(e.images);
			t.length > 0 && (n.textures = t), i.length > 0 && (n.images = i);
		}
		return n;
	}
	fromJSON(e, t) {
		if (e.uuid !== void 0 && (this.uuid = e.uuid), e.name !== void 0 && (this.name = e.name), e.color !== void 0 && this.color !== void 0 && this.color.setHex(e.color), e.roughness !== void 0 && (this.roughness = e.roughness), e.metalness !== void 0 && (this.metalness = e.metalness), e.sheen !== void 0 && (this.sheen = e.sheen), e.sheenColor !== void 0 && (this.sheenColor = new St().setHex(e.sheenColor)), e.sheenRoughness !== void 0 && (this.sheenRoughness = e.sheenRoughness), e.emissive !== void 0 && this.emissive !== void 0 && this.emissive.setHex(e.emissive), e.specular !== void 0 && this.specular !== void 0 && this.specular.setHex(e.specular), e.specularIntensity !== void 0 && (this.specularIntensity = e.specularIntensity), e.specularColor !== void 0 && this.specularColor !== void 0 && this.specularColor.setHex(e.specularColor), e.shininess !== void 0 && (this.shininess = e.shininess), e.clearcoat !== void 0 && (this.clearcoat = e.clearcoat), e.clearcoatRoughness !== void 0 && (this.clearcoatRoughness = e.clearcoatRoughness), e.diffuseRoughness !== void 0 && (this.diffuseRoughness = e.diffuseRoughness), e.dispersion !== void 0 && (this.dispersion = e.dispersion), e.retroreflectivity !== void 0 && (this.retroreflectivity = e.retroreflectivity), e.iridescence !== void 0 && (this.iridescence = e.iridescence), e.iridescenceIOR !== void 0 && (this.iridescenceIOR = e.iridescenceIOR), e.iridescenceThicknessMinimum !== void 0 && (this.iridescenceThicknessMinimum = e.iridescenceThicknessMinimum), e.iridescenceThicknessMaximum !== void 0 && (this.iridescenceThicknessMaximum = e.iridescenceThicknessMaximum), e.iridescenceThicknessRange !== void 0 && (this.iridescenceThicknessMinimum = e.iridescenceThicknessRange[0], this.iridescenceThicknessMaximum = e.iridescenceThicknessRange[1]), e.transmission !== void 0 && (this.transmission = e.transmission), e.thickness !== void 0 && (this.thickness = e.thickness), e.attenuationDistance !== void 0 && (this.attenuationDistance = e.attenuationDistance), e.attenuationColor !== void 0 && this.attenuationColor !== void 0 && this.attenuationColor.setHex(e.attenuationColor), e.anisotropy !== void 0 && (this.anisotropy = e.anisotropy), e.anisotropyRotation !== void 0 && (this.anisotropyRotation = e.anisotropyRotation), e.fog !== void 0 && (this.fog = e.fog), e.flatShading !== void 0 && (this.flatShading = e.flatShading), e.blending !== void 0 && (this.blending = e.blending), e.combine !== void 0 && (this.combine = e.combine), e.side !== void 0 && (this.side = e.side), e.shadowSide !== void 0 && (this.shadowSide = e.shadowSide), e.opacity !== void 0 && (this.opacity = e.opacity), e.transparent !== void 0 && (this.transparent = e.transparent), e.alphaTest !== void 0 && (this.alphaTest = e.alphaTest), e.alphaHash !== void 0 && (this.alphaHash = e.alphaHash), e.depthFunc !== void 0 && (this.depthFunc = e.depthFunc), e.depthTest !== void 0 && (this.depthTest = e.depthTest), e.depthWrite !== void 0 && (this.depthWrite = e.depthWrite), e.colorWrite !== void 0 && (this.colorWrite = e.colorWrite), e.clippingPlanes !== void 0 && (this.clippingPlanes = e.clippingPlanes.map((e) => new xn().fromJSON(e))), e.clipIntersection !== void 0 && (this.clipIntersection = e.clipIntersection), e.clipShadows !== void 0 && (this.clipShadows = e.clipShadows), e.depthPacking !== void 0 && (this.depthPacking = e.depthPacking), e.blendSrc !== void 0 && (this.blendSrc = e.blendSrc), e.blendDst !== void 0 && (this.blendDst = e.blendDst), e.blendEquation !== void 0 && (this.blendEquation = e.blendEquation), e.blendSrcAlpha !== void 0 && (this.blendSrcAlpha = e.blendSrcAlpha), e.blendDstAlpha !== void 0 && (this.blendDstAlpha = e.blendDstAlpha), e.blendEquationAlpha !== void 0 && (this.blendEquationAlpha = e.blendEquationAlpha), e.blendColor !== void 0 && this.blendColor !== void 0 && this.blendColor.setHex(e.blendColor), e.blendAlpha !== void 0 && (this.blendAlpha = e.blendAlpha), e.stencilWriteMask !== void 0 && (this.stencilWriteMask = e.stencilWriteMask), e.stencilFunc !== void 0 && (this.stencilFunc = e.stencilFunc), e.stencilRef !== void 0 && (this.stencilRef = e.stencilRef), e.stencilFuncMask !== void 0 && (this.stencilFuncMask = e.stencilFuncMask), e.stencilFail !== void 0 && (this.stencilFail = e.stencilFail), e.stencilZFail !== void 0 && (this.stencilZFail = e.stencilZFail), e.stencilZPass !== void 0 && (this.stencilZPass = e.stencilZPass), e.stencilWrite !== void 0 && (this.stencilWrite = e.stencilWrite), e.wireframe !== void 0 && (this.wireframe = e.wireframe), e.wireframeLinewidth !== void 0 && (this.wireframeLinewidth = e.wireframeLinewidth), e.wireframeLinecap !== void 0 && (this.wireframeLinecap = e.wireframeLinecap), e.wireframeLinejoin !== void 0 && (this.wireframeLinejoin = e.wireframeLinejoin), e.rotation !== void 0 && (this.rotation = e.rotation), e.linewidth !== void 0 && (this.linewidth = e.linewidth), e.linecap !== void 0 && (this.linecap = e.linecap), e.linejoin !== void 0 && (this.linejoin = e.linejoin), e.dashSize !== void 0 && (this.dashSize = e.dashSize), e.gapSize !== void 0 && (this.gapSize = e.gapSize), e.scale !== void 0 && (this.scale = e.scale), e.polygonOffset !== void 0 && (this.polygonOffset = e.polygonOffset), e.polygonOffsetFactor !== void 0 && (this.polygonOffsetFactor = e.polygonOffsetFactor), e.polygonOffsetUnits !== void 0 && (this.polygonOffsetUnits = e.polygonOffsetUnits), e.dithering !== void 0 && (this.dithering = e.dithering), e.alphaToCoverage !== void 0 && (this.alphaToCoverage = e.alphaToCoverage), e.premultipliedAlpha !== void 0 && (this.premultipliedAlpha = e.premultipliedAlpha), e.forceSinglePass !== void 0 && (this.forceSinglePass = e.forceSinglePass), e.allowOverride !== void 0 && (this.allowOverride = e.allowOverride), e.visible !== void 0 && (this.visible = e.visible), e.toneMapped !== void 0 && (this.toneMapped = e.toneMapped), e.userData !== void 0 && (this.userData = e.userData), e.vertexColors !== void 0 && (this.vertexColors = typeof e.vertexColors == "number" ? e.vertexColors > 0 : e.vertexColors), e.size !== void 0 && (this.size = e.size), e.sizeAttenuation !== void 0 && (this.sizeAttenuation = e.sizeAttenuation), e.map !== void 0 && (this.map = t[e.map] || null), e.matcap !== void 0 && (this.matcap = t[e.matcap] || null), e.alphaMap !== void 0 && (this.alphaMap = t[e.alphaMap] || null), e.bumpMap !== void 0 && (this.bumpMap = t[e.bumpMap] || null), e.bumpScale !== void 0 && (this.bumpScale = e.bumpScale), e.normalMap !== void 0 && (this.normalMap = t[e.normalMap] || null), e.normalMapType !== void 0 && (this.normalMapType = e.normalMapType), e.normalScale !== void 0) {
			let t = e.normalScale;
			Array.isArray(t) === !1 && (t = [t, t]), this.normalScale = new Ce().fromArray(t);
		}
		return e.displacementMap !== void 0 && (this.displacementMap = t[e.displacementMap] || null), e.displacementScale !== void 0 && (this.displacementScale = e.displacementScale), e.displacementBias !== void 0 && (this.displacementBias = e.displacementBias), e.roughnessMap !== void 0 && (this.roughnessMap = t[e.roughnessMap] || null), e.metalnessMap !== void 0 && (this.metalnessMap = t[e.metalnessMap] || null), e.emissiveMap !== void 0 && (this.emissiveMap = t[e.emissiveMap] || null), e.emissiveIntensity !== void 0 && (this.emissiveIntensity = e.emissiveIntensity), e.specularMap !== void 0 && (this.specularMap = t[e.specularMap] || null), e.specularIntensityMap !== void 0 && (this.specularIntensityMap = t[e.specularIntensityMap] || null), e.specularColorMap !== void 0 && (this.specularColorMap = t[e.specularColorMap] || null), e.envMap !== void 0 && (this.envMap = t[e.envMap] || null), e.envMapRotation !== void 0 && this.envMapRotation.fromArray(e.envMapRotation), e.envMapIntensity !== void 0 && (this.envMapIntensity = e.envMapIntensity), e.reflectivity !== void 0 && (this.reflectivity = e.reflectivity), e.refractionRatio !== void 0 && (this.refractionRatio = e.refractionRatio), e.lightMap !== void 0 && (this.lightMap = t[e.lightMap] || null), e.lightMapIntensity !== void 0 && (this.lightMapIntensity = e.lightMapIntensity), e.aoMap !== void 0 && (this.aoMap = t[e.aoMap] || null), e.aoMapIntensity !== void 0 && (this.aoMapIntensity = e.aoMapIntensity), e.gradientMap !== void 0 && (this.gradientMap = t[e.gradientMap] || null), e.clearcoatMap !== void 0 && (this.clearcoatMap = t[e.clearcoatMap] || null), e.clearcoatRoughnessMap !== void 0 && (this.clearcoatRoughnessMap = t[e.clearcoatRoughnessMap] || null), e.clearcoatNormalMap !== void 0 && (this.clearcoatNormalMap = t[e.clearcoatNormalMap] || null), e.clearcoatNormalScale !== void 0 && (this.clearcoatNormalScale = new Ce().fromArray(e.clearcoatNormalScale)), e.diffuseRoughnessMap !== void 0 && (this.diffuseRoughnessMap = t[e.diffuseRoughnessMap] || null), e.iridescenceMap !== void 0 && (this.iridescenceMap = t[e.iridescenceMap] || null), e.iridescenceThicknessMap !== void 0 && (this.iridescenceThicknessMap = t[e.iridescenceThicknessMap] || null), e.transmissionMap !== void 0 && (this.transmissionMap = t[e.transmissionMap] || null), e.thicknessMap !== void 0 && (this.thicknessMap = t[e.thicknessMap] || null), e.anisotropyMap !== void 0 && (this.anisotropyMap = t[e.anisotropyMap] || null), e.sheenColorMap !== void 0 && (this.sheenColorMap = t[e.sheenColorMap] || null), e.sheenRoughnessMap !== void 0 && (this.sheenRoughnessMap = t[e.sheenRoughnessMap] || null), this;
	}
	clone() {
		return new this.constructor().copy(this);
	}
	copy(e) {
		this.name = e.name, this.blending = e.blending, this.side = e.side, this.vertexColors = e.vertexColors, this.opacity = e.opacity, this.transparent = e.transparent, this.blendSrc = e.blendSrc, this.blendDst = e.blendDst, this.blendEquation = e.blendEquation, this.blendSrcAlpha = e.blendSrcAlpha, this.blendDstAlpha = e.blendDstAlpha, this.blendEquationAlpha = e.blendEquationAlpha, this.blendColor.copy(e.blendColor), this.blendAlpha = e.blendAlpha, this.depthFunc = e.depthFunc, this.depthTest = e.depthTest, this.depthWrite = e.depthWrite, this.stencilWriteMask = e.stencilWriteMask, this.stencilFunc = e.stencilFunc, this.stencilRef = e.stencilRef, this.stencilFuncMask = e.stencilFuncMask, this.stencilFail = e.stencilFail, this.stencilZFail = e.stencilZFail, this.stencilZPass = e.stencilZPass, this.stencilWrite = e.stencilWrite;
		let t = e.clippingPlanes, n = null;
		if (t !== null) {
			let e = t.length;
			n = Array(e);
			for (let r = 0; r !== e; ++r) n[r] = t[r].clone();
		}
		return this.clippingPlanes = n, this.clipIntersection = e.clipIntersection, this.clipShadows = e.clipShadows, this.shadowSide = e.shadowSide, this.colorWrite = e.colorWrite, this.precision = e.precision, this.polygonOffset = e.polygonOffset, this.polygonOffsetFactor = e.polygonOffsetFactor, this.polygonOffsetUnits = e.polygonOffsetUnits, this.dithering = e.dithering, this.alphaTest = e.alphaTest, this.alphaHash = e.alphaHash, this.alphaToCoverage = e.alphaToCoverage, this.premultipliedAlpha = e.premultipliedAlpha, this.forceSinglePass = e.forceSinglePass, this.allowOverride = e.allowOverride, this.visible = e.visible, this.toneMapped = e.toneMapped, this.userData = JSON.parse(JSON.stringify(e.userData)), this;
	}
	dispose() {
		this.dispatchEvent({ type: "dispose" });
	}
	set needsUpdate(e) {
		e === !0 && this.version++;
	}
}, wn = /*@__PURE__*/ new L(), Tn = /*@__PURE__*/ new L(), En = /*@__PURE__*/ new L(), Dn = /*@__PURE__*/ new L(), On = class {
	constructor(e = new L(), t = new L(0, 0, -1)) {
		this.origin = e, this.direction = t;
	}
	set(e, t) {
		return this.origin.copy(e), this.direction.copy(t), this;
	}
	copy(e) {
		return this.origin.copy(e.origin), this.direction.copy(e.direction), this;
	}
	at(e, t) {
		return t.copy(this.origin).addScaledVector(this.direction, e);
	}
	lookAt(e) {
		return this.direction.copy(e).sub(this.origin).normalize(), this;
	}
	recast(e) {
		return this.origin.copy(this.at(e, wn)), this;
	}
	closestPointToPoint(e, t) {
		t.subVectors(e, this.origin);
		let n = t.dot(this.direction);
		return n < 0 ? t.copy(this.origin) : t.copy(this.origin).addScaledVector(this.direction, n);
	}
	distanceToPoint(e) {
		return Math.sqrt(this.distanceSqToPoint(e));
	}
	distanceSqToPoint(e) {
		let t = wn.subVectors(e, this.origin).dot(this.direction);
		return t < 0 ? this.origin.distanceToSquared(e) : (wn.copy(this.origin).addScaledVector(this.direction, t), wn.distanceToSquared(e));
	}
	distanceSqToSegment(e, t, n, r) {
		Tn.copy(e).add(t).multiplyScalar(.5), En.copy(t).sub(e).normalize(), Dn.copy(this.origin).sub(Tn);
		let i = e.distanceTo(t) * .5, a = -this.direction.dot(En), o = Dn.dot(this.direction), s = -Dn.dot(En), c = Dn.lengthSq(), l = Math.abs(1 - a * a), u, d, f, p;
		if (l > 0) {
			if (u = a * s - o, d = a * o - s, p = i * l, u >= 0) {
				if (d >= -p) {
					if (d <= p) {
						let e = 1 / l;
						u *= e, d *= e, f = u * (u + a * d + 2 * o) + d * (a * u + d + 2 * s) + c;
					} else d = i, u = Math.max(0, -(a * d + o)), f = -u * u + d * (d + 2 * s) + c;
				} else d = -i, u = Math.max(0, -(a * d + o)), f = -u * u + d * (d + 2 * s) + c;
			} else d <= -p ? (u = Math.max(0, -(-a * i + o)), d = u > 0 ? -i : Math.min(Math.max(-i, -s), i), f = -u * u + d * (d + 2 * s) + c) : d <= p ? (u = 0, d = Math.min(Math.max(-i, -s), i), f = d * (d + 2 * s) + c) : (u = Math.max(0, -(a * i + o)), d = u > 0 ? i : Math.min(Math.max(-i, -s), i), f = -u * u + d * (d + 2 * s) + c);
		} else d = a > 0 ? -i : i, u = Math.max(0, -(a * d + o)), f = -u * u + d * (d + 2 * s) + c;
		return n && n.copy(this.origin).addScaledVector(this.direction, u), r && r.copy(Tn).addScaledVector(En, d), f;
	}
	intersectSphere(e, t) {
		if (e.radius < 0) return null;
		wn.subVectors(e.center, this.origin);
		let n = wn.dot(this.direction), r = wn.dot(wn) - n * n, i = e.radius * e.radius;
		if (r > i) return null;
		let a = Math.sqrt(i - r), o = n - a, s = n + a;
		return s < 0 ? null : o < 0 ? this.at(s, t) : this.at(o, t);
	}
	intersectsSphere(e) {
		return e.radius < 0 ? !1 : this.distanceSqToPoint(e.center) <= e.radius * e.radius;
	}
	distanceToPlane(e) {
		let t = e.normal.dot(this.direction);
		if (t === 0) return e.distanceToPoint(this.origin) === 0 ? 0 : null;
		let n = -(this.origin.dot(e.normal) + e.constant) / t;
		return n >= 0 ? n : null;
	}
	intersectPlane(e, t) {
		let n = this.distanceToPlane(e);
		return n === null ? null : this.at(n, t);
	}
	intersectsPlane(e) {
		let t = e.distanceToPoint(this.origin);
		return t === 0 || e.normal.dot(this.direction) * t < 0;
	}
	intersectBox(e, t) {
		let n, r, i, a, o, s, c = 1 / this.direction.x, l = 1 / this.direction.y, u = 1 / this.direction.z, d = this.origin;
		return c >= 0 ? (n = (e.min.x - d.x) * c, r = (e.max.x - d.x) * c) : (n = (e.max.x - d.x) * c, r = (e.min.x - d.x) * c), l >= 0 ? (i = (e.min.y - d.y) * l, a = (e.max.y - d.y) * l) : (i = (e.max.y - d.y) * l, a = (e.min.y - d.y) * l), n > a || i > r || ((i > n || isNaN(n)) && (n = i), (a < r || isNaN(r)) && (r = a), u >= 0 ? (o = (e.min.z - d.z) * u, s = (e.max.z - d.z) * u) : (o = (e.max.z - d.z) * u, s = (e.min.z - d.z) * u), n > s || o > r) || ((o > n || n !== n) && (n = o), (s < r || r !== r) && (r = s), r < 0) ? null : this.at(n >= 0 ? n : r, t);
	}
	intersectsBox(e) {
		return this.intersectBox(e, wn) !== null;
	}
	intersectTriangle(e, t, n, r, i) {
		let a = this.origin, o = this.direction, s = o.x, c = o.y, l = o.z, u = e.x - a.x, d = e.y - a.y, f = e.z - a.z, p = t.x - a.x, m = t.y - a.y, h = t.z - a.z, g = n.x - a.x, _ = n.y - a.y, v = n.z - a.z, y = Math.abs(s), b = Math.abs(c), x = Math.abs(l), S, C, w, T, E, D, O, k, A, j, M, ee;
		if (y >= b && y >= x ? (w = s, D = u, A = p, ee = g, s >= 0 ? (S = c, C = l, T = d, E = f, O = m, k = h, j = _, M = v) : (S = l, C = c, T = f, E = d, O = h, k = m, j = v, M = _)) : b >= x ? (w = c, D = d, A = m, ee = _, c >= 0 ? (S = l, C = s, T = f, E = u, O = h, k = p, j = v, M = g) : (S = s, C = l, T = u, E = f, O = p, k = h, j = g, M = v)) : (w = l, D = f, A = h, ee = v, l >= 0 ? (S = s, C = c, T = u, E = d, O = p, k = m, j = g, M = _) : (S = c, C = s, T = d, E = u, O = m, k = p, j = _, M = g)), w === 0) return null;
		let N = S / w, te = C / w, P = 1 / w, F = T - N * D, ne = E - te * D, re = O - N * A, ie = k - te * A, I = j - N * ee, ae = M - te * ee, oe = I * ie - ae * re, se = F * ae - ne * I, ce = re * ne - ie * F;
		if (r) {
			if (oe < 0 || se < 0 || ce < 0) return null;
		} else if ((oe < 0 || se < 0 || ce < 0) && (oe > 0 || se > 0 || ce > 0)) return null;
		let le = oe + se + ce;
		if (le === 0) return null;
		let ue = P * (oe * D + se * A + ce * ee);
		return (le > 0 ? ue < 0 : ue > 0) ? null : this.at(ue / le, i);
	}
	applyMatrix4(e) {
		return this.origin.applyMatrix4(e), this.direction.transformDirection(e), this;
	}
	equals(e) {
		return e.origin.equals(this.origin) && e.direction.equals(this.direction);
	}
	clone() {
		return new this.constructor().copy(this);
	}
}, kn = class extends Cn {
	constructor(e) {
		super(), this.isMeshBasicMaterial = !0, this.type = "MeshBasicMaterial", this.color = new St(16777215), this.map = null, this.lightMap = null, this.lightMapIntensity = 1, this.aoMap = null, this.aoMapIntensity = 1, this.specularMap = null, this.alphaMap = null, this.envMap = null, this.envMapRotation = new et(), this.combine = 0, this.reflectivity = 1, this.refractionRatio = .98, this.wireframe = !1, this.wireframeLinewidth = 1, this.wireframeLinecap = "round", this.wireframeLinejoin = "round", this.fog = !0, this.setValues(e);
	}
	copy(e) {
		return super.copy(e), this.color.copy(e.color), this.map = e.map, this.lightMap = e.lightMap, this.lightMapIntensity = e.lightMapIntensity, this.aoMap = e.aoMap, this.aoMapIntensity = e.aoMapIntensity, this.specularMap = e.specularMap, this.alphaMap = e.alphaMap, this.envMap = e.envMap, this.envMapRotation.copy(e.envMapRotation), this.combine = e.combine, this.reflectivity = e.reflectivity, this.refractionRatio = e.refractionRatio, this.wireframe = e.wireframe, this.wireframeLinewidth = e.wireframeLinewidth, this.wireframeLinecap = e.wireframeLinecap, this.wireframeLinejoin = e.wireframeLinejoin, this.fog = e.fog, this;
	}
}, An = /*@__PURE__*/ new We(), jn = /*@__PURE__*/ new On(), Mn = /*@__PURE__*/ new ln(), Nn = /*@__PURE__*/ new L(), Pn = /*@__PURE__*/ new L(), Fn = /*@__PURE__*/ new L(), In = /*@__PURE__*/ new L(), Ln = /*@__PURE__*/ new L(), Rn = /*@__PURE__*/ new L(), zn = /*@__PURE__*/ new L(), Bn = /*@__PURE__*/ new L(), Vn = class extends _t {
	constructor(e = new _n(), t = new kn()) {
		super(), this.isMesh = !0, this.type = "Mesh", this.geometry = e, this.material = t, this.morphTargetDictionary = void 0, this.morphTargetInfluences = void 0, this.count = 1, this.updateMorphTargets();
	}
	copy(e, t) {
		return super.copy(e, t), this.morphTargetInfluences = e.morphTargetInfluences === void 0 ? void 0 : e.morphTargetInfluences.slice(), this.morphTargetDictionary = e.morphTargetDictionary === void 0 ? void 0 : Object.assign({}, e.morphTargetDictionary), this.material = Array.isArray(e.material) ? e.material.slice() : e.material, this.geometry = e.geometry, this;
	}
	updateMorphTargets() {
		let e = this.geometry.morphAttributes, t = Object.keys(e);
		if (t.length > 0) {
			let n = e[t[0]];
			if (n !== void 0) {
				this.morphTargetInfluences = [], this.morphTargetDictionary = {};
				for (let e = 0, t = n.length; e < t; e++) {
					let t = n[e].name || String(e);
					this.morphTargetInfluences.push(0), this.morphTargetDictionary[t] = e;
				}
			}
		}
	}
	getVertexPosition(e, t) {
		let n = this.geometry, r = n.attributes.position, i = n.morphAttributes.position, a = n.morphTargetsRelative;
		t.fromBufferAttribute(r, e);
		let o = this.morphTargetInfluences;
		if (i && o) {
			Rn.set(0, 0, 0);
			for (let n = 0, r = i.length; n < r; n++) {
				let r = o[n], s = i[n];
				r !== 0 && (Ln.fromBufferAttribute(s, e), a ? Rn.addScaledVector(Ln, r) : Rn.addScaledVector(Ln.sub(t), r));
			}
			t.add(Rn);
		}
		return t;
	}
	intersectsFrustum(e) {
		return e.intersectsObject(this);
	}
	raycast(e, t) {
		let n = this.geometry, r = this.material, i = this.matrixWorld;
		r !== void 0 && (n.boundingSphere === null && n.computeBoundingSphere(), Mn.copy(n.boundingSphere), Mn.applyMatrix4(i), jn.copy(e.ray).recast(e.near), Mn.containsPoint(jn.origin) === !1 && (jn.intersectSphere(Mn, Nn) === null || jn.origin.distanceToSquared(Nn) > (e.far - e.near) ** 2) || (An.copy(i).invert(), jn.copy(e.ray).applyMatrix4(An), (n.boundingBox === null || jn.intersectsBox(n.boundingBox) !== !1) && this._computeIntersections(e, t, jn)));
	}
	_computeIntersections(e, t, n) {
		let r, i = this.geometry, a = this.material, o = i.index, s = i.attributes.position, c = i.attributes.uv, l = i.attributes.uv1, u = i.attributes.normal, d = i.groups, f = i.drawRange;
		if (o !== null) {
			if (Array.isArray(a)) for (let i = 0, s = d.length; i < s; i++) {
				let s = d[i], p = a[s.materialIndex], m = Math.max(s.start, f.start), h = Math.min(o.count, Math.min(s.start + s.count, f.start + f.count));
				for (let i = m, a = h; i < a; i += 3) {
					let a = o.getX(i), d = o.getX(i + 1), f = o.getX(i + 2);
					r = Un(this, p, e, n, c, l, u, a, d, f), r && (r.faceIndex = Math.floor(i / 3), r.face.materialIndex = s.materialIndex, t.push(r));
				}
			}
			else {
				let i = Math.max(0, f.start), s = Math.min(o.count, f.start + f.count);
				for (let d = i, f = s; d < f; d += 3) {
					let i = o.getX(d), s = o.getX(d + 1), f = o.getX(d + 2);
					r = Un(this, a, e, n, c, l, u, i, s, f), r && (r.faceIndex = Math.floor(d / 3), t.push(r));
				}
			}
		} else if (s !== void 0) {
			if (Array.isArray(a)) for (let i = 0, o = d.length; i < o; i++) {
				let o = d[i], p = a[o.materialIndex], m = Math.max(o.start, f.start), h = Math.min(s.count, Math.min(o.start + o.count, f.start + f.count));
				for (let i = m, a = h; i < a; i += 3) {
					let a = i, s = i + 1, d = i + 2;
					r = Un(this, p, e, n, c, l, u, a, s, d), r && (r.faceIndex = Math.floor(i / 3), r.face.materialIndex = o.materialIndex, t.push(r));
				}
			}
			else {
				let i = Math.max(0, f.start), o = Math.min(s.count, f.start + f.count);
				for (let s = i, d = o; s < d; s += 3) {
					let i = s, o = s + 1, d = s + 2;
					r = Un(this, a, e, n, c, l, u, i, o, d), r && (r.faceIndex = Math.floor(s / 3), t.push(r));
				}
			}
		}
	}
};
function Hn(e, t, n, r, i, a, o, s) {
	let c;
	if (c = t.side === 1 ? r.intersectTriangle(o, a, i, !0, s) : r.intersectTriangle(i, a, o, t.side === 0, s), c === null) return null;
	Bn.copy(s), Bn.applyMatrix4(e.matrixWorld);
	let l = n.ray.origin.distanceTo(Bn);
	return l < n.near || l > n.far ? null : {
		distance: l,
		point: Bn.clone(),
		object: e
	};
}
function Un(e, t, n, r, i, a, o, s, c, l) {
	e.getVertexPosition(s, Pn), e.getVertexPosition(c, Fn), e.getVertexPosition(l, In);
	let u = Hn(e, t, n, r, Pn, Fn, In, zn);
	if (u) {
		let e = new L();
		Lt.getBarycoord(zn, Pn, Fn, In, e), i && (u.uv = Lt.getInterpolatedAttribute(i, s, c, l, e, new Ce())), a && (u.uv1 = Lt.getInterpolatedAttribute(a, s, c, l, e, new Ce())), o && (u.normal = Lt.getInterpolatedAttribute(o, s, c, l, e, new L()), u.normal.dot(r.direction) > 0 && u.normal.multiplyScalar(-1));
		let t = {
			a: s,
			b: c,
			c: l,
			normal: new L(),
			materialIndex: 0
		};
		Lt.getNormal(Pn, Fn, In, t.normal), u.face = t, u.barycoord = e;
	}
	return u;
}
var Wn = class e extends _n {
	constructor(e = 1, t = 32, n = 16, r = 0, i = Math.PI * 2, a = 0, o = Math.PI) {
		super(), this.type = "SphereGeometry", this.parameters = {
			radius: e,
			widthSegments: t,
			heightSegments: n,
			phiStart: r,
			phiLength: i,
			thetaStart: a,
			thetaLength: o
		}, t = Math.max(3, Math.floor(t)), n = Math.max(2, Math.floor(n));
		let s = Math.min(a + o, Math.PI), c = 0, l = [], u = new L(), d = new L(), f = [], p = [], m = [], h = [];
		for (let f = 0; f <= n; f++) {
			let g = [], _ = f / n, v = a + _ * o, y = e * Math.cos(v), b = Math.sqrt(e * e - y * y), x = 0;
			f === 0 && a === 0 ? x = .5 / t : f === n && s === Math.PI && (x = -.5 / t);
			for (let e = 0; e <= t; e++) {
				let n = e / t, a = r + n * i;
				u.x = -b * Math.cos(a), u.y = y, u.z = b * Math.sin(a), p.push(u.x, u.y, u.z), d.copy(u).normalize(), m.push(d.x, d.y, d.z), h.push(n + x, 1 - _), g.push(c++);
			}
			l.push(g);
		}
		for (let e = 0; e < n; e++) for (let r = 0; r < t; r++) {
			let t = l[e][r + 1], i = l[e][r], o = l[e + 1][r], c = l[e + 1][r + 1];
			(e !== 0 || a > 0) && f.push(t, i, c), (e !== n - 1 || s < Math.PI) && f.push(i, o, c);
		}
		this.setIndex(f), this.setAttribute("position", new an(p, 3)), this.setAttribute("normal", new an(m, 3)), this.setAttribute("uv", new an(h, 2));
	}
	copy(e) {
		return super.copy(e), this.parameters = Object.assign({}, e.parameters), this;
	}
	static fromJSON(t) {
		return new e(t.radius, t.widthSegments, t.heightSegments, t.phiStart, t.phiLength, t.thetaStart, t.thetaLength);
	}
}, Gn = class extends Cn {
	constructor(e) {
		super(), this.isMeshStandardMaterial = !0, this.type = "MeshStandardMaterial", this.defines = { STANDARD: "" }, this.color = new St(16777215), this.roughness = 1, this.metalness = 0, this.map = null, this.lightMap = null, this.lightMapIntensity = 1, this.aoMap = null, this.aoMapIntensity = 1, this.emissive = new St(0), this.emissiveIntensity = 1, this.emissiveMap = null, this.bumpMap = null, this.bumpScale = 1, this.normalMap = null, this.normalMapType = 0, this.normalScale = new Ce(1, 1), this.displacementMap = null, this.displacementScale = 1, this.displacementBias = 0, this.roughnessMap = null, this.metalnessMap = null, this.alphaMap = null, this.envMap = null, this.envMapRotation = new et(), this.envMapIntensity = 1, this.wireframe = !1, this.wireframeLinewidth = 1, this.wireframeLinecap = "round", this.wireframeLinejoin = "round", this.flatShading = !1, this.fog = !0, this.setValues(e);
	}
	copy(e) {
		return super.copy(e), this.defines = { STANDARD: "" }, this.color.copy(e.color), this.roughness = e.roughness, this.metalness = e.metalness, this.map = e.map, this.lightMap = e.lightMap, this.lightMapIntensity = e.lightMapIntensity, this.aoMap = e.aoMap, this.aoMapIntensity = e.aoMapIntensity, this.emissive.copy(e.emissive), this.emissiveMap = e.emissiveMap, this.emissiveIntensity = e.emissiveIntensity, this.bumpMap = e.bumpMap, this.bumpScale = e.bumpScale, this.normalMap = e.normalMap, this.normalMapType = e.normalMapType, this.normalScale.copy(e.normalScale), this.displacementMap = e.displacementMap, this.displacementScale = e.displacementScale, this.displacementBias = e.displacementBias, this.roughnessMap = e.roughnessMap, this.metalnessMap = e.metalnessMap, this.alphaMap = e.alphaMap, this.envMap = e.envMap, this.envMapRotation.copy(e.envMapRotation), this.envMapIntensity = e.envMapIntensity, this.wireframe = e.wireframe, this.wireframeLinewidth = e.wireframeLinewidth, this.wireframeLinecap = e.wireframeLinecap, this.wireframeLinejoin = e.wireframeLinejoin, this.flatShading = e.flatShading, this.fog = e.fog, this;
	}
}, Kn = class extends Gn {
	constructor(e) {
		super(), this.isMeshPhysicalMaterial = !0, this.defines = {
			STANDARD: "",
			PHYSICAL: ""
		}, this.type = "MeshPhysicalMaterial", this.anisotropyRotation = 0, this.anisotropyMap = null, this.clearcoatMap = null, this.clearcoatRoughness = 0, this.clearcoatRoughnessMap = null, this.clearcoatNormalScale = new Ce(1, 1), this.clearcoatNormalMap = null, this.diffuseRoughnessMap = null, this.ior = 1.5, Object.defineProperty(this, "reflectivity", {
			get: function() {
				return F(2.5 * (this.ior - 1) / (this.ior + 1), 0, 1);
			},
			set: function(e) {
				this.ior = (1 + .4 * e) / (1 - .4 * e);
			}
		}), this.iridescenceMap = null, this.iridescenceIOR = 1.3, this.iridescenceThicknessMinimum = 100, this.iridescenceThicknessMaximum = 400, this.iridescenceThicknessMap = null, this.sheenColor = new St(0), this.sheenColorMap = null, this.sheenRoughness = 1, this.sheenRoughnessMap = null, this.transmissionMap = null, this.thickness = 0, this.thicknessMap = null, this.attenuationDistance = Infinity, this.attenuationColor = new St(1, 1, 1), this.specularIntensity = 1, this.specularIntensityMap = null, this.specularColor = new St(1, 1, 1), this.specularColorMap = null, this._anisotropy = 0, this._clearcoat = 0, this._diffuseRoughness = 0, this._dispersion = 0, this._iridescence = 0, this._retroreflectivity = 0, this._sheen = 0, this._transmission = 0, this.setValues(e);
	}
	get anisotropy() {
		return this._anisotropy;
	}
	set anisotropy(e) {
		this._anisotropy > 0 != e > 0 && this.version++, this._anisotropy = e;
	}
	get clearcoat() {
		return this._clearcoat;
	}
	set clearcoat(e) {
		this._clearcoat > 0 != e > 0 && this.version++, this._clearcoat = e;
	}
	get diffuseRoughness() {
		return this._diffuseRoughness;
	}
	set diffuseRoughness(e) {
		this._diffuseRoughness > 0 != e > 0 && this.version++, this._diffuseRoughness = e;
	}
	get iridescence() {
		return this._iridescence;
	}
	set iridescence(e) {
		this._iridescence > 0 != e > 0 && this.version++, this._iridescence = e;
	}
	get dispersion() {
		return this._dispersion;
	}
	set dispersion(e) {
		this._dispersion > 0 != e > 0 && this.version++, this._dispersion = e;
	}
	get retroreflectivity() {
		return this._retroreflectivity;
	}
	set retroreflectivity(e) {
		this._retroreflectivity > 0 != e > 0 && this.version++, this._retroreflectivity = e;
	}
	get sheen() {
		return this._sheen;
	}
	set sheen(e) {
		this._sheen > 0 != e > 0 && this.version++, this._sheen = e;
	}
	get transmission() {
		return this._transmission;
	}
	set transmission(e) {
		this._transmission > 0 != e > 0 && this.version++, this._transmission = e;
	}
	get iridescenceThicknessRange() {
		return A("MeshPhysicalMaterial: The \"iridescenceThicknessRange\" property has been replaced by \"iridescenceThicknessMinimum\" and \"iridescenceThicknessMaximum\"."), [this.iridescenceThicknessMinimum, this.iridescenceThicknessMaximum];
	}
	set iridescenceThicknessRange(e) {
		A("MeshPhysicalMaterial: The \"iridescenceThicknessRange\" property has been replaced by \"iridescenceThicknessMinimum\" and \"iridescenceThicknessMaximum\"."), this.iridescenceThicknessMinimum = e[0], this.iridescenceThicknessMaximum = e[1];
	}
	copy(e) {
		return super.copy(e), this.defines = {
			STANDARD: "",
			PHYSICAL: ""
		}, this.anisotropy = e.anisotropy, this.anisotropyRotation = e.anisotropyRotation, this.anisotropyMap = e.anisotropyMap, this.clearcoat = e.clearcoat, this.clearcoatMap = e.clearcoatMap, this.clearcoatRoughness = e.clearcoatRoughness, this.clearcoatRoughnessMap = e.clearcoatRoughnessMap, this.clearcoatNormalMap = e.clearcoatNormalMap, this.clearcoatNormalScale.copy(e.clearcoatNormalScale), this.diffuseRoughness = e.diffuseRoughness, this.diffuseRoughnessMap = e.diffuseRoughnessMap, this.dispersion = e.dispersion, this.ior = e.ior, this.iridescence = e.iridescence, this.iridescenceMap = e.iridescenceMap, this.iridescenceIOR = e.iridescenceIOR, this.iridescenceThicknessMinimum = e.iridescenceThicknessMinimum, this.iridescenceThicknessMaximum = e.iridescenceThicknessMaximum, this.iridescenceThicknessMap = e.iridescenceThicknessMap, this.retroreflectivity = e.retroreflectivity, this.sheen = e.sheen, this.sheenColor.copy(e.sheenColor), this.sheenColorMap = e.sheenColorMap, this.sheenRoughness = e.sheenRoughness, this.sheenRoughnessMap = e.sheenRoughnessMap, this.transmission = e.transmission, this.transmissionMap = e.transmissionMap, this.thickness = e.thickness, this.thicknessMap = e.thicknessMap, this.attenuationDistance = e.attenuationDistance, this.attenuationColor.copy(e.attenuationColor), this.specularIntensity = e.specularIntensity, this.specularIntensityMap = e.specularIntensityMap, this.specularColor.copy(e.specularColor), this.specularColorMap = e.specularColorMap, this;
	}
};
function qn(e, t) {
	return !e || e.constructor === t ? e : typeof t.BYTES_PER_ELEMENT == "number" ? new t(e) : Array.prototype.slice.call(e);
}
function Jn(e) {
	return e !== void 0 && e.inTangents !== void 0 && e.outTangents !== void 0;
}
var Yn = class {
	constructor(e, t, n, r) {
		this.parameterPositions = e, this._cachedIndex = 0, this.resultBuffer = r === void 0 ? new t.constructor(n) : r, this.sampleValues = t, this.valueSize = n, this.settings = null, this.DefaultSettings_ = {};
	}
	evaluate(e) {
		let t = this.parameterPositions, n = this._cachedIndex, r = t[n], i = t[n - 1];
		validate_interval: {
			seek: {
				let a;
				linear_scan: {
					forward_scan: if (!(e < r)) {
						for (let a = n + 2;;) {
							if (r === void 0) {
								if (e < i) break forward_scan;
								return n = t.length, this._cachedIndex = n, this.copySampleValue_(n - 1);
							}
							if (n === a) break;
							if (i = r, r = t[++n], e < r) break seek;
						}
						a = t.length;
						break linear_scan;
					}
					if (!(e >= i)) {
						let o = t[1];
						e < o && (n = 2, i = o);
						for (let a = n - 2;;) {
							if (i === void 0) return this._cachedIndex = 0, this.copySampleValue_(0);
							if (n === a) break;
							if (r = i, i = t[--n - 1], e >= i) break seek;
						}
						a = n, n = 0;
						break linear_scan;
					}
					break validate_interval;
				}
				for (; n < a;) {
					let r = n + a >>> 1;
					e < t[r] ? a = r : n = r + 1;
				}
				if (r = t[n], i = t[n - 1], i === void 0) return this._cachedIndex = 0, this.copySampleValue_(0);
				if (r === void 0) return n = t.length, this._cachedIndex = n, this.copySampleValue_(n - 1);
			}
			this._cachedIndex = n, this.intervalChanged_(n, i, r);
		}
		return this.interpolate_(n, i, e, r);
	}
	getSettings_() {
		return this.settings || this.DefaultSettings_;
	}
	copySampleValue_(e) {
		let t = this.resultBuffer, n = this.sampleValues, r = this.valueSize, i = e * r;
		for (let e = 0; e !== r; ++e) t[e] = n[i + e];
		return t;
	}
	interpolate_() {
		throw Error("THREE.Interpolant: Call to abstract method.");
	}
	intervalChanged_() {}
}, Xn = class extends Yn {
	constructor(e, t, n, r) {
		super(e, t, n, r), this._weightPrev = -0, this._offsetPrev = -0, this._weightNext = -0, this._offsetNext = -0, this.DefaultSettings_ = {
			endingStart: p,
			endingEnd: p
		};
	}
	intervalChanged_(e, t, n) {
		let r = this.parameterPositions, i = e - 2, a = e + 1, o = r[i], s = r[a];
		if (o === void 0) switch (this.getSettings_().endingStart) {
			case m:
				i = e, o = 2 * t - n;
				break;
			case h:
				i = r.length - 2, o = t + r[i] - r[i + 1];
				break;
			default: i = e, o = n;
		}
		if (s === void 0) switch (this.getSettings_().endingEnd) {
			case m:
				a = e, s = 2 * n - t;
				break;
			case h:
				a = 1, s = n + r[1] - r[0];
				break;
			default: a = e - 1, s = t;
		}
		let c = (n - t) * .5, l = this.valueSize;
		this._weightPrev = c / (t - o), this._weightNext = c / (s - n), this._offsetPrev = i * l, this._offsetNext = a * l;
	}
	interpolate_(e, t, n, r) {
		let i = this.resultBuffer, a = this.sampleValues, o = this.valueSize, s = e * o, c = s - o, l = this._offsetPrev, u = this._offsetNext, d = this._weightPrev, f = this._weightNext, p = (n - t) / (r - t), m = p * p, h = m * p, g = -d * h + 2 * d * m - d * p, _ = (1 + d) * h + (-1.5 - 2 * d) * m + (-.5 + d) * p + 1, v = (-1 - f) * h + (1.5 + f) * m + .5 * p, y = f * h - f * m;
		for (let e = 0; e !== o; ++e) i[e] = g * a[l + e] + _ * a[c + e] + v * a[s + e] + y * a[u + e];
		return i;
	}
}, Zn = class extends Yn {
	constructor(e, t, n, r) {
		super(e, t, n, r);
	}
	interpolate_(e, t, n, r) {
		let i = this.resultBuffer, a = this.sampleValues, o = this.valueSize, s = e * o, c = s - o, l = (n - t) / (r - t), u = 1 - l;
		for (let e = 0; e !== o; ++e) i[e] = a[c + e] * u + a[s + e] * l;
		return i;
	}
}, Qn = class extends Yn {
	constructor(e, t, n, r) {
		super(e, t, n, r);
	}
	interpolate_(e) {
		return this.copySampleValue_(e - 1);
	}
}, $n = class extends Yn {
	interpolate_(e, t, n, r) {
		let i = this.resultBuffer, a = this.sampleValues, o = this.valueSize, s = e * o, c = s - o, l = this.inTangents, u = this.outTangents;
		if (!l || !u) {
			let e = (n - t) / (r - t), l = 1 - e;
			for (let t = 0; t !== o; ++t) i[t] = a[c + t] * l + a[s + t] * e;
			return i;
		}
		let d = o * 2, f = e - 1;
		for (let p = 0; p !== o; ++p) {
			let o = a[c + p], m = a[s + p], h = f * d + p * 2, g = u[h], _ = u[h + 1], v = e * d + p * 2, y = l[v], b = l[v + 1], x = nr(n, t, g, y, r);
			i[p] = er(x, o, _, b, m);
		}
		return i;
	}
};
function er(e, t, n, r, i) {
	let a = 1 - e;
	return a * a * a * t + 3 * a * a * e * n + 3 * a * e * e * r + e * e * e * i;
}
function tr(e, t, n, r, i) {
	let a = 1 - e;
	return 3 * a * a * (n - t) + 6 * a * e * (r - n) + 3 * e * e * (i - r);
}
function nr(e, t, n, r, i) {
	let a = (e - t) / (i - t);
	for (let o = 0; o < 8; o++) {
		let o = er(a, t, n, r, i) - e;
		if (Math.abs(o) < 1e-10) break;
		let s = tr(a, t, n, r, i);
		if (Math.abs(s) < 1e-10) break;
		a = Math.max(0, Math.min(1, a - o / s));
	}
	return a;
}
var rr = class {
	constructor(e, t, n, r) {
		if (e === void 0) throw Error("THREE.KeyframeTrack: track name is undefined");
		if (t === void 0 || t.length === 0) throw Error("THREE.KeyframeTrack: no keyframes in track named " + e);
		this.name = e, this.times = qn(t, this.TimeBufferType), this.values = qn(n, this.ValueBufferType), this.setInterpolation(r || this.DefaultInterpolation);
	}
	static toJSON(e) {
		let t = e.constructor, n;
		if (t.toJSON !== this.toJSON) n = t.toJSON(e);
		else {
			n = {
				name: e.name,
				times: qn(e.times, Array),
				values: qn(e.values, Array)
			};
			let t = e.getInterpolation();
			t !== e.DefaultInterpolation && (n.interpolation = t), Jn(e.settings) && (n.settings = {
				inTangents: qn(e.settings.inTangents, Array),
				outTangents: qn(e.settings.outTangents, Array)
			});
		}
		return n.type = e.ValueTypeName, n;
	}
	InterpolantFactoryMethodDiscrete(e) {
		return new Qn(this.times, this.values, this.getValueSize(), e);
	}
	InterpolantFactoryMethodLinear(e) {
		return new Zn(this.times, this.values, this.getValueSize(), e);
	}
	InterpolantFactoryMethodSmooth(e) {
		return new Xn(this.times, this.values, this.getValueSize(), e);
	}
	InterpolantFactoryMethodBezier(e) {
		let t = new $n(this.times, this.values, this.getValueSize(), e);
		return this.settings && (t.inTangents = this.settings.inTangents, t.outTangents = this.settings.outTangents), t;
	}
	setInterpolation(e) {
		let t;
		switch (e) {
			case l:
				t = this.InterpolantFactoryMethodDiscrete;
				break;
			case u:
				t = this.InterpolantFactoryMethodLinear;
				break;
			case d:
				t = this.InterpolantFactoryMethodSmooth;
				break;
			case f: t = this.InterpolantFactoryMethodBezier;
		}
		if (t === void 0) {
			let t = "unsupported interpolation for " + this.ValueTypeName + " keyframe track named " + this.name;
			if (this.createInterpolant === void 0) {
				if (e !== this.DefaultInterpolation) this.setInterpolation(this.DefaultInterpolation);
				else throw Error(t);
			}
			return O("KeyframeTrack:", t), this;
		}
		return this.createInterpolant = t, this;
	}
	getInterpolation() {
		switch (this.createInterpolant) {
			case this.InterpolantFactoryMethodDiscrete: return l;
			case this.InterpolantFactoryMethodLinear: return u;
			case this.InterpolantFactoryMethodSmooth: return d;
			case this.InterpolantFactoryMethodBezier: return f;
		}
	}
	getValueSize() {
		return this.values.length / this.times.length;
	}
	shift(e) {
		if (e !== 0) {
			let t = this.times;
			for (let n = 0, r = t.length; n !== r; ++n) t[n] += e;
			Jn(this.settings) && (ir(this.settings.inTangents, e), ir(this.settings.outTangents, e));
		}
		return this;
	}
	scale(e) {
		if (e !== 1) {
			let t = this.times;
			for (let n = 0, r = t.length; n !== r; ++n) t[n] *= e;
			Jn(this.settings) && (ar(this.settings.inTangents, e), ar(this.settings.outTangents, e));
		}
		return this;
	}
	trim(e, t) {
		let n = this.times, r = n.length, i = 0, a = r - 1;
		for (; i !== r && n[i] < e;) ++i;
		for (; a !== -1 && n[a] > t;) --a;
		if (++a, i !== 0 || a !== r) {
			i >= a && (a = Math.max(a, 1), i = a - 1);
			let e = this.getValueSize();
			this.times = n.slice(i, a), this.values = this.values.slice(i * e, a * e);
		}
		return this;
	}
	validate() {
		let e = !0, t = this.getValueSize();
		t - Math.floor(t) !== 0 && (k("KeyframeTrack: Invalid value size in track.", this), e = !1);
		let n = this.times, r = this.values, i = n.length;
		i === 0 && (k("KeyframeTrack: Track is empty.", this), e = !1);
		let a = null;
		for (let t = 0; t !== i; t++) {
			let r = n[t];
			if (typeof r == "number" && isNaN(r)) {
				k("KeyframeTrack: Time is not a valid number.", this, t, r), e = !1;
				break;
			}
			if (a !== null && a > r) {
				k("KeyframeTrack: Out of order keys.", this, t, r, a), e = !1;
				break;
			}
			a = r;
		}
		if (r !== void 0 && w(r)) for (let t = 0, n = r.length; t !== n; ++t) {
			let n = r[t];
			if (isNaN(n)) {
				k("KeyframeTrack: Value is not a valid number.", this, t, n), e = !1;
				break;
			}
		}
		return e;
	}
	optimize() {
		let e = this.times.slice(), t = this.values.slice(), n = this.getValueSize(), r = this.getInterpolation() === d, i = e.length - 1, a = 1;
		for (let o = 1; o < i; ++o) {
			let i = !1, s = e[o];
			if (s !== e[o + 1] && (o !== 1 || s !== e[0])) {
				if (r) i = !0;
				else {
					let e = o * n, r = e - n, a = e + n;
					for (let o = 0; o !== n; ++o) {
						let n = t[e + o];
						if (n !== t[r + o] || n !== t[a + o]) {
							i = !0;
							break;
						}
					}
				}
			}
			if (i) {
				if (o !== a) {
					e[a] = e[o];
					let r = o * n, i = a * n;
					for (let e = 0; e !== n; ++e) t[i + e] = t[r + e];
				}
				++a;
			}
		}
		if (i > 0) {
			e[a] = e[i];
			for (let e = i * n, r = a * n, o = 0; o !== n; ++o) t[r + o] = t[e + o];
			++a;
		}
		return a === e.length ? (this.times = e, this.values = t) : (this.times = e.slice(0, a), this.values = t.slice(0, a * n)), this;
	}
	clone() {
		let e = this.times.slice(), t = this.values.slice(), n = this.constructor, r = new n(this.name, e, t);
		return r.createInterpolant = this.createInterpolant, Jn(this.settings) && (r.settings = {
			inTangents: this.settings.inTangents.slice(),
			outTangents: this.settings.outTangents.slice()
		}), r;
	}
};
function ir(e, t) {
	for (let n = 0, r = e.length; n !== r; n += 2) e[n] += t;
}
function ar(e, t) {
	for (let n = 0, r = e.length; n !== r; n += 2) e[n] *= t;
}
rr.prototype.ValueTypeName = "", rr.prototype.TimeBufferType = Float32Array, rr.prototype.ValueBufferType = Float32Array, rr.prototype.DefaultInterpolation = u;
var or = class extends rr {
	constructor(e, t, n) {
		super(e, t, n);
	}
};
or.prototype.ValueTypeName = "bool", or.prototype.ValueBufferType = Array, or.prototype.DefaultInterpolation = l, or.prototype.InterpolantFactoryMethodLinear = void 0, or.prototype.InterpolantFactoryMethodSmooth = void 0;
var sr = class extends rr {
	constructor(e, t, n, r) {
		super(e, t, n, r);
	}
};
sr.prototype.ValueTypeName = "color";
var cr = class extends rr {
	constructor(e, t, n, r) {
		super(e, t, n, r);
	}
};
cr.prototype.ValueTypeName = "number";
var lr = class extends Yn {
	constructor(e, t, n, r) {
		super(e, t, n, r);
	}
	interpolate_(e, t, n, r) {
		let i = this.resultBuffer, a = this.sampleValues, o = this.valueSize, s = (n - t) / (r - t), c = e * o;
		for (let e = c + o; c !== e; c += 4) we.slerpFlat(i, 0, a, c - o, a, c, s);
		return i;
	}
}, ur = class extends rr {
	constructor(e, t, n, r) {
		super(e, t, n, r);
	}
	InterpolantFactoryMethodLinear(e) {
		return new lr(this.times, this.values, this.getValueSize(), e);
	}
};
ur.prototype.ValueTypeName = "quaternion", ur.prototype.InterpolantFactoryMethodSmooth = void 0;
var dr = class extends rr {
	constructor(e, t, n) {
		super(e, t, n);
	}
};
dr.prototype.ValueTypeName = "string", dr.prototype.ValueBufferType = Array, dr.prototype.DefaultInterpolation = l, dr.prototype.InterpolantFactoryMethodLinear = void 0, dr.prototype.InterpolantFactoryMethodSmooth = void 0;
var fr = class extends rr {
	constructor(e, t, n, r) {
		super(e, t, n, r);
	}
};
fr.prototype.ValueTypeName = "vector";
var pr = "\\[\\]\\.:\\/", mr = /* @__PURE__ */ RegExp("[\\[\\]\\.:\\/]", "g"), hr = "[^\\[\\]\\.:\\/]", gr = "[^" + pr.replace("\\.", "") + "]", _r = /*@__PURE__*/ "((?:WC+[\\/:])*)".replace("WC", hr), vr = /*@__PURE__*/ "(WCOD+)?".replace("WCOD", gr), yr = /*@__PURE__*/ "(?:\\.(WC+)(?:\\[(.+)\\])?)?".replace("WC", hr), br = /*@__PURE__*/ "\\.(WC+)(?:\\[(.+)\\])?".replace("WC", hr), xr = RegExp("^" + _r + vr + yr + br + "$"), Sr = [
	"material",
	"materials",
	"bones",
	"map"
], Cr = class {
	constructor(e, t, n) {
		let r = n || z.parseTrackName(t);
		this._targetGroup = e, this._bindings = e.subscribe_(t, r);
	}
	getValue(e, t) {
		this.bind();
		let n = this._targetGroup.nCachedObjects_, r = this._bindings[n];
		r !== void 0 && r.getValue(e, t);
	}
	setValue(e, t) {
		let n = this._bindings;
		for (let r = this._targetGroup.nCachedObjects_, i = n.length; r !== i; ++r) n[r].setValue(e, t);
	}
	bind() {
		let e = this._bindings;
		for (let t = this._targetGroup.nCachedObjects_, n = e.length; t !== n; ++t) e[t].bind();
	}
	unbind() {
		let e = this._bindings;
		for (let t = this._targetGroup.nCachedObjects_, n = e.length; t !== n; ++t) e[t].unbind();
	}
}, z = class e {
	constructor(t, n, r) {
		this.path = n, this.parsedPath = r || e.parseTrackName(n), this.node = e.findNode(t, this.parsedPath.nodeName), this.rootNode = t, this.getValue = this._getValue_unbound, this.setValue = this._setValue_unbound;
	}
	static create(t, n, r) {
		return t && t.isAnimationObjectGroup ? new e.Composite(t, n, r) : new e(t, n, r);
	}
	static sanitizeNodeName(e) {
		return e.replace(/\s/g, "_").replace(mr, "");
	}
	static parseTrackName(e) {
		let t = xr.exec(e);
		if (t === null) throw Error("THREE.PropertyBinding: Cannot parse trackName: " + e);
		let n = {
			nodeName: t[2],
			objectName: t[3],
			objectIndex: t[4],
			propertyName: t[5],
			propertyIndex: t[6]
		}, r = n.nodeName && n.nodeName.lastIndexOf(".");
		if (r !== void 0 && r !== -1) {
			let e = n.nodeName.substring(r + 1);
			Sr.indexOf(e) !== -1 && (n.nodeName = n.nodeName.substring(0, r), n.objectName = e);
		}
		if (n.propertyName === null || n.propertyName.length === 0) throw Error("THREE.PropertyBinding: can not parse propertyName from trackName: " + e);
		return n;
	}
	static findNode(e, t) {
		if (t === void 0 || t === "" || t === "." || t === -1 || t === e.name || t === e.uuid) return e;
		if (e.skeleton) {
			let n = e.skeleton.getBoneByName(t);
			if (n !== void 0) return n;
		}
		if (e.children) {
			let n = function(e) {
				for (let r = 0; r < e.length; r++) {
					let i = e[r];
					if (i.name === t || i.uuid === t) return i;
					let a = n(i.children);
					if (a) return a;
				}
				return null;
			}, r = n(e.children);
			if (r) return r;
		}
		return null;
	}
	_getValue_unavailable() {}
	_setValue_unavailable() {}
	_getValue_direct(e, t) {
		e[t] = this.targetObject[this.propertyName];
	}
	_getValue_array(e, t) {
		let n = this.resolvedProperty;
		for (let r = 0, i = n.length; r !== i; ++r) e[t++] = n[r];
	}
	_getValue_arrayElement(e, t) {
		e[t] = this.resolvedProperty[this.propertyIndex];
	}
	_getValue_toArray(e, t) {
		this.resolvedProperty.toArray(e, t);
	}
	_setValue_direct(e, t) {
		this.targetObject[this.propertyName] = e[t];
	}
	_setValue_direct_setNeedsUpdate(e, t) {
		this.targetObject[this.propertyName] = e[t], this.targetObject.needsUpdate = !0;
	}
	_setValue_direct_setMatrixWorldNeedsUpdate(e, t) {
		this.targetObject[this.propertyName] = e[t], this.targetObject.matrixWorldNeedsUpdate = !0;
	}
	_setValue_array(e, t) {
		let n = this.resolvedProperty;
		for (let r = 0, i = n.length; r !== i; ++r) n[r] = e[t++];
	}
	_setValue_array_setNeedsUpdate(e, t) {
		let n = this.resolvedProperty;
		for (let r = 0, i = n.length; r !== i; ++r) n[r] = e[t++];
		this.targetObject.needsUpdate = !0;
	}
	_setValue_array_setMatrixWorldNeedsUpdate(e, t) {
		let n = this.resolvedProperty;
		for (let r = 0, i = n.length; r !== i; ++r) n[r] = e[t++];
		this.targetObject.matrixWorldNeedsUpdate = !0;
	}
	_setValue_arrayElement(e, t) {
		this.resolvedProperty[this.propertyIndex] = e[t];
	}
	_setValue_arrayElement_setNeedsUpdate(e, t) {
		this.resolvedProperty[this.propertyIndex] = e[t], this.targetObject.needsUpdate = !0;
	}
	_setValue_arrayElement_setMatrixWorldNeedsUpdate(e, t) {
		this.resolvedProperty[this.propertyIndex] = e[t], this.targetObject.matrixWorldNeedsUpdate = !0;
	}
	_setValue_fromArray(e, t) {
		this.resolvedProperty.fromArray(e, t);
	}
	_setValue_fromArray_setNeedsUpdate(e, t) {
		this.resolvedProperty.fromArray(e, t), this.targetObject.needsUpdate = !0;
	}
	_setValue_fromArray_setMatrixWorldNeedsUpdate(e, t) {
		this.resolvedProperty.fromArray(e, t), this.targetObject.matrixWorldNeedsUpdate = !0;
	}
	_getValue_unbound(e, t) {
		this.bind(), this.getValue(e, t);
	}
	_setValue_unbound(e, t) {
		this.bind(), this.setValue(e, t);
	}
	bind() {
		let t = this.node, n = this.parsedPath, r = n.objectName, i = n.propertyName, a = n.propertyIndex;
		if (t || (t = e.findNode(this.rootNode, n.nodeName), this.node = t), this.getValue = this._getValue_unavailable, this.setValue = this._setValue_unavailable, !t) {
			O("PropertyBinding: No target node found for track: " + this.path + ".");
			return;
		}
		if (r) {
			let e = n.objectIndex;
			switch (r) {
				case "materials":
					if (!t.material) {
						k("PropertyBinding: Can not bind to material as node does not have a material.", this);
						return;
					}
					if (!t.material.materials) {
						k("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.", this);
						return;
					}
					t = t.material.materials;
					break;
				case "bones":
					if (!t.skeleton) {
						k("PropertyBinding: Can not bind to bones as node does not have a skeleton.", this);
						return;
					}
					t = t.skeleton.bones;
					for (let n = 0; n < t.length; n++) if (t[n].name === e) {
						e = n;
						break;
					}
					break;
				case "map":
					if ("map" in t) {
						t = t.map;
						break;
					}
					if (!t.material) {
						k("PropertyBinding: Can not bind to material as node does not have a material.", this);
						return;
					}
					if (!t.material.map) {
						k("PropertyBinding: Can not bind to material.map as node.material does not have a map.", this);
						return;
					}
					t = t.material.map;
					break;
				default:
					if (t[r] === void 0) {
						k("PropertyBinding: Can not bind to objectName of node undefined.", this);
						return;
					}
					t = t[r];
			}
			if (e !== void 0) {
				if (t[e] === void 0) {
					k("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.", this, t);
					return;
				}
				t = t[e];
			}
		}
		let o = t[i];
		if (o === void 0) {
			let e = n.nodeName;
			k("PropertyBinding: Trying to update property for track: " + e + "." + i + " but it wasn't found.", t);
			return;
		}
		let s = this.Versioning.None;
		this.targetObject = t, t.isMaterial === !0 ? s = this.Versioning.NeedsUpdate : t.isObject3D === !0 && (s = this.Versioning.MatrixWorldNeedsUpdate);
		let c = this.BindingType.Direct;
		if (a !== void 0) {
			if (i === "morphTargetInfluences") {
				if (!t.geometry) {
					k("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.", this);
					return;
				}
				if (!t.geometry.morphAttributes) {
					k("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.", this);
					return;
				}
				t.morphTargetDictionary[a] !== void 0 && (a = t.morphTargetDictionary[a]);
			}
			c = this.BindingType.ArrayElement, this.resolvedProperty = o, this.propertyIndex = a;
		} else o.fromArray !== void 0 && o.toArray !== void 0 ? (c = this.BindingType.HasFromToArray, this.resolvedProperty = o) : Array.isArray(o) ? (c = this.BindingType.EntireArray, this.resolvedProperty = o) : this.propertyName = i;
		this.getValue = this.GetterByBindingType[c], this.setValue = this.SetterByBindingTypeAndVersioning[c][s];
	}
	unbind() {
		this.node = null, this.getValue = this._getValue_unbound, this.setValue = this._setValue_unbound;
	}
};
z.Composite = Cr, z.prototype.BindingType = {
	Direct: 0,
	EntireArray: 1,
	ArrayElement: 2,
	HasFromToArray: 3
}, z.prototype.Versioning = {
	None: 0,
	NeedsUpdate: 1,
	MatrixWorldNeedsUpdate: 2
}, z.prototype.GetterByBindingType = [
	z.prototype._getValue_direct,
	z.prototype._getValue_array,
	z.prototype._getValue_arrayElement,
	z.prototype._getValue_toArray
], z.prototype.SetterByBindingTypeAndVersioning = [
	[
		z.prototype._setValue_direct,
		z.prototype._setValue_direct_setNeedsUpdate,
		z.prototype._setValue_direct_setMatrixWorldNeedsUpdate
	],
	[
		z.prototype._setValue_array,
		z.prototype._setValue_array_setNeedsUpdate,
		z.prototype._setValue_array_setMatrixWorldNeedsUpdate
	],
	[
		z.prototype._setValue_arrayElement,
		z.prototype._setValue_arrayElement_setNeedsUpdate,
		z.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate
	],
	[
		z.prototype._setValue_fromArray,
		z.prototype._setValue_fromArray_setNeedsUpdate,
		z.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate
	]
], class {
	static {
		this.prototype.isMatrix2 = !0;
	}
	constructor(e, t, n, r) {
		this.elements = [
			1,
			0,
			0,
			1
		], e !== void 0 && this.set(e, t, n, r);
	}
	identity() {
		return this.set(1, 0, 0, 1), this;
	}
	fromArray(e, t = 0) {
		for (let n = 0; n < 4; n++) this.elements[n] = e[n + t];
		return this;
	}
	set(e, t, n, r) {
		let i = this.elements;
		return i[0] = e, i[2] = t, i[1] = n, i[3] = r, this;
	}
}, typeof __THREE_DEVTOOLS__ < "u" && __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register", { detail: { revision: "187" } })), typeof window < "u" && (window.__THREE__ ? O("WARNING: Multiple instances of Three.js being imported.") : window.__THREE__ = "187");
// node_modules/three/examples/jsm/utils/BufferGeometryUtils.js
function wr(e, t = 1e-4) {
	t = Math.max(t, 2 ** -52);
	let n = {}, r = e.getIndex(), i = e.getAttribute("position"), a = r ? r.count : i.count, o = 0, s = Object.keys(e.attributes), c = [], l = /* @__PURE__ */ new Map(), u = [], d = [
		"getX",
		"getY",
		"getZ",
		"getW"
	], f = t * .5, p = 10 ** Math.log10(1 / t), m = f * p;
	for (let t = 0; t < a; t++) {
		let i = r ? r.getX(t) : t, a = "";
		for (let t = 0, n = s.length; t < n; t++) {
			let n = s[t], r = e.getAttribute(n), o = r.itemSize;
			for (let e = 0; e < o; e++) a += `${Math.trunc(r[d[e]](i) * p + m)},`;
		}
		a in n ? u.push(n[a]) : (c.push(i), n[a] = o, u.push(o), o++);
	}
	let h = e.clone();
	for (let t in e.attributes) h.setAttribute(t, Tr(e.attributes[t], c, l));
	for (let t in e.morphAttributes) h.morphAttributes[t] = e.morphAttributes[t].map((e) => Tr(e, c, l));
	return h.setIndex(u), h;
}
function Tr(e, t, n = /* @__PURE__ */ new Map()) {
	let r = e.isInterleavedBufferAttribute, i = r ? e.data : e, a = r ? i.stride : e.itemSize, o = r ? n.get(i) : void 0;
	if (o === void 0) {
		let s = new i.array.constructor(t.length * a);
		for (let e = 0; e < t.length; e++) for (let n = 0; n < a; n++) s[e * a + n] = i.array[t[e] * a + n];
		o = r ? new i.constructor(s, a, i.meshPerAttribute) : new e.constructor(s, e.itemSize, e.normalized, e.meshPerAttribute), o.setUsage(i.usage), r && n.set(i, o);
	}
	let s = r ? new e.constructor(o, e.itemSize, e.offset, e.normalized) : o;
	return s.name = e.name, r || (s.gpuType = e.gpuType), s;
}
// src/objects.ts
function Er(e) {
	let t = e >>> 0;
	return () => {
		t = t + 1831565813 >>> 0;
		let e = Math.imul(t ^ t >>> 15, 1 | t);
		return e = e + Math.imul(e ^ e >>> 7, 61 | e) ^ e, ((e ^ e >>> 14) >>> 0) / 4294967296;
	};
}
function Dr(e) {
	let t = [...e].sort((e, t) => e[0] - t[0] || e[1] - t[1]);
	if (t.length < 3) return t;
	let n = (e, t, n) => (t[0] - e[0]) * (n[1] - e[1]) - (t[1] - e[1]) * (n[0] - e[0]), r = (e) => {
		let t = [];
		for (let r of e) {
			for (; t.length >= 2 && n(t[t.length - 2], t[t.length - 1], r) <= 0;) t.pop();
			t.push(r);
		}
		return t.pop(), t;
	};
	return [...r(t), ...r([...t].reverse())];
}
function Or(e) {
	let t = Er(e.seed), n = [
		t() * 6.28,
		t() * 6.28,
		t() * 6.28
	], r = [t() * .4 + .6, t() * .4 + .6], i = new Wn(1, 96, 64), a = i.getAttribute("position"), [o, s, c] = e.size, l = new L();
	for (let t = 0; t < a.count; t++) {
		l.fromBufferAttribute(a, t);
		let i = Math.atan2(l.z, l.x), u = Math.asin(Se.clamp(l.y, -1, 1)), d = 1 + e.amplitude * Math.cos(u) * (Math.sin(e.waves * i + n[0]) * Math.cos(u * r[0] * 2) + .6 * Math.sin((e.waves + 2) * u + n[1]) * Math.cos(i * r[1])), f = .55, p = Math.sign(l.x) * Math.abs(l.x) ** f, m = Math.sign(l.y) * Math.abs(l.y) ** f, h = Math.sign(l.z) * Math.abs(l.z) ** f;
		a.setXYZ(t, p * d * o / 2, h * d * s / 2, m * d * c / 2);
	}
	i.computeBoundingBox(), i.translate(0, 0, -i.boundingBox.min.z), i.deleteAttribute("uv"), i.deleteAttribute("normal"), i = wr(i, 1e-5), i.computeVertexNormals();
	let u = new Kn({
		color: e.color,
		roughness: .18,
		metalness: 0,
		clearcoat: 1,
		clearcoatRoughness: .08
	}), d = new Vn(i, u);
	d.castShadow = !0, d.receiveShadow = !0, d.position.set(e.position[0], e.position[1], 0), d.rotation.z = Se.degToRad(e.yaw_deg), d.updateMatrixWorld(!0);
	let f = i.getAttribute("position"), p = new L(), m = [], h = 0;
	for (let e = 0; e < f.count; e++) p.fromBufferAttribute(f, e).applyMatrix4(d.matrixWorld), m.push([p.x, p.y]), h = h * 31 + Math.round(p.x * 1e3) * 7 + Math.round(p.y * 1e3) * 13 + Math.round(p.z * 1e3) | 0;
	return {
		spec: e,
		mesh: d,
		footprint: Dr(m),
		hash: (h >>> 0).toString(16)
	};
}
// src/proximity.ts
var kr = [
	{
		zone: "touch",
		max: .3
	},
	{
		zone: "close",
		max: 1
	},
	{
		zone: "near",
		max: 2
	},
	{
		zone: "far",
		max: Infinity
	}
];
function Ar(e, t) {
	let n = !1, r = Infinity;
	for (let i = 0, a = t.length - 1; i < t.length; a = i++) {
		let [o, s] = t[a], [c, l] = t[i];
		s > e[1] != l > e[1] && e[0] < (c - o) * (e[1] - s) / (l - s) + o && (n = !n);
		let u = c - o, d = l - s, f = u * u + d * d, p = f === 0 ? 0 : Math.max(0, Math.min(1, ((e[0] - o) * u + (e[1] - s) * d) / f));
		r = Math.min(r, Math.hypot(e[0] - (o + p * u), e[1] - (s + p * d)));
	}
	return n ? 0 : r;
}
function jr(e) {
	let t = e[11], n = e[12];
	if (t && n) return [(t[0] + n[0]) / 2, (t[1] + n[1]) / 2];
	let r = t ?? n;
	return r ? [r[0], r[1]] : null;
}
// node_modules/tone/build/esm/version.js
var Mr = "15.1.22", Nr = /* @__PURE__ */ e(((e, t) => {
	function n(e, t) {
		var n = e == null ? null : typeof Symbol < "u" && e[Symbol.iterator] || e["@@iterator"];
		if (Array.isArray(e) && (n == null || n === (typeof Symbol < "u" && [][Symbol.iterator]) || n === []["@@iterator"])) return e;
		if (n != null) {
			var r, i, a, o, s = [], c = !0, l = !1;
			try {
				if (a = (n = n.call(e)).next, t === 0) {
					if (Object(n) !== n) return;
					c = !1;
				} else for (; !(c = (r = a.call(n)).done) && (s.push(r.value), s.length !== t); c = !0);
			} catch (e) {
				l = !0, i = e;
			} finally {
				try {
					if (!c && n.return != null && (o = n.return(), Object(o) !== o)) return;
				} finally {
					if (l) throw i;
				}
			}
			return s;
		}
	}
	t.exports = n, t.exports.__esModule = !0, t.exports.default = t.exports;
})), Pr = /* @__PURE__ */ e(((e, t) => {
	function n(e, t) {
		(t == null || t > e.length) && (t = e.length);
		for (var n = 0, r = Array(t); n < t; n++) r[n] = e[n];
		return r;
	}
	t.exports = n, t.exports.__esModule = !0, t.exports.default = t.exports;
})), Fr = /* @__PURE__ */ e(((e, t) => {
	var n = Pr();
	function r(e, t) {
		if (e) {
			if (typeof e == "string") return n(e, t);
			var r = {}.toString.call(e).slice(8, -1);
			return r === "Object" && e.constructor && (r = e.constructor.name), r === "Map" || r === "Set" ? Array.from(e) : r === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(r) ? n(e, t) : void 0;
		}
	}
	t.exports = r, t.exports.__esModule = !0, t.exports.default = t.exports;
})), Ir = /* @__PURE__ */ e(((e, t) => {
	function n() {
		throw TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
	}
	t.exports = n, t.exports.__esModule = !0, t.exports.default = t.exports;
})), Lr = /* @__PURE__ */ e(((e, t) => {
	var n = Nr(), r = Fr(), i = Ir();
	function a(e, t) {
		return n(e, t) || r(e, t) || i();
	}
	t.exports = a, t.exports.__esModule = !0, t.exports.default = t.exports;
})), Rr = /* @__PURE__ */ e(((e, t) => {
	function n(e, t) {
		if (!(e instanceof t)) throw TypeError("Cannot call a class as a function");
	}
	t.exports = n, t.exports.__esModule = !0, t.exports.default = t.exports;
})), zr = /* @__PURE__ */ e(((e, t) => {
	function n(e) {
		"@babel/helpers - typeof";
		return t.exports = n = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(e) {
			return typeof e;
		} : function(e) {
			return e && typeof Symbol == "function" && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e;
		}, t.exports.__esModule = !0, t.exports.default = t.exports, n(e);
	}
	t.exports = n, t.exports.__esModule = !0, t.exports.default = t.exports;
})), Br = /* @__PURE__ */ e(((e, t) => {
	var n = zr().default;
	function r(e, t) {
		if (n(e) != "object" || !e) return e;
		var r;
		if (typeof Symbol < "u" && (r = e[Symbol.toPrimitive]) !== void 0) {
			var i = r.call(e, t || "default");
			if (n(i) != "object") return i;
			throw TypeError("@@toPrimitive must return a primitive value.");
		}
		return (t === "string" ? String : Number)(e);
	}
	t.exports = r, t.exports.__esModule = !0, t.exports.default = t.exports;
})), Vr = /* @__PURE__ */ e(((e, t) => {
	var n = zr().default, r = Br();
	function i(e) {
		var t = r(e, "string");
		return n(t) == "symbol" ? t : t + "";
	}
	t.exports = i, t.exports.__esModule = !0, t.exports.default = t.exports;
})), Hr = /* @__PURE__ */ e(((e, t) => {
	var n = Vr();
	function r(e, t) {
		for (var r = 0; r < t.length; r++) {
			var i = t[r];
			i.enumerable = i.enumerable || !1, i.configurable = !0, "value" in i && (i.writable = !0), Object.defineProperty(e, n(i.key), i);
		}
	}
	function i(e, t, n) {
		return t && r(e.prototype, t), n && r(e, n), Object.defineProperty(e, "prototype", { writable: !1 }), e;
	}
	t.exports = i, t.exports.__esModule = !0, t.exports.default = t.exports;
})), Ur = (/* @__PURE__ */ e(((e, t, n) => {
	(function(n, r) {
		typeof e == "object" && t !== void 0 ? r(e, Lr(), Rr(), Hr()) : typeof define == "function" && define.amd ? define([
			"exports",
			"@babel/runtime/helpers/slicedToArray",
			"@babel/runtime/helpers/classCallCheck",
			"@babel/runtime/helpers/createClass"
		], r) : (n = typeof globalThis < "u" ? globalThis : n || self, r(n.automationEvents = {}, n._slicedToArray, n._classCallCheck, n._createClass));
	})(n, (function(e, t, n, r) {
		var i = function(e, t, n) {
			return {
				endTime: t,
				insertTime: n,
				type: "exponentialRampToValue",
				value: e
			};
		}, a = function(e, t, n) {
			return {
				endTime: t,
				insertTime: n,
				type: "linearRampToValue",
				value: e
			};
		}, o = function(e, t) {
			return {
				startTime: t,
				type: "setValue",
				value: e
			};
		}, s = function(e, t, n) {
			return {
				duration: n,
				startTime: t,
				type: "setValueCurve",
				values: e
			};
		}, c = function(e, t, n) {
			var r = n.startTime, i = n.target, a = n.timeConstant;
			return i + (t - i) * Math.exp((r - e) / a);
		}, l = function(e) {
			return e.type === "exponentialRampToValue";
		}, u = function(e) {
			return e.type === "linearRampToValue";
		}, d = function(e) {
			return l(e) || u(e);
		}, f = function(e) {
			return e.type === "setValue";
		}, p = function(e) {
			return e.type === "setValueCurve";
		}, m = function(e, t, n, r) {
			var i = e[t];
			return i === void 0 ? r : d(i) || f(i) ? i.value : p(i) ? i.values[i.values.length - 1] : c(n, m(e, t - 1, i.startTime, r), i);
		}, h = function(e, t, n, r, i) {
			return n === void 0 ? [r.insertTime, i] : d(n) ? [n.endTime, n.value] : f(n) ? [n.startTime, n.value] : p(n) ? [n.startTime + n.duration, n.values[n.values.length - 1]] : [n.startTime, m(e, t - 1, n.startTime, i)];
		}, g = function(e) {
			return e.type === "cancelAndHold";
		}, _ = function(e) {
			return e.type === "cancelScheduledValues";
		}, v = function(e) {
			return g(e) || _(e) ? e.cancelTime : l(e) || u(e) ? e.endTime : e.startTime;
		}, y = function(e, t, n, r) {
			var i = r.endTime, a = r.value;
			return n === a ? a : 0 < n && 0 < a || n < 0 && a < 0 ? n * (a / n) ** +((e - t) / (i - t)) : e < i ? n : a;
		}, b = function(e, t, n, r) {
			var i = r.endTime, a = r.value;
			return n + (e - t) / (i - t) * (a - n);
		}, x = function(e, t) {
			var n = Math.floor(t);
			if (n === t) return e[n];
			var r = Math.ceil(t);
			return (1 - (t - n)) * e[n] + (1 - (r - t)) * e[r];
		}, S = function(e, t) {
			var n = t.duration, r = t.startTime, i = t.values;
			return x(i, (e - r) / n * (i.length - 1));
		}, C = function(e, t, n) {
			for (var r = e.length, i = Math.max(1, Math.floor(n / t * r)) + 1, a = e instanceof Float32Array ? new Float32Array(i) : e.slice(0, i), o = 0; o < i; o += 1) {
				var s = o / (i - 1) * n / t * (r - 1);
				a[o] = x(e, s);
			}
			return a;
		}, w = function(e) {
			return e.type === "setTarget";
		};
		e.AutomationEventList = /* @__PURE__ */ function() {
			function e(t) {
				n(this, e), this._automationEvents = [], this._currenTime = 0, this._defaultValue = t;
			}
			return r(e, [
				{
					key: Symbol.iterator,
					value: function() {
						return this._automationEvents[Symbol.iterator]();
					}
				},
				{
					key: "add",
					value: function(e) {
						var t = v(e);
						if (g(e) || _(e)) {
							var n = this._automationEvents.findIndex(function(n) {
								return _(e) && p(n) ? n.startTime + n.duration >= t : v(n) >= t;
							}), r = this._automationEvents[n];
							if (n !== -1 && (this._automationEvents = this._automationEvents.slice(0, n)), g(e)) {
								var c = this._automationEvents[this._automationEvents.length - 1];
								if (r !== void 0 && d(r)) {
									if (c !== void 0 && w(c)) throw Error("The internal list is malformed.");
									var f = c === void 0 ? r.insertTime : p(c) ? c.startTime + c.duration : v(c), m = c === void 0 ? this._defaultValue : p(c) ? c.values[c.values.length - 1] : c.value, h = l(r) ? y(t, f, m, r) : b(t, f, m, r), x = l(r) ? i(h, t, this._currenTime) : a(h, t, this._currenTime);
									this._automationEvents.push(x);
								}
								if (c !== void 0 && w(c) && this._automationEvents.push(o(this.getValue(t), t)), c !== void 0 && p(c) && c.startTime + c.duration > t) {
									var S = t - c.startTime;
									this._automationEvents[this._automationEvents.length - 1] = s(C(c.values, c.duration, S), c.startTime, S);
								}
							}
						} else {
							var T = this._automationEvents.findIndex(function(e) {
								return v(e) > t;
							}), E = T === -1 ? this._automationEvents[this._automationEvents.length - 1] : this._automationEvents[T - 1];
							if (E !== void 0 && p(E) && v(E) + E.duration > t) return !1;
							var D = l(e) ? i(e.value, e.endTime, this._currenTime) : u(e) ? a(e.value, t, this._currenTime) : e;
							if (T === -1) this._automationEvents.push(D);
							else {
								if (p(e) && t + e.duration > v(this._automationEvents[T])) return !1;
								this._automationEvents.splice(T, 0, D);
							}
						}
						return !0;
					}
				},
				{
					key: "flush",
					value: function(e) {
						var t = this._automationEvents.findIndex(function(t) {
							return v(t) > e;
						});
						if (t > 1) {
							var n = this._automationEvents.slice(t - 1), r = n[0];
							w(r) && n.unshift(o(m(this._automationEvents, t - 2, r.startTime, this._defaultValue), r.startTime)), this._automationEvents = n;
						}
					}
				},
				{
					key: "getValue",
					value: function(e) {
						if (this._automationEvents.length === 0) return this._defaultValue;
						var n = this._automationEvents.findIndex(function(t) {
							return v(t) > e;
						}), r = this._automationEvents[n], i = (n === -1 ? this._automationEvents.length : n) - 1, a = this._automationEvents[i];
						if (a !== void 0 && w(a) && (r === void 0 || !d(r) || r.insertTime > e)) return c(e, m(this._automationEvents, i - 1, a.startTime, this._defaultValue), a);
						if (a !== void 0 && f(a) && (r === void 0 || !d(r))) return a.value;
						if (a !== void 0 && p(a) && (r === void 0 || !d(r) || a.startTime + a.duration > e)) return e < a.startTime + a.duration ? S(e, a) : a.values[a.values.length - 1];
						if (a !== void 0 && d(a) && (r === void 0 || !d(r))) return a.value;
						if (r !== void 0 && l(r)) {
							var o = t(h(this._automationEvents, i, a, r, this._defaultValue), 2), s = o[0], g = o[1];
							return y(e, s, g, r);
						}
						if (r !== void 0 && u(r)) {
							var _ = t(h(this._automationEvents, i, a, r, this._defaultValue), 2), x = _[0], C = _[1];
							return b(e, x, C, r);
						}
						return this._defaultValue;
					}
				}
			]);
		}(), e.createCancelAndHoldAutomationEvent = function(e) {
			return {
				cancelTime: e,
				type: "cancelAndHold"
			};
		}, e.createCancelScheduledValuesAutomationEvent = function(e) {
			return {
				cancelTime: e,
				type: "cancelScheduledValues"
			};
		}, e.createExponentialRampToValueAutomationEvent = function(e, t) {
			return {
				endTime: t,
				type: "exponentialRampToValue",
				value: e
			};
		}, e.createLinearRampToValueAutomationEvent = function(e, t) {
			return {
				endTime: t,
				type: "linearRampToValue",
				value: e
			};
		}, e.createSetTargetAutomationEvent = function(e, t, n) {
			return {
				startTime: t,
				target: e,
				timeConstant: n,
				type: "setTarget"
			};
		}, e.createSetValueAutomationEvent = o, e.createSetValueCurveAutomationEvent = s;
	}));
})))(), Wr = () => new DOMException("", "AbortError"), Gr = (e) => (t, n, [r, i, a], o) => {
	e(t[i], [
		n,
		r,
		a
	], (e) => e[0] === n && e[1] === r, o);
}, Kr = (e) => (t, n, r) => {
	let i = [];
	for (let e = 0; e < r.numberOfInputs; e += 1) i.push(/* @__PURE__ */ new Set());
	e.set(t, {
		activeInputs: i,
		outputs: /* @__PURE__ */ new Set(),
		passiveInputs: /* @__PURE__ */ new WeakMap(),
		renderer: n
	});
}, qr = (e) => (t, n) => {
	e.set(t, {
		activeInputs: /* @__PURE__ */ new Set(),
		passiveInputs: /* @__PURE__ */ new WeakMap(),
		renderer: n
	});
}, Jr = /* @__PURE__ */ new WeakSet(), Yr = /* @__PURE__ */ new WeakMap(), Xr = /* @__PURE__ */ new WeakMap(), Zr = /* @__PURE__ */ new WeakMap(), Qr = /* @__PURE__ */ new WeakMap(), $r = /* @__PURE__ */ new WeakMap(), ei = /* @__PURE__ */ new WeakMap(), ti = /* @__PURE__ */ new WeakMap(), ni = /* @__PURE__ */ new WeakMap(), ri = /* @__PURE__ */ new WeakMap(), ii = { construct() {
	return ii;
} }, ai = (e) => {
	try {
		new new Proxy(e, ii)();
	} catch {
		return !1;
	}
	return !0;
}, oi = /^import(?:(?:[\s]+[\w]+|(?:[\s]+[\w]+[\s]*,)?[\s]*\{[\s]*[\w]+(?:[\s]+as[\s]+[\w]+)?(?:[\s]*,[\s]*[\w]+(?:[\s]+as[\s]+[\w]+)?)*[\s]*}|(?:[\s]+[\w]+[\s]*,)?[\s]*\*[\s]+as[\s]+[\w]+)[\s]+from)?(?:[\s]*)("([^"\\]|\\.)+"|'([^'\\]|\\.)+')(?:[\s]*);?/, si = (e, t) => {
	let n = [], r = e.replace(/^[\s]+/, ""), i = r.match(oi);
	for (; i !== null;) {
		let e = i[1].slice(1, -1), a = i[0].replace(/([\s]+)?;?$/, "").replace(e, new URL(e, t).toString());
		n.push(a), r = r.slice(i[0].length).replace(/^[\s]+/, ""), i = r.match(oi);
	}
	return [n.join(";"), r];
}, ci = (e) => {
	if (e !== void 0 && !Array.isArray(e)) throw TypeError("The parameterDescriptors property of given value for processorCtor is not an array.");
}, li = (e) => {
	if (!ai(e)) throw TypeError("The given value for processorCtor should be a constructor.");
	if (e.prototype === null || typeof e.prototype != "object") throw TypeError("The given value for processorCtor should have a prototype.");
}, ui = (e, t, n, r, i, a, o, s, c, l, u, d, f) => {
	let p = 0;
	return (m, h, g = { credentials: "omit" }) => {
		let _ = u.get(m);
		if (_ !== void 0 && _.has(h)) return Promise.resolve();
		let v = l.get(m);
		if (v !== void 0) {
			let e = v.get(h);
			if (e !== void 0) return e;
		}
		let y = a(m), b = y.audioWorklet === void 0 ? i(h).then(([e, t]) => {
			let [r, i] = si(e, t);
			return n(`${r};((a,b)=>{(a[b]=a[b]||[]).push((AudioWorkletProcessor,global,registerProcessor,sampleRate,self,window)=>{${i}
})})(window,'_AWGS')`);
		}).then(() => {
			let e = f._AWGS.pop();
			if (e === void 0) throw SyntaxError();
			r(y.currentTime, y.sampleRate, () => e(class {}, void 0, (e, n) => {
				if (e.trim() === "") throw t();
				let r = ni.get(y);
				if (r !== void 0) {
					if (r.has(e)) throw t();
					li(n), ci(n.parameterDescriptors), r.set(e, n);
				} else li(n), ci(n.parameterDescriptors), ni.set(y, /* @__PURE__ */ new Map([[e, n]]));
			}, y.sampleRate, void 0, void 0));
		}) : Promise.all([i(h), Promise.resolve(e(d, d))]).then(([[e, t], n]) => {
			let r = p + 1;
			p = r;
			let [i, a] = si(e, t), l = `${i};((AudioWorkletProcessor,registerProcessor)=>{${a}
})(${n ? "AudioWorkletProcessor" : "class extends AudioWorkletProcessor {__b=new WeakSet();constructor(){super();(p=>p.postMessage=(q=>(m,t)=>q.call(p,m,t?t.filter(u=>!this.__b.has(u)):t))(p.postMessage))(this.port)}}"},(n,p)=>registerProcessor(n,class extends p{${n ? "" : "__c = (a) => a.forEach(e=>this.__b.add(e.buffer));"}process(i,o,p){${n ? "" : "i.forEach(this.__c);o.forEach(this.__c);this.__c(Object.values(p));"}return super.process(i.map(j=>j.some(k=>k.length===0)?[]:j),o,p)}}));registerProcessor('__sac${r}',class extends AudioWorkletProcessor{process(){return !1}})`, u = new Blob([l], { type: "application/javascript; charset=utf-8" }), d = URL.createObjectURL(u);
			return y.audioWorklet.addModule(d, g).then(() => {
				if (s(y)) return y;
				let e = o(y);
				return e.audioWorklet.addModule(d, g).then(() => e);
			}).then((e) => {
				if (c === null) throw SyntaxError();
				try {
					new c(e, `__sac${r}`);
				} catch {
					throw SyntaxError();
				}
			}).finally(() => URL.revokeObjectURL(d));
		});
		return v === void 0 ? l.set(m, /* @__PURE__ */ new Map([[h, b]])) : v.set(h, b), b.then(() => {
			let e = u.get(m);
			e === void 0 ? u.set(m, /* @__PURE__ */ new Set([h])) : e.add(h);
		}).finally(() => {
			let e = l.get(m);
			e !== void 0 && e.delete(h);
		}), b;
	};
}, di = (e, t) => {
	let n = e.get(t);
	if (n === void 0) throw Error("A value with the given key could not be found.");
	return n;
}, fi = (e, t) => {
	let n = Array.from(e).filter(t);
	if (n.length > 1) throw Error("More than one element was found.");
	if (n.length === 0) throw Error("No element was found.");
	let [r] = n;
	return e.delete(r), r;
}, pi = (e, t, n, r) => {
	let i = di(e, t), a = fi(i, (e) => e[0] === n && e[1] === r);
	return i.size === 0 && e.delete(t), a;
}, mi = (e) => di(ei, e), hi = (e) => {
	if (Jr.has(e)) throw Error("The AudioNode is already stored.");
	Jr.add(e), mi(e).forEach((e) => e(!0));
}, gi = (e) => "port" in e, _i = (e) => {
	if (!Jr.has(e)) throw Error("The AudioNode is not stored.");
	Jr.delete(e), mi(e).forEach((e) => e(!1));
}, vi = (e, t) => {
	!gi(e) && t.every((e) => e.size === 0) && _i(e);
}, yi = (e, t, n, r, i, a, o, s, c, l, u, d, f) => {
	let p = /* @__PURE__ */ new WeakMap();
	return (m, h, g, _, v) => {
		let { activeInputs: y, passiveInputs: b } = a(h), { outputs: x } = a(m), S = s(m), C = (a) => {
			let s = c(h), l = c(m);
			if (a) {
				let t = pi(b, m, g, _);
				e(y, m, t, !1), !v && !d(m) && n(l, s, g, _), f(h) && hi(h);
			} else {
				let e = r(y, m, g, _);
				t(b, _, e, !1), !v && !d(m) && i(l, s, g, _);
				let n = o(h);
				if (n === 0) u(h) && vi(h, y);
				else {
					let e = p.get(h);
					e !== void 0 && clearTimeout(e), p.set(h, setTimeout(() => {
						u(h) && vi(h, y);
					}, n * 1e3));
				}
			}
		};
		return l(x, [
			h,
			g,
			_
		], (e) => e[0] === h && e[1] === g && e[2] === _, !0) ? (S.add(C), u(m) ? e(y, m, [
			g,
			_,
			C
		], !0) : t(b, _, [
			m,
			g,
			C
		], !0), !0) : !1;
	};
}, bi = (e) => (t, n, [r, i, a], o) => {
	let s = t.get(r);
	s === void 0 ? t.set(r, /* @__PURE__ */ new Set([[
		i,
		n,
		a
	]])) : e(s, [
		i,
		n,
		a
	], (e) => e[0] === i && e[1] === n, o);
}, xi = (e) => (t, n) => {
	let r = e(t, {
		channelCount: 1,
		channelCountMode: "explicit",
		channelInterpretation: "discrete",
		gain: 0
	});
	n.connect(r).connect(t.destination);
	let i = () => {
		n.removeEventListener("ended", i), n.disconnect(r), r.disconnect();
	};
	n.addEventListener("ended", i);
}, Si = (e) => (t, n) => {
	e(t).add(n);
}, Ci = {
	channelCount: 2,
	channelCountMode: "max",
	channelInterpretation: "speakers",
	fftSize: 2048,
	maxDecibels: -30,
	minDecibels: -100,
	smoothingTimeConstant: .8
}, wi = (e, t, n, r, i, a) => class extends e {
	constructor(e, n) {
		let o = i(e), s = r(o, {
			...Ci,
			...n
		}), c = a(o) ? t() : null;
		super(e, !1, s, c), this._nativeAnalyserNode = s;
	}
	get fftSize() {
		return this._nativeAnalyserNode.fftSize;
	}
	set fftSize(e) {
		this._nativeAnalyserNode.fftSize = e;
	}
	get frequencyBinCount() {
		return this._nativeAnalyserNode.frequencyBinCount;
	}
	get maxDecibels() {
		return this._nativeAnalyserNode.maxDecibels;
	}
	set maxDecibels(e) {
		let t = this._nativeAnalyserNode.maxDecibels;
		if (this._nativeAnalyserNode.maxDecibels = e, !(e > this._nativeAnalyserNode.minDecibels)) throw this._nativeAnalyserNode.maxDecibels = t, n();
	}
	get minDecibels() {
		return this._nativeAnalyserNode.minDecibels;
	}
	set minDecibels(e) {
		let t = this._nativeAnalyserNode.minDecibels;
		if (this._nativeAnalyserNode.minDecibels = e, !(this._nativeAnalyserNode.maxDecibels > e)) throw this._nativeAnalyserNode.minDecibels = t, n();
	}
	get smoothingTimeConstant() {
		return this._nativeAnalyserNode.smoothingTimeConstant;
	}
	set smoothingTimeConstant(e) {
		this._nativeAnalyserNode.smoothingTimeConstant = e;
	}
	getByteFrequencyData(e) {
		this._nativeAnalyserNode.getByteFrequencyData(e);
	}
	getByteTimeDomainData(e) {
		this._nativeAnalyserNode.getByteTimeDomainData(e);
	}
	getFloatFrequencyData(e) {
		this._nativeAnalyserNode.getFloatFrequencyData(e);
	}
	getFloatTimeDomainData(e) {
		this._nativeAnalyserNode.getFloatTimeDomainData(e);
	}
}, Ti = (e, t) => e.context === t, Ei = (e, t, n) => () => {
	let r = /* @__PURE__ */ new WeakMap(), i = async (i, a) => {
		let o = t(i);
		return Ti(o, a) || (o = e(a, {
			channelCount: o.channelCount,
			channelCountMode: o.channelCountMode,
			channelInterpretation: o.channelInterpretation,
			fftSize: o.fftSize,
			maxDecibels: o.maxDecibels,
			minDecibels: o.minDecibels,
			smoothingTimeConstant: o.smoothingTimeConstant
		})), r.set(a, o), await n(i, a, o), o;
	};
	return { render(e, t) {
		let n = r.get(t);
		return n === void 0 ? i(e, t) : Promise.resolve(n);
	} };
}, Di = (e) => {
	try {
		e.copyToChannel(/* @__PURE__ */ new Float32Array(1), 0, -1);
	} catch {
		return !1;
	}
	return !0;
}, Oi = () => new DOMException("", "IndexSizeError"), ki = (e) => {
	e.getChannelData = ((t) => (n) => {
		try {
			return t.call(e, n);
		} catch (e) {
			throw e.code === 12 ? Oi() : e;
		}
	})(e.getChannelData);
}, Ai = { numberOfChannels: 1 }, ji = (e, t, n, r, i, a, o, s) => {
	let c = null;
	return class l {
		constructor(l) {
			if (i === null) throw Error("Missing the native OfflineAudioContext constructor.");
			let { length: u, numberOfChannels: d, sampleRate: f } = {
				...Ai,
				...l
			};
			c === null && (c = new i(1, 1, 44100));
			let p = r !== null && t(a, a) ? new r({
				length: u,
				numberOfChannels: d,
				sampleRate: f
			}) : c.createBuffer(d, u, f);
			if (p.numberOfChannels === 0) throw n();
			return typeof p.copyFromChannel == "function" ? t(Di, () => Di(p)) || s(p) : (o(p), ki(p)), e.add(p), p;
		}
		static [Symbol.hasInstance](t) {
			return typeof t == "object" && !!t && Object.getPrototypeOf(t) === l.prototype || e.has(t);
		}
	};
}, Mi = -34028234663852886e22, Ni = 34028234663852886e22, Pi = (e) => Jr.has(e), Fi = {
	buffer: null,
	channelCount: 2,
	channelCountMode: "max",
	channelInterpretation: "speakers",
	loop: !1,
	loopEnd: 0,
	loopStart: 0,
	playbackRate: 1
}, Ii = (e, t, n, r, i, a, o, s) => class extends e {
	constructor(e, r) {
		let s = a(e), c = {
			...Fi,
			...r
		}, l = i(s, c), u = o(s), d = u ? t() : null;
		super(e, !1, l, d), this._audioBufferSourceNodeRenderer = d, this._isBufferNullified = !1, this._isBufferSet = c.buffer !== null, this._nativeAudioBufferSourceNode = l, this._onended = null, this._playbackRate = n(this, u, l.playbackRate, Ni, Mi);
	}
	get buffer() {
		return this._isBufferNullified ? null : this._nativeAudioBufferSourceNode.buffer;
	}
	set buffer(e) {
		if (this._nativeAudioBufferSourceNode.buffer = e, e !== null) {
			if (this._isBufferSet) throw r();
			this._isBufferSet = !0;
		}
	}
	get loop() {
		return this._nativeAudioBufferSourceNode.loop;
	}
	set loop(e) {
		this._nativeAudioBufferSourceNode.loop = e;
	}
	get loopEnd() {
		return this._nativeAudioBufferSourceNode.loopEnd;
	}
	set loopEnd(e) {
		this._nativeAudioBufferSourceNode.loopEnd = e;
	}
	get loopStart() {
		return this._nativeAudioBufferSourceNode.loopStart;
	}
	set loopStart(e) {
		this._nativeAudioBufferSourceNode.loopStart = e;
	}
	get onended() {
		return this._onended;
	}
	set onended(e) {
		let t = typeof e == "function" ? s(this, e) : null;
		this._nativeAudioBufferSourceNode.onended = t;
		let n = this._nativeAudioBufferSourceNode.onended;
		this._onended = n !== null && n === t ? e : n;
	}
	get playbackRate() {
		return this._playbackRate;
	}
	start(e = 0, t = 0, n) {
		if (this._nativeAudioBufferSourceNode.start(e, t, n), this._audioBufferSourceNodeRenderer !== null && (this._audioBufferSourceNodeRenderer.start = n === void 0 ? [e, t] : [
			e,
			t,
			n
		]), this.context.state !== "closed") {
			hi(this);
			let e = () => {
				this._nativeAudioBufferSourceNode.removeEventListener("ended", e), Pi(this) && _i(this);
			};
			this._nativeAudioBufferSourceNode.addEventListener("ended", e);
		}
	}
	stop(e = 0) {
		this._nativeAudioBufferSourceNode.stop(e), this._audioBufferSourceNodeRenderer !== null && (this._audioBufferSourceNodeRenderer.stop = e);
	}
}, Li = (e, t, n, r, i) => () => {
	let a = /* @__PURE__ */ new WeakMap(), o = null, s = null, c = async (c, l) => {
		let u = n(c), d = Ti(u, l);
		return d || (u = t(l, {
			buffer: u.buffer,
			channelCount: u.channelCount,
			channelCountMode: u.channelCountMode,
			channelInterpretation: u.channelInterpretation,
			loop: u.loop,
			loopEnd: u.loopEnd,
			loopStart: u.loopStart,
			playbackRate: u.playbackRate.value
		}), o !== null && u.start(...o), s !== null && u.stop(s)), a.set(l, u), d ? await e(l, c.playbackRate, u.playbackRate) : await r(l, c.playbackRate, u.playbackRate), await i(c, l, u), u;
	};
	return {
		set start(e) {
			o = e;
		},
		set stop(e) {
			s = e;
		},
		render(e, t) {
			let n = a.get(t);
			return n === void 0 ? c(e, t) : Promise.resolve(n);
		}
	};
}, Ri = (e) => "playbackRate" in e, zi = (e) => "frequency" in e && "gain" in e, Bi = (e) => "offset" in e, Vi = (e) => !("frequency" in e) && "gain" in e, Hi = (e) => "detune" in e && "frequency" in e && !("gain" in e), Ui = (e) => "pan" in e, Wi = (e) => di(Yr, e), Gi = (e) => di(Zr, e), Ki = (e, t) => {
	let { activeInputs: n } = Wi(e);
	n.forEach((n) => n.forEach(([n]) => {
		t.includes(e) || Ki(n, [...t, e]);
	}));
	let r = Ri(e) ? [e.playbackRate] : gi(e) ? Array.from(e.parameters.values()) : zi(e) ? [
		e.Q,
		e.detune,
		e.frequency,
		e.gain
	] : Bi(e) ? [e.offset] : Vi(e) ? [e.gain] : Hi(e) ? [e.detune, e.frequency] : Ui(e) ? [e.pan] : [];
	for (let e of r) {
		let n = Gi(e);
		n !== void 0 && n.activeInputs.forEach(([e]) => Ki(e, t));
	}
	Pi(e) && _i(e);
}, qi = (e) => {
	Ki(e.destination, []);
}, Ji = (e) => e === void 0 || typeof e == "number" || typeof e == "string" && (e === "balanced" || e === "interactive" || e === "playback"), Yi = (e, t, n, r, i, a, o, s, c) => class extends e {
	constructor(e = {}) {
		if (c === null) throw Error("Missing the native AudioContext constructor.");
		let t;
		try {
			t = new c(e);
		} catch (e) {
			throw e.code === 12 && e.message === "sampleRate is not in range" ? n() : e;
		}
		if (t === null) throw r();
		if (!Ji(e.latencyHint)) throw TypeError(`The provided value '${e.latencyHint}' is not a valid enum value of type AudioContextLatencyCategory.`);
		if (e.sampleRate !== void 0 && t.sampleRate !== e.sampleRate) throw n();
		super(t, 2);
		let { latencyHint: i } = e, { sampleRate: a } = t;
		if (this._baseLatency = typeof t.baseLatency == "number" ? t.baseLatency : i === "balanced" ? 512 / a : i === "interactive" || i === void 0 ? 256 / a : i === "playback" ? 1024 / a : Math.max(2, Math.min(128, Math.round(i * a / 128))) * 128 / a, this._nativeAudioContext = t, c.name === "webkitAudioContext" ? (this._nativeGainNode = t.createGain(), this._nativeOscillatorNode = t.createOscillator(), this._nativeGainNode.gain.value = 1e-37, this._nativeOscillatorNode.connect(this._nativeGainNode).connect(t.destination), this._nativeOscillatorNode.start()) : (this._nativeGainNode = null, this._nativeOscillatorNode = null), this._state = null, t.state === "running") {
			this._state = "suspended";
			let e = () => {
				this._state === "suspended" && (this._state = null), t.removeEventListener("statechange", e);
			};
			t.addEventListener("statechange", e);
		}
	}
	get baseLatency() {
		return this._baseLatency;
	}
	get state() {
		return this._state === null ? this._nativeAudioContext.state : this._state;
	}
	close() {
		return this.state === "closed" ? this._nativeAudioContext.close().then(() => {
			throw t();
		}) : (this._state === "suspended" && (this._state = null), this._nativeAudioContext.close().then(() => {
			this._nativeGainNode !== null && this._nativeOscillatorNode !== null && (this._nativeOscillatorNode.stop(), this._nativeGainNode.disconnect(), this._nativeOscillatorNode.disconnect()), qi(this);
		}));
	}
	createMediaElementSource(e) {
		return new i(this, { mediaElement: e });
	}
	createMediaStreamDestination() {
		return new a(this);
	}
	createMediaStreamSource(e) {
		return new o(this, { mediaStream: e });
	}
	createMediaStreamTrackSource(e) {
		return new s(this, { mediaStreamTrack: e });
	}
	resume() {
		return this._state === "suspended" ? new Promise((e, t) => {
			let n = () => {
				this._nativeAudioContext.removeEventListener("statechange", n), this._nativeAudioContext.state === "running" ? e() : this.resume().then(e, t);
			};
			this._nativeAudioContext.addEventListener("statechange", n);
		}) : this._nativeAudioContext.resume().catch((e) => {
			throw e === void 0 || e.code === 15 ? t() : e;
		});
	}
	suspend() {
		return this._nativeAudioContext.suspend().catch((e) => {
			throw e === void 0 ? t() : e;
		});
	}
}, Xi = (e, t, n, r, i, a, o, s) => class extends e {
	constructor(e, n) {
		let r = a(e), c = o(r), l = i(r, n, c), u = c ? t(s) : null;
		super(e, !1, l, u), this._isNodeOfNativeOfflineAudioContext = c, this._nativeAudioDestinationNode = l;
	}
	get channelCount() {
		return this._nativeAudioDestinationNode.channelCount;
	}
	set channelCount(e) {
		if (this._isNodeOfNativeOfflineAudioContext) throw r();
		if (e > this._nativeAudioDestinationNode.maxChannelCount) throw n();
		this._nativeAudioDestinationNode.channelCount = e;
	}
	get channelCountMode() {
		return this._nativeAudioDestinationNode.channelCountMode;
	}
	set channelCountMode(e) {
		if (this._isNodeOfNativeOfflineAudioContext) throw r();
		this._nativeAudioDestinationNode.channelCountMode = e;
	}
	get maxChannelCount() {
		return this._nativeAudioDestinationNode.maxChannelCount;
	}
}, Zi = (e) => {
	let t = /* @__PURE__ */ new WeakMap(), n = async (n, r) => {
		let i = r.destination;
		return t.set(r, i), await e(n, r, i), i;
	};
	return { render(e, r) {
		let i = t.get(r);
		return i === void 0 ? n(e, r) : Promise.resolve(i);
	} };
}, Qi = (e, t, n, r, i, a, o, s) => (c, l) => {
	let u = l.listener, { forwardX: d, forwardY: f, forwardZ: p, positionX: m, positionY: h, positionZ: g, upX: _, upY: v, upZ: y } = u.forwardX === void 0 ? (() => {
		let d = /* @__PURE__ */ new Float32Array(1), f = t(l, {
			channelCount: 1,
			channelCountMode: "explicit",
			channelInterpretation: "speakers",
			numberOfInputs: 9
		}), p = o(l), m = !1, h = [
			0,
			0,
			-1,
			0,
			1,
			0
		], g = [
			0,
			0,
			0
		], _ = () => {
			if (m) return;
			m = !0;
			let e = r(l, 256, 9, 0);
			e.onaudioprocess = ({ inputBuffer: e }) => {
				let t = [
					a(e, d, 0),
					a(e, d, 1),
					a(e, d, 2),
					a(e, d, 3),
					a(e, d, 4),
					a(e, d, 5)
				];
				t.some((e, t) => e !== h[t]) && (u.setOrientation(...t), h = t);
				let n = [
					a(e, d, 6),
					a(e, d, 7),
					a(e, d, 8)
				];
				n.some((e, t) => e !== g[t]) && (u.setPosition(...n), g = n);
			}, f.connect(e);
		}, v = (e) => (t) => {
			t !== h[e] && (h[e] = t, u.setOrientation(...h));
		}, y = (e) => (t) => {
			t !== g[e] && (g[e] = t, u.setPosition(...g));
		}, b = (t, r, a) => {
			let o = n(l, {
				channelCount: 1,
				channelCountMode: "explicit",
				channelInterpretation: "discrete",
				offset: r
			});
			o.connect(f, 0, t), o.start(), Object.defineProperty(o.offset, "defaultValue", { get() {
				return r;
			} });
			let u = e({ context: c }, p, o.offset, Ni, Mi);
			return s(u, "value", (e) => () => e.call(u), (e) => (t) => {
				try {
					e.call(u, t);
				} catch (e) {
					if (e.code !== 9) throw e;
				}
				_(), p && a(t);
			}), u.cancelAndHoldAtTime = ((e) => p ? () => {
				throw i();
			} : (...t) => {
				let n = e.apply(u, t);
				return _(), n;
			})(u.cancelAndHoldAtTime), u.cancelScheduledValues = ((e) => p ? () => {
				throw i();
			} : (...t) => {
				let n = e.apply(u, t);
				return _(), n;
			})(u.cancelScheduledValues), u.exponentialRampToValueAtTime = ((e) => p ? () => {
				throw i();
			} : (...t) => {
				let n = e.apply(u, t);
				return _(), n;
			})(u.exponentialRampToValueAtTime), u.linearRampToValueAtTime = ((e) => p ? () => {
				throw i();
			} : (...t) => {
				let n = e.apply(u, t);
				return _(), n;
			})(u.linearRampToValueAtTime), u.setTargetAtTime = ((e) => p ? () => {
				throw i();
			} : (...t) => {
				let n = e.apply(u, t);
				return _(), n;
			})(u.setTargetAtTime), u.setValueAtTime = ((e) => p ? () => {
				throw i();
			} : (...t) => {
				let n = e.apply(u, t);
				return _(), n;
			})(u.setValueAtTime), u.setValueCurveAtTime = ((e) => p ? () => {
				throw i();
			} : (...t) => {
				let n = e.apply(u, t);
				return _(), n;
			})(u.setValueCurveAtTime), u;
		};
		return {
			forwardX: b(0, 0, v(0)),
			forwardY: b(1, 0, v(1)),
			forwardZ: b(2, -1, v(2)),
			positionX: b(6, 0, y(0)),
			positionY: b(7, 0, y(1)),
			positionZ: b(8, 0, y(2)),
			upX: b(3, 0, v(3)),
			upY: b(4, 1, v(4)),
			upZ: b(5, 0, v(5))
		};
	})() : u;
	return {
		get forwardX() {
			return d;
		},
		get forwardY() {
			return f;
		},
		get forwardZ() {
			return p;
		},
		get positionX() {
			return m;
		},
		get positionY() {
			return h;
		},
		get positionZ() {
			return g;
		},
		get upX() {
			return _;
		},
		get upY() {
			return v;
		},
		get upZ() {
			return y;
		}
	};
}, $i = (e) => "context" in e, ea = (e) => $i(e[0]), ta = (e, t, n, r) => {
	for (let t of e) if (n(t)) {
		if (r) return !1;
		throw Error("The set contains at least one similar element.");
	}
	return e.add(t), !0;
}, na = (e, t, [n, r], i) => {
	ta(e, [
		t,
		n,
		r
	], (e) => e[0] === t && e[1] === n, i);
}, ra = (e, [t, n, r], i) => {
	let a = e.get(t);
	a === void 0 ? e.set(t, /* @__PURE__ */ new Set([[n, r]])) : ta(a, [n, r], (e) => e[0] === n, i);
}, ia = (e) => "inputs" in e, aa = (e, t, n, r) => {
	if (ia(t)) {
		let i = t.inputs[r];
		return e.connect(i, n, 0), [
			i,
			n,
			0
		];
	}
	return e.connect(t, n, r), [
		t,
		n,
		r
	];
}, oa = (e, t, n) => {
	for (let r of e) if (r[0] === t && r[1] === n) return e.delete(r), r;
	return null;
}, sa = (e, t, n) => fi(e, (e) => e[0] === t && e[1] === n), ca = (e, t) => {
	if (!mi(e).delete(t)) throw Error("Missing the expected event listener.");
}, la = (e, t, n) => {
	let r = di(e, t), i = fi(r, (e) => e[0] === n);
	return r.size === 0 && e.delete(t), i;
}, ua = (e, t, n, r) => {
	ia(t) ? e.disconnect(t.inputs[r], n, 0) : e.disconnect(t, n, r);
}, B = (e) => di(Xr, e), da = (e) => di(Qr, e), fa = (e) => ti.has(e), pa = (e) => !Jr.has(e), ma = (e, t) => new Promise((n) => {
	if (t !== null) n(!0);
	else {
		let t = e.createScriptProcessor(256, 1, 1), r = e.createGain(), i = e.createBuffer(1, 2, 44100), a = i.getChannelData(0);
		a[0] = 1, a[1] = 1;
		let o = e.createBufferSource();
		o.buffer = i, o.loop = !0, o.connect(t).connect(e.destination), o.connect(r), o.disconnect(r), t.onaudioprocess = (r) => {
			let i = r.inputBuffer.getChannelData(0);
			Array.prototype.some.call(i, (e) => e === 1) ? n(!0) : n(!1), o.stop(), t.onaudioprocess = null, o.disconnect(t), t.disconnect(e.destination);
		}, o.start();
	}
}), ha = (e, t) => {
	let n = /* @__PURE__ */ new Map();
	for (let t of e) for (let e of t) {
		let t = n.get(e);
		n.set(e, t === void 0 ? 1 : t + 1);
	}
	n.forEach((e, n) => t(n, e));
}, ga = (e) => "context" in e, _a = (e) => {
	let t = /* @__PURE__ */ new Map();
	e.connect = ((e) => (n, r = 0, i = 0) => {
		let a = ga(n) ? e(n, r, i) : e(n, r), o = t.get(n);
		return o === void 0 ? t.set(n, [{
			input: i,
			output: r
		}]) : o.every((e) => e.input !== i || e.output !== r) && o.push({
			input: i,
			output: r
		}), a;
	})(e.connect.bind(e)), e.disconnect = ((n) => (r, i, a) => {
		if (n.apply(e), r === void 0) t.clear();
		else if (typeof r == "number") for (let [e, n] of t) {
			let i = n.filter((e) => e.output !== r);
			i.length === 0 ? t.delete(e) : t.set(e, i);
		}
		else if (t.has(r)) {
			if (i === void 0) t.delete(r);
			else {
				let e = t.get(r);
				if (e !== void 0) {
					let n = e.filter((e) => e.output !== i && (e.input !== a || a === void 0));
					n.length === 0 ? t.delete(r) : t.set(r, n);
				}
			}
		}
		for (let [n, r] of t) r.forEach((t) => {
			ga(n) ? e.connect(n, t.output, t.input) : e.connect(n, t.output);
		});
	})(e.disconnect);
}, va = (e, t, n, r) => {
	let { activeInputs: i, passiveInputs: a } = Gi(t), { outputs: o } = Wi(e), s = mi(e), c = (o) => {
		let s = B(e), c = da(t);
		if (o) {
			let t = la(a, e, n);
			na(i, e, t, !1), !r && !fa(e) && s.connect(c, n);
		} else {
			let t = sa(i, e, n);
			ra(a, t, !1), !r && !fa(e) && s.disconnect(c, n);
		}
	};
	return ta(o, [t, n], (e) => e[0] === t && e[1] === n, !0) ? (s.add(c), Pi(e) ? na(i, e, [n, c], !0) : ra(a, [
		e,
		n,
		c
	], !0), !0) : !1;
}, ya = (e, t, n, r) => {
	let { activeInputs: i, passiveInputs: a } = Wi(t), o = oa(i[r], e, n);
	return o === null ? [pi(a, e, n, r)[2], !1] : [o[2], !0];
}, ba = (e, t, n) => {
	let { activeInputs: r, passiveInputs: i } = Gi(t), a = oa(r, e, n);
	return a === null ? [la(i, e, n)[1], !1] : [a[2], !0];
}, xa = (e, t, n, r, i) => {
	let [a, o] = ya(e, n, r, i);
	if (a !== null && (ca(e, a), o && !t && !fa(e) && ua(B(e), B(n), r, i)), Pi(n)) {
		let { activeInputs: e } = Wi(n);
		vi(n, e);
	}
}, Sa = (e, t, n, r) => {
	let [i, a] = ba(e, n, r);
	i !== null && (ca(e, i), a && !t && !fa(e) && B(e).disconnect(da(n), r));
}, Ca = (e, t) => {
	let n = Wi(e), r = [];
	for (let i of n.outputs) ea(i) ? xa(e, t, ...i) : Sa(e, t, ...i), r.push(i[0]);
	return n.outputs.clear(), r;
}, wa = (e, t, n) => {
	let r = Wi(e), i = [];
	for (let a of r.outputs) a[1] === n && (ea(a) ? xa(e, t, ...a) : Sa(e, t, ...a), i.push(a[0]), r.outputs.delete(a));
	return i;
}, Ta = (e, t, n, r, i) => {
	let a = Wi(e);
	return Array.from(a.outputs).filter((e) => e[0] === n && (r === void 0 || e[1] === r) && (i === void 0 || e[2] === i)).map((n) => (ea(n) ? xa(e, t, ...n) : Sa(e, t, ...n), a.outputs.delete(n), n[0]));
}, Ea = (e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h) => class extends l {
	constructor(t, r, i, a) {
		super(i), this._context = t, this._nativeAudioNode = i;
		let o = u(t);
		d(o) && !0 !== n(ma, () => ma(o, h)) && _a(i), Xr.set(this, i), ei.set(this, /* @__PURE__ */ new Set()), t.state !== "closed" && r && hi(this), e(this, a, i);
	}
	get channelCount() {
		return this._nativeAudioNode.channelCount;
	}
	set channelCount(e) {
		this._nativeAudioNode.channelCount = e;
	}
	get channelCountMode() {
		return this._nativeAudioNode.channelCountMode;
	}
	set channelCountMode(e) {
		this._nativeAudioNode.channelCountMode = e;
	}
	get channelInterpretation() {
		return this._nativeAudioNode.channelInterpretation;
	}
	set channelInterpretation(e) {
		this._nativeAudioNode.channelInterpretation = e;
	}
	get context() {
		return this._context;
	}
	get numberOfInputs() {
		return this._nativeAudioNode.numberOfInputs;
	}
	get numberOfOutputs() {
		return this._nativeAudioNode.numberOfOutputs;
	}
	connect(e, n = 0, s = 0) {
		if (n < 0 || n >= this._nativeAudioNode.numberOfOutputs) throw i();
		let l = m(u(this._context));
		if (f(e) || p(e)) throw a();
		if ($i(e)) {
			let i = B(e);
			try {
				let t = aa(this._nativeAudioNode, i, n, s), r = pa(this);
				(l || r) && this._nativeAudioNode.disconnect(...t), this.context.state !== "closed" && !r && pa(e) && hi(e);
			} catch (e) {
				throw e.code === 12 ? a() : e;
			}
			return t(this, e, n, s, l) && ha(c([this], e), r(l)), e;
		}
		let d = da(e);
		if (d.name === "playbackRate" && d.maxValue === 1024) throw o();
		try {
			this._nativeAudioNode.connect(d, n), (l || pa(this)) && this._nativeAudioNode.disconnect(d, n);
		} catch (e) {
			throw e.code === 12 ? a() : e;
		}
		va(this, e, n, l) && ha(c([this], e), r(l));
	}
	disconnect(e, t, n) {
		let r, o = m(u(this._context));
		if (e === void 0) r = Ca(this, o);
		else if (typeof e == "number") {
			if (e < 0 || e >= this.numberOfOutputs) throw i();
			r = wa(this, o, e);
		} else {
			if (t !== void 0 && (t < 0 || t >= this.numberOfOutputs) || $i(e) && n !== void 0 && (n < 0 || n >= e.numberOfInputs)) throw i();
			if (r = Ta(this, o, e, t, n), r.length === 0) throw a();
		}
		for (let e of r) ha(c([this], e), s);
	}
}, Da = (e, t, n, r, i, a, o, s, c, l, u, d, f) => (p, m, h, g = null, _ = null) => {
	let v = h.value, y = new Ur.AutomationEventList(v), b = m ? r(y) : null, x = {
		get defaultValue() {
			return v;
		},
		get maxValue() {
			return g === null ? h.maxValue : g;
		},
		get minValue() {
			return _ === null ? h.minValue : _;
		},
		get value() {
			return h.value;
		},
		set value(e) {
			h.value = e, x.setValueAtTime(e, p.context.currentTime);
		},
		cancelAndHoldAtTime(e) {
			if (typeof h.cancelAndHoldAtTime == "function") b === null && y.flush(p.context.currentTime), y.add(i(e)), h.cancelAndHoldAtTime(e);
			else {
				let t = Array.from(y).pop();
				b === null && y.flush(p.context.currentTime), y.add(i(e));
				let n = Array.from(y).pop();
				h.cancelScheduledValues(e), t !== n && n !== void 0 && (n.type === "exponentialRampToValue" ? h.exponentialRampToValueAtTime(n.value, n.endTime) : n.type === "linearRampToValue" ? h.linearRampToValueAtTime(n.value, n.endTime) : n.type === "setValue" ? h.setValueAtTime(n.value, n.startTime) : n.type === "setValueCurve" && h.setValueCurveAtTime(n.values, n.startTime, n.duration));
			}
			return x;
		},
		cancelScheduledValues(e) {
			return b === null && y.flush(p.context.currentTime), y.add(a(e)), h.cancelScheduledValues(e), x;
		},
		exponentialRampToValueAtTime(e, t) {
			if (e === 0 || !Number.isFinite(t) || t < 0) throw RangeError();
			let n = p.context.currentTime;
			return b === null && y.flush(n), Array.from(y).length === 0 && (y.add(l(v, n)), h.setValueAtTime(v, n)), y.add(o(e, t)), h.exponentialRampToValueAtTime(e, t), x;
		},
		linearRampToValueAtTime(e, t) {
			let n = p.context.currentTime;
			return b === null && y.flush(n), Array.from(y).length === 0 && (y.add(l(v, n)), h.setValueAtTime(v, n)), y.add(s(e, t)), h.linearRampToValueAtTime(e, t), x;
		},
		setTargetAtTime(e, t, n) {
			return b === null && y.flush(p.context.currentTime), y.add(c(e, t, n)), h.setTargetAtTime(e, t, n), x;
		},
		setValueAtTime(e, t) {
			return b === null && y.flush(p.context.currentTime), y.add(l(e, t)), h.setValueAtTime(e, t), x;
		},
		setValueCurveAtTime(e, t, n) {
			let r = e instanceof Float32Array ? e : new Float32Array(e);
			if (d !== null && d.name === "webkitAudioContext") {
				let e = t + n, i = p.context.sampleRate, a = Math.ceil(t * i), o = Math.floor(e * i), s = o - a, c = new Float32Array(s);
				for (let e = 0; e < s; e += 1) {
					let o = (r.length - 1) / n * ((a + e) / i - t), s = Math.floor(o), l = Math.ceil(o);
					c[e] = s === l ? r[s] : (1 - (o - s)) * r[s] + (1 - (l - o)) * r[l];
				}
				b === null && y.flush(p.context.currentTime), y.add(u(c, t, n)), h.setValueCurveAtTime(c, t, n);
				let l = o / i;
				l < e && f(x, c[c.length - 1], l), f(x, r[r.length - 1], e);
			} else b === null && y.flush(p.context.currentTime), y.add(u(r, t, n)), h.setValueCurveAtTime(r, t, n);
			return x;
		}
	};
	return n.set(x, h), t.set(x, p), e(x, b), x;
}, Oa = (e) => ({ replay(t) {
	for (let n of e) if (n.type === "exponentialRampToValue") {
		let { endTime: e, value: r } = n;
		t.exponentialRampToValueAtTime(r, e);
	} else if (n.type === "linearRampToValue") {
		let { endTime: e, value: r } = n;
		t.linearRampToValueAtTime(r, e);
	} else if (n.type === "setTarget") {
		let { startTime: e, target: r, timeConstant: i } = n;
		t.setTargetAtTime(r, e, i);
	} else if (n.type === "setValue") {
		let { startTime: e, value: r } = n;
		t.setValueAtTime(r, e);
	} else if (n.type === "setValueCurve") {
		let { duration: e, startTime: r, values: i } = n;
		t.setValueCurveAtTime(i, r, e);
	} else throw Error("Can't apply an unknown automation.");
} }), ka = class {
	constructor(e) {
		this._map = new Map(e);
	}
	get size() {
		return this._map.size;
	}
	entries() {
		return this._map.entries();
	}
	forEach(e, t = null) {
		return this._map.forEach((n, r) => e.call(t, n, r, this));
	}
	get(e) {
		return this._map.get(e);
	}
	has(e) {
		return this._map.has(e);
	}
	keys() {
		return this._map.keys();
	}
	values() {
		return this._map.values();
	}
}, Aa = {
	channelCount: 2,
	channelCountMode: "explicit",
	channelInterpretation: "speakers",
	numberOfInputs: 1,
	numberOfOutputs: 1,
	parameterData: {},
	processorOptions: {}
}, ja = (e, t, n, r, i, a, o, s, c, l, u, d, f, p) => class extends t {
	constructor(t, p, m) {
		let h = s(t), g = c(h), _ = u({
			...Aa,
			...m
		});
		f(_);
		let v = ni.get(h)?.get(p), y = i(g || h.state !== "closed" ? h : o(h) ?? h, g ? null : t.baseLatency, l, p, v, _), b = g ? r(p, _, v) : null;
		super(t, !0, y, b);
		let x = [];
		y.parameters.forEach((e, t) => {
			let r = n(this, g, e);
			x.push([t, r]);
		}), this._nativeAudioWorkletNode = y, this._onprocessorerror = null, this._parameters = new ka(x), g && e(h, this);
		let { activeInputs: S } = a(this);
		d(y, S);
	}
	get onprocessorerror() {
		return this._onprocessorerror;
	}
	set onprocessorerror(e) {
		let t = typeof e == "function" ? p(this, e) : null;
		this._nativeAudioWorkletNode.onprocessorerror = t;
		let n = this._nativeAudioWorkletNode.onprocessorerror;
		this._onprocessorerror = n !== null && n === t ? e : n;
	}
	get parameters() {
		return this._parameters === null ? this._nativeAudioWorkletNode.parameters : this._parameters;
	}
	get port() {
		return this._nativeAudioWorkletNode.port;
	}
};
// node_modules/standardized-audio-context/build/es2019/helpers/copy-from-channel.js
function Ma(e, t, n, r, i) {
	if (typeof e.copyFromChannel == "function") t[n].byteLength === 0 && (t[n] = /* @__PURE__ */ new Float32Array(128)), e.copyFromChannel(t[n], r, i);
	else {
		let a = e.getChannelData(r);
		if (t[n].byteLength === 0) t[n] = a.slice(i, i + 128);
		else {
			let e = new Float32Array(a.buffer, i * Float32Array.BYTES_PER_ELEMENT, 128);
			t[n].set(e);
		}
	}
}
// node_modules/standardized-audio-context/build/es2019/helpers/copy-to-channel.js
var Na = (e, t, n, r, i) => {
	typeof e.copyToChannel == "function" ? t[n].byteLength !== 0 && e.copyToChannel(t[n], r, i) : t[n].byteLength !== 0 && e.getChannelData(r).set(t[n], i);
}, Pa = (e, t) => {
	let n = [];
	for (let r = 0; r < e; r += 1) {
		let e = [], i = typeof t == "number" ? t : t[r];
		for (let t = 0; t < i; t += 1) e.push(/* @__PURE__ */ new Float32Array(128));
		n.push(e);
	}
	return n;
}, Fa = (e, t) => di(di(ri, e), B(t)), Ia = async (e, t, n, r, i, a, o) => {
	let s = t === null ? Math.ceil(e.context.length / 128) * 128 : t.length, c = r.channelCount * r.numberOfInputs, l = i.reduce((e, t) => e + t, 0), u = l === 0 ? null : n.createBuffer(l, s, n.sampleRate);
	if (a === void 0) throw Error("Missing the processor constructor.");
	let d = Wi(e), f = await Fa(n, e), p = Pa(r.numberOfInputs, r.channelCount), m = Pa(r.numberOfOutputs, i), h = Array.from(e.parameters.keys()).reduce((e, t) => ({
		...e,
		[t]: /* @__PURE__ */ new Float32Array(128)
	}), {});
	for (let l = 0; l < s; l += 128) {
		if (r.numberOfInputs > 0 && t !== null) for (let e = 0; e < r.numberOfInputs; e += 1) for (let n = 0; n < r.channelCount; n += 1) Ma(t, p[e], n, n, l);
		a.parameterDescriptors !== void 0 && t !== null && a.parameterDescriptors.forEach(({ name: e }, n) => {
			Ma(t, h, e, c + n, l);
		});
		for (let e = 0; e < r.numberOfInputs; e += 1) for (let t = 0; t < i[e]; t += 1) m[e][t].byteLength === 0 && (m[e][t] = /* @__PURE__ */ new Float32Array(128));
		try {
			let e = p.map((e, t) => d.activeInputs[t].size === 0 ? [] : e), t = o(l / n.sampleRate, n.sampleRate, () => f.process(e, m, h));
			if (u !== null) for (let e = 0, t = 0; e < r.numberOfOutputs; e += 1) {
				for (let n = 0; n < i[e]; n += 1) Na(u, m[e], n, t + n, l);
				t += i[e];
			}
			if (!t) break;
		} catch (t) {
			e.dispatchEvent(new ErrorEvent("processorerror", {
				colno: t.colno,
				filename: t.filename,
				lineno: t.lineno,
				message: t.message
			}));
			break;
		}
	}
	return u;
}, La = (e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h) => (g, _, v) => {
	let y = /* @__PURE__ */ new WeakMap(), b = null, x = async (s, x) => {
		let S = u(s), C = null, w = Ti(S, x), T = Array.isArray(_.outputChannelCount) ? _.outputChannelCount : Array.from(_.outputChannelCount);
		if (d === null) {
			let e = T.reduce((e, t) => e + t, 0), n = i(x, {
				channelCount: Math.max(1, e),
				channelCountMode: "explicit",
				channelInterpretation: "discrete",
				numberOfOutputs: Math.max(1, e)
			}), a = [];
			for (let e = 0; e < s.numberOfOutputs; e += 1) a.push(r(x, {
				channelCount: 1,
				channelCountMode: "explicit",
				channelInterpretation: "speakers",
				numberOfInputs: T[e]
			}));
			let l = o(x, {
				channelCount: _.channelCount,
				channelCountMode: _.channelCountMode,
				channelInterpretation: _.channelInterpretation,
				gain: 1
			});
			l.connect = t.bind(null, a), l.disconnect = c.bind(null, a), C = [
				n,
				a,
				l
			];
		} else w || (S = new d(x, g));
		if (y.set(x, C === null ? S : C[2]), C !== null) {
			if (b === null) {
				if (v === void 0) throw Error("Missing the processor constructor.");
				if (f === null) throw Error("Missing the native OfflineAudioContext constructor.");
				let e = s.channelCount * s.numberOfInputs, t = v.parameterDescriptors === void 0 ? 0 : v.parameterDescriptors.length, n = e + t;
				b = Ia(s, n === 0 ? null : await (async () => {
					let c = new f(n, Math.ceil(s.context.length / 128) * 128, x.sampleRate), l = [], u = [];
					for (let e = 0; e < _.numberOfInputs; e += 1) l.push(o(c, {
						channelCount: _.channelCount,
						channelCountMode: _.channelCountMode,
						channelInterpretation: _.channelInterpretation,
						gain: 1
					})), u.push(i(c, {
						channelCount: _.channelCount,
						channelCountMode: "explicit",
						channelInterpretation: "discrete",
						numberOfOutputs: _.channelCount
					}));
					let d = await Promise.all(Array.from(s.parameters.values()).map(async (e) => {
						let t = a(c, {
							channelCount: 1,
							channelCountMode: "explicit",
							channelInterpretation: "discrete",
							offset: e.value
						});
						return await p(c, e, t.offset), t;
					})), g = r(c, {
						channelCount: 1,
						channelCountMode: "explicit",
						channelInterpretation: "speakers",
						numberOfInputs: Math.max(1, e + t)
					});
					for (let e = 0; e < _.numberOfInputs; e += 1) {
						l[e].connect(u[e]);
						for (let t = 0; t < _.channelCount; t += 1) u[e].connect(g, t, e * _.channelCount + t);
					}
					for (let [t, n] of d.entries()) n.connect(g, 0, e + t), n.start(0);
					return g.connect(c.destination), await Promise.all(l.map((e) => m(s, c, e))), h(c);
				})(), x, _, T, v, l);
			}
			let e = await b, t = n(x, {
				buffer: null,
				channelCount: 2,
				channelCountMode: "max",
				channelInterpretation: "speakers",
				loop: !1,
				loopEnd: 0,
				loopStart: 0,
				playbackRate: 1
			}), [c, u, d] = C;
			e !== null && (t.buffer = e, t.start(0)), t.connect(c);
			for (let e = 0, t = 0; e < s.numberOfOutputs; e += 1) {
				let n = u[e];
				for (let r = 0; r < T[e]; r += 1) c.connect(n, t + r, r);
				t += T[e];
			}
			return d;
		}
		if (w) for (let [t, n] of s.parameters.entries()) await e(x, n, S.parameters.get(t));
		else for (let [e, t] of s.parameters.entries()) await p(x, t, S.parameters.get(e));
		return await m(s, x, S), S;
	};
	return { render(e, t) {
		s(t, e);
		let n = y.get(t);
		return n === void 0 ? x(e, t) : Promise.resolve(n);
	} };
}, Ra = (e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y) => class extends m {
	constructor(t, n) {
		super(t, n), this._nativeContext = t, this._audioWorklet = e === void 0 ? void 0 : { addModule: (t, n) => e(this, t, n) };
	}
	get audioWorklet() {
		return this._audioWorklet;
	}
	createAnalyser() {
		return new t(this);
	}
	createBiquadFilter() {
		return new i(this);
	}
	createBuffer(e, t, r) {
		return new n({
			length: t,
			numberOfChannels: e,
			sampleRate: r
		});
	}
	createBufferSource() {
		return new r(this);
	}
	createChannelMerger(e = 6) {
		return new a(this, { numberOfInputs: e });
	}
	createChannelSplitter(e = 6) {
		return new o(this, { numberOfOutputs: e });
	}
	createConstantSource() {
		return new s(this);
	}
	createConvolver() {
		return new c(this);
	}
	createDelay(e = 1) {
		return new u(this, { maxDelayTime: e });
	}
	createDynamicsCompressor() {
		return new d(this);
	}
	createGain() {
		return new f(this);
	}
	createIIRFilter(e, t) {
		return new p(this, {
			feedback: t,
			feedforward: e
		});
	}
	createOscillator() {
		return new h(this);
	}
	createPanner() {
		return new g(this);
	}
	createPeriodicWave(e, t, n = { disableNormalization: !1 }) {
		return new _(this, {
			...n,
			imag: t,
			real: e
		});
	}
	createStereoPanner() {
		return new v(this);
	}
	createWaveShaper() {
		return new y(this);
	}
	decodeAudioData(e, t, n) {
		return l(this._nativeContext, e).then((e) => (typeof t == "function" && t(e), e), (e) => {
			throw typeof n == "function" && n(e), e;
		});
	}
}, za = {
	Q: 1,
	channelCount: 2,
	channelCountMode: "max",
	channelInterpretation: "speakers",
	detune: 0,
	frequency: 350,
	gain: 0,
	type: "lowpass"
}, Ba = (e, t, n, r, i, a, o, s) => class extends e {
	constructor(e, r) {
		let c = a(e), l = i(c, {
			...za,
			...r
		}), u = o(c), d = u ? n() : null;
		super(e, !1, l, d), this._Q = t(this, u, l.Q, Ni, Mi), this._detune = t(this, u, l.detune, 1200 * Math.log2(Ni), -1200 * Math.log2(Ni)), this._frequency = t(this, u, l.frequency, e.sampleRate / 2, 0), this._gain = t(this, u, l.gain, 40 * Math.log10(Ni), Mi), this._nativeBiquadFilterNode = l, s(this, 1);
	}
	get detune() {
		return this._detune;
	}
	get frequency() {
		return this._frequency;
	}
	get gain() {
		return this._gain;
	}
	get Q() {
		return this._Q;
	}
	get type() {
		return this._nativeBiquadFilterNode.type;
	}
	set type(e) {
		this._nativeBiquadFilterNode.type = e;
	}
	getFrequencyResponse(e, t, n) {
		try {
			this._nativeBiquadFilterNode.getFrequencyResponse(e, t, n);
		} catch (e) {
			throw e.code === 11 ? r() : e;
		}
		if (e.length !== t.length || t.length !== n.length) throw r();
	}
}, Va = (e, t, n, r, i) => () => {
	let a = /* @__PURE__ */ new WeakMap(), o = async (o, s) => {
		let c = n(o), l = Ti(c, s);
		return l || (c = t(s, {
			Q: c.Q.value,
			channelCount: c.channelCount,
			channelCountMode: c.channelCountMode,
			channelInterpretation: c.channelInterpretation,
			detune: c.detune.value,
			frequency: c.frequency.value,
			gain: c.gain.value,
			type: c.type
		})), a.set(s, c), l ? (await e(s, o.Q, c.Q), await e(s, o.detune, c.detune), await e(s, o.frequency, c.frequency), await e(s, o.gain, c.gain)) : (await r(s, o.Q, c.Q), await r(s, o.detune, c.detune), await r(s, o.frequency, c.frequency), await r(s, o.gain, c.gain)), await i(o, s, c), c;
	};
	return { render(e, t) {
		let n = a.get(t);
		return n === void 0 ? o(e, t) : Promise.resolve(n);
	} };
}, Ha = (e, t) => (n, r) => {
	let i = t.get(n);
	if (i !== void 0) return i;
	let a = e.get(n);
	if (a !== void 0) return a;
	try {
		let i = r();
		return i instanceof Promise ? (e.set(n, i), i.catch(() => !1).then((r) => (e.delete(n), t.set(n, r), r))) : (t.set(n, i), i);
	} catch {
		return t.set(n, !1), !1;
	}
}, Ua = {
	channelCount: 1,
	channelCountMode: "explicit",
	channelInterpretation: "speakers",
	numberOfInputs: 6
}, Wa = (e, t, n, r, i) => class extends e {
	constructor(e, a) {
		let o = r(e), s = n(o, {
			...Ua,
			...a
		}), c = i(o) ? t() : null;
		super(e, !1, s, c);
	}
}, Ga = (e, t, n) => () => {
	let r = /* @__PURE__ */ new WeakMap(), i = async (i, a) => {
		let o = t(i);
		return Ti(o, a) || (o = e(a, {
			channelCount: o.channelCount,
			channelCountMode: o.channelCountMode,
			channelInterpretation: o.channelInterpretation,
			numberOfInputs: o.numberOfInputs
		})), r.set(a, o), await n(i, a, o), o;
	};
	return { render(e, t) {
		let n = r.get(t);
		return n === void 0 ? i(e, t) : Promise.resolve(n);
	} };
}, Ka = {
	channelCount: 6,
	channelCountMode: "explicit",
	channelInterpretation: "discrete",
	numberOfOutputs: 6
}, qa = (e, t, n, r, i, a) => class extends e {
	constructor(e, o) {
		let s = r(e), c = n(s, a({
			...Ka,
			...o
		})), l = i(s) ? t() : null;
		super(e, !1, c, l);
	}
}, Ja = (e, t, n) => () => {
	let r = /* @__PURE__ */ new WeakMap(), i = async (i, a) => {
		let o = t(i);
		return Ti(o, a) || (o = e(a, {
			channelCount: o.channelCount,
			channelCountMode: o.channelCountMode,
			channelInterpretation: o.channelInterpretation,
			numberOfOutputs: o.numberOfOutputs
		})), r.set(a, o), await n(i, a, o), o;
	};
	return { render(e, t) {
		let n = r.get(t);
		return n === void 0 ? i(e, t) : Promise.resolve(n);
	} };
}, Ya = (e) => (t, n, r) => e(n, t, r), Xa = (e) => (t, n, r = 0, i = 0) => {
	let a = t[r];
	if (a === void 0) throw e();
	return ga(n) ? a.connect(n, 0, i) : a.connect(n, 0);
}, Za = (e) => (t, n) => {
	let r = e(t, {
		buffer: null,
		channelCount: 2,
		channelCountMode: "max",
		channelInterpretation: "speakers",
		loop: !1,
		loopEnd: 0,
		loopStart: 0,
		playbackRate: 1
	});
	return r.buffer = t.createBuffer(1, 2, 44100), r.loop = !0, r.connect(n), r.start(), () => {
		r.stop(), r.disconnect(n);
	};
}, Qa = {
	channelCount: 2,
	channelCountMode: "max",
	channelInterpretation: "speakers",
	offset: 1
}, $a = (e, t, n, r, i, a, o) => class extends e {
	constructor(e, o) {
		let s = i(e), c = r(s, {
			...Qa,
			...o
		}), l = a(s), u = l ? n() : null;
		super(e, !1, c, u), this._constantSourceNodeRenderer = u, this._nativeConstantSourceNode = c, this._offset = t(this, l, c.offset, Ni, Mi), this._onended = null;
	}
	get offset() {
		return this._offset;
	}
	get onended() {
		return this._onended;
	}
	set onended(e) {
		let t = typeof e == "function" ? o(this, e) : null;
		this._nativeConstantSourceNode.onended = t;
		let n = this._nativeConstantSourceNode.onended;
		this._onended = n !== null && n === t ? e : n;
	}
	start(e = 0) {
		if (this._nativeConstantSourceNode.start(e), this._constantSourceNodeRenderer !== null && (this._constantSourceNodeRenderer.start = e), this.context.state !== "closed") {
			hi(this);
			let e = () => {
				this._nativeConstantSourceNode.removeEventListener("ended", e), Pi(this) && _i(this);
			};
			this._nativeConstantSourceNode.addEventListener("ended", e);
		}
	}
	stop(e = 0) {
		this._nativeConstantSourceNode.stop(e), this._constantSourceNodeRenderer !== null && (this._constantSourceNodeRenderer.stop = e);
	}
}, eo = (e, t, n, r, i) => () => {
	let a = /* @__PURE__ */ new WeakMap(), o = null, s = null, c = async (c, l) => {
		let u = n(c), d = Ti(u, l);
		return d || (u = t(l, {
			channelCount: u.channelCount,
			channelCountMode: u.channelCountMode,
			channelInterpretation: u.channelInterpretation,
			offset: u.offset.value
		}), o !== null && u.start(o), s !== null && u.stop(s)), a.set(l, u), d ? await e(l, c.offset, u.offset) : await r(l, c.offset, u.offset), await i(c, l, u), u;
	};
	return {
		set start(e) {
			o = e;
		},
		set stop(e) {
			s = e;
		},
		render(e, t) {
			let n = a.get(t);
			return n === void 0 ? c(e, t) : Promise.resolve(n);
		}
	};
}, to = (e) => (t) => (e[0] = t, e[0]), no = {
	buffer: null,
	channelCount: 2,
	channelCountMode: "clamped-max",
	channelInterpretation: "speakers",
	disableNormalization: !1
}, ro = (e, t, n, r, i, a) => class extends e {
	constructor(e, o) {
		let s = r(e), c = {
			...no,
			...o
		}, l = n(s, c), u = i(s) ? t() : null;
		super(e, !1, l, u), this._isBufferNullified = !1, this._nativeConvolverNode = l, c.buffer !== null && a(this, c.buffer.duration);
	}
	get buffer() {
		return this._isBufferNullified ? null : this._nativeConvolverNode.buffer;
	}
	set buffer(e) {
		if (this._nativeConvolverNode.buffer = e, e === null && this._nativeConvolverNode.buffer !== null) {
			let e = this._nativeConvolverNode.context;
			this._nativeConvolverNode.buffer = e.createBuffer(1, 1, e.sampleRate), this._isBufferNullified = !0, a(this, 0);
		} else this._isBufferNullified = !1, a(this, this._nativeConvolverNode.buffer === null ? 0 : this._nativeConvolverNode.buffer.duration);
	}
	get normalize() {
		return this._nativeConvolverNode.normalize;
	}
	set normalize(e) {
		this._nativeConvolverNode.normalize = e;
	}
}, io = (e, t, n) => () => {
	let r = /* @__PURE__ */ new WeakMap(), i = async (i, a) => {
		let o = t(i);
		return Ti(o, a) || (o = e(a, {
			buffer: o.buffer,
			channelCount: o.channelCount,
			channelCountMode: o.channelCountMode,
			channelInterpretation: o.channelInterpretation,
			disableNormalization: !o.normalize
		})), r.set(a, o), ia(o) ? await n(i, a, o.inputs[0]) : await n(i, a, o), o;
	};
	return { render(e, t) {
		let n = r.get(t);
		return n === void 0 ? i(e, t) : Promise.resolve(n);
	} };
}, ao = (e, t) => (n, r, i) => {
	if (t === null) throw Error("Missing the native OfflineAudioContext constructor.");
	try {
		return new t(n, r, i);
	} catch (t) {
		throw t.name === "SyntaxError" ? e() : t;
	}
}, oo = () => new DOMException("", "DataCloneError"), so = (e) => {
	let { port1: t, port2: n } = new MessageChannel();
	return new Promise((r) => {
		let i = () => {
			n.onmessage = null, t.close(), n.close(), r();
		};
		n.onmessage = () => i();
		try {
			t.postMessage(e, [e]);
		} catch {} finally {
			i();
		}
	});
}, co = (e, t, n, r, i, a, o, s, c, l, u) => (d, f) => {
	let p = o(d) ? d : a(d);
	if (i.has(f)) {
		let e = n();
		return Promise.reject(e);
	}
	try {
		i.add(f);
	} catch {}
	return t(c, () => c(p)) ? p.decodeAudioData(f).then((n) => (so(f).catch(() => {}), t(s, () => s(n)) || u(n), e.add(n), n)) : new Promise((t, n) => {
		let i = async () => {
			try {
				await so(f);
			} catch {}
		}, a = (e) => {
			n(e), i();
		};
		try {
			p.decodeAudioData(f, (n) => {
				typeof n.copyFromChannel != "function" && (l(n), ki(n)), e.add(n), i().then(() => t(n));
			}, (e) => {
				a(e === null ? r() : e);
			});
		} catch (e) {
			a(e);
		}
	});
}, lo = (e, t, n, r, i, a, o, s) => (c, l) => {
	let u = t.get(c);
	if (u === void 0) throw Error("Missing the expected cycle count.");
	let d = s(a(c.context));
	if (u === l) {
		if (t.delete(c), !d && o(c)) {
			let t = r(c), { outputs: a } = n(c);
			for (let n of a) if (ea(n)) e(t, r(n[0]), n[1], n[2]);
			else {
				let e = i(n[0]);
				t.connect(e, n[1]);
			}
		}
	} else t.set(c, u - l);
}, uo = {
	channelCount: 2,
	channelCountMode: "max",
	channelInterpretation: "speakers",
	delayTime: 0,
	maxDelayTime: 1
}, fo = (e, t, n, r, i, a, o) => class extends e {
	constructor(e, s) {
		let c = i(e), l = {
			...uo,
			...s
		}, u = r(c, l), d = a(c), f = d ? n(l.maxDelayTime) : null;
		super(e, !1, u, f), this._delayTime = t(this, d, u.delayTime), o(this, l.maxDelayTime);
	}
	get delayTime() {
		return this._delayTime;
	}
}, po = (e, t, n, r, i) => (a) => {
	let o = /* @__PURE__ */ new WeakMap(), s = async (s, c) => {
		let l = n(s), u = Ti(l, c);
		return u || (l = t(c, {
			channelCount: l.channelCount,
			channelCountMode: l.channelCountMode,
			channelInterpretation: l.channelInterpretation,
			delayTime: l.delayTime.value,
			maxDelayTime: a
		})), o.set(c, l), u ? await e(c, s.delayTime, l.delayTime) : await r(c, s.delayTime, l.delayTime), await i(s, c, l), l;
	};
	return { render(e, t) {
		let n = o.get(t);
		return n === void 0 ? s(e, t) : Promise.resolve(n);
	} };
}, mo = (e) => (t, n, r, i) => e(t[i], (e) => e[0] === n && e[1] === r), ho = (e) => (t, n) => {
	e(t).delete(n);
}, go = (e) => "delayTime" in e, _o = (e, t, n) => function r(i, a) {
	let o = $i(a) ? a : n(e, a);
	if (go(o)) return [];
	if (i[0] === o) return [i];
	if (i.includes(o)) return [];
	let { outputs: s } = t(o);
	return Array.from(s).map((e) => r([...i, o], e[0])).reduce((e, t) => e.concat(t), []);
}, vo = (e, t, n) => {
	let r = t[n];
	if (r === void 0) throw e();
	return r;
}, yo = (e) => (t, n = void 0, r = void 0, i = 0) => n === void 0 ? t.forEach((e) => e.disconnect()) : typeof n == "number" ? vo(e, t, n).disconnect() : ga(n) ? r === void 0 ? t.forEach((e) => e.disconnect(n)) : i === void 0 ? vo(e, t, r).disconnect(n, 0) : vo(e, t, r).disconnect(n, 0, i) : r === void 0 ? t.forEach((e) => e.disconnect(n)) : vo(e, t, r).disconnect(n, 0), bo = {
	attack: .003,
	channelCount: 2,
	channelCountMode: "clamped-max",
	channelInterpretation: "speakers",
	knee: 30,
	ratio: 12,
	release: .25,
	threshold: -24
}, xo = (e, t, n, r, i, a, o, s) => class extends e {
	constructor(e, i) {
		let c = a(e), l = r(c, {
			...bo,
			...i
		}), u = o(c), d = u ? n() : null;
		super(e, !1, l, d), this._attack = t(this, u, l.attack), this._knee = t(this, u, l.knee), this._nativeDynamicsCompressorNode = l, this._ratio = t(this, u, l.ratio), this._release = t(this, u, l.release), this._threshold = t(this, u, l.threshold), s(this, .006);
	}
	get attack() {
		return this._attack;
	}
	get channelCount() {
		return this._nativeDynamicsCompressorNode.channelCount;
	}
	set channelCount(e) {
		let t = this._nativeDynamicsCompressorNode.channelCount;
		if (this._nativeDynamicsCompressorNode.channelCount = e, e > 2) throw this._nativeDynamicsCompressorNode.channelCount = t, i();
	}
	get channelCountMode() {
		return this._nativeDynamicsCompressorNode.channelCountMode;
	}
	set channelCountMode(e) {
		let t = this._nativeDynamicsCompressorNode.channelCountMode;
		if (this._nativeDynamicsCompressorNode.channelCountMode = e, e === "max") throw this._nativeDynamicsCompressorNode.channelCountMode = t, i();
	}
	get knee() {
		return this._knee;
	}
	get ratio() {
		return this._ratio;
	}
	get reduction() {
		return typeof this._nativeDynamicsCompressorNode.reduction.value == "number" ? this._nativeDynamicsCompressorNode.reduction.value : this._nativeDynamicsCompressorNode.reduction;
	}
	get release() {
		return this._release;
	}
	get threshold() {
		return this._threshold;
	}
}, So = (e, t, n, r, i) => () => {
	let a = /* @__PURE__ */ new WeakMap(), o = async (o, s) => {
		let c = n(o), l = Ti(c, s);
		return l || (c = t(s, {
			attack: c.attack.value,
			channelCount: c.channelCount,
			channelCountMode: c.channelCountMode,
			channelInterpretation: c.channelInterpretation,
			knee: c.knee.value,
			ratio: c.ratio.value,
			release: c.release.value,
			threshold: c.threshold.value
		})), a.set(s, c), l ? (await e(s, o.attack, c.attack), await e(s, o.knee, c.knee), await e(s, o.ratio, c.ratio), await e(s, o.release, c.release), await e(s, o.threshold, c.threshold)) : (await r(s, o.attack, c.attack), await r(s, o.knee, c.knee), await r(s, o.ratio, c.ratio), await r(s, o.release, c.release), await r(s, o.threshold, c.threshold)), await i(o, s, c), c;
	};
	return { render(e, t) {
		let n = a.get(t);
		return n === void 0 ? o(e, t) : Promise.resolve(n);
	} };
}, Co = () => new DOMException("", "EncodingError"), wo = (e) => (t) => new Promise((n, r) => {
	if (e === null) {
		r(/* @__PURE__ */ SyntaxError());
		return;
	}
	let i = e.document.head;
	if (i === null) r(/* @__PURE__ */ SyntaxError());
	else {
		let a = e.document.createElement("script"), o = new Blob([t], { type: "application/javascript" }), s = URL.createObjectURL(o), c = e.onerror, l = () => {
			e.onerror = c, URL.revokeObjectURL(s);
		};
		e.onerror = (t, n, i, a, o) => {
			if (n === s || n === e.location.href && i === 1 && a === 1) return l(), r(o), !1;
			if (c !== null) return c(t, n, i, a, o);
		}, a.onerror = () => {
			l(), r(/* @__PURE__ */ SyntaxError());
		}, a.onload = () => {
			l(), n();
		}, a.src = s, a.type = "module", i.appendChild(a);
	}
}), To = (e) => class {
	constructor(e) {
		this._nativeEventTarget = e, this._listeners = /* @__PURE__ */ new WeakMap();
	}
	addEventListener(t, n, r) {
		if (n !== null) {
			let i = this._listeners.get(n);
			i === void 0 && (i = e(this, n), typeof n == "function" && this._listeners.set(n, i)), this._nativeEventTarget.addEventListener(t, i, r);
		}
	}
	dispatchEvent(e) {
		return this._nativeEventTarget.dispatchEvent(e);
	}
	removeEventListener(e, t, n) {
		let r = t === null ? void 0 : this._listeners.get(t);
		this._nativeEventTarget.removeEventListener(e, r === void 0 ? null : r, n);
	}
}, Eo = (e) => (t, n, r) => {
	Object.defineProperties(e, {
		currentFrame: {
			configurable: !0,
			get() {
				return Math.round(t * n);
			}
		},
		currentTime: {
			configurable: !0,
			get() {
				return t;
			}
		}
	});
	try {
		return r();
	} finally {
		e !== null && (delete e.currentFrame, delete e.currentTime);
	}
}, Do = (e) => async (t) => {
	try {
		let e = await fetch(t);
		if (e.ok) return [await e.text(), e.url];
	} catch {}
	throw e();
}, Oo = {
	channelCount: 2,
	channelCountMode: "max",
	channelInterpretation: "speakers",
	gain: 1
}, ko = (e, t, n, r, i, a) => class extends e {
	constructor(e, o) {
		let s = i(e), c = r(s, {
			...Oo,
			...o
		}), l = a(s), u = l ? n() : null;
		super(e, !1, c, u), this._gain = t(this, l, c.gain, Ni, Mi);
	}
	get gain() {
		return this._gain;
	}
}, Ao = (e, t, n, r, i) => () => {
	let a = /* @__PURE__ */ new WeakMap(), o = async (o, s) => {
		let c = n(o), l = Ti(c, s);
		return l || (c = t(s, {
			channelCount: c.channelCount,
			channelCountMode: c.channelCountMode,
			channelInterpretation: c.channelInterpretation,
			gain: c.gain.value
		})), a.set(s, c), l ? await e(s, o.gain, c.gain) : await r(s, o.gain, c.gain), await i(o, s, c), c;
	};
	return { render(e, t) {
		let n = a.get(t);
		return n === void 0 ? o(e, t) : Promise.resolve(n);
	} };
}, jo = (e, t) => (n) => t(e, n), Mo = (e) => (t) => {
	let n = e(t);
	if (n.renderer === null) throw Error("Missing the renderer of the given AudioNode in the audio graph.");
	return n.renderer;
}, No = (e) => (t) => e.get(t) ?? 0, Po = (e) => (t) => {
	let n = e(t);
	if (n.renderer === null) throw Error("Missing the renderer of the given AudioParam in the audio graph.");
	return n.renderer;
}, Fo = (e) => (t) => e.get(t), Io = () => new DOMException("", "InvalidStateError"), Lo = (e) => (t) => {
	let n = e.get(t);
	if (n === void 0) throw Io();
	return n;
}, Ro = (e, t) => (n) => {
	let r = e.get(n);
	if (r !== void 0) return r;
	if (t === null) throw Error("Missing the native OfflineAudioContext constructor.");
	return r = new t(1, 1, 44100), e.set(n, r), r;
}, zo = (e) => (t) => {
	let n = e.get(t);
	if (n === void 0) throw Error("The context has no set of AudioWorkletNodes.");
	return n;
}, Bo = () => new DOMException("", "InvalidAccessError"), Vo = (e) => {
	e.getFrequencyResponse = ((t) => (n, r, i) => {
		if (n.length !== r.length || r.length !== i.length) throw Bo();
		return t.call(e, n, r, i);
	})(e.getFrequencyResponse);
}, Ho = {
	channelCount: 2,
	channelCountMode: "max",
	channelInterpretation: "speakers"
}, Uo = (e, t, n, r, i, a) => class extends e {
	constructor(e, o) {
		let s = r(e), c = i(s), l = {
			...Ho,
			...o
		}, u = t(s, c ? null : e.baseLatency, l), d = c ? n(l.feedback, l.feedforward) : null;
		super(e, !1, u, d), Vo(u), this._nativeIIRFilterNode = u, a(this, 1);
	}
	getFrequencyResponse(e, t, n) {
		return this._nativeIIRFilterNode.getFrequencyResponse(e, t, n);
	}
}, Wo = (e, t, n, r, i, a, o, s, c, l, u) => {
	let d = l.length, f = s;
	for (let s = 0; s < d; s += 1) {
		let d = n[0] * l[s];
		for (let t = 1; t < i; t += 1) {
			let r = f - t & c - 1;
			d += n[t] * a[r], d -= e[t] * o[r];
		}
		for (let e = i; e < r; e += 1) d += n[e] * a[f - e & c - 1];
		for (let n = i; n < t; n += 1) d -= e[n] * o[f - n & c - 1];
		a[f] = l[s], o[f] = d, f = f + 1 & c - 1, u[s] = d;
	}
	return f;
}, Go = (e, t, n, r) => {
	let i = n instanceof Float64Array ? n : new Float64Array(n), a = r instanceof Float64Array ? r : new Float64Array(r), o = i.length, s = a.length, c = Math.min(o, s);
	if (i[0] !== 1) {
		for (let e = 0; e < o; e += 1) a[e] /= i[0];
		for (let e = 1; e < s; e += 1) i[e] /= i[0];
	}
	let l = /* @__PURE__ */ new Float32Array(32), u = /* @__PURE__ */ new Float32Array(32), d = t.createBuffer(e.numberOfChannels, e.length, e.sampleRate), f = e.numberOfChannels;
	for (let t = 0; t < f; t += 1) {
		let n = e.getChannelData(t), r = d.getChannelData(t);
		l.fill(0), u.fill(0), Wo(i, o, a, s, c, l, u, 0, 32, n, r);
	}
	return d;
}, Ko = (e, t, n, r, i) => (a, o) => {
	let s = /* @__PURE__ */ new WeakMap(), c = null, l = async (l, u) => {
		let d = null, f = t(l), p = Ti(f, u);
		if (u.createIIRFilter === void 0 ? d = e(u, {
			buffer: null,
			channelCount: 2,
			channelCountMode: "max",
			channelInterpretation: "speakers",
			loop: !1,
			loopEnd: 0,
			loopStart: 0,
			playbackRate: 1
		}) : p || (f = u.createIIRFilter(o, a)), s.set(u, d === null ? f : d), d !== null) {
			if (c === null) {
				if (n === null) throw Error("Missing the native OfflineAudioContext constructor.");
				let e = new n(l.context.destination.channelCount, l.context.length, u.sampleRate);
				c = (async () => (await r(l, e, e.destination), Go(await i(e), u, a, o)))();
			}
			let e = await c;
			return d.buffer = e, d.start(0), d;
		}
		return await r(l, u, f), f;
	};
	return { render(e, t) {
		let n = s.get(t);
		return n === void 0 ? l(e, t) : Promise.resolve(n);
	} };
}, qo = (e, t, n, r, i, a) => (o) => (s, c) => {
	let l = e.get(s);
	if (l === void 0) {
		if (!o && a(s)) {
			let e = r(s), { outputs: a } = n(s);
			for (let n of a) if (ea(n)) t(e, r(n[0]), n[1], n[2]);
			else {
				let t = i(n[0]);
				e.disconnect(t, n[1]);
			}
		}
		e.set(s, c);
	} else e.set(s, l + c);
}, Jo = (e, t) => (n) => t(e.get(n)) || t(n), Yo = (e, t) => (n) => e.has(n) || t(n), Xo = (e, t) => (n) => e.has(n) || t(n), Zo = (e, t) => (n) => t(e.get(n)) || t(n), Qo = (e) => (t) => e !== null && t instanceof e, $o = (e) => (t) => e !== null && typeof e.AudioNode == "function" && t instanceof e.AudioNode, es = (e) => (t) => e !== null && typeof e.AudioParam == "function" && t instanceof e.AudioParam, ts = (e, t) => (n) => e(n) || t(n), ns = (e) => (t) => e !== null && t instanceof e, rs = (e) => e !== null && e.isSecureContext, is = (e, t, n, r) => class extends e {
	constructor(e, i) {
		let a = n(e), o = t(a, i);
		if (r(a)) throw TypeError();
		super(e, !0, o, null), this._nativeMediaElementAudioSourceNode = o;
	}
	get mediaElement() {
		return this._nativeMediaElementAudioSourceNode.mediaElement;
	}
}, as = {
	channelCount: 2,
	channelCountMode: "explicit",
	channelInterpretation: "speakers"
}, os = (e, t, n, r) => class extends e {
	constructor(e, i) {
		let a = n(e);
		if (r(a)) throw TypeError();
		let o = t(a, {
			...as,
			...i
		});
		super(e, !1, o, null), this._nativeMediaStreamAudioDestinationNode = o;
	}
	get stream() {
		return this._nativeMediaStreamAudioDestinationNode.stream;
	}
}, ss = (e, t, n, r) => class extends e {
	constructor(e, i) {
		let a = n(e), o = t(a, i);
		if (r(a)) throw TypeError();
		super(e, !0, o, null), this._nativeMediaStreamAudioSourceNode = o;
	}
	get mediaStream() {
		return this._nativeMediaStreamAudioSourceNode.mediaStream;
	}
}, cs = (e, t, n) => class extends e {
	constructor(e, r) {
		let i = t(n(e), r);
		super(e, !0, i, null);
	}
}, ls = (e, t, n, r, i, a) => class extends n {
	constructor(n, a) {
		super(n), this._nativeContext = n, $r.set(this, n), r(n) && i.set(n, /* @__PURE__ */ new Set()), this._destination = new e(this, a), this._listener = t(this, n), this._onstatechange = null;
	}
	get currentTime() {
		return this._nativeContext.currentTime;
	}
	get destination() {
		return this._destination;
	}
	get listener() {
		return this._listener;
	}
	get onstatechange() {
		return this._onstatechange;
	}
	set onstatechange(e) {
		let t = typeof e == "function" ? a(this, e) : null;
		this._nativeContext.onstatechange = t;
		let n = this._nativeContext.onstatechange;
		this._onstatechange = n !== null && n === t ? e : n;
	}
	get sampleRate() {
		return this._nativeContext.sampleRate;
	}
	get state() {
		return this._nativeContext.state;
	}
}, us = (e) => {
	let t = new Uint32Array([
		1179011410,
		40,
		1163280727,
		544501094,
		16,
		131073,
		44100,
		176400,
		1048580,
		1635017060,
		4,
		0
	]);
	try {
		let n = e.decodeAudioData(t.buffer, () => {});
		return n !== void 0 && (n.catch(() => {}), !0);
	} catch {}
	return !1;
}, ds = (e, t) => (n, r, i) => {
	let a = /* @__PURE__ */ new Set();
	return n.connect = ((i) => (o, s = 0, c = 0) => {
		let l = a.size === 0;
		if (t(o)) return i.call(n, o, s, c), e(a, [
			o,
			s,
			c
		], (e) => e[0] === o && e[1] === s && e[2] === c, !0), l && r(), o;
		i.call(n, o, s), e(a, [o, s], (e) => e[0] === o && e[1] === s, !0), l && r();
	})(n.connect), n.disconnect = ((e) => (r, o, s) => {
		let c = a.size > 0;
		if (r === void 0) e.apply(n), a.clear();
		else if (typeof r == "number") {
			e.call(n, r);
			for (let e of a) e[1] === r && a.delete(e);
		} else {
			t(r) ? e.call(n, r, o, s) : e.call(n, r, o);
			for (let e of a) e[0] !== r || o !== void 0 && e[1] !== o || s !== void 0 && e[2] !== s || a.delete(e);
		}
		let l = a.size === 0;
		c && l && i();
	})(n.disconnect), n;
}, V = (e, t, n) => {
	let r = t[n];
	r !== void 0 && r !== e[n] && (e[n] = r);
}, fs = (e, t) => {
	V(e, t, "channelCount"), V(e, t, "channelCountMode"), V(e, t, "channelInterpretation");
}, ps = (e) => typeof e.getFloatTimeDomainData == "function", ms = (e) => {
	e.getFloatTimeDomainData = (t) => {
		let n = new Uint8Array(t.length);
		e.getByteTimeDomainData(n);
		let r = Math.max(n.length, e.fftSize);
		for (let e = 0; e < r; e += 1) t[e] = (n[e] - 128) * .0078125;
		return t;
	};
}, hs = (e, t) => (n, r) => {
	let i = n.createAnalyser();
	if (fs(i, r), !(r.maxDecibels > r.minDecibels)) throw t();
	return V(i, r, "fftSize"), V(i, r, "maxDecibels"), V(i, r, "minDecibels"), V(i, r, "smoothingTimeConstant"), e(ps, () => ps(i)) || ms(i), i;
}, gs = (e) => e === null ? null : e.hasOwnProperty("AudioBuffer") ? e.AudioBuffer : null, H = (e, t, n) => {
	let r = t[n];
	r !== void 0 && r !== e[n].value && (e[n].value = r);
}, _s = (e) => {
	e.start = ((t) => {
		let n = !1;
		return (r = 0, i = 0, a) => {
			if (n) throw Io();
			t.call(e, r, i, a), n = !0;
		};
	})(e.start);
}, vs = (e) => {
	e.start = ((t) => (n = 0, r = 0, i) => {
		if (typeof i == "number" && i < 0 || r < 0 || n < 0) throw RangeError("The parameters can't be negative.");
		t.call(e, n, r, i);
	})(e.start);
}, ys = (e) => {
	e.stop = ((t) => (n = 0) => {
		if (n < 0) throw RangeError("The parameter can't be negative.");
		t.call(e, n);
	})(e.stop);
}, bs = (e, t, n, r, i, a, o, s, c, l, u) => (d, f) => {
	let p = d.createBufferSource();
	return fs(p, f), H(p, f, "playbackRate"), V(p, f, "buffer"), V(p, f, "loop"), V(p, f, "loopEnd"), V(p, f, "loopStart"), t(n, () => n(d)) || _s(p), t(r, () => r(d)) || c(p), t(i, () => i(d)) || l(p, d), t(a, () => a(d)) || vs(p), t(o, () => o(d)) || u(p, d), t(s, () => s(d)) || ys(p), e(d, p), p;
}, xs = (e) => e === null ? null : e.hasOwnProperty("AudioContext") ? e.AudioContext : e.hasOwnProperty("webkitAudioContext") ? e.webkitAudioContext : null, Ss = (e, t) => (n, r, i) => {
	let a = n.destination;
	if (a.channelCount !== r) try {
		a.channelCount = r;
	} catch {}
	i && a.channelCountMode !== "explicit" && (a.channelCountMode = "explicit"), a.maxChannelCount === 0 && Object.defineProperty(a, "maxChannelCount", { value: r });
	let o = e(n, {
		channelCount: r,
		channelCountMode: a.channelCountMode,
		channelInterpretation: a.channelInterpretation,
		gain: 1
	});
	return t(o, "channelCount", (e) => () => e.call(o), (e) => (t) => {
		e.call(o, t);
		try {
			a.channelCount = t;
		} catch (e) {
			if (t > a.maxChannelCount) throw e;
		}
	}), t(o, "channelCountMode", (e) => () => e.call(o), (e) => (t) => {
		e.call(o, t), a.channelCountMode = t;
	}), t(o, "channelInterpretation", (e) => () => e.call(o), (e) => (t) => {
		e.call(o, t), a.channelInterpretation = t;
	}), Object.defineProperty(o, "maxChannelCount", { get: () => a.maxChannelCount }), o.connect(a), o;
}, Cs = (e) => e === null ? null : e.hasOwnProperty("AudioWorkletNode") ? e.AudioWorkletNode : null, ws = (e) => {
	let { port1: t } = new MessageChannel();
	try {
		t.postMessage(e);
	} finally {
		t.close();
	}
}, Ts = (e, t, n, r, i) => (a, o, s, c, l, u) => {
	if (s !== null) try {
		let t = new s(a, c, u), r = /* @__PURE__ */ new Map(), o = null;
		if (Object.defineProperties(t, {
			channelCount: {
				get: () => u.channelCount,
				set: () => {
					throw e();
				}
			},
			channelCountMode: {
				get: () => "explicit",
				set: () => {
					throw e();
				}
			},
			onprocessorerror: {
				get: () => o,
				set: (e) => {
					typeof o == "function" && t.removeEventListener("processorerror", o), o = typeof e == "function" ? e : null, typeof o == "function" && t.addEventListener("processorerror", o);
				}
			}
		}), t.addEventListener = ((e) => (...n) => {
			if (n[0] === "processorerror") {
				let e = typeof n[1] == "function" ? n[1] : typeof n[1] == "object" && n[1] !== null && typeof n[1].handleEvent == "function" ? n[1].handleEvent : null;
				if (e !== null) {
					let t = r.get(n[1]);
					t === void 0 ? (n[1] = (t) => {
						t.type === "error" ? (Object.defineProperties(t, { type: { value: "processorerror" } }), e(t)) : e(new ErrorEvent(n[0], { ...t }));
					}, r.set(e, n[1])) : n[1] = t;
				}
			}
			return e.call(t, "error", n[1], n[2]), e.call(t, ...n);
		})(t.addEventListener), t.removeEventListener = ((e) => (...n) => {
			if (n[0] === "processorerror") {
				let e = r.get(n[1]);
				e !== void 0 && (r.delete(n[1]), n[1] = e);
			}
			return e.call(t, "error", n[1], n[2]), e.call(t, n[0], n[1], n[2]);
		})(t.removeEventListener), u.numberOfOutputs !== 0) {
			let e = n(a, {
				channelCount: 1,
				channelCountMode: "explicit",
				channelInterpretation: "discrete",
				gain: 0
			});
			return t.connect(e).connect(a.destination), i(t, () => e.disconnect(), () => e.connect(a.destination));
		}
		return t;
	} catch (e) {
		throw e.code === 11 ? r() : e;
	}
	if (l === void 0) throw r();
	return ws(u), t(a, o, l, u);
}, Es = (e, t) => e === null ? 512 : Math.max(512, Math.min(16384, 2 ** Math.round(Math.log2(e * t)))), Ds = (e) => new Promise((t, n) => {
	let { port1: r, port2: i } = new MessageChannel();
	r.onmessage = ({ data: e }) => {
		r.close(), i.close(), t(e);
	}, r.onmessageerror = ({ data: e }) => {
		r.close(), i.close(), n(e);
	}, i.postMessage(e);
}), Os = async (e, t) => new e(await Ds(t)), ks = (e, t, n, r) => {
	let i = ri.get(e);
	i === void 0 && (i = /* @__PURE__ */ new WeakMap(), ri.set(e, i));
	let a = Os(n, r);
	return i.set(t, a), a;
}, As = (e, t, n, r, i, a, o, s, c, l, u, d, f) => (p, m, h, g) => {
	if (g.numberOfInputs === 0 && g.numberOfOutputs === 0) throw c();
	let _ = Array.isArray(g.outputChannelCount) ? g.outputChannelCount : Array.from(g.outputChannelCount);
	if (_.some((e) => e < 1)) throw c();
	if (_.length !== g.numberOfOutputs) throw t();
	if (g.channelCountMode !== "explicit") throw c();
	let v = g.channelCount * g.numberOfInputs, y = _.reduce((e, t) => e + t, 0), b = h.parameterDescriptors === void 0 ? 0 : h.parameterDescriptors.length;
	if (v + b > 6 || y > 6) throw c();
	let x = new MessageChannel(), S = [], C = [];
	for (let e = 0; e < g.numberOfInputs; e += 1) S.push(o(p, {
		channelCount: g.channelCount,
		channelCountMode: g.channelCountMode,
		channelInterpretation: g.channelInterpretation,
		gain: 1
	})), C.push(i(p, {
		channelCount: g.channelCount,
		channelCountMode: "explicit",
		channelInterpretation: "discrete",
		numberOfOutputs: g.channelCount
	}));
	let w = [];
	if (h.parameterDescriptors !== void 0) for (let { defaultValue: e, maxValue: t, minValue: n, name: r } of h.parameterDescriptors) {
		let i = a(p, {
			channelCount: 1,
			channelCountMode: "explicit",
			channelInterpretation: "discrete",
			offset: g.parameterData[r] === void 0 ? e === void 0 ? 0 : e : g.parameterData[r]
		});
		Object.defineProperties(i.offset, {
			defaultValue: { get: () => e === void 0 ? 0 : e },
			maxValue: { get: () => t === void 0 ? Ni : t },
			minValue: { get: () => n === void 0 ? Mi : n }
		}), w.push(i);
	}
	let T = r(p, {
		channelCount: 1,
		channelCountMode: "explicit",
		channelInterpretation: "speakers",
		numberOfInputs: Math.max(1, v + b)
	}), E = Es(m, p.sampleRate), D = s(p, E, v + b, Math.max(1, y)), O = i(p, {
		channelCount: Math.max(1, y),
		channelCountMode: "explicit",
		channelInterpretation: "discrete",
		numberOfOutputs: Math.max(1, y)
	}), k = [];
	for (let e = 0; e < g.numberOfOutputs; e += 1) k.push(r(p, {
		channelCount: 1,
		channelCountMode: "explicit",
		channelInterpretation: "speakers",
		numberOfInputs: _[e]
	}));
	for (let e = 0; e < g.numberOfInputs; e += 1) {
		S[e].connect(C[e]);
		for (let t = 0; t < g.channelCount; t += 1) C[e].connect(T, t, e * g.channelCount + t);
	}
	let A = new ka(h.parameterDescriptors === void 0 ? [] : h.parameterDescriptors.map(({ name: e }, t) => {
		let n = w[t];
		return n.connect(T, 0, v + t), n.start(0), [e, n.offset];
	}));
	T.connect(D);
	let j = g.channelInterpretation, M = null, ee = g.numberOfOutputs === 0 ? [D] : k, N = {
		get bufferSize() {
			return E;
		},
		get channelCount() {
			return g.channelCount;
		},
		set channelCount(e) {
			throw n();
		},
		get channelCountMode() {
			return g.channelCountMode;
		},
		set channelCountMode(e) {
			throw n();
		},
		get channelInterpretation() {
			return j;
		},
		set channelInterpretation(e) {
			for (let t of S) t.channelInterpretation = e;
			j = e;
		},
		get context() {
			return D.context;
		},
		get inputs() {
			return S;
		},
		get numberOfInputs() {
			return g.numberOfInputs;
		},
		get numberOfOutputs() {
			return g.numberOfOutputs;
		},
		get onprocessorerror() {
			return M;
		},
		set onprocessorerror(e) {
			typeof M == "function" && N.removeEventListener("processorerror", M), M = typeof e == "function" ? e : null, typeof M == "function" && N.addEventListener("processorerror", M);
		},
		get parameters() {
			return A;
		},
		get port() {
			return x.port2;
		},
		addEventListener(...e) {
			return D.addEventListener(e[0], e[1], e[2]);
		},
		connect: e.bind(null, ee),
		disconnect: l.bind(null, ee),
		dispatchEvent(...e) {
			return D.dispatchEvent(e[0]);
		},
		removeEventListener(...e) {
			return D.removeEventListener(e[0], e[1], e[2]);
		}
	}, te = /* @__PURE__ */ new Map();
	x.port1.addEventListener = ((e) => (...t) => {
		if (t[0] === "message") {
			let e = typeof t[1] == "function" ? t[1] : typeof t[1] == "object" && t[1] !== null && typeof t[1].handleEvent == "function" ? t[1].handleEvent : null;
			if (e !== null) {
				let n = te.get(t[1]);
				n === void 0 ? (t[1] = (t) => {
					u(p.currentTime, p.sampleRate, () => e(t));
				}, te.set(e, t[1])) : t[1] = n;
			}
		}
		return e.call(x.port1, t[0], t[1], t[2]);
	})(x.port1.addEventListener), x.port1.removeEventListener = ((e) => (...t) => {
		if (t[0] === "message") {
			let e = te.get(t[1]);
			e !== void 0 && (te.delete(t[1]), t[1] = e);
		}
		return e.call(x.port1, t[0], t[1], t[2]);
	})(x.port1.removeEventListener);
	let P = null;
	Object.defineProperty(x.port1, "onmessage", {
		get: () => P,
		set: (e) => {
			typeof P == "function" && x.port1.removeEventListener("message", P), P = typeof e == "function" ? e : null, typeof P == "function" && (x.port1.addEventListener("message", P), x.port1.start());
		}
	}), h.prototype.port = x.port1;
	let F = null;
	ks(p, N, h, g).then((e) => F = e);
	let ne = Pa(g.numberOfInputs, g.channelCount), re = Pa(g.numberOfOutputs, _), ie = h.parameterDescriptors === void 0 ? [] : h.parameterDescriptors.reduce((e, { name: t }) => ({
		...e,
		[t]: /* @__PURE__ */ new Float32Array(128)
	}), {}), I = !0, ae = () => {
		g.numberOfOutputs > 0 && D.disconnect(O);
		for (let e = 0, t = 0; e < g.numberOfOutputs; e += 1) {
			let n = k[e];
			for (let r = 0; r < _[e]; r += 1) O.disconnect(n, t + r, r);
			t += _[e];
		}
	}, oe = /* @__PURE__ */ new Map();
	D.onaudioprocess = ({ inputBuffer: e, outputBuffer: t }) => {
		if (F !== null) {
			let n = d(N);
			for (let r = 0; r < E; r += 128) {
				for (let t = 0; t < g.numberOfInputs; t += 1) for (let n = 0; n < g.channelCount; n += 1) Ma(e, ne[t], n, n, r);
				h.parameterDescriptors !== void 0 && h.parameterDescriptors.forEach(({ name: t }, n) => {
					Ma(e, ie, t, v + n, r);
				});
				for (let e = 0; e < g.numberOfInputs; e += 1) for (let t = 0; t < _[e]; t += 1) re[e][t].byteLength === 0 && (re[e][t] = /* @__PURE__ */ new Float32Array(128));
				try {
					let e = ne.map((e, t) => {
						if (n[t].size > 0) return oe.set(t, E / 128), e;
						let r = oe.get(t);
						return r === void 0 ? [] : (e.every((e) => e.every((e) => e === 0)) && (r === 1 ? oe.delete(t) : oe.set(t, r - 1)), e);
					});
					I = u(p.currentTime + r / p.sampleRate, p.sampleRate, () => F.process(e, re, ie));
					for (let e = 0, n = 0; e < g.numberOfOutputs; e += 1) {
						for (let i = 0; i < _[e]; i += 1) Na(t, re[e], i, n + i, r);
						n += _[e];
					}
				} catch (e) {
					I = !1, N.dispatchEvent(new ErrorEvent("processorerror", {
						colno: e.colno,
						filename: e.filename,
						lineno: e.lineno,
						message: e.message
					}));
				}
				if (!I) {
					for (let e = 0; e < g.numberOfInputs; e += 1) {
						S[e].disconnect(C[e]);
						for (let t = 0; t < g.channelCount; t += 1) C[r].disconnect(T, t, e * g.channelCount + t);
					}
					if (h.parameterDescriptors !== void 0) {
						let e = h.parameterDescriptors.length;
						for (let t = 0; t < e; t += 1) {
							let e = w[t];
							e.disconnect(T, 0, v + t), e.stop();
						}
					}
					T.disconnect(D), D.onaudioprocess = null, se ? ae() : ue();
					break;
				}
			}
		}
	};
	let se = !1, ce = o(p, {
		channelCount: 1,
		channelCountMode: "explicit",
		channelInterpretation: "discrete",
		gain: 0
	}), le = () => D.connect(ce).connect(p.destination), ue = () => {
		D.disconnect(ce), ce.disconnect();
	};
	return le(), f(N, () => {
		if (I) {
			ue(), g.numberOfOutputs > 0 && D.connect(O);
			for (let e = 0, t = 0; e < g.numberOfOutputs; e += 1) {
				let n = k[e];
				for (let r = 0; r < _[e]; r += 1) O.connect(n, t + r, r);
				t += _[e];
			}
		}
		se = !0;
	}, () => {
		I && (le(), ae()), se = !1;
	});
}, js = (e, t) => {
	let n = e.createBiquadFilter();
	return fs(n, t), H(n, t, "Q"), H(n, t, "detune"), H(n, t, "frequency"), H(n, t, "gain"), V(n, t, "type"), n;
}, Ms = (e, t) => (n, r) => {
	let i = n.createChannelMerger(r.numberOfInputs);
	return e !== null && e.name === "webkitAudioContext" && t(n, i), fs(i, r), i;
}, Ns = (e) => {
	let t = e.numberOfOutputs;
	Object.defineProperty(e, "channelCount", {
		get: () => t,
		set: (e) => {
			if (e !== t) throw Io();
		}
	}), Object.defineProperty(e, "channelCountMode", {
		get: () => "explicit",
		set: (e) => {
			if (e !== "explicit") throw Io();
		}
	}), Object.defineProperty(e, "channelInterpretation", {
		get: () => "discrete",
		set: (e) => {
			if (e !== "discrete") throw Io();
		}
	});
}, Ps = (e, t) => {
	let n = e.createChannelSplitter(t.numberOfOutputs);
	return fs(n, t), Ns(n), n;
}, Fs = (e, t, n, r, i) => (a, o) => {
	if (a.createConstantSource === void 0) return n(a, o);
	let s = a.createConstantSource();
	return fs(s, o), H(s, o, "offset"), t(r, () => r(a)) || vs(s), t(i, () => i(a)) || ys(s), e(a, s), s;
}, Is = (e, t) => (e.connect = t.connect.bind(t), e.disconnect = t.disconnect.bind(t), e), Ls = (e, t, n, r) => (i, { offset: a, ...o }) => {
	let s = i.createBuffer(1, 2, 44100), c = t(i, {
		buffer: null,
		channelCount: 2,
		channelCountMode: "max",
		channelInterpretation: "speakers",
		loop: !1,
		loopEnd: 0,
		loopStart: 0,
		playbackRate: 1
	}), l = n(i, {
		...o,
		gain: a
	}), u = s.getChannelData(0);
	return u[0] = 1, u[1] = 1, c.buffer = s, c.loop = !0, e(i, c), r(Is({
		get bufferSize() {},
		get channelCount() {
			return l.channelCount;
		},
		set channelCount(e) {
			l.channelCount = e;
		},
		get channelCountMode() {
			return l.channelCountMode;
		},
		set channelCountMode(e) {
			l.channelCountMode = e;
		},
		get channelInterpretation() {
			return l.channelInterpretation;
		},
		set channelInterpretation(e) {
			l.channelInterpretation = e;
		},
		get context() {
			return l.context;
		},
		get inputs() {
			return [];
		},
		get numberOfInputs() {
			return c.numberOfInputs;
		},
		get numberOfOutputs() {
			return l.numberOfOutputs;
		},
		get offset() {
			return l.gain;
		},
		get onended() {
			return c.onended;
		},
		set onended(e) {
			c.onended = e;
		},
		addEventListener(...e) {
			return c.addEventListener(e[0], e[1], e[2]);
		},
		dispatchEvent(...e) {
			return c.dispatchEvent(e[0]);
		},
		removeEventListener(...e) {
			return c.removeEventListener(e[0], e[1], e[2]);
		},
		start(e = 0) {
			c.start.call(c, e);
		},
		stop(e = 0) {
			c.stop.call(c, e);
		}
	}, l), () => c.connect(l), () => c.disconnect(l));
}, Rs = (e, t) => (n, r) => {
	let i = n.createConvolver();
	if (fs(i, r), r.disableNormalization === i.normalize && (i.normalize = !r.disableNormalization), V(i, r, "buffer"), r.channelCount > 2 || (t(i, "channelCount", (e) => () => e.call(i), (t) => (n) => {
		if (n > 2) throw e();
		return t.call(i, n);
	}), r.channelCountMode === "max")) throw e();
	return t(i, "channelCountMode", (e) => () => e.call(i), (t) => (n) => {
		if (n === "max") throw e();
		return t.call(i, n);
	}), i;
}, zs = (e, t) => {
	let n = e.createDelay(t.maxDelayTime);
	return fs(n, t), H(n, t, "delayTime"), n;
}, Bs = (e) => (t, n) => {
	let r = t.createDynamicsCompressor();
	if (fs(r, n), n.channelCount > 2 || n.channelCountMode === "max") throw e();
	return H(r, n, "attack"), H(r, n, "knee"), H(r, n, "ratio"), H(r, n, "release"), H(r, n, "threshold"), r;
}, Vs = (e, t) => {
	let n = e.createGain();
	return fs(n, t), H(n, t, "gain"), n;
}, Hs = (e) => (t, n, r) => {
	if (t.createIIRFilter === void 0) return e(t, n, r);
	let i = t.createIIRFilter(r.feedforward, r.feedback);
	return fs(i, r), i;
};
// node_modules/standardized-audio-context/build/es2019/factories/native-iir-filter-node-faker-factory.js
function Us(e, t) {
	let n = t[0] * t[0] + t[1] * t[1];
	return [(e[0] * t[0] + e[1] * t[1]) / n, (e[1] * t[0] - e[0] * t[1]) / n];
}
function Ws(e, t) {
	return [e[0] * t[0] - e[1] * t[1], e[0] * t[1] + e[1] * t[0]];
}
function Gs(e, t) {
	let n = [0, 0];
	for (let r = e.length - 1; r >= 0; --r) n = Ws(n, t), n[0] += e[r];
	return n;
}
var Ks = (e, t, n, r) => (i, a, { channelCount: o, channelCountMode: s, channelInterpretation: c, feedback: l, feedforward: u }) => {
	let d = Es(a, i.sampleRate), f = l instanceof Float64Array ? l : new Float64Array(l), p = u instanceof Float64Array ? u : new Float64Array(u), m = f.length, h = p.length, g = Math.min(m, h);
	if (m === 0 || m > 20) throw r();
	if (f[0] === 0) throw t();
	if (h === 0 || h > 20) throw r();
	if (p[0] === 0) throw t();
	if (f[0] !== 1) {
		for (let e = 0; e < h; e += 1) p[e] /= f[0];
		for (let e = 1; e < m; e += 1) f[e] /= f[0];
	}
	let _ = n(i, d, o, o);
	_.channelCount = o, _.channelCountMode = s, _.channelInterpretation = c;
	let v = [], y = [], b = [];
	for (let e = 0; e < o; e += 1) {
		v.push(0);
		let e = /* @__PURE__ */ new Float32Array(32), t = /* @__PURE__ */ new Float32Array(32);
		e.fill(0), t.fill(0), y.push(e), b.push(t);
	}
	_.onaudioprocess = (e) => {
		let t = e.inputBuffer, n = e.outputBuffer, r = t.numberOfChannels;
		for (let e = 0; e < r; e += 1) {
			let r = t.getChannelData(e), i = n.getChannelData(e);
			v[e] = Wo(f, m, p, h, g, y[e], b[e], v[e], 32, r, i);
		}
	};
	let x = i.sampleRate / 2;
	return Is({
		get bufferSize() {
			return d;
		},
		get channelCount() {
			return _.channelCount;
		},
		set channelCount(e) {
			_.channelCount = e;
		},
		get channelCountMode() {
			return _.channelCountMode;
		},
		set channelCountMode(e) {
			_.channelCountMode = e;
		},
		get channelInterpretation() {
			return _.channelInterpretation;
		},
		set channelInterpretation(e) {
			_.channelInterpretation = e;
		},
		get context() {
			return _.context;
		},
		get inputs() {
			return [_];
		},
		get numberOfInputs() {
			return _.numberOfInputs;
		},
		get numberOfOutputs() {
			return _.numberOfOutputs;
		},
		addEventListener(...e) {
			return _.addEventListener(e[0], e[1], e[2]);
		},
		dispatchEvent(...e) {
			return _.dispatchEvent(e[0]);
		},
		getFrequencyResponse(t, n, r) {
			if (t.length !== n.length || n.length !== r.length) throw e();
			let i = t.length;
			for (let e = 0; e < i; e += 1) {
				let i = -Math.PI * (t[e] / x), a = [Math.cos(i), Math.sin(i)], o = Us(Gs(p, a), Gs(f, a));
				n[e] = Math.sqrt(o[0] * o[0] + o[1] * o[1]), r[e] = Math.atan2(o[1], o[0]);
			}
		},
		removeEventListener(...e) {
			return _.removeEventListener(e[0], e[1], e[2]);
		}
	}, _);
}, qs = (e, t) => e.createMediaElementSource(t.mediaElement), Js = (e, t) => {
	let n = e.createMediaStreamDestination();
	return fs(n, t), n.numberOfOutputs === 1 && Object.defineProperty(n, "numberOfOutputs", { get: () => 0 }), n;
}, Ys = (e, { mediaStream: t }) => {
	let n = t.getAudioTracks();
	n.sort((e, t) => e.id < t.id ? -1 : +(e.id > t.id));
	let r = n.slice(0, 1), i = e.createMediaStreamSource(new MediaStream(r));
	return Object.defineProperty(i, "mediaStream", { value: t }), i;
}, Xs = (e, t) => (n, { mediaStreamTrack: r }) => {
	if (typeof n.createMediaStreamTrackSource == "function") return n.createMediaStreamTrackSource(r);
	let i = new MediaStream([r]), a = n.createMediaStreamSource(i);
	if (r.kind !== "audio") throw e();
	if (t(n)) throw TypeError();
	return a;
}, Zs = (e) => e === null ? null : e.hasOwnProperty("OfflineAudioContext") ? e.OfflineAudioContext : e.hasOwnProperty("webkitOfflineAudioContext") ? e.webkitOfflineAudioContext : null, Qs = (e, t, n, r, i, a) => (o, s) => {
	let c = o.createOscillator();
	return fs(c, s), H(c, s, "detune"), H(c, s, "frequency"), s.periodicWave === void 0 ? V(c, s, "type") : c.setPeriodicWave(s.periodicWave), t(n, () => n(o)) || vs(c), t(r, () => r(o)) || a(c, o), t(i, () => i(o)) || ys(c), e(o, c), c;
}, $s = (e) => (t, n) => {
	let r = t.createPanner();
	return r.orientationX === void 0 ? e(t, n) : (fs(r, n), H(r, n, "orientationX"), H(r, n, "orientationY"), H(r, n, "orientationZ"), H(r, n, "positionX"), H(r, n, "positionY"), H(r, n, "positionZ"), V(r, n, "coneInnerAngle"), V(r, n, "coneOuterAngle"), V(r, n, "coneOuterGain"), V(r, n, "distanceModel"), V(r, n, "maxDistance"), V(r, n, "panningModel"), V(r, n, "refDistance"), V(r, n, "rolloffFactor"), r);
}, ec = (e, t, n, r, i, a, o, s, c, l) => (u, { coneInnerAngle: d, coneOuterAngle: f, coneOuterGain: p, distanceModel: m, maxDistance: h, orientationX: g, orientationY: _, orientationZ: v, panningModel: y, positionX: b, positionY: x, positionZ: S, refDistance: C, rolloffFactor: w, ...T }) => {
	let E = u.createPanner();
	if (T.channelCount > 2 || T.channelCountMode === "max") throw o();
	fs(E, T);
	let D = {
		channelCount: 1,
		channelCountMode: "explicit",
		channelInterpretation: "discrete"
	}, O = n(u, {
		...D,
		channelInterpretation: "speakers",
		numberOfInputs: 6
	}), k = r(u, {
		...T,
		gain: 1
	}), A = r(u, {
		...D,
		gain: 1
	}), j = r(u, {
		...D,
		gain: 0
	}), M = r(u, {
		...D,
		gain: 0
	}), ee = r(u, {
		...D,
		gain: 0
	}), N = r(u, {
		...D,
		gain: 0
	}), te = r(u, {
		...D,
		gain: 0
	}), P = i(u, 256, 6, 1), F = a(u, {
		...D,
		curve: new Float32Array([1, 1]),
		oversample: "none"
	}), ne = [
		g,
		_,
		v
	], re = [
		b,
		x,
		S
	], ie = /* @__PURE__ */ new Float32Array(1);
	P.onaudioprocess = ({ inputBuffer: e }) => {
		let t = [
			c(e, ie, 0),
			c(e, ie, 1),
			c(e, ie, 2)
		];
		t.some((e, t) => e !== ne[t]) && (E.setOrientation(...t), ne = t);
		let n = [
			c(e, ie, 3),
			c(e, ie, 4),
			c(e, ie, 5)
		];
		n.some((e, t) => e !== re[t]) && (E.setPosition(...n), re = n);
	}, Object.defineProperty(j.gain, "defaultValue", { get: () => 0 }), Object.defineProperty(M.gain, "defaultValue", { get: () => 0 }), Object.defineProperty(ee.gain, "defaultValue", { get: () => 0 }), Object.defineProperty(N.gain, "defaultValue", { get: () => 0 }), Object.defineProperty(te.gain, "defaultValue", { get: () => 0 });
	let I = {
		get bufferSize() {},
		get channelCount() {
			return E.channelCount;
		},
		set channelCount(e) {
			if (e > 2) throw o();
			k.channelCount = e, E.channelCount = e;
		},
		get channelCountMode() {
			return E.channelCountMode;
		},
		set channelCountMode(e) {
			if (e === "max") throw o();
			k.channelCountMode = e, E.channelCountMode = e;
		},
		get channelInterpretation() {
			return E.channelInterpretation;
		},
		set channelInterpretation(e) {
			k.channelInterpretation = e, E.channelInterpretation = e;
		},
		get coneInnerAngle() {
			return E.coneInnerAngle;
		},
		set coneInnerAngle(e) {
			E.coneInnerAngle = e;
		},
		get coneOuterAngle() {
			return E.coneOuterAngle;
		},
		set coneOuterAngle(e) {
			E.coneOuterAngle = e;
		},
		get coneOuterGain() {
			return E.coneOuterGain;
		},
		set coneOuterGain(e) {
			if (e < 0 || e > 1) throw t();
			E.coneOuterGain = e;
		},
		get context() {
			return E.context;
		},
		get distanceModel() {
			return E.distanceModel;
		},
		set distanceModel(e) {
			E.distanceModel = e;
		},
		get inputs() {
			return [k];
		},
		get maxDistance() {
			return E.maxDistance;
		},
		set maxDistance(e) {
			if (e < 0) throw RangeError();
			E.maxDistance = e;
		},
		get numberOfInputs() {
			return E.numberOfInputs;
		},
		get numberOfOutputs() {
			return E.numberOfOutputs;
		},
		get orientationX() {
			return A.gain;
		},
		get orientationY() {
			return j.gain;
		},
		get orientationZ() {
			return M.gain;
		},
		get panningModel() {
			return E.panningModel;
		},
		set panningModel(e) {
			E.panningModel = e;
		},
		get positionX() {
			return ee.gain;
		},
		get positionY() {
			return N.gain;
		},
		get positionZ() {
			return te.gain;
		},
		get refDistance() {
			return E.refDistance;
		},
		set refDistance(e) {
			if (e < 0) throw RangeError();
			E.refDistance = e;
		},
		get rolloffFactor() {
			return E.rolloffFactor;
		},
		set rolloffFactor(e) {
			if (e < 0) throw RangeError();
			E.rolloffFactor = e;
		},
		addEventListener(...e) {
			return k.addEventListener(e[0], e[1], e[2]);
		},
		dispatchEvent(...e) {
			return k.dispatchEvent(e[0]);
		},
		removeEventListener(...e) {
			return k.removeEventListener(e[0], e[1], e[2]);
		}
	};
	return d !== I.coneInnerAngle && (I.coneInnerAngle = d), f !== I.coneOuterAngle && (I.coneOuterAngle = f), p !== I.coneOuterGain && (I.coneOuterGain = p), m !== I.distanceModel && (I.distanceModel = m), h !== I.maxDistance && (I.maxDistance = h), g !== I.orientationX.value && (I.orientationX.value = g), _ !== I.orientationY.value && (I.orientationY.value = _), v !== I.orientationZ.value && (I.orientationZ.value = v), y !== I.panningModel && (I.panningModel = y), b !== I.positionX.value && (I.positionX.value = b), x !== I.positionY.value && (I.positionY.value = x), S !== I.positionZ.value && (I.positionZ.value = S), C !== I.refDistance && (I.refDistance = C), w !== I.rolloffFactor && (I.rolloffFactor = w), (ne[0] !== 1 || ne[1] !== 0 || ne[2] !== 0) && E.setOrientation(...ne), (re[0] !== 0 || re[1] !== 0 || re[2] !== 0) && E.setPosition(...re), l(Is(I, E), () => {
		k.connect(E), e(k, F, 0, 0), F.connect(A).connect(O, 0, 0), F.connect(j).connect(O, 0, 1), F.connect(M).connect(O, 0, 2), F.connect(ee).connect(O, 0, 3), F.connect(N).connect(O, 0, 4), F.connect(te).connect(O, 0, 5), O.connect(P).connect(u.destination);
	}, () => {
		k.disconnect(E), s(k, F, 0, 0), F.disconnect(A), A.disconnect(O), F.disconnect(j), j.disconnect(O), F.disconnect(M), M.disconnect(O), F.disconnect(ee), ee.disconnect(O), F.disconnect(N), N.disconnect(O), F.disconnect(te), te.disconnect(O), O.disconnect(P), P.disconnect(u.destination);
	});
}, tc = (e) => (t, { disableNormalization: n, imag: r, real: i }) => {
	let a = r instanceof Float32Array ? r : new Float32Array(r), o = i instanceof Float32Array ? i : new Float32Array(i), s = t.createPeriodicWave(o, a, { disableNormalization: n });
	if (Array.from(r).length < 2) throw e();
	return s;
}, nc = (e, t, n, r) => e.createScriptProcessor(t, n, r), rc = (e, t) => (n, r) => {
	let i = r.channelCountMode;
	if (i === "clamped-max") throw t();
	if (n.createStereoPanner === void 0) return e(n, r);
	let a = n.createStereoPanner();
	return fs(a, r), H(a, r, "pan"), Object.defineProperty(a, "channelCountMode", {
		get: () => i,
		set: (e) => {
			if (e !== i) throw t();
		}
	}), a;
}, ic = (e, t, n, r, i, a) => {
	let o = 16385, s = new Float32Array([1, 1]), c = Math.PI / 2, l = {
		channelCount: 1,
		channelCountMode: "explicit",
		channelInterpretation: "discrete"
	}, u = {
		...l,
		oversample: "none"
	}, d = (e, t, i, a) => {
		let d = new Float32Array(o), f = new Float32Array(o);
		for (let e = 0; e < o; e += 1) {
			let t = e / 16384 * c;
			d[e] = Math.cos(t), f[e] = Math.sin(t);
		}
		let p = n(e, {
			...l,
			gain: 0
		}), m = r(e, {
			...u,
			curve: d
		}), h = r(e, {
			...u,
			curve: s
		}), g = n(e, {
			...l,
			gain: 0
		}), _ = r(e, {
			...u,
			curve: f
		});
		return {
			connectGraph() {
				t.connect(p), t.connect(h.inputs === void 0 ? h : h.inputs[0]), t.connect(g), h.connect(i), i.connect(m.inputs === void 0 ? m : m.inputs[0]), i.connect(_.inputs === void 0 ? _ : _.inputs[0]), m.connect(p.gain), _.connect(g.gain), p.connect(a, 0, 0), g.connect(a, 0, 1);
			},
			disconnectGraph() {
				t.disconnect(p), t.disconnect(h.inputs === void 0 ? h : h.inputs[0]), t.disconnect(g), h.disconnect(i), i.disconnect(m.inputs === void 0 ? m : m.inputs[0]), i.disconnect(_.inputs === void 0 ? _ : _.inputs[0]), m.disconnect(p.gain), _.disconnect(g.gain), p.disconnect(a, 0, 0), g.disconnect(a, 0, 1);
			}
		};
	}, f = (e, i, a, d) => {
		let f = new Float32Array(o), p = new Float32Array(o), m = new Float32Array(o), h = new Float32Array(o), g = 8192;
		for (let e = 0; e < o; e += 1) if (e > g) {
			let t = (e - g) / 8192 * c;
			f[e] = Math.cos(t), p[e] = Math.sin(t), m[e] = 0, h[e] = 1;
		} else {
			let t = e / 8192 * c;
			f[e] = 1, p[e] = 0, m[e] = Math.cos(t), h[e] = Math.sin(t);
		}
		let _ = t(e, {
			channelCount: 2,
			channelCountMode: "explicit",
			channelInterpretation: "discrete",
			numberOfOutputs: 2
		}), v = n(e, {
			...l,
			gain: 0
		}), y = r(e, {
			...u,
			curve: f
		}), b = n(e, {
			...l,
			gain: 0
		}), x = r(e, {
			...u,
			curve: p
		}), S = r(e, {
			...u,
			curve: s
		}), C = n(e, {
			...l,
			gain: 0
		}), w = r(e, {
			...u,
			curve: m
		}), T = n(e, {
			...l,
			gain: 0
		}), E = r(e, {
			...u,
			curve: h
		});
		return {
			connectGraph() {
				i.connect(_), i.connect(S.inputs === void 0 ? S : S.inputs[0]), _.connect(v, 0), _.connect(b, 0), _.connect(C, 1), _.connect(T, 1), S.connect(a), a.connect(y.inputs === void 0 ? y : y.inputs[0]), a.connect(x.inputs === void 0 ? x : x.inputs[0]), a.connect(w.inputs === void 0 ? w : w.inputs[0]), a.connect(E.inputs === void 0 ? E : E.inputs[0]), y.connect(v.gain), x.connect(b.gain), w.connect(C.gain), E.connect(T.gain), v.connect(d, 0, 0), C.connect(d, 0, 0), b.connect(d, 0, 1), T.connect(d, 0, 1);
			},
			disconnectGraph() {
				i.disconnect(_), i.disconnect(S.inputs === void 0 ? S : S.inputs[0]), _.disconnect(v, 0), _.disconnect(b, 0), _.disconnect(C, 1), _.disconnect(T, 1), S.disconnect(a), a.disconnect(y.inputs === void 0 ? y : y.inputs[0]), a.disconnect(x.inputs === void 0 ? x : x.inputs[0]), a.disconnect(w.inputs === void 0 ? w : w.inputs[0]), a.disconnect(E.inputs === void 0 ? E : E.inputs[0]), y.disconnect(v.gain), x.disconnect(b.gain), w.disconnect(C.gain), E.disconnect(T.gain), v.disconnect(d, 0, 0), C.disconnect(d, 0, 0), b.disconnect(d, 0, 1), T.disconnect(d, 0, 1);
			}
		};
	}, p = (e, t, n, r, a) => {
		if (t === 1) return d(e, n, r, a);
		if (t === 2) return f(e, n, r, a);
		throw i();
	};
	return (t, { channelCount: r, channelCountMode: o, pan: s, ...c }) => {
		if (o === "max") throw i();
		let l = e(t, {
			...c,
			channelCount: 1,
			channelCountMode: o,
			numberOfInputs: 2
		}), u = n(t, {
			...c,
			channelCount: r,
			channelCountMode: o,
			gain: 1
		}), d = n(t, {
			channelCount: 1,
			channelCountMode: "explicit",
			channelInterpretation: "discrete",
			gain: s
		}), { connectGraph: f, disconnectGraph: m } = p(t, r, u, d, l);
		Object.defineProperty(d.gain, "defaultValue", { get: () => 0 }), Object.defineProperty(d.gain, "maxValue", { get: () => 1 }), Object.defineProperty(d.gain, "minValue", { get: () => -1 });
		let h = {
			get bufferSize() {},
			get channelCount() {
				return u.channelCount;
			},
			set channelCount(e) {
				u.channelCount !== e && (g && m(), {connectGraph: f, disconnectGraph: m} = p(t, e, u, d, l), g && f()), u.channelCount = e;
			},
			get channelCountMode() {
				return u.channelCountMode;
			},
			set channelCountMode(e) {
				if (e === "clamped-max" || e === "max") throw i();
				u.channelCountMode = e;
			},
			get channelInterpretation() {
				return u.channelInterpretation;
			},
			set channelInterpretation(e) {
				u.channelInterpretation = e;
			},
			get context() {
				return u.context;
			},
			get inputs() {
				return [u];
			},
			get numberOfInputs() {
				return u.numberOfInputs;
			},
			get numberOfOutputs() {
				return u.numberOfOutputs;
			},
			get pan() {
				return d.gain;
			},
			addEventListener(...e) {
				return u.addEventListener(e[0], e[1], e[2]);
			},
			dispatchEvent(...e) {
				return u.dispatchEvent(e[0]);
			},
			removeEventListener(...e) {
				return u.removeEventListener(e[0], e[1], e[2]);
			}
		}, g = !1;
		return a(Is(h, l), () => {
			f(), g = !0;
		}, () => {
			m(), g = !1;
		});
	};
}, ac = (e, t, n, r, i, a, o) => (s, c) => {
	let l = s.createWaveShaper();
	if (a !== null && a.name === "webkitAudioContext" && s.createGain().gain.automationRate === void 0) return n(s, c);
	fs(l, c);
	let u = c.curve === null || c.curve instanceof Float32Array ? c.curve : new Float32Array(c.curve);
	if (u !== null && u.length < 2) throw t();
	V(l, { curve: u }, "curve"), V(l, c, "oversample");
	let d = null, f = !1;
	return o(l, "curve", (e) => () => e.call(l), (t) => (n) => (t.call(l, n), f && (r(n) && d === null ? d = e(s, l) : !r(n) && d !== null && (d(), d = null)), n)), i(l, () => {
		f = !0, r(l.curve) && (d = e(s, l));
	}, () => {
		f = !1, d !== null && (d(), d = null);
	});
}, oc = (e, t, n, r, i) => (a, { curve: o, oversample: s, ...c }) => {
	let l = a.createWaveShaper(), u = a.createWaveShaper();
	fs(l, c), fs(u, c);
	let d = n(a, {
		...c,
		gain: 1
	}), f = n(a, {
		...c,
		gain: -1
	}), p = n(a, {
		...c,
		gain: 1
	}), m = n(a, {
		...c,
		gain: -1
	}), h = null, g = !1, _ = null, v = {
		get bufferSize() {},
		get channelCount() {
			return l.channelCount;
		},
		set channelCount(e) {
			d.channelCount = e, f.channelCount = e, l.channelCount = e, p.channelCount = e, u.channelCount = e, m.channelCount = e;
		},
		get channelCountMode() {
			return l.channelCountMode;
		},
		set channelCountMode(e) {
			d.channelCountMode = e, f.channelCountMode = e, l.channelCountMode = e, p.channelCountMode = e, u.channelCountMode = e, m.channelCountMode = e;
		},
		get channelInterpretation() {
			return l.channelInterpretation;
		},
		set channelInterpretation(e) {
			d.channelInterpretation = e, f.channelInterpretation = e, l.channelInterpretation = e, p.channelInterpretation = e, u.channelInterpretation = e, m.channelInterpretation = e;
		},
		get context() {
			return l.context;
		},
		get curve() {
			return _;
		},
		set curve(n) {
			if (n !== null && n.length < 2) throw t();
			if (n === null) l.curve = n, u.curve = n;
			else {
				let e = n.length, t = new Float32Array(e + 2 - e % 2), r = new Float32Array(e + 2 - e % 2);
				t[0] = n[0], r[0] = -n[e - 1];
				let i = Math.ceil((e + 1) / 2), a = (e + 1) / 2 - 1;
				for (let o = 1; o < i; o += 1) {
					let s = o / i * a, c = Math.floor(s), l = Math.ceil(s);
					t[o] = c === l ? n[c] : (1 - (s - c)) * n[c] + (1 - (l - s)) * n[l], r[o] = c === l ? -n[e - 1 - c] : -((1 - (s - c)) * n[e - 1 - c]) - (1 - (l - s)) * n[e - 1 - l];
				}
				t[i] = e % 2 == 1 ? n[i - 1] : (n[i - 2] + n[i - 1]) / 2, l.curve = t, u.curve = r;
			}
			_ = n, g && (r(_) && h === null ? h = e(a, d) : h !== null && (h(), h = null));
		},
		get inputs() {
			return [d];
		},
		get numberOfInputs() {
			return l.numberOfInputs;
		},
		get numberOfOutputs() {
			return l.numberOfOutputs;
		},
		get oversample() {
			return l.oversample;
		},
		set oversample(e) {
			l.oversample = e, u.oversample = e;
		},
		addEventListener(...e) {
			return d.addEventListener(e[0], e[1], e[2]);
		},
		dispatchEvent(...e) {
			return d.dispatchEvent(e[0]);
		},
		removeEventListener(...e) {
			return d.removeEventListener(e[0], e[1], e[2]);
		}
	};
	return o !== null && (v.curve = o instanceof Float32Array ? o : new Float32Array(o)), s !== v.oversample && (v.oversample = s), i(Is(v, p), () => {
		d.connect(l).connect(p), d.connect(f).connect(u).connect(m).connect(p), g = !0, r(_) && (h = e(a, d));
	}, () => {
		d.disconnect(l), l.disconnect(p), d.disconnect(f), f.disconnect(u), u.disconnect(m), m.disconnect(p), g = !1, h !== null && (h(), h = null);
	});
}, sc = () => new DOMException("", "NotSupportedError"), cc = { numberOfChannels: 1 }, lc = (e, t, n, r, i) => class extends e {
	constructor(e, n, i) {
		let a;
		if (typeof e == "number" && n !== void 0 && i !== void 0) a = {
			length: n,
			numberOfChannels: e,
			sampleRate: i
		};
		else if (typeof e == "object") a = e;
		else throw Error("The given parameters are not valid.");
		let { length: o, numberOfChannels: s, sampleRate: c } = {
			...cc,
			...a
		}, l = r(s, o, c);
		t(us, () => us(l)) || l.addEventListener("statechange", (() => {
			let e = 0, t = (n) => {
				this._state === "running" && (e > 0 ? (l.removeEventListener("statechange", t), n.stopImmediatePropagation(), this._waitForThePromiseToSettle(n)) : e += 1);
			};
			return t;
		})()), super(l, s), this._length = o, this._nativeOfflineAudioContext = l, this._state = null;
	}
	get length() {
		return this._nativeOfflineAudioContext.length === void 0 ? this._length : this._nativeOfflineAudioContext.length;
	}
	get state() {
		return this._state === null ? this._nativeOfflineAudioContext.state : this._state;
	}
	startRendering() {
		return this._state === "running" ? Promise.reject(n()) : (this._state = "running", i(this.destination, this._nativeOfflineAudioContext).finally(() => {
			this._state = null, qi(this);
		}));
	}
	_waitForThePromiseToSettle(e) {
		this._state === null ? this._nativeOfflineAudioContext.dispatchEvent(e) : setTimeout(() => this._waitForThePromiseToSettle(e));
	}
}, uc = {
	channelCount: 2,
	channelCountMode: "max",
	channelInterpretation: "speakers",
	detune: 0,
	frequency: 440,
	periodicWave: void 0,
	type: "sine"
}, dc = (e, t, n, r, i, a, o) => class extends e {
	constructor(e, o) {
		let s = i(e), c = {
			...uc,
			...o
		}, l = n(s, c), u = a(s), d = u ? r() : null, f = e.sampleRate / 2;
		super(e, !1, l, d), this._detune = t(this, u, l.detune, 153600, -153600), this._frequency = t(this, u, l.frequency, f, -f), this._nativeOscillatorNode = l, this._onended = null, this._oscillatorNodeRenderer = d, this._oscillatorNodeRenderer !== null && c.periodicWave !== void 0 && (this._oscillatorNodeRenderer.periodicWave = c.periodicWave);
	}
	get detune() {
		return this._detune;
	}
	get frequency() {
		return this._frequency;
	}
	get onended() {
		return this._onended;
	}
	set onended(e) {
		let t = typeof e == "function" ? o(this, e) : null;
		this._nativeOscillatorNode.onended = t;
		let n = this._nativeOscillatorNode.onended;
		this._onended = n !== null && n === t ? e : n;
	}
	get type() {
		return this._nativeOscillatorNode.type;
	}
	set type(e) {
		this._nativeOscillatorNode.type = e, this._oscillatorNodeRenderer !== null && (this._oscillatorNodeRenderer.periodicWave = null);
	}
	setPeriodicWave(e) {
		this._nativeOscillatorNode.setPeriodicWave(e), this._oscillatorNodeRenderer !== null && (this._oscillatorNodeRenderer.periodicWave = e);
	}
	start(e = 0) {
		if (this._nativeOscillatorNode.start(e), this._oscillatorNodeRenderer !== null && (this._oscillatorNodeRenderer.start = e), this.context.state !== "closed") {
			hi(this);
			let e = () => {
				this._nativeOscillatorNode.removeEventListener("ended", e), Pi(this) && _i(this);
			};
			this._nativeOscillatorNode.addEventListener("ended", e);
		}
	}
	stop(e = 0) {
		this._nativeOscillatorNode.stop(e), this._oscillatorNodeRenderer !== null && (this._oscillatorNodeRenderer.stop = e);
	}
}, fc = (e, t, n, r, i) => () => {
	let a = /* @__PURE__ */ new WeakMap(), o = null, s = null, c = null, l = async (l, u) => {
		let d = n(l), f = Ti(d, u);
		return f || (d = t(u, {
			channelCount: d.channelCount,
			channelCountMode: d.channelCountMode,
			channelInterpretation: d.channelInterpretation,
			detune: d.detune.value,
			frequency: d.frequency.value,
			periodicWave: o === null ? void 0 : o,
			type: d.type
		}), s !== null && d.start(s), c !== null && d.stop(c)), a.set(u, d), f ? (await e(u, l.detune, d.detune), await e(u, l.frequency, d.frequency)) : (await r(u, l.detune, d.detune), await r(u, l.frequency, d.frequency)), await i(l, u, d), d;
	};
	return {
		set periodicWave(e) {
			o = e;
		},
		set start(e) {
			s = e;
		},
		set stop(e) {
			c = e;
		},
		render(e, t) {
			let n = a.get(t);
			return n === void 0 ? l(e, t) : Promise.resolve(n);
		}
	};
}, pc = {
	channelCount: 2,
	channelCountMode: "clamped-max",
	channelInterpretation: "speakers",
	coneInnerAngle: 360,
	coneOuterAngle: 360,
	coneOuterGain: 0,
	distanceModel: "inverse",
	maxDistance: 1e4,
	orientationX: 1,
	orientationY: 0,
	orientationZ: 0,
	panningModel: "equalpower",
	positionX: 0,
	positionY: 0,
	positionZ: 0,
	refDistance: 1,
	rolloffFactor: 1
}, mc = (e, t, n, r, i, a, o) => class extends e {
	constructor(e, s) {
		let c = i(e), l = n(c, {
			...pc,
			...s
		}), u = a(c), d = u ? r() : null;
		super(e, !1, l, d), this._nativePannerNode = l, this._orientationX = t(this, u, l.orientationX, Ni, Mi), this._orientationY = t(this, u, l.orientationY, Ni, Mi), this._orientationZ = t(this, u, l.orientationZ, Ni, Mi), this._positionX = t(this, u, l.positionX, Ni, Mi), this._positionY = t(this, u, l.positionY, Ni, Mi), this._positionZ = t(this, u, l.positionZ, Ni, Mi), o(this, 1);
	}
	get coneInnerAngle() {
		return this._nativePannerNode.coneInnerAngle;
	}
	set coneInnerAngle(e) {
		this._nativePannerNode.coneInnerAngle = e;
	}
	get coneOuterAngle() {
		return this._nativePannerNode.coneOuterAngle;
	}
	set coneOuterAngle(e) {
		this._nativePannerNode.coneOuterAngle = e;
	}
	get coneOuterGain() {
		return this._nativePannerNode.coneOuterGain;
	}
	set coneOuterGain(e) {
		this._nativePannerNode.coneOuterGain = e;
	}
	get distanceModel() {
		return this._nativePannerNode.distanceModel;
	}
	set distanceModel(e) {
		this._nativePannerNode.distanceModel = e;
	}
	get maxDistance() {
		return this._nativePannerNode.maxDistance;
	}
	set maxDistance(e) {
		this._nativePannerNode.maxDistance = e;
	}
	get orientationX() {
		return this._orientationX;
	}
	get orientationY() {
		return this._orientationY;
	}
	get orientationZ() {
		return this._orientationZ;
	}
	get panningModel() {
		return this._nativePannerNode.panningModel;
	}
	set panningModel(e) {
		this._nativePannerNode.panningModel = e;
	}
	get positionX() {
		return this._positionX;
	}
	get positionY() {
		return this._positionY;
	}
	get positionZ() {
		return this._positionZ;
	}
	get refDistance() {
		return this._nativePannerNode.refDistance;
	}
	set refDistance(e) {
		this._nativePannerNode.refDistance = e;
	}
	get rolloffFactor() {
		return this._nativePannerNode.rolloffFactor;
	}
	set rolloffFactor(e) {
		this._nativePannerNode.rolloffFactor = e;
	}
}, hc = (e, t, n, r, i, a, o, s, c, l) => () => {
	let u = /* @__PURE__ */ new WeakMap(), d = null, f = async (f, p) => {
		let m = null, h = a(f), g = {
			channelCount: h.channelCount,
			channelCountMode: h.channelCountMode,
			channelInterpretation: h.channelInterpretation
		}, _ = {
			...g,
			coneInnerAngle: h.coneInnerAngle,
			coneOuterAngle: h.coneOuterAngle,
			coneOuterGain: h.coneOuterGain,
			distanceModel: h.distanceModel,
			maxDistance: h.maxDistance,
			panningModel: h.panningModel,
			refDistance: h.refDistance,
			rolloffFactor: h.rolloffFactor
		}, v = Ti(h, p);
		if ("bufferSize" in h ? m = r(p, {
			...g,
			gain: 1
		}) : v || (h = i(p, {
			..._,
			orientationX: h.orientationX.value,
			orientationY: h.orientationY.value,
			orientationZ: h.orientationZ.value,
			positionX: h.positionX.value,
			positionY: h.positionY.value,
			positionZ: h.positionZ.value
		})), u.set(p, m === null ? h : m), m !== null) {
			if (d === null) {
				if (o === null) throw Error("Missing the native OfflineAudioContext constructor.");
				let e = new o(6, f.context.length, p.sampleRate), r = t(e, {
					channelCount: 1,
					channelCountMode: "explicit",
					channelInterpretation: "speakers",
					numberOfInputs: 6
				});
				r.connect(e.destination), d = (async () => {
					let t = await Promise.all([
						f.orientationX,
						f.orientationY,
						f.orientationZ,
						f.positionX,
						f.positionY,
						f.positionZ
					].map(async (t, r) => {
						let i = n(e, {
							channelCount: 1,
							channelCountMode: "explicit",
							channelInterpretation: "discrete",
							offset: +(r === 0)
						});
						return await s(e, t, i.offset), i;
					}));
					for (let e = 0; e < 6; e += 1) t[e].connect(r, 0, e), t[e].start(0);
					return l(e);
				})();
			}
			let e = await d, a = r(p, {
				...g,
				gain: 1
			});
			await c(f, p, a);
			let u = [];
			for (let t = 0; t < e.numberOfChannels; t += 1) u.push(e.getChannelData(t));
			let h = [
				u[0][0],
				u[1][0],
				u[2][0]
			], v = [
				u[3][0],
				u[4][0],
				u[5][0]
			], y = r(p, {
				...g,
				gain: 1
			}), b = i(p, {
				..._,
				orientationX: h[0],
				orientationY: h[1],
				orientationZ: h[2],
				positionX: v[0],
				positionY: v[1],
				positionZ: v[2]
			});
			a.connect(y).connect(b.inputs[0]), b.connect(m);
			for (let t = 128; t < e.length; t += 128) {
				let e = [
					u[0][t],
					u[1][t],
					u[2][t]
				], n = [
					u[3][t],
					u[4][t],
					u[5][t]
				];
				if (e.some((e, t) => e !== h[t]) || n.some((e, t) => e !== v[t])) {
					h = e, v = n;
					let o = t / p.sampleRate;
					y.gain.setValueAtTime(0, o), y = r(p, {
						...g,
						gain: 0
					}), b = i(p, {
						..._,
						orientationX: h[0],
						orientationY: h[1],
						orientationZ: h[2],
						positionX: v[0],
						positionY: v[1],
						positionZ: v[2]
					}), y.gain.setValueAtTime(1, o), a.connect(y).connect(b.inputs[0]), b.connect(m);
				}
			}
			return m;
		}
		return v ? (await e(p, f.orientationX, h.orientationX), await e(p, f.orientationY, h.orientationY), await e(p, f.orientationZ, h.orientationZ), await e(p, f.positionX, h.positionX), await e(p, f.positionY, h.positionY), await e(p, f.positionZ, h.positionZ)) : (await s(p, f.orientationX, h.orientationX), await s(p, f.orientationY, h.orientationY), await s(p, f.orientationZ, h.orientationZ), await s(p, f.positionX, h.positionX), await s(p, f.positionY, h.positionY), await s(p, f.positionZ, h.positionZ)), ia(h) ? await c(f, p, h.inputs[0]) : await c(f, p, h), h;
	};
	return { render(e, t) {
		let n = u.get(t);
		return n === void 0 ? f(e, t) : Promise.resolve(n);
	} };
}, gc = { disableNormalization: !1 }, _c = (e, t, n, r) => class i {
	constructor(i, a) {
		let o = e(t(i), r({
			...gc,
			...a
		}));
		return n.add(o), o;
	}
	static [Symbol.hasInstance](e) {
		return typeof e == "object" && !!e && Object.getPrototypeOf(e) === i.prototype || n.has(e);
	}
}, vc = (e, t) => (n, r, i) => (e(r).replay(i), t(r, n, i)), yc = (e, t, n) => async (r, i, a) => {
	let o = e(r);
	await Promise.all(o.activeInputs.map((e, o) => Array.from(e).map(async ([e, s]) => {
		let c = await t(e).render(e, i), l = r.context.destination;
		n(e) || r === l && n(r) || c.connect(a, s, o);
	})).reduce((e, t) => [...e, ...t], []));
}, bc = (e, t, n) => async (r, i, a) => {
	let o = t(r);
	await Promise.all(Array.from(o.activeInputs).map(async ([t, r]) => {
		let o = await e(t).render(t, i);
		n(t) || o.connect(a, r);
	}));
}, xc = (e, t, n, r) => (i) => e(us, () => us(i)) ? Promise.resolve(e(r, r)).then((e) => {
	if (!e) {
		let e = n(i, 512, 0, 1);
		i.oncomplete = () => {
			e.onaudioprocess = null, e.disconnect();
		}, e.onaudioprocess = () => i.currentTime, e.connect(i.destination);
	}
	return i.startRendering();
}) : new Promise((e) => {
	let n = t(i, {
		channelCount: 1,
		channelCountMode: "explicit",
		channelInterpretation: "discrete",
		gain: 0
	});
	i.oncomplete = (t) => {
		n.disconnect(), e(t.renderedBuffer);
	}, n.connect(i.destination), i.startRendering();
}), Sc = (e) => (t, n) => {
	e.set(t, n);
}, Cc = (e) => (t, n) => e.set(t, n), wc = (e, t, n, r, i, a, o, s) => (c, l) => n(c).render(c, l).then(() => Promise.all(Array.from(r(l)).map((e) => n(e).render(e, l)))).then(() => i(l)).then((n) => (typeof n.copyFromChannel == "function" ? t(a, () => a(n)) || s(n) : (o(n), ki(n)), e.add(n), n)), Tc = {
	channelCount: 2,
	channelCountMode: "explicit",
	channelInterpretation: "speakers",
	pan: 0
}, Ec = (e, t, n, r, i, a) => class extends e {
	constructor(e, o) {
		let s = i(e), c = n(s, {
			...Tc,
			...o
		}), l = a(s), u = l ? r() : null;
		super(e, !1, c, u), this._pan = t(this, l, c.pan);
	}
	get pan() {
		return this._pan;
	}
}, Dc = (e, t, n, r, i) => () => {
	let a = /* @__PURE__ */ new WeakMap(), o = async (o, s) => {
		let c = n(o), l = Ti(c, s);
		return l || (c = t(s, {
			channelCount: c.channelCount,
			channelCountMode: c.channelCountMode,
			channelInterpretation: c.channelInterpretation,
			pan: c.pan.value
		})), a.set(s, c), l ? await e(s, o.pan, c.pan) : await r(s, o.pan, c.pan), ia(c) ? await i(o, s, c.inputs[0]) : await i(o, s, c), c;
	};
	return { render(e, t) {
		let n = a.get(t);
		return n === void 0 ? o(e, t) : Promise.resolve(n);
	} };
}, Oc = (e) => () => {
	if (e === null) return !1;
	try {
		new e({
			length: 1,
			sampleRate: 44100
		});
	} catch {
		return !1;
	}
	return !0;
}, kc = (e, t) => async () => {
	if (e === null) return !0;
	if (t === null) return !1;
	let n = new Blob(["class A extends AudioWorkletProcessor{process(i){this.port.postMessage(i,[i[0][0].buffer])}}registerProcessor(\"a\",A)"], { type: "application/javascript; charset=utf-8" }), r = new t(1, 128, 44100), i = URL.createObjectURL(n), a = !1, o = !1;
	try {
		await r.audioWorklet.addModule(i);
		let t = new e(r, "a", { numberOfOutputs: 0 }), n = r.createOscillator();
		t.port.onmessage = () => a = !0, t.onprocessorerror = () => o = !0, n.connect(t), n.start(0), await r.startRendering(), await new Promise((e) => setTimeout(e));
	} catch {} finally {
		URL.revokeObjectURL(i);
	}
	return a && !o;
}, Ac = (e, t) => () => {
	if (t === null) return Promise.resolve(!1);
	let n = new t(1, 1, 44100), r = e(n, {
		channelCount: 1,
		channelCountMode: "explicit",
		channelInterpretation: "discrete",
		gain: 0
	});
	return new Promise((e) => {
		n.oncomplete = () => {
			r.disconnect(), e(n.currentTime !== 0);
		}, n.startRendering();
	});
}, jc = () => new DOMException("", "UnknownError"), Mc = {
	channelCount: 2,
	channelCountMode: "max",
	channelInterpretation: "speakers",
	curve: null,
	oversample: "none"
}, Nc = (e, t, n, r, i, a, o) => class extends e {
	constructor(e, t) {
		let s = i(e), c = n(s, {
			...Mc,
			...t
		}), l = a(s) ? r() : null;
		super(e, !0, c, l), this._isCurveNullified = !1, this._nativeWaveShaperNode = c, o(this, 1);
	}
	get curve() {
		return this._isCurveNullified ? null : this._nativeWaveShaperNode.curve;
	}
	set curve(e) {
		if (e === null) this._isCurveNullified = !0, this._nativeWaveShaperNode.curve = new Float32Array([0, 0]);
		else {
			if (e.length < 2) throw t();
			this._isCurveNullified = !1, this._nativeWaveShaperNode.curve = e;
		}
	}
	get oversample() {
		return this._nativeWaveShaperNode.oversample;
	}
	set oversample(e) {
		this._nativeWaveShaperNode.oversample = e;
	}
}, Pc = (e, t, n) => () => {
	let r = /* @__PURE__ */ new WeakMap(), i = async (i, a) => {
		let o = t(i);
		return Ti(o, a) || (o = e(a, {
			channelCount: o.channelCount,
			channelCountMode: o.channelCountMode,
			channelInterpretation: o.channelInterpretation,
			curve: o.curve,
			oversample: o.oversample
		})), r.set(a, o), ia(o) ? await n(i, a, o.inputs[0]) : await n(i, a, o), o;
	};
	return { render(e, t) {
		let n = r.get(t);
		return n === void 0 ? i(e, t) : Promise.resolve(n);
	} };
}, Fc = () => typeof window > "u" ? null : window, Ic = (e, t) => (n) => {
	n.copyFromChannel = (r, i, a = 0) => {
		let o = e(a), s = e(i);
		if (s >= n.numberOfChannels) throw t();
		let c = n.length, l = n.getChannelData(s), u = r.length;
		for (let e = o < 0 ? -o : 0; e + o < c && e < u; e += 1) r[e] = l[e + o];
	}, n.copyToChannel = (r, i, a = 0) => {
		let o = e(a), s = e(i);
		if (s >= n.numberOfChannels) throw t();
		let c = n.length, l = n.getChannelData(s), u = r.length;
		for (let e = o < 0 ? -o : 0; e + o < c && e < u; e += 1) l[e + o] = r[e];
	};
}, Lc = (e) => (t) => {
	t.copyFromChannel = ((n) => (r, i, a = 0) => {
		let o = e(a), s = e(i);
		if (o < t.length) return n.call(t, r, s, o);
	})(t.copyFromChannel), t.copyToChannel = ((n) => (r, i, a = 0) => {
		let o = e(a), s = e(i);
		if (o < t.length) return n.call(t, r, s, o);
	})(t.copyToChannel);
}, Rc = (e) => (t, n) => {
	let r = n.createBuffer(1, 1, 44100);
	t.buffer === null && (t.buffer = r), e(t, "buffer", (e) => () => {
		let n = e.call(t);
		return n === r ? null : n;
	}, (e) => (n) => e.call(t, n === null ? r : n));
}, zc = (e, t) => (n, r) => {
	r.channelCount = 1, r.channelCountMode = "explicit", Object.defineProperty(r, "channelCount", {
		get: () => 1,
		set: () => {
			throw e();
		}
	}), Object.defineProperty(r, "channelCountMode", {
		get: () => "explicit",
		set: () => {
			throw e();
		}
	});
	let i = n.createBufferSource();
	t(r, () => {
		let e = r.numberOfInputs;
		for (let t = 0; t < e; t += 1) i.connect(r, 0, t);
	}, () => i.disconnect(r));
}, Bc = (e, t, n) => e.copyFromChannel === void 0 ? e.getChannelData(n)[0] : (e.copyFromChannel(t, n), t[0]), Vc = (e) => {
	if (e === null) return !1;
	let t = e.length;
	return t % 2 == 0 ? e[t / 2 - 1] + e[t / 2] !== 0 : e[Math.floor(t / 2)] !== 0;
}, Hc = (e, t, n, r) => {
	let i = e;
	for (; !i.hasOwnProperty(t);) i = Object.getPrototypeOf(i);
	let { get: a, set: o } = Object.getOwnPropertyDescriptor(i, t);
	Object.defineProperty(e, t, {
		get: n(a),
		set: r(o)
	});
}, Uc = (e) => ({
	...e,
	outputChannelCount: e.outputChannelCount === void 0 ? e.numberOfInputs === 1 && e.numberOfOutputs === 1 ? [e.channelCount] : Array.from({ length: e.numberOfOutputs }, () => 1) : e.outputChannelCount
}), Wc = (e) => ({
	...e,
	channelCount: e.numberOfOutputs
}), Gc = (e) => {
	let { imag: t, real: n } = e;
	return t === void 0 ? n === void 0 ? {
		...e,
		imag: [0, 0],
		real: [0, 0]
	} : {
		...e,
		imag: Array.from(n, () => 0),
		real: n
	} : n === void 0 ? {
		...e,
		imag: t,
		real: Array.from(t, () => 0)
	} : {
		...e,
		imag: t,
		real: n
	};
}, Kc = (e, t, n) => {
	try {
		e.setValueAtTime(t, n);
	} catch (r) {
		if (r.code !== 9) throw r;
		Kc(e, t, n + 1e-7);
	}
}, qc = (e) => {
	let t = e.createBufferSource();
	t.start();
	try {
		t.start();
	} catch {
		return !0;
	}
	return !1;
}, Jc = (e) => {
	let t = e.createBufferSource();
	t.buffer = e.createBuffer(1, 1, 44100);
	try {
		t.start(0, 1);
	} catch {
		return !1;
	}
	return !0;
}, Yc = (e) => {
	let t = e.createBufferSource();
	t.start();
	try {
		t.stop();
	} catch {
		return !1;
	}
	return !0;
}, Xc = (e) => {
	let t = e.createOscillator();
	try {
		t.start(-1);
	} catch (e) {
		return e instanceof RangeError;
	}
	return !1;
}, Zc = (e) => {
	let t = e.createBuffer(1, 1, 44100), n = e.createBufferSource();
	n.buffer = t, n.start(), n.stop();
	try {
		return n.stop(), !0;
	} catch {
		return !1;
	}
}, Qc = (e) => {
	let t = e.createOscillator();
	try {
		t.stop(-1);
	} catch (e) {
		return e instanceof RangeError;
	}
	return !1;
}, $c = (e) => {
	let { port1: t, port2: n } = new MessageChannel();
	try {
		t.postMessage(e);
	} finally {
		t.close(), n.close();
	}
}, el = (e) => {
	e.start = ((t) => (n = 0, r = 0, i) => {
		let a = e.buffer, o = a === null ? r : Math.min(a.duration, r);
		a !== null && o > a.duration - .5 / e.context.sampleRate ? t.call(e, n, 0, 0) : t.call(e, n, o, i);
	})(e.start);
}, tl = (e, t) => {
	let n = t.createGain();
	e.connect(n);
	let r = ((t) => () => {
		t.call(e, n), e.removeEventListener("ended", r);
	})(e.disconnect);
	e.addEventListener("ended", r), Is(e, n), e.stop = ((t) => {
		let r = !1;
		return (i = 0) => {
			if (r) try {
				t.call(e, i);
			} catch {
				n.gain.setValueAtTime(0, i);
			}
			else t.call(e, i), r = !0;
		};
	})(e.stop);
}, nl = (e, t) => (n) => {
	let r = { value: e };
	return Object.defineProperties(n, {
		currentTarget: r,
		target: r
	}), typeof t == "function" ? t.call(e, n) : t.handleEvent.call(e, n);
}, rl = Gr(ta), il = bi(ta), al = mo(fi), ol = /* @__PURE__ */ new WeakMap(), sl = No(ol), cl = Ha(/* @__PURE__ */ new Map(), /* @__PURE__ */ new WeakMap()), ll = Fc(), ul = hs(cl, Oi), dl = Mo(Wi), fl = yc(Wi, dl, fa), pl = Ei(ul, B, fl), U = Lo($r), ml = Zs(ll), W = ns(ml), hl = /* @__PURE__ */ new WeakMap(), gl = To(nl), _l = xs(ll), vl = Qo(_l), yl = $o(ll), bl = es(ll), xl = Cs(ll), G = Ea(Kr(Yr), yi(rl, il, aa, al, ua, Wi, sl, mi, B, ta, Pi, fa, pa), cl, qo(ti, ua, Wi, B, da, Pi), Oi, Bo, sc, lo(aa, ti, Wi, B, da, U, Pi, W), _o(hl, Wi, di), gl, U, vl, yl, bl, W, xl), Sl = wi(G, pl, Oi, ul, U, W), Cl = /* @__PURE__ */ new WeakSet(), wl = gs(ll), Tl = to(/* @__PURE__ */ new Uint32Array(1)), El = Ic(Tl, Oi), Dl = Lc(Tl), Ol = ji(Cl, cl, sc, wl, ml, Oc(wl), El, Dl), kl = xi(Vs), Al = bc(dl, Gi, fa), jl = Ya(Al), Ml = bs(kl, cl, qc, Jc, Yc, Xc, Zc, Qc, el, Rc(Hc), tl), Nl = vc(Po(Gi), Al), Pl = Li(jl, Ml, B, Nl, fl), Fl = Da(qr(Zr), hl, Qr, Oa, Ur.createCancelAndHoldAutomationEvent, Ur.createCancelScheduledValuesAutomationEvent, Ur.createExponentialRampToValueAutomationEvent, Ur.createLinearRampToValueAutomationEvent, Ur.createSetTargetAutomationEvent, Ur.createSetValueAutomationEvent, Ur.createSetValueCurveAutomationEvent, _l, Kc), Il = Ii(G, Pl, Fl, Io, Ml, U, W, nl), Ll = Xi(G, Zi, Oi, Io, Ss(Vs, Hc), U, W, fl), Rl = Va(jl, js, B, Nl, fl), zl = Cc(ol), Bl = Ba(G, Fl, Rl, Bo, js, U, W, zl), Vl = ds(ta, yl), Hl = Ms(_l, zc(Io, Vl)), Ul = Wa(G, Ga(Hl, B, fl), Hl, U, W), Wl = qa(G, Ja(Ps, B, fl), Ps, U, W, Wc), Gl = Fs(kl, cl, Ls(kl, Ml, Vs, Vl), Xc, Qc), Kl = $a(G, Fl, eo(jl, Gl, B, Nl, fl), Gl, U, W, nl), ql = Rs(sc, Hc), Jl = ro(G, io(ql, B, fl), ql, U, W, zl), Yl = fo(G, Fl, po(jl, zs, B, Nl, fl), zs, U, W, zl), Xl = Bs(sc), Zl = xo(G, Fl, So(jl, Xl, B, Nl, fl), Xl, sc, U, W, zl), Ql = ko(G, Fl, Ao(jl, Vs, B, Nl, fl), Vs, U, W), $l = Ks(Bo, Io, nc, sc), eu = xc(cl, Vs, nc, Ac(Vs, ml)), tu = Ko(Ml, B, ml, fl, eu), nu = Uo(G, Hs($l), tu, U, W, zl), ru = Qi(Fl, Hl, Gl, nc, sc, Bc, W, Hc), iu = /* @__PURE__ */ new WeakMap(), au = ls(Ll, ru, gl, W, iu, nl), ou = Qs(kl, cl, Xc, Zc, Qc, tl), su = dc(G, Fl, ou, fc(jl, ou, B, Nl, fl), U, W, nl), cu = Za(Ml), lu = ac(cu, Io, oc(cu, Io, Vs, Vc, Vl), Vc, Vl, _l, Hc), uu = $s(ec(aa, Io, Hl, Vs, nc, lu, sc, ua, Bc, Vl)), du = mc(G, Fl, uu, hc(jl, Hl, Gl, Vs, uu, B, ml, Nl, fl, eu), U, W, zl), fu = _c(tc(Oi), U, /* @__PURE__ */ new WeakSet(), Gc), pu = rc(ic(Hl, Ps, Vs, lu, sc, Vl), sc), mu = Ec(G, Fl, pu, Dc(jl, pu, B, Nl, fl), U, W), hu = Nc(G, Io, lu, Pc(lu, B, fl), U, W, zl), gu = rs(ll), _u = Eo(ll), vu = /* @__PURE__ */ new WeakMap(), yu = Ro(vu, ml), bu = gu ? ui(cl, sc, wo(ll), _u, Do(Wr), U, yu, W, xl, /* @__PURE__ */ new WeakMap(), /* @__PURE__ */ new WeakMap(), kc(xl, ml), ll) : void 0, xu = ts(vl, W), Su = Ra(bu, Sl, Ol, Il, Bl, Ul, Wl, Kl, Jl, co(Cl, cl, oo, Co, /* @__PURE__ */ new WeakSet(), U, xu, Di, us, El, Dl), Yl, Zl, Ql, nu, au, su, du, fu, mu, hu), Cu = Yi(Su, Io, sc, jc, is(G, qs, U, W), os(G, Js, U, W), ss(G, Ys, U, W), cs(G, Xs(Io, W), U), _l), wu = zo(iu), Tu = Si(wu), Eu = Xa(Oi), Du = ho(wu), Ou = yo(Oi), ku = /* @__PURE__ */ new WeakMap(), Au = Ts(Io, As(Eu, Oi, Io, Hl, Ps, Gl, Vs, nc, sc, Ou, _u, jo(ku, di), Vl), Vs, sc, Vl), ju = La(jl, Eu, Ml, Hl, Ps, Gl, Vs, Du, Ou, _u, B, xl, ml, Nl, fl, eu), Mu = Fo(vu), Nu = Sc(ku), Pu = gu ? ja(Tu, G, Fl, ju, Au, Wi, Mu, U, W, xl, Uc, Nu, $c, nl) : void 0, Fu = lc(Su, cl, Io, ao(sc, ml), wc(Cl, cl, dl, wu, eu, Di, El, Dl)), Iu = Jo($r, vl), Lu = Yo(Xr, yl), Ru = Xo(Qr, bl), zu = Zo($r, W);
// node_modules/tone/build/esm/core/util/TypeCheck.js
function Bu(e) {
	return e === void 0;
}
function K(e) {
	return e !== void 0;
}
function Vu(e) {
	return typeof e == "function";
}
function Hu(e) {
	return typeof e == "number";
}
function Uu(e) {
	return Object.prototype.toString.call(e) === "[object Object]" && e.constructor === Object;
}
function Wu(e) {
	return typeof e == "boolean";
}
function Gu(e) {
	return Array.isArray(e);
}
function Ku(e) {
	return typeof e == "string";
}
function qu(e) {
	return Ku(e) && /^([a-g]{1}(?:b|#|x|bb)?)(-?[0-9]+)/i.test(e);
}
// node_modules/tone/build/esm/core/util/Debug.js
function q(e, t) {
	if (!e) throw Error(t);
}
function Ju(e, t, n = Infinity) {
	if (!(t <= e && e <= n)) throw RangeError(`Value must be within [${t}, ${n}], got: ${e}`);
}
function Yu(e) {
	!e.isOffline && e.state !== "running" && nd("The AudioContext is \"suspended\". Invoke Tone.start() from a user action to start the audio.");
}
var Xu = !1, Zu = !1;
function Qu(e) {
	Xu = e;
}
function $u(e) {
	Bu(e) && Xu && !Zu && (Zu = !0, nd("Events scheduled inside of scheduled callbacks should use the passed in scheduling time. See https://github.com/Tonejs/Tone.js/wiki/Accurate-Timing"));
}
var ed = console;
function td(...e) {
	ed.log(...e);
}
function nd(...e) {
	ed.warn(...e);
}
// node_modules/tone/build/esm/core/context/AudioContext.js
function rd(e) {
	return new Cu(e);
}
function id(e, t, n) {
	return new Fu(e, t, n);
}
var ad = typeof self == "object" ? self : null, od = ad && (ad.hasOwnProperty("AudioContext") || ad.hasOwnProperty("webkitAudioContext"));
function sd(e, t, n) {
	return q(K(Pu), "AudioWorkletNode only works in a secure context (https or localhost)"), new (e instanceof ad?.BaseAudioContext ? ad?.AudioWorkletNode : Pu)(e, t, n);
}
// node_modules/tslib/tslib.es6.mjs
function cd(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}
function J(e, t, n, r) {
	function i(e) {
		return e instanceof n ? e : new n(function(t) {
			t(e);
		});
	}
	return new (n ||= Promise)(function(n, a) {
		function o(e) {
			try {
				c(r.next(e));
			} catch (e) {
				a(e);
			}
		}
		function s(e) {
			try {
				c(r.throw(e));
			} catch (e) {
				a(e);
			}
		}
		function c(e) {
			e.done ? n(e.value) : i(e.value).then(o, s);
		}
		c((r = r.apply(e, t || [])).next());
	});
}
// node_modules/tone/build/esm/core/clock/Ticker.js
var ld = class {
	constructor(e, t, n, r) {
		this._callback = e, this._type = t, this._minimumUpdateInterval = Math.max(128 / (r || 44100), .001), this.updateInterval = n, this._createClock();
	}
	_createWorker() {
		let e = new Blob([`
			// the initial timeout time
			let timeoutTime =  ${(this._updateInterval * 1e3).toFixed(1)};
			// onmessage callback
			self.onmessage = function(msg){
				timeoutTime = parseInt(msg.data);
			};
			// the tick function which posts a message
			// and schedules a new tick
			function tick(){
				setTimeout(tick, timeoutTime);
				self.postMessage('tick');
			}
			// call tick initially
			tick();
			`], { type: "text/javascript" }), t = URL.createObjectURL(e), n = new Worker(t);
		n.onmessage = this._callback.bind(this), this._worker = n;
	}
	_createTimeout() {
		this._timeout = setTimeout(() => {
			this._createTimeout(), this._callback();
		}, this._updateInterval * 1e3);
	}
	_createClock() {
		if (this._type === "worker") try {
			this._createWorker();
		} catch {
			this._type = "timeout", this._createClock();
		}
		else this._type === "timeout" && this._createTimeout();
	}
	_disposeClock() {
		this._timeout && clearTimeout(this._timeout), this._worker && (this._worker.terminate(), this._worker.onmessage = null);
	}
	get updateInterval() {
		return this._updateInterval;
	}
	set updateInterval(e) {
		var t;
		this._updateInterval = Math.max(e, this._minimumUpdateInterval), this._type === "worker" && ((t = this._worker) == null || t.postMessage(this._updateInterval * 1e3));
	}
	get type() {
		return this._type;
	}
	set type(e) {
		this._disposeClock(), this._type = e, this._createClock();
	}
	dispose() {
		this._disposeClock();
	}
};
// node_modules/tone/build/esm/core/util/AdvancedTypeCheck.js
function ud(e) {
	return Ru(e);
}
function dd(e) {
	return Lu(e);
}
function fd(e) {
	return zu(e);
}
function pd(e) {
	return Iu(e);
}
function md(e) {
	return e instanceof Ol;
}
// node_modules/tone/build/esm/core/util/Defaults.js
function hd(e, t) {
	return e === "value" || ud(t) || dd(t) || md(t);
}
function gd(e, ...t) {
	if (!t.length) return e;
	let n = t.shift();
	if (Uu(e) && Uu(n)) for (let t in n) hd(t, n[t]) ? e[t] = n[t] : Uu(n[t]) ? (e[t] || Object.assign(e, { [t]: {} }), gd(e[t], n[t])) : Object.assign(e, { [t]: n[t] });
	return gd(e, ...t);
}
function _d(e, t) {
	return e.length === t.length && e.every((e, n) => t[n] === e);
}
function Y(e, t, n = [], r) {
	let i = {}, a = Array.from(t);
	if (Uu(a[0]) && r && !Reflect.has(a[0], r) && (Object.keys(a[0]).some((t) => Reflect.has(e, t)) || (gd(i, { [r]: a[0] }), n.splice(n.indexOf(r), 1), a.shift())), a.length === 1 && Uu(a[0])) gd(i, a[0]);
	else for (let e = 0; e < n.length; e++) K(a[e]) && (i[n[e]] = a[e]);
	return gd(e, i);
}
function vd(e) {
	return e.constructor.getDefaults();
}
function yd(e, t) {
	return Bu(e) ? t : e;
}
function bd(e, t) {
	return t.forEach((t) => {
		Reflect.has(e, t) && delete e[t];
	}), e;
}
// node_modules/tone/build/esm/core/Tone.js
var xd = class {
	constructor() {
		this.debug = !1, this._wasDisposed = !1;
	}
	static getDefaults() {
		return {};
	}
	log(...e) {
		(this.debug || ad && this.toString() === ad.TONE_DEBUG_CLASS) && td(this, ...e);
	}
	dispose() {
		return this._wasDisposed = !0, this;
	}
	get disposed() {
		return this._wasDisposed;
	}
	toString() {
		return this.name;
	}
};
xd.version = Mr;
// node_modules/tone/build/esm/core/util/Math.js
var Sd = 1e-6;
function Cd(e, t) {
	return e > t + Sd;
}
function wd(e, t) {
	return Cd(e, t) || Ed(e, t);
}
function Td(e, t) {
	return e + Sd < t;
}
function Ed(e, t) {
	return Math.abs(e - t) < Sd;
}
function Dd(e, t, n) {
	return Math.max(Math.min(e, n), t);
}
// node_modules/tone/build/esm/core/util/Timeline.js
var Od = class e extends xd {
	constructor() {
		super(), this.name = "Timeline", this._timeline = [];
		let t = Y(e.getDefaults(), arguments, ["memory"]);
		this.memory = t.memory, this.increasing = t.increasing;
	}
	static getDefaults() {
		return {
			memory: Infinity,
			increasing: !1
		};
	}
	get length() {
		return this._timeline.length;
	}
	add(e) {
		if (q(Reflect.has(e, "time"), "Timeline: events must have a time attribute"), e.time = e.time.valueOf(), this.increasing && this.length) {
			let t = this._timeline[this.length - 1];
			q(wd(e.time, t.time), "The time must be greater than or equal to the last scheduled time"), this._timeline.push(e);
		} else {
			let t = this._search(e.time);
			this._timeline.splice(t + 1, 0, e);
		}
		if (this.length > this.memory) {
			let e = this.length - this.memory;
			this._timeline.splice(0, e);
		}
		return this;
	}
	remove(e) {
		let t = this._timeline.indexOf(e);
		return t !== -1 && this._timeline.splice(t, 1), this;
	}
	get(e, t = "time") {
		let n = this._search(e, t);
		return n === -1 ? null : this._timeline[n];
	}
	peek() {
		return this._timeline[0];
	}
	shift() {
		return this._timeline.shift();
	}
	getAfter(e, t = "time") {
		let n = this._search(e, t);
		return n + 1 < this._timeline.length ? this._timeline[n + 1] : null;
	}
	getBefore(e) {
		let t = this._timeline.length;
		if (t > 0 && this._timeline[t - 1].time < e) return this._timeline[t - 1];
		let n = this._search(e);
		return n - 1 >= 0 ? this._timeline[n - 1] : null;
	}
	cancel(e) {
		if (this._timeline.length > 1) {
			let t = this._search(e);
			if (t >= 0) {
				if (Ed(this._timeline[t].time, e)) {
					for (let n = t; n >= 0 && Ed(this._timeline[n].time, e); n--) t = n;
					this._timeline = this._timeline.slice(0, t);
				} else this._timeline = this._timeline.slice(0, t + 1);
			} else this._timeline = [];
		} else this._timeline.length === 1 && wd(this._timeline[0].time, e) && (this._timeline = []);
		return this;
	}
	cancelBefore(e) {
		let t = this._search(e);
		return t >= 0 && (this._timeline = this._timeline.slice(t + 1)), this;
	}
	previousEvent(e) {
		let t = this._timeline.indexOf(e);
		return t > 0 ? this._timeline[t - 1] : null;
	}
	_search(e, t = "time") {
		if (this._timeline.length === 0) return -1;
		let n = 0, r = this._timeline.length, i = r;
		if (r > 0 && this._timeline[r - 1][t] <= e) return r - 1;
		for (; n < i;) {
			let r = Math.floor(n + (i - n) / 2), a = this._timeline[r], o = this._timeline[r + 1];
			if (Ed(a[t], e)) {
				for (let n = r; n < this._timeline.length; n++) {
					let i = this._timeline[n];
					if (Ed(i[t], e)) r = n;
					else break;
				}
				return r;
			}
			if (Td(a[t], e) && Cd(o[t], e)) return r;
			Cd(a[t], e) ? i = r : n = r + 1;
		}
		return -1;
	}
	_iterate(e, t = 0, n = this._timeline.length - 1) {
		this._timeline.slice(t, n + 1).forEach(e);
	}
	forEach(e) {
		return this._iterate(e), this;
	}
	forEachBefore(e, t) {
		let n = this._search(e);
		return n !== -1 && this._iterate(t, 0, n), this;
	}
	forEachAfter(e, t) {
		let n = this._search(e);
		return this._iterate(t, n + 1), this;
	}
	forEachBetween(e, t, n) {
		let r = this._search(e), i = this._search(t);
		return r !== -1 && i !== -1 ? (this._timeline[r].time !== e && (r += 1), this._timeline[i].time === t && --i, this._iterate(n, r, i)) : r === -1 && this._iterate(n, 0, i), this;
	}
	forEachFrom(e, t) {
		let n = this._search(e);
		for (; n >= 0 && this._timeline[n].time >= e;) n--;
		return this._iterate(t, n + 1), this;
	}
	forEachAtTime(e, t) {
		let n = this._search(e);
		if (n !== -1 && Ed(this._timeline[n].time, e)) {
			let r = n;
			for (let t = n; t >= 0 && Ed(this._timeline[t].time, e); t--) r = t;
			this._iterate((e) => {
				t(e);
			}, r, n);
		}
		return this;
	}
	dispose() {
		return super.dispose(), this._timeline = [], this;
	}
}, kd = [];
function Ad(e) {
	kd.push(e);
}
function jd(e) {
	kd.forEach((t) => t(e));
}
var Md = [];
function Nd(e) {
	Md.push(e);
}
function Pd(e) {
	Md.forEach((t) => t(e));
}
// node_modules/tone/build/esm/core/util/Emitter.js
var Fd = class e extends xd {
	constructor() {
		super(...arguments), this.name = "Emitter";
	}
	on(e, t) {
		return e.split(/\W+/).forEach((e) => {
			Bu(this._events) && (this._events = {}), this._events.hasOwnProperty(e) || (this._events[e] = []), this._events[e].push(t);
		}), this;
	}
	once(e, t) {
		let n = (...r) => {
			t(...r), this.off(e, n);
		};
		return this.on(e, n), this;
	}
	off(e, t) {
		return e.split(/\W+/).forEach((e) => {
			if (Bu(this._events) && (this._events = {}), this._events.hasOwnProperty(e)) {
				if (Bu(t)) this._events[e] = [];
				else {
					let n = this._events[e];
					for (let e = n.length - 1; e >= 0; e--) n[e] === t && n.splice(e, 1);
				}
			}
		}), this;
	}
	emit(e, ...t) {
		if (this._events && this._events.hasOwnProperty(e)) {
			let n = this._events[e].slice(0);
			for (let e = 0, r = n.length; e < r; e++) n[e].apply(this, t);
		}
		return this;
	}
	static mixin(t) {
		[
			"on",
			"once",
			"off",
			"emit"
		].forEach((n) => {
			let r = Object.getOwnPropertyDescriptor(e.prototype, n);
			Object.defineProperty(t.prototype, n, r);
		});
	}
	dispose() {
		return super.dispose(), this._events = void 0, this;
	}
}, Id = class extends Fd {
	constructor() {
		super(...arguments), this.isOffline = !1;
	}
	toJSON() {
		return {};
	}
}, Ld = class e extends Id {
	constructor() {
		super(), this.name = "Context", this._constants = /* @__PURE__ */ new Map(), this._timeouts = new Od(), this._timeoutIds = 0, this._initialized = !1, this._closeStarted = !1, this.isOffline = !1, this._workletPromise = null;
		let t = Y(e.getDefaults(), arguments, ["context"]);
		t.context ? (this._context = t.context, this._latencyHint = arguments[0]?.latencyHint || "") : (this._context = rd({ latencyHint: t.latencyHint }), this._latencyHint = t.latencyHint), this._ticker = new ld(this.emit.bind(this, "tick"), t.clockSource, t.updateInterval, this._context.sampleRate), this.on("tick", this._timeoutLoop.bind(this)), this._context.onstatechange = () => {
			this.emit("statechange", this.state);
		}, this[arguments[0]?.hasOwnProperty("updateInterval") ? "_lookAhead" : "lookAhead"] = t.lookAhead;
	}
	static getDefaults() {
		return {
			clockSource: "worker",
			latencyHint: "interactive",
			lookAhead: .1,
			updateInterval: .05
		};
	}
	initialize() {
		return this._initialized ||= (jd(this), !0), this;
	}
	createAnalyser() {
		return this._context.createAnalyser();
	}
	createOscillator() {
		return this._context.createOscillator();
	}
	createBufferSource() {
		return this._context.createBufferSource();
	}
	createBiquadFilter() {
		return this._context.createBiquadFilter();
	}
	createBuffer(e, t, n) {
		return this._context.createBuffer(e, t, n);
	}
	createChannelMerger(e) {
		return this._context.createChannelMerger(e);
	}
	createChannelSplitter(e) {
		return this._context.createChannelSplitter(e);
	}
	createConstantSource() {
		return this._context.createConstantSource();
	}
	createConvolver() {
		return this._context.createConvolver();
	}
	createDelay(e) {
		return this._context.createDelay(e);
	}
	createDynamicsCompressor() {
		return this._context.createDynamicsCompressor();
	}
	createGain() {
		return this._context.createGain();
	}
	createIIRFilter(e, t) {
		return this._context.createIIRFilter(e, t);
	}
	createPanner() {
		return this._context.createPanner();
	}
	createPeriodicWave(e, t, n) {
		return this._context.createPeriodicWave(e, t, n);
	}
	createStereoPanner() {
		return this._context.createStereoPanner();
	}
	createWaveShaper() {
		return this._context.createWaveShaper();
	}
	createMediaStreamSource(e) {
		return q(pd(this._context), "Not available if OfflineAudioContext"), this._context.createMediaStreamSource(e);
	}
	createMediaElementSource(e) {
		return q(pd(this._context), "Not available if OfflineAudioContext"), this._context.createMediaElementSource(e);
	}
	createMediaStreamDestination() {
		return q(pd(this._context), "Not available if OfflineAudioContext"), this._context.createMediaStreamDestination();
	}
	decodeAudioData(e) {
		return this._context.decodeAudioData(e);
	}
	get currentTime() {
		return this._context.currentTime;
	}
	get state() {
		return this._context.state;
	}
	get sampleRate() {
		return this._context.sampleRate;
	}
	get listener() {
		return this.initialize(), this._listener;
	}
	set listener(e) {
		q(!this._initialized, "The listener cannot be set after initialization."), this._listener = e;
	}
	get transport() {
		return this.initialize(), this._transport;
	}
	set transport(e) {
		q(!this._initialized, "The transport cannot be set after initialization."), this._transport = e;
	}
	get draw() {
		return this.initialize(), this._draw;
	}
	set draw(e) {
		q(!this._initialized, "Draw cannot be set after initialization."), this._draw = e;
	}
	get destination() {
		return this.initialize(), this._destination;
	}
	set destination(e) {
		q(!this._initialized, "The destination cannot be set after initialization."), this._destination = e;
	}
	createAudioWorkletNode(e, t) {
		return sd(this.rawContext, e, t);
	}
	addAudioWorkletModule(e) {
		return J(this, void 0, void 0, function* () {
			q(K(this.rawContext.audioWorklet), "AudioWorkletNode is only available in a secure context (https or localhost)"), this._workletPromise ||= this.rawContext.audioWorklet.addModule(e), yield this._workletPromise;
		});
	}
	workletsAreReady() {
		return J(this, void 0, void 0, function* () {
			(yield this._workletPromise) ? this._workletPromise : Promise.resolve();
		});
	}
	get updateInterval() {
		return this._ticker.updateInterval;
	}
	set updateInterval(e) {
		this._ticker.updateInterval = e;
	}
	get clockSource() {
		return this._ticker.type;
	}
	set clockSource(e) {
		this._ticker.type = e;
	}
	get lookAhead() {
		return this._lookAhead;
	}
	set lookAhead(e) {
		this._lookAhead = e, this.updateInterval = e ? e / 2 : .01;
	}
	get latencyHint() {
		return this._latencyHint;
	}
	get rawContext() {
		return this._context;
	}
	now() {
		return this._context.currentTime + this._lookAhead;
	}
	immediate() {
		return this._context.currentTime;
	}
	resume() {
		return pd(this._context) ? this._context.resume() : Promise.resolve();
	}
	close() {
		return J(this, void 0, void 0, function* () {
			pd(this._context) && this.state !== "closed" && !this._closeStarted && (this._closeStarted = !0, yield this._context.close()), this._initialized && Pd(this);
		});
	}
	getConstant(e) {
		if (this._constants.has(e)) return this._constants.get(e);
		{
			let t = this._context.createBuffer(1, 128, this._context.sampleRate), n = t.getChannelData(0);
			for (let t = 0; t < n.length; t++) n[t] = e;
			let r = this._context.createBufferSource();
			return r.channelCount = 1, r.channelCountMode = "explicit", r.buffer = t, r.loop = !0, r.start(0), this._constants.set(e, r), r;
		}
	}
	dispose() {
		return super.dispose(), this._ticker.dispose(), this._timeouts.dispose(), Object.keys(this._constants).map((e) => this._constants[e].disconnect()), this.close(), this;
	}
	_timeoutLoop() {
		let e = this.now();
		this._timeouts.forEachBefore(e, (e) => {
			e.callback(), this._timeouts.remove(e);
		});
	}
	setTimeout(e, t) {
		this._timeoutIds++;
		let n = this.now();
		return this._timeouts.add({
			callback: e,
			id: this._timeoutIds,
			time: n + t
		}), this._timeoutIds;
	}
	clearTimeout(e) {
		return this._timeouts.forEach((t) => {
			t.id === e && this._timeouts.remove(t);
		}), this;
	}
	clearInterval(e) {
		return this.clearTimeout(e);
	}
	setInterval(e, t) {
		let n = ++this._timeoutIds, r = () => {
			let i = this.now();
			this._timeouts.add({
				callback: () => {
					e(), r();
				},
				id: n,
				time: i + t
			});
		};
		return r(), n;
	}
}, Rd = class extends Id {
	constructor() {
		super(...arguments), this.lookAhead = 0, this.latencyHint = 0, this.isOffline = !1;
	}
	createAnalyser() {
		return {};
	}
	createOscillator() {
		return {};
	}
	createBufferSource() {
		return {};
	}
	createBiquadFilter() {
		return {};
	}
	createBuffer(e, t, n) {
		return {};
	}
	createChannelMerger(e) {
		return {};
	}
	createChannelSplitter(e) {
		return {};
	}
	createConstantSource() {
		return {};
	}
	createConvolver() {
		return {};
	}
	createDelay(e) {
		return {};
	}
	createDynamicsCompressor() {
		return {};
	}
	createGain() {
		return {};
	}
	createIIRFilter(e, t) {
		return {};
	}
	createPanner() {
		return {};
	}
	createPeriodicWave(e, t, n) {
		return {};
	}
	createStereoPanner() {
		return {};
	}
	createWaveShaper() {
		return {};
	}
	createMediaStreamSource(e) {
		return {};
	}
	createMediaElementSource(e) {
		return {};
	}
	createMediaStreamDestination() {
		return {};
	}
	decodeAudioData(e) {
		return Promise.resolve({});
	}
	createAudioWorkletNode(e, t) {
		return {};
	}
	get rawContext() {
		return {};
	}
	addAudioWorkletModule(e) {
		return J(this, void 0, void 0, function* () {
			return Promise.resolve();
		});
	}
	resume() {
		return Promise.resolve();
	}
	setTimeout(e, t) {
		return 0;
	}
	clearTimeout(e) {
		return this;
	}
	setInterval(e, t) {
		return 0;
	}
	clearInterval(e) {
		return this;
	}
	getConstant(e) {
		return {};
	}
	get currentTime() {
		return 0;
	}
	get state() {
		return {};
	}
	get sampleRate() {
		return 0;
	}
	get listener() {
		return {};
	}
	get transport() {
		return {};
	}
	get draw() {
		return {};
	}
	set draw(e) {}
	get destination() {
		return {};
	}
	set destination(e) {}
	now() {
		return 0;
	}
	immediate() {
		return 0;
	}
};
// node_modules/tone/build/esm/core/util/Interface.js
function X(e, t) {
	Gu(t) ? t.forEach((t) => X(e, t)) : Object.defineProperty(e, t, {
		enumerable: !0,
		writable: !1
	});
}
function zd(e, t) {
	Gu(t) ? t.forEach((t) => zd(e, t)) : Object.defineProperty(e, t, { writable: !0 });
}
var Z = () => {}, Bd = class e extends xd {
	constructor() {
		super(), this.name = "ToneAudioBuffer", this.onload = Z;
		let t = Y(e.getDefaults(), arguments, [
			"url",
			"onload",
			"onerror"
		]);
		this.reverse = t.reverse, this.onload = t.onload, Ku(t.url) ? this.load(t.url).catch(t.onerror) : t.url && this.set(t.url);
	}
	static getDefaults() {
		return {
			onerror: Z,
			onload: Z,
			reverse: !1
		};
	}
	get sampleRate() {
		return this._buffer ? this._buffer.sampleRate : Wd().sampleRate;
	}
	set(t) {
		return t instanceof e ? t.loaded ? this._buffer = t.get() : t.onload = () => {
			this.set(t), this.onload(this);
		} : this._buffer = t, this._reversed && this._reverse(), this;
	}
	get() {
		return this._buffer;
	}
	load(t) {
		return J(this, void 0, void 0, function* () {
			let n = e.load(t).then((e) => {
				this.set(e), this.onload(this);
			});
			e.downloads.push(n);
			try {
				yield n;
			} finally {
				let t = e.downloads.indexOf(n);
				e.downloads.splice(t, 1);
			}
			return this;
		});
	}
	dispose() {
		return super.dispose(), this._buffer = void 0, this;
	}
	fromArray(e) {
		let t = Gu(e) && e[0].length > 0, n = t ? e.length : 1, r = t ? e[0].length : e.length, i = Wd(), a = i.createBuffer(n, r, i.sampleRate), o = !t && n === 1 ? [e] : e;
		for (let e = 0; e < n; e++) a.copyToChannel(o[e], e);
		return this._buffer = a, this;
	}
	toMono(e) {
		if (Hu(e)) this.fromArray(this.toArray(e));
		else {
			let e = new Float32Array(this.length), t = this.numberOfChannels;
			for (let n = 0; n < t; n++) {
				let t = this.toArray(n);
				for (let n = 0; n < t.length; n++) e[n] += t[n];
			}
			e = e.map((e) => e / t), this.fromArray(e);
		}
		return this;
	}
	toArray(e) {
		if (Hu(e)) return this.getChannelData(e);
		if (this.numberOfChannels === 1) return this.toArray(0);
		{
			let e = [];
			for (let t = 0; t < this.numberOfChannels; t++) e[t] = this.getChannelData(t);
			return e;
		}
	}
	getChannelData(e) {
		return this._buffer ? this._buffer.getChannelData(e) : /* @__PURE__ */ new Float32Array();
	}
	slice(t, n = this.duration) {
		q(this.loaded, "Buffer is not loaded");
		let r = Math.floor(t * this.sampleRate), i = Math.floor(n * this.sampleRate);
		q(r < i, "The start time must be less than the end time");
		let a = i - r, o = Wd().createBuffer(this.numberOfChannels, a, this.sampleRate);
		for (let e = 0; e < this.numberOfChannels; e++) o.copyToChannel(this.getChannelData(e).subarray(r, i), e);
		return new e(o);
	}
	_reverse() {
		if (this.loaded) for (let e = 0; e < this.numberOfChannels; e++) this.getChannelData(e).reverse();
		return this;
	}
	get loaded() {
		return this.length > 0;
	}
	get duration() {
		return this._buffer ? this._buffer.duration : 0;
	}
	get length() {
		return this._buffer ? this._buffer.length : 0;
	}
	get numberOfChannels() {
		return this._buffer ? this._buffer.numberOfChannels : 0;
	}
	get reverse() {
		return this._reversed;
	}
	set reverse(e) {
		this._reversed !== e && (this._reversed = e, this._reverse());
	}
	static fromArray(t) {
		return new e().fromArray(t);
	}
	static fromUrl(t) {
		return J(this, void 0, void 0, function* () {
			return yield new e().load(t);
		});
	}
	static load(t) {
		return J(this, void 0, void 0, function* () {
			let n = e.baseUrl === "" || e.baseUrl.endsWith("/") ? e.baseUrl : e.baseUrl + "/", r = yield fetch(n + t);
			if (!r.ok) throw Error(`could not load url: ${t}`);
			let i = yield r.arrayBuffer();
			return yield Wd().decodeAudioData(i);
		});
	}
	static supportsType(e) {
		let t = e.split("."), n = t[t.length - 1];
		return document.createElement("audio").canPlayType("audio/" + n) !== "";
	}
	static loaded() {
		return J(this, void 0, void 0, function* () {
			for (yield Promise.resolve(); e.downloads.length;) yield e.downloads[0];
		});
	}
};
Bd.baseUrl = "", Bd.downloads = [];
// node_modules/tone/build/esm/core/context/OfflineContext.js
var Vd = class extends Ld {
	constructor() {
		super({
			clockSource: "offline",
			context: fd(arguments[0]) ? arguments[0] : id(arguments[0], arguments[1] * arguments[2], arguments[2]),
			lookAhead: 0,
			updateInterval: fd(arguments[0]) ? 128 / arguments[0].sampleRate : 128 / arguments[2]
		}), this.name = "OfflineContext", this._currentTime = 0, this.isOffline = !0, this._duration = fd(arguments[0]) ? arguments[0].length / arguments[0].sampleRate : arguments[1];
	}
	now() {
		return this._currentTime;
	}
	get currentTime() {
		return this._currentTime;
	}
	_renderClock(e) {
		return J(this, void 0, void 0, function* () {
			let t = 0;
			for (; this._duration - this._currentTime >= 0;) {
				this.emit("tick"), this._currentTime += 128 / this.sampleRate, t++;
				let n = Math.floor(this.sampleRate / 128);
				e && t % n === 0 && (yield new Promise((e) => setTimeout(e, 1)));
			}
		});
	}
	render() {
		return J(this, arguments, void 0, function* (e = !0) {
			return yield this.workletsAreReady(), yield this._renderClock(e), new Bd(yield this._context.startRendering());
		});
	}
	close() {
		return Promise.resolve();
	}
}, Hd = new Rd(), Ud = Hd;
function Wd() {
	return Ud === Hd && od && Gd(new Ld()), Ud;
}
function Gd(e, t = !1) {
	t && Ud.dispose(), Ud = pd(e) ? new Ld(e) : fd(e) ? new Vd(e) : e;
}
function Kd() {
	return Ud.resume();
}
if (ad && !ad.TONE_SILENCE_LOGGING) {
	let e = ` * Tone.js v${Mr} * `;
	console.log(`%c${e}`, "background: #000; color: #fff");
}
// node_modules/tone/build/esm/core/type/Conversions.js
function qd(e) {
	return 10 ** (e / 20);
}
function Jd(e) {
	return Math.log(e) / Math.LN10 * 20;
}
function Yd(e) {
	return 2 ** (e / 12);
}
var Xd = 440;
function Zd() {
	return Xd;
}
function Qd(e) {
	Xd = e;
}
function $d(e) {
	return Math.round(ef(e));
}
function ef(e) {
	return 69 + 12 * Math.log2(e / Xd);
}
function tf(e) {
	return Xd * 2 ** ((e - 69) / 12);
}
// node_modules/tone/build/esm/core/type/TimeBase.js
var nf = class e extends xd {
	constructor(e, t, n) {
		super(), this.defaultUnits = "s", this._val = t, this._units = n, this.context = e, this._expressions = this._getExpressions();
	}
	_getExpressions() {
		return {
			hz: {
				method: (e) => this._frequencyToUnits(parseFloat(e)),
				regexp: /^(\d+(?:\.\d+)?)hz$/i
			},
			i: {
				method: (e) => this._ticksToUnits(parseInt(e, 10)),
				regexp: /^(\d+)i$/i
			},
			m: {
				method: (e) => this._beatsToUnits(parseInt(e, 10) * this._getTimeSignature()),
				regexp: /^(\d+)m$/i
			},
			n: {
				method: (e, t) => {
					let n = parseInt(e, 10), r = t === "." ? 1.5 : 1;
					return n === 1 ? this._beatsToUnits(this._getTimeSignature()) * r : this._beatsToUnits(4 / n) * r;
				},
				regexp: /^(\d+)n(\.?)$/i
			},
			number: {
				method: (e) => this._expressions[this.defaultUnits].method.call(this, e),
				regexp: /^(\d+(?:\.\d+)?)$/
			},
			s: {
				method: (e) => this._secondsToUnits(parseFloat(e)),
				regexp: /^(\d+(?:\.\d+)?)s$/
			},
			samples: {
				method: (e) => parseInt(e, 10) / this.context.sampleRate,
				regexp: /^(\d+)samples$/
			},
			t: {
				method: (e) => {
					let t = parseInt(e, 10);
					return this._beatsToUnits(8 / (Math.floor(t) * 3));
				},
				regexp: /^(\d+)t$/i
			},
			tr: {
				method: (e, t, n) => {
					let r = 0;
					return e && e !== "0" && (r += this._beatsToUnits(this._getTimeSignature() * parseFloat(e))), t && t !== "0" && (r += this._beatsToUnits(parseFloat(t))), n && n !== "0" && (r += this._beatsToUnits(parseFloat(n) / 4)), r;
				},
				regexp: /^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?):?(\d+(?:\.\d+)?)?$/
			}
		};
	}
	valueOf() {
		if (this._val instanceof e && this.fromType(this._val), Bu(this._val)) return this._noArg();
		if (Ku(this._val) && Bu(this._units)) {
			for (let e in this._expressions) if (this._expressions[e].regexp.test(this._val.trim())) {
				this._units = e;
				break;
			}
		} else if (Uu(this._val)) {
			let e = 0;
			for (let t in this._val) if (K(this._val[t])) {
				let n = this._val[t], r = new this.constructor(this.context, t).valueOf() * n;
				e += r;
			}
			return e;
		}
		if (K(this._units)) {
			let e = this._expressions[this._units], t = this._val.toString().trim().match(e.regexp);
			return t ? e.method.apply(this, t.slice(1)) : e.method.call(this, this._val);
		}
		return Ku(this._val) ? parseFloat(this._val) : this._val;
	}
	_frequencyToUnits(e) {
		return 1 / e;
	}
	_beatsToUnits(e) {
		return 60 / this._getBpm() * e;
	}
	_secondsToUnits(e) {
		return e;
	}
	_ticksToUnits(e) {
		return e * this._beatsToUnits(1) / this._getPPQ();
	}
	_noArg() {
		return this._now();
	}
	_getBpm() {
		return this.context.transport.bpm.value;
	}
	_getTimeSignature() {
		return this.context.transport.timeSignature;
	}
	_getPPQ() {
		return this.context.transport.PPQ;
	}
	fromType(e) {
		switch (this._units = void 0, this.defaultUnits) {
			case "s":
				this._val = e.toSeconds();
				break;
			case "i":
				this._val = e.toTicks();
				break;
			case "hz":
				this._val = e.toFrequency();
				break;
			case "midi": this._val = e.toMidi();
		}
		return this;
	}
	toFrequency() {
		return 1 / this.toSeconds();
	}
	toSamples() {
		return this.toSeconds() * this.context.sampleRate;
	}
	toMilliseconds() {
		return this.toSeconds() * 1e3;
	}
}, rf = class e extends nf {
	constructor() {
		super(...arguments), this.name = "TimeClass";
	}
	_getExpressions() {
		return Object.assign(super._getExpressions(), {
			now: {
				method: (e) => this._now() + new this.constructor(this.context, e).valueOf(),
				regexp: /^\+(.+)/
			},
			quantize: {
				method: (t) => {
					let n = new e(this.context, t).valueOf();
					return this._secondsToUnits(this.context.transport.nextSubdivision(n));
				},
				regexp: /^@(.+)/
			}
		});
	}
	quantize(e, t = 1) {
		let n = new this.constructor(this.context, e).valueOf(), r = this.valueOf();
		return r + (Math.round(r / n) * n - r) * t;
	}
	toNotation() {
		let t = this.toSeconds(), n = ["1m"];
		for (let e = 1; e < 9; e++) {
			let t = 2 ** e;
			n.push(t + "n."), n.push(t + "n"), n.push(t + "t");
		}
		n.push("0");
		let r = n[0], i = new e(this.context, n[0]).toSeconds();
		return n.forEach((n) => {
			let a = new e(this.context, n).toSeconds();
			Math.abs(a - t) < Math.abs(i - t) && (r = n, i = a);
		}), r;
	}
	toBarsBeatsSixteenths() {
		let e = this._beatsToUnits(1), t = this.valueOf() / e;
		t = parseFloat(t.toFixed(4));
		let n = Math.floor(t / this._getTimeSignature()), r = t % 1 * 4;
		t = Math.floor(t) % this._getTimeSignature();
		let i = r.toString();
		return i.length > 3 && (r = parseFloat(parseFloat(i).toFixed(3))), [
			n,
			t,
			r
		].join(":");
	}
	toTicks() {
		let e = this._beatsToUnits(1);
		return this.valueOf() / e * this._getPPQ();
	}
	toSeconds() {
		return this.valueOf();
	}
	toMidi() {
		return $d(this.toFrequency());
	}
	_now() {
		return this.context.now();
	}
}, af = class e extends rf {
	constructor() {
		super(...arguments), this.name = "Frequency", this.defaultUnits = "hz";
	}
	static get A4() {
		return Zd();
	}
	static set A4(e) {
		Qd(e);
	}
	_getExpressions() {
		return Object.assign({}, super._getExpressions(), {
			midi: {
				regexp: /^(\d+(?:\.\d+)?midi)/,
				method(t) {
					return this.defaultUnits === "midi" ? t : e.mtof(t);
				}
			},
			note: {
				regexp: /^([a-g]{1}(?:b|#|##|x|bb|###|#x|x#|bbb)?)(-?[0-9]+)/i,
				method(t, n) {
					let r = of[t.toLowerCase()] + (parseInt(n, 10) + 1) * 12;
					return this.defaultUnits === "midi" ? r : e.mtof(r);
				}
			},
			tr: {
				regexp: /^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?):?(\d+(?:\.\d+)?)?/,
				method(e, t, n) {
					let r = 1;
					return e && e !== "0" && (r *= this._beatsToUnits(this._getTimeSignature() * parseFloat(e))), t && t !== "0" && (r *= this._beatsToUnits(parseFloat(t))), n && n !== "0" && (r *= this._beatsToUnits(parseFloat(n) / 4)), r;
				}
			}
		});
	}
	transpose(t) {
		return new e(this.context, this.valueOf() * Yd(t));
	}
	harmonize(e) {
		return e.map((e) => this.transpose(e));
	}
	toMidi() {
		return $d(this.valueOf());
	}
	toNote() {
		let t = this.toFrequency(), n = Math.log2(t / e.A4), r = Math.round(12 * n) + 57, i = Math.floor(r / 12);
		return i < 0 && (r += -12 * i), sf[r % 12] + i.toString();
	}
	toSeconds() {
		return 1 / super.toSeconds();
	}
	toTicks() {
		let e = this._beatsToUnits(1), t = this.valueOf() / e;
		return Math.floor(t * this._getPPQ());
	}
	_noArg() {
		return 0;
	}
	_frequencyToUnits(e) {
		return e;
	}
	_ticksToUnits(e) {
		return 1 / (e * 60 / (this._getBpm() * this._getPPQ()));
	}
	_beatsToUnits(e) {
		return 1 / super._beatsToUnits(e);
	}
	_secondsToUnits(e) {
		return 1 / e;
	}
	static mtof(e) {
		return tf(e);
	}
	static ftom(e) {
		return $d(e);
	}
}, of = {
	cbbb: -3,
	cbb: -2,
	cb: -1,
	c: 0,
	"c#": 1,
	cx: 2,
	"c##": 2,
	"c###": 3,
	"cx#": 3,
	"c#x": 3,
	dbbb: -1,
	dbb: 0,
	db: 1,
	d: 2,
	"d#": 3,
	dx: 4,
	"d##": 4,
	"d###": 5,
	"dx#": 5,
	"d#x": 5,
	ebbb: 1,
	ebb: 2,
	eb: 3,
	e: 4,
	"e#": 5,
	ex: 6,
	"e##": 6,
	"e###": 7,
	"ex#": 7,
	"e#x": 7,
	fbbb: 2,
	fbb: 3,
	fb: 4,
	f: 5,
	"f#": 6,
	fx: 7,
	"f##": 7,
	"f###": 8,
	"fx#": 8,
	"f#x": 8,
	gbbb: 4,
	gbb: 5,
	gb: 6,
	g: 7,
	"g#": 8,
	gx: 9,
	"g##": 9,
	"g###": 10,
	"gx#": 10,
	"g#x": 10,
	abbb: 6,
	abb: 7,
	ab: 8,
	a: 9,
	"a#": 10,
	ax: 11,
	"a##": 11,
	"a###": 12,
	"ax#": 12,
	"a#x": 12,
	bbbb: 8,
	bbb: 9,
	bb: 10,
	b: 11,
	"b#": 12,
	bx: 13,
	"b##": 13,
	"b###": 14,
	"bx#": 14,
	"b#x": 14
}, sf = [
	"C",
	"C#",
	"D",
	"D#",
	"E",
	"F",
	"F#",
	"G",
	"G#",
	"A",
	"A#",
	"B"
], cf = class extends rf {
	constructor() {
		super(...arguments), this.name = "TransportTime";
	}
	_now() {
		return this.context.transport.seconds;
	}
}, lf = class e extends xd {
	constructor() {
		super();
		let t = Y(e.getDefaults(), arguments, ["context"]);
		this.context = this.defaultContext ? this.defaultContext : t.context;
	}
	static getDefaults() {
		return { context: Wd() };
	}
	now() {
		return this.context.currentTime + this.context.lookAhead;
	}
	immediate() {
		return this.context.currentTime;
	}
	get sampleTime() {
		return 1 / this.context.sampleRate;
	}
	get blockTime() {
		return 128 / this.context.sampleRate;
	}
	toSeconds(e) {
		return $u(e), new rf(this.context, e).toSeconds();
	}
	toFrequency(e) {
		return new af(this.context, e).toFrequency();
	}
	toTicks(e) {
		return new cf(this.context, e).toTicks();
	}
	_getPartialProperties(e) {
		let t = this.get();
		return Object.keys(t).forEach((n) => {
			Bu(e[n]) && delete t[n];
		}), t;
	}
	get() {
		let t = vd(this);
		return Object.keys(t).forEach((n) => {
			if (Reflect.has(this, n)) {
				let r = this[n];
				K(r) && K(r.value) && K(r.setValueAtTime) ? t[n] = r.value : r instanceof e ? t[n] = r._getPartialProperties(t[n]) : Gu(r) || Hu(r) || Ku(r) || Wu(r) ? t[n] = r : delete t[n];
			}
		}), t;
	}
	set(t) {
		return Object.keys(t).forEach((n) => {
			Reflect.has(this, n) && K(this[n]) && (this[n] && K(this[n].value) && K(this[n].setValueAtTime) ? this[n].value !== t[n] && (this[n].value = t[n]) : this[n] instanceof e ? this[n].set(t[n]) : this[n] = t[n]);
		}), this;
	}
}, uf = class extends Od {
	constructor(e = "stopped") {
		super(), this.name = "StateTimeline", this._initial = e, this.setStateAtTime(this._initial, 0);
	}
	getValueAtTime(e) {
		let t = this.get(e);
		return t === null ? this._initial : t.state;
	}
	setStateAtTime(e, t, n) {
		return Ju(t, 0), this.add(Object.assign({}, n, {
			state: e,
			time: t
		})), this;
	}
	getLastState(e, t) {
		let n = this._search(t);
		for (let t = n; t >= 0; t--) {
			let n = this._timeline[t];
			if (n.state === e) return n;
		}
	}
	getNextState(e, t) {
		let n = this._search(t);
		if (n !== -1) for (let t = n; t < this._timeline.length; t++) {
			let n = this._timeline[t];
			if (n.state === e) return n;
		}
	}
}, Q = class e extends lf {
	constructor() {
		let t = Y(e.getDefaults(), arguments, [
			"param",
			"units",
			"convert"
		]);
		for (super(t), this.name = "Param", this.overridden = !1, this._minOutput = 1e-7, q(K(t.param) && (ud(t.param) || t.param instanceof e), "param must be an AudioParam"); !ud(t.param);) t.param = t.param._param;
		this._swappable = K(t.swappable) ? t.swappable : !1, this._swappable ? (this.input = this.context.createGain(), this._param = t.param, this.input.connect(this._param)) : this._param = this.input = t.param, this._events = new Od(1e3), this._initialValue = this._param.defaultValue, this.units = t.units, this.convert = t.convert, this._minValue = t.minValue, this._maxValue = t.maxValue, K(t.value) && t.value !== this._toType(this._initialValue) && this.setValueAtTime(t.value, 0);
	}
	static getDefaults() {
		return Object.assign(lf.getDefaults(), {
			convert: !0,
			units: "number"
		});
	}
	get value() {
		let e = this.now();
		return this.getValueAtTime(e);
	}
	set value(e) {
		this.cancelScheduledValues(this.now()), this.setValueAtTime(e, this.now());
	}
	get minValue() {
		return K(this._minValue) ? this._minValue : this.units === "time" || this.units === "frequency" || this.units === "normalRange" || this.units === "positive" || this.units === "transportTime" || this.units === "ticks" || this.units === "bpm" || this.units === "hertz" || this.units === "samples" ? 0 : this.units === "audioRange" ? -1 : this.units === "decibels" ? -Infinity : this._param.minValue;
	}
	get maxValue() {
		return K(this._maxValue) ? this._maxValue : this.units === "normalRange" || this.units === "audioRange" ? 1 : this._param.maxValue;
	}
	_is(e, t) {
		return this.units === t;
	}
	_assertRange(e) {
		return K(this.maxValue) && K(this.minValue) && Ju(e, this._fromType(this.minValue), this._fromType(this.maxValue)), e;
	}
	_fromType(e) {
		return this.convert && !this.overridden ? this._is(e, "time") ? this.toSeconds(e) : this._is(e, "decibels") ? qd(e) : this._is(e, "frequency") ? this.toFrequency(e) : e : this.overridden ? 0 : e;
	}
	_toType(e) {
		return this.convert && this.units === "decibels" ? Jd(e) : e;
	}
	setValueAtTime(e, t) {
		let n = this.toSeconds(t), r = this._fromType(e);
		return q(isFinite(r) && isFinite(n), `Invalid argument(s) to setValueAtTime: ${JSON.stringify(e)}, ${JSON.stringify(t)}`), this._assertRange(r), this.log(this.units, "setValueAtTime", e, n), this._events.add({
			time: n,
			type: "setValueAtTime",
			value: r
		}), this._param.setValueAtTime(r, n), this;
	}
	getValueAtTime(e) {
		let t = Math.max(this.toSeconds(e), 0), n = this._events.getAfter(t), r = this._events.get(t), i = this._initialValue;
		if (r === null) i = this._initialValue;
		else if (r.type === "setTargetAtTime" && (n === null || n.type === "setValueAtTime")) {
			let e = this._events.getBefore(r.time), n;
			n = e === null ? this._initialValue : e.value, r.type === "setTargetAtTime" && (i = this._exponentialApproach(r.time, n, r.value, r.constant, t));
		} else if (n === null) i = r.value;
		else if (n.type === "linearRampToValueAtTime" || n.type === "exponentialRampToValueAtTime") {
			let e = r.value;
			if (r.type === "setTargetAtTime") {
				let t = this._events.getBefore(r.time);
				e = t === null ? this._initialValue : t.value;
			}
			i = n.type === "linearRampToValueAtTime" ? this._linearInterpolate(r.time, e, n.time, n.value, t) : this._exponentialInterpolate(r.time, e, n.time, n.value, t);
		} else i = r.value;
		return this._toType(i);
	}
	setRampPoint(e) {
		e = this.toSeconds(e);
		let t = this.getValueAtTime(e);
		return this.cancelAndHoldAtTime(e), this._fromType(t) === 0 && (t = this._toType(this._minOutput)), this.setValueAtTime(t, e), this;
	}
	linearRampToValueAtTime(e, t) {
		let n = this._fromType(e), r = this.toSeconds(t);
		return q(isFinite(n) && isFinite(r), `Invalid argument(s) to linearRampToValueAtTime: ${JSON.stringify(e)}, ${JSON.stringify(t)}`), this._assertRange(n), this._events.add({
			time: r,
			type: "linearRampToValueAtTime",
			value: n
		}), this.log(this.units, "linearRampToValueAtTime", e, r), this._param.linearRampToValueAtTime(n, r), this;
	}
	exponentialRampToValueAtTime(e, t) {
		let n = this._fromType(e);
		n = Ed(n, 0) ? this._minOutput : n, this._assertRange(n);
		let r = this.toSeconds(t);
		return q(isFinite(n) && isFinite(r), `Invalid argument(s) to exponentialRampToValueAtTime: ${JSON.stringify(e)}, ${JSON.stringify(t)}`), this._events.add({
			time: r,
			type: "exponentialRampToValueAtTime",
			value: n
		}), this.log(this.units, "exponentialRampToValueAtTime", e, r), this._param.exponentialRampToValueAtTime(n, r), this;
	}
	exponentialRampTo(e, t, n) {
		return n = this.toSeconds(n), this.setRampPoint(n), this.exponentialRampToValueAtTime(e, n + this.toSeconds(t)), this;
	}
	linearRampTo(e, t, n) {
		return n = this.toSeconds(n), this.setRampPoint(n), this.linearRampToValueAtTime(e, n + this.toSeconds(t)), this;
	}
	targetRampTo(e, t, n) {
		return n = this.toSeconds(n), this.setRampPoint(n), this.exponentialApproachValueAtTime(e, n, t), this;
	}
	exponentialApproachValueAtTime(e, t, n) {
		t = this.toSeconds(t), n = this.toSeconds(n);
		let r = Math.log(n + 1) / Math.log(200);
		return this.setTargetAtTime(e, t, r), this.cancelAndHoldAtTime(t + n * .9), this.linearRampToValueAtTime(e, t + n), this;
	}
	setTargetAtTime(e, t, n) {
		let r = this._fromType(e);
		q(isFinite(n) && n > 0, "timeConstant must be a number greater than 0");
		let i = this.toSeconds(t);
		return this._assertRange(r), q(isFinite(r) && isFinite(i), `Invalid argument(s) to setTargetAtTime: ${JSON.stringify(e)}, ${JSON.stringify(t)}`), this._events.add({
			constant: n,
			time: i,
			type: "setTargetAtTime",
			value: r
		}), this.log(this.units, "setTargetAtTime", e, i, n), this._param.setTargetAtTime(r, i, n), this;
	}
	setValueCurveAtTime(e, t, n, r = 1) {
		n = this.toSeconds(n), t = this.toSeconds(t);
		let i = this._fromType(e[0]) * r;
		this.setValueAtTime(this._toType(i), t);
		let a = n / (e.length - 1);
		for (let n = 1; n < e.length; n++) {
			let i = this._fromType(e[n]) * r;
			this.linearRampToValueAtTime(this._toType(i), t + n * a);
		}
		return this;
	}
	cancelScheduledValues(e) {
		let t = this.toSeconds(e);
		return q(isFinite(t), `Invalid argument to cancelScheduledValues: ${JSON.stringify(e)}`), this._events.cancel(t), this._param.cancelScheduledValues(t), this.log(this.units, "cancelScheduledValues", t), this;
	}
	cancelAndHoldAtTime(e) {
		let t = this.toSeconds(e), n = this._fromType(this.getValueAtTime(t));
		q(isFinite(t), `Invalid argument to cancelAndHoldAtTime: ${JSON.stringify(e)}`), this.log(this.units, "cancelAndHoldAtTime", t, "value=" + n);
		let r = this._events.get(t), i = this._events.getAfter(t);
		return r && Ed(r.time, t) ? i ? (this._param.cancelScheduledValues(i.time), this._events.cancel(i.time)) : (this._param.cancelAndHoldAtTime(t), this._events.cancel(t + this.sampleTime)) : i && (this._param.cancelScheduledValues(i.time), this._events.cancel(i.time), i.type === "linearRampToValueAtTime" ? this.linearRampToValueAtTime(this._toType(n), t) : i.type === "exponentialRampToValueAtTime" && this.exponentialRampToValueAtTime(this._toType(n), t)), this._events.add({
			time: t,
			type: "setValueAtTime",
			value: n
		}), this._param.setValueAtTime(n, t), this;
	}
	rampTo(e, t = .1, n) {
		return this.units === "frequency" || this.units === "bpm" || this.units === "decibels" ? this.exponentialRampTo(e, t, n) : this.linearRampTo(e, t, n), this;
	}
	apply(e) {
		let t = this.context.currentTime;
		e.setValueAtTime(this.getValueAtTime(t), t);
		let n = this._events.get(t);
		if (n && n.type === "setTargetAtTime") {
			let r = this._events.getAfter(n.time), i = r ? r.time : t + 2, a = (i - t) / 10;
			for (let n = t; n < i; n += a) e.linearRampToValueAtTime(this.getValueAtTime(n), n);
		}
		return this._events.forEachAfter(this.context.currentTime, (t) => {
			t.type === "cancelScheduledValues" ? e.cancelScheduledValues(t.time) : t.type === "setTargetAtTime" ? e.setTargetAtTime(t.value, t.time, t.constant) : e[t.type](t.value, t.time);
		}), this;
	}
	setParam(e) {
		q(this._swappable, "The Param must be assigned as 'swappable' in the constructor");
		let t = this.input;
		return t.disconnect(this._param), this.apply(e), this._param = e, t.connect(this._param), this;
	}
	dispose() {
		return super.dispose(), this._events.dispose(), this;
	}
	get defaultValue() {
		return this._toType(this._param.defaultValue);
	}
	_exponentialApproach(e, t, n, r, i) {
		return n + (t - n) * Math.exp(-(i - e) / r);
	}
	_linearInterpolate(e, t, n, r, i) {
		return t + (r - t) * ((i - e) / (n - e));
	}
	_exponentialInterpolate(e, t, n, r, i) {
		return t * (r / t) ** +((i - e) / (n - e));
	}
}, $ = class e extends lf {
	constructor() {
		super(...arguments), this._internalChannels = [];
	}
	get numberOfInputs() {
		return K(this.input) ? ud(this.input) || this.input instanceof Q ? 1 : this.input.numberOfInputs : 0;
	}
	get numberOfOutputs() {
		return K(this.output) ? this.output.numberOfOutputs : 0;
	}
	_isAudioNode(t) {
		return K(t) && (t instanceof e || dd(t));
	}
	_getInternalNodes() {
		let e = this._internalChannels.slice(0);
		return this._isAudioNode(this.input) && e.push(this.input), this._isAudioNode(this.output) && this.input !== this.output && e.push(this.output), e;
	}
	_setChannelProperties(e) {
		this._getInternalNodes().forEach((t) => {
			t.channelCount = e.channelCount, t.channelCountMode = e.channelCountMode, t.channelInterpretation = e.channelInterpretation;
		});
	}
	_getChannelProperties() {
		let e = this._getInternalNodes();
		q(e.length > 0, "ToneAudioNode does not have any internal nodes");
		let t = e[0];
		return {
			channelCount: t.channelCount,
			channelCountMode: t.channelCountMode,
			channelInterpretation: t.channelInterpretation
		};
	}
	get channelCount() {
		return this._getChannelProperties().channelCount;
	}
	set channelCount(e) {
		let t = this._getChannelProperties();
		this._setChannelProperties(Object.assign(t, { channelCount: e }));
	}
	get channelCountMode() {
		return this._getChannelProperties().channelCountMode;
	}
	set channelCountMode(e) {
		let t = this._getChannelProperties();
		this._setChannelProperties(Object.assign(t, { channelCountMode: e }));
	}
	get channelInterpretation() {
		return this._getChannelProperties().channelInterpretation;
	}
	set channelInterpretation(e) {
		let t = this._getChannelProperties();
		this._setChannelProperties(Object.assign(t, { channelInterpretation: e }));
	}
	connect(e, t = 0, n = 0) {
		return ff(this, e, t, n), this;
	}
	toDestination() {
		return this.connect(this.context.destination), this;
	}
	toMaster() {
		return nd("toMaster() has been renamed toDestination()"), this.toDestination();
	}
	disconnect(e, t = 0, n = 0) {
		return pf(this, e, t, n), this;
	}
	chain(...e) {
		return df(this, ...e), this;
	}
	fan(...e) {
		return e.forEach((e) => this.connect(e)), this;
	}
	dispose() {
		return super.dispose(), K(this.input) && (this.input instanceof e ? this.input.dispose() : dd(this.input) && this.input.disconnect()), K(this.output) && (this.output instanceof e ? this.output.dispose() : dd(this.output) && this.output.disconnect()), this._internalChannels = [], this;
	}
};
function df(...e) {
	let t = e.shift();
	e.reduce((e, t) => (e instanceof $ ? e.connect(t) : dd(e) && ff(e, t), t), t);
}
function ff(e, t, n = 0, r = 0) {
	for (q(K(e), "Cannot connect from undefined node"), q(K(t), "Cannot connect to undefined node"), (t instanceof $ || dd(t)) && q(t.numberOfInputs > 0, "Cannot connect to node with no inputs"), q(e.numberOfOutputs > 0, "Cannot connect from node with no outputs"); t instanceof $ || t instanceof Q;) K(t.input) && (t = t.input);
	for (; e instanceof $;) K(e.output) && (e = e.output);
	ud(t) ? e.connect(t, n) : e.connect(t, n, r);
}
function pf(e, t, n = 0, r = 0) {
	if (K(t)) for (; t instanceof $;) t = t.input;
	for (; !dd(e);) K(e.output) && (e = e.output);
	ud(t) ? e.disconnect(t, n) : dd(t) ? e.disconnect(t, n, r) : e.disconnect();
}
// node_modules/tone/build/esm/core/context/Gain.js
var mf = class e extends $ {
	constructor() {
		let t = Y(e.getDefaults(), arguments, ["gain", "units"]);
		super(t), this.name = "Gain", this._gainNode = this.context.createGain(), this.input = this._gainNode, this.output = this._gainNode, this.gain = new Q({
			context: this.context,
			convert: t.convert,
			param: this._gainNode.gain,
			units: t.units,
			value: t.gain,
			minValue: t.minValue,
			maxValue: t.maxValue
		}), X(this, "gain");
	}
	static getDefaults() {
		return Object.assign($.getDefaults(), {
			convert: !0,
			gain: 1,
			units: "gain"
		});
	}
	dispose() {
		return super.dispose(), this._gainNode.disconnect(), this.gain.dispose(), this;
	}
}, hf = class extends $ {
	constructor(e) {
		super(e), this.onended = Z, this._startTime = -1, this._stopTime = -1, this._timeout = -1, this.output = new mf({
			context: this.context,
			gain: 0
		}), this._gainNode = this.output, this.getStateAtTime = function(e) {
			let t = this.toSeconds(e);
			return this._startTime !== -1 && t >= this._startTime && (this._stopTime === -1 || t <= this._stopTime) ? "started" : "stopped";
		}, this._fadeIn = e.fadeIn, this._fadeOut = e.fadeOut, this._curve = e.curve, this.onended = e.onended;
	}
	static getDefaults() {
		return Object.assign($.getDefaults(), {
			curve: "linear",
			fadeIn: 0,
			fadeOut: 0,
			onended: Z
		});
	}
	_startGain(e, t = 1) {
		q(this._startTime === -1, "Source cannot be started more than once");
		let n = this.toSeconds(this._fadeIn);
		return this._startTime = e + n, this._startTime = Math.max(this._startTime, this.context.currentTime), n > 0 ? (this._gainNode.gain.setValueAtTime(0, e), this._curve === "linear" ? this._gainNode.gain.linearRampToValueAtTime(t, e + n) : this._gainNode.gain.exponentialApproachValueAtTime(t, e, n)) : this._gainNode.gain.setValueAtTime(t, e), this;
	}
	stop(e) {
		return this.log("stop", e), this._stopGain(this.toSeconds(e)), this;
	}
	_stopGain(e) {
		q(this._startTime !== -1, "'start' must be called before 'stop'"), this.cancelStop();
		let t = this.toSeconds(this._fadeOut);
		return this._stopTime = this.toSeconds(e) + t, this._stopTime = Math.max(this._stopTime, this.now()), t > 0 ? this._curve === "linear" ? this._gainNode.gain.linearRampTo(0, t, e) : this._gainNode.gain.targetRampTo(0, t, e) : (this._gainNode.gain.cancelAndHoldAtTime(e), this._gainNode.gain.setValueAtTime(0, e)), this.context.clearTimeout(this._timeout), this._timeout = this.context.setTimeout(() => {
			let e = this._curve === "exponential" ? t * 2 : 0;
			this._stopSource(this.now() + e), this._onended();
		}, this._stopTime - this.context.currentTime), this;
	}
	_onended() {
		if (this.onended !== Z && (this.onended(this), this.onended = Z, !this.context.isOffline)) {
			let e = () => this.dispose();
			typeof requestIdleCallback < "u" ? requestIdleCallback(e) : setTimeout(e, 10);
		}
	}
	get state() {
		return this.getStateAtTime(this.now());
	}
	cancelStop() {
		return this.log("cancelStop"), q(this._startTime !== -1, "Source is not started"), this._gainNode.gain.cancelScheduledValues(this._startTime + this.sampleTime), this.context.clearTimeout(this._timeout), this._stopTime = -1, this;
	}
	dispose() {
		return super.dispose(), this._gainNode.dispose(), this.onended = Z, this;
	}
}, gf = class e extends hf {
	constructor() {
		let t = Y(e.getDefaults(), arguments, ["offset"]);
		super(t), this.name = "ToneConstantSource", this._source = this.context.createConstantSource(), ff(this._source, this._gainNode), this.offset = new Q({
			context: this.context,
			convert: t.convert,
			param: this._source.offset,
			units: t.units,
			value: t.offset,
			minValue: t.minValue,
			maxValue: t.maxValue
		});
	}
	static getDefaults() {
		return Object.assign(hf.getDefaults(), {
			convert: !0,
			offset: 1,
			units: "number"
		});
	}
	start(e) {
		let t = this.toSeconds(e);
		return this.log("start", t), this._startGain(t), this._source.start(t), this;
	}
	_stopSource(e) {
		this._source.stop(e);
	}
	dispose() {
		return super.dispose(), this.state === "started" && this.stop(), this._source.disconnect(), this.offset.dispose(), this;
	}
}, _f = class e extends $ {
	constructor() {
		let t = Y(e.getDefaults(), arguments, ["value", "units"]);
		super(t), this.name = "Signal", this.override = !0, this.output = this._constantSource = new gf({
			context: this.context,
			convert: t.convert,
			offset: t.value,
			units: t.units,
			minValue: t.minValue,
			maxValue: t.maxValue
		}), this._constantSource.start(0), this.input = this._param = this._constantSource.offset;
	}
	static getDefaults() {
		return Object.assign($.getDefaults(), {
			convert: !0,
			units: "number",
			value: 0
		});
	}
	connect(e, t = 0, n = 0) {
		return vf(this, e, t, n), this;
	}
	dispose() {
		return super.dispose(), this._param.dispose(), this._constantSource.dispose(), this;
	}
	setValueAtTime(e, t) {
		return this._param.setValueAtTime(e, t), this;
	}
	getValueAtTime(e) {
		return this._param.getValueAtTime(e);
	}
	setRampPoint(e) {
		return this._param.setRampPoint(e), this;
	}
	linearRampToValueAtTime(e, t) {
		return this._param.linearRampToValueAtTime(e, t), this;
	}
	exponentialRampToValueAtTime(e, t) {
		return this._param.exponentialRampToValueAtTime(e, t), this;
	}
	exponentialRampTo(e, t, n) {
		return this._param.exponentialRampTo(e, t, n), this;
	}
	linearRampTo(e, t, n) {
		return this._param.linearRampTo(e, t, n), this;
	}
	targetRampTo(e, t, n) {
		return this._param.targetRampTo(e, t, n), this;
	}
	exponentialApproachValueAtTime(e, t, n) {
		return this._param.exponentialApproachValueAtTime(e, t, n), this;
	}
	setTargetAtTime(e, t, n) {
		return this._param.setTargetAtTime(e, t, n), this;
	}
	setValueCurveAtTime(e, t, n, r) {
		return this._param.setValueCurveAtTime(e, t, n, r), this;
	}
	cancelScheduledValues(e) {
		return this._param.cancelScheduledValues(e), this;
	}
	cancelAndHoldAtTime(e) {
		return this._param.cancelAndHoldAtTime(e), this;
	}
	rampTo(e, t, n) {
		return this._param.rampTo(e, t, n), this;
	}
	get value() {
		return this._param.value;
	}
	set value(e) {
		this._param.value = e;
	}
	get convert() {
		return this._param.convert;
	}
	set convert(e) {
		this._param.convert = e;
	}
	get units() {
		return this._param.units;
	}
	get overridden() {
		return this._param.overridden;
	}
	set overridden(e) {
		this._param.overridden = e;
	}
	get maxValue() {
		return this._param.maxValue;
	}
	get minValue() {
		return this._param.minValue;
	}
	apply(e) {
		return this._param.apply(e), this;
	}
};
function vf(e, t, n, r) {
	(t instanceof Q || ud(t) || t instanceof _f && t.override) && (t.cancelScheduledValues(0), t.setValueAtTime(0, 0), t instanceof _f && (t.overridden = !0)), ff(e, t, n, r);
}
// node_modules/tone/build/esm/core/clock/TickParam.js
var yf = class e extends Q {
	constructor() {
		let t = Y(e.getDefaults(), arguments, ["value"]);
		super(t), this.name = "TickParam", this._events = new Od(Infinity), this._multiplier = 1, this._multiplier = t.multiplier, this._events.cancel(0), this._events.add({
			ticks: 0,
			time: 0,
			type: "setValueAtTime",
			value: this._fromType(t.value)
		}), this.setValueAtTime(t.value, 0);
	}
	static getDefaults() {
		return Object.assign(Q.getDefaults(), {
			multiplier: 1,
			units: "hertz",
			value: 1
		});
	}
	setTargetAtTime(e, t, n) {
		t = this.toSeconds(t), this.setRampPoint(t);
		let r = this._fromType(e), i = this._events.get(t), a = Math.round(Math.max(1 / n, 1));
		for (let e = 0; e <= a; e++) {
			let a = n * e + t, o = this._exponentialApproach(i.time, i.value, r, n, a);
			this.linearRampToValueAtTime(this._toType(o), a);
		}
		return this;
	}
	setValueAtTime(e, t) {
		let n = this.toSeconds(t);
		super.setValueAtTime(e, t);
		let r = this._events.get(n), i = this._events.previousEvent(r), a = this._getTicksUntilEvent(i, n);
		return r.ticks = Math.max(a, 0), this;
	}
	linearRampToValueAtTime(e, t) {
		let n = this.toSeconds(t);
		super.linearRampToValueAtTime(e, t);
		let r = this._events.get(n), i = this._events.previousEvent(r), a = this._getTicksUntilEvent(i, n);
		return r.ticks = Math.max(a, 0), this;
	}
	exponentialRampToValueAtTime(e, t) {
		t = this.toSeconds(t);
		let n = this._fromType(e), r = this._events.get(t), i = Math.round(Math.max((t - r.time) * 10, 1)), a = (t - r.time) / i;
		for (let e = 0; e <= i; e++) {
			let i = a * e + r.time, o = this._exponentialInterpolate(r.time, r.value, t, n, i);
			this.linearRampToValueAtTime(this._toType(o), i);
		}
		return this;
	}
	_getTicksUntilEvent(e, t) {
		if (e === null) e = {
			ticks: 0,
			time: 0,
			type: "setValueAtTime",
			value: 0
		};
		else if (Bu(e.ticks)) {
			let t = this._events.previousEvent(e);
			e.ticks = this._getTicksUntilEvent(t, e.time);
		}
		let n = this._fromType(this.getValueAtTime(e.time)), r = this._fromType(this.getValueAtTime(t)), i = this._events.get(t);
		return i && i.time === t && i.type === "setValueAtTime" && (r = this._fromType(this.getValueAtTime(t - this.sampleTime))), .5 * (t - e.time) * (n + r) + e.ticks;
	}
	getTicksAtTime(e) {
		let t = this.toSeconds(e), n = this._events.get(t);
		return Math.max(this._getTicksUntilEvent(n, t), 0);
	}
	getDurationOfTicks(e, t) {
		let n = this.toSeconds(t), r = this.getTicksAtTime(t);
		return this.getTimeOfTick(r + e) - n;
	}
	getTimeOfTick(e) {
		let t = this._events.get(e, "ticks"), n = this._events.getAfter(e, "ticks");
		if (t && t.ticks === e) return t.time;
		if (t && n && n.type === "linearRampToValueAtTime" && t.value !== n.value) {
			let r = this._fromType(this.getValueAtTime(t.time)), i = (this._fromType(this.getValueAtTime(n.time)) - r) / (n.time - t.time), a = Math.sqrt(r ** 2 - 2 * i * (t.ticks - e)), o = (-r + a) / i, s = (-r - a) / i;
			return (o > 0 ? o : s) + t.time;
		}
		return t ? t.value === 0 ? Infinity : t.time + (e - t.ticks) / t.value : e / this._initialValue;
	}
	ticksToTime(e, t) {
		return this.getDurationOfTicks(e, t);
	}
	timeToTicks(e, t) {
		let n = this.toSeconds(t), r = this.toSeconds(e), i = this.getTicksAtTime(n);
		return this.getTicksAtTime(n + r) - i;
	}
	_fromType(e) {
		return this.units === "bpm" && this.multiplier ? 1 / (60 / e / this.multiplier) : super._fromType(e);
	}
	_toType(e) {
		return this.units === "bpm" && this.multiplier ? e / this.multiplier * 60 : super._toType(e);
	}
	get multiplier() {
		return this._multiplier;
	}
	set multiplier(e) {
		let t = this.value;
		this._multiplier = e, this.cancelScheduledValues(0), this.setValueAtTime(t, 0);
	}
}, bf = class e extends _f {
	constructor() {
		let t = Y(e.getDefaults(), arguments, ["value"]);
		super(t), this.name = "TickSignal", this.input = this._param = new yf({
			context: this.context,
			convert: t.convert,
			multiplier: t.multiplier,
			param: this._constantSource.offset,
			units: t.units,
			value: t.value
		});
	}
	static getDefaults() {
		return Object.assign(_f.getDefaults(), {
			multiplier: 1,
			units: "hertz",
			value: 1
		});
	}
	ticksToTime(e, t) {
		return this._param.ticksToTime(e, t);
	}
	timeToTicks(e, t) {
		return this._param.timeToTicks(e, t);
	}
	getTimeOfTick(e) {
		return this._param.getTimeOfTick(e);
	}
	getDurationOfTicks(e, t) {
		return this._param.getDurationOfTicks(e, t);
	}
	getTicksAtTime(e) {
		return this._param.getTicksAtTime(e);
	}
	get multiplier() {
		return this._param.multiplier;
	}
	set multiplier(e) {
		this._param.multiplier = e;
	}
	dispose() {
		return super.dispose(), this._param.dispose(), this;
	}
}, xf = class e extends lf {
	constructor() {
		let t = Y(e.getDefaults(), arguments, ["frequency"]);
		super(t), this.name = "TickSource", this._state = new uf(), this._tickOffset = new Od(), this._ticksAtTime = new Od(), this._secondsAtTime = new Od(), this.frequency = new bf({
			context: this.context,
			units: t.units,
			value: t.frequency
		}), X(this, "frequency"), this._state.setStateAtTime("stopped", 0), this.setTicksAtTime(0, 0);
	}
	static getDefaults() {
		return Object.assign({
			frequency: 1,
			units: "hertz"
		}, lf.getDefaults());
	}
	get state() {
		return this.getStateAtTime(this.now());
	}
	start(e, t) {
		let n = this.toSeconds(e);
		return this._state.getValueAtTime(n) !== "started" && (this._state.setStateAtTime("started", n), K(t) && this.setTicksAtTime(t, n), this._ticksAtTime.cancel(n), this._secondsAtTime.cancel(n)), this;
	}
	stop(e) {
		let t = this.toSeconds(e);
		if (this._state.getValueAtTime(t) === "stopped") {
			let e = this._state.get(t);
			e && e.time > 0 && (this._tickOffset.cancel(e.time), this._state.cancel(e.time));
		}
		return this._state.cancel(t), this._state.setStateAtTime("stopped", t), this.setTicksAtTime(0, t), this._ticksAtTime.cancel(t), this._secondsAtTime.cancel(t), this;
	}
	pause(e) {
		let t = this.toSeconds(e);
		return this._state.getValueAtTime(t) === "started" && (this._state.setStateAtTime("paused", t), this._ticksAtTime.cancel(t), this._secondsAtTime.cancel(t)), this;
	}
	cancel(e) {
		return e = this.toSeconds(e), this._state.cancel(e), this._tickOffset.cancel(e), this._ticksAtTime.cancel(e), this._secondsAtTime.cancel(e), this;
	}
	getTicksAtTime(e) {
		let t = this.toSeconds(e), n = this._state.getLastState("stopped", t), r = this._ticksAtTime.get(t), i = {
			state: "paused",
			time: t
		};
		this._state.add(i);
		let a = r || n, o = r ? r.ticks : 0, s = null;
		return this._state.forEachBetween(a.time, t + this.sampleTime, (e) => {
			let t = a.time, n = this._tickOffset.get(e.time);
			n && n.time >= a.time && (o = n.ticks, t = n.time), a.state === "started" && e.state !== "started" && (o += this.frequency.getTicksAtTime(e.time) - this.frequency.getTicksAtTime(t), e.time !== i.time && (s = {
				state: e.state,
				time: e.time,
				ticks: o
			})), a = e;
		}), this._state.remove(i), s && this._ticksAtTime.add(s), o;
	}
	get ticks() {
		return this.getTicksAtTime(this.now());
	}
	set ticks(e) {
		this.setTicksAtTime(e, this.now());
	}
	get seconds() {
		return this.getSecondsAtTime(this.now());
	}
	set seconds(e) {
		let t = this.now(), n = this.frequency.timeToTicks(e, t);
		this.setTicksAtTime(n, t);
	}
	getSecondsAtTime(e) {
		e = this.toSeconds(e);
		let t = this._state.getLastState("stopped", e), n = {
			state: "paused",
			time: e
		};
		this._state.add(n);
		let r = this._secondsAtTime.get(e), i = r || t, a = r ? r.seconds : 0, o = null;
		return this._state.forEachBetween(i.time, e + this.sampleTime, (e) => {
			let t = i.time, r = this._tickOffset.get(e.time);
			r && r.time >= i.time && (a = r.seconds, t = r.time), i.state === "started" && e.state !== "started" && (a += e.time - t, e.time !== n.time && (o = {
				state: e.state,
				time: e.time,
				seconds: a
			})), i = e;
		}), this._state.remove(n), o && this._secondsAtTime.add(o), a;
	}
	setTicksAtTime(e, t) {
		return t = this.toSeconds(t), this._tickOffset.cancel(t), this._tickOffset.add({
			seconds: this.frequency.getDurationOfTicks(e, t),
			ticks: e,
			time: t
		}), this._ticksAtTime.cancel(t), this._secondsAtTime.cancel(t), this;
	}
	getStateAtTime(e) {
		return e = this.toSeconds(e), this._state.getValueAtTime(e);
	}
	getTimeOfTick(e, t = this.now()) {
		let n = this._tickOffset.get(t), r = this._state.get(t), i = Math.max(n.time, r.time), a = this.frequency.getTicksAtTime(i) + e - n.ticks;
		return this.frequency.getTimeOfTick(a);
	}
	forEachTickBetween(e, t, n) {
		let r = this._state.get(e);
		this._state.forEachBetween(e, t, (t) => {
			r && r.state === "started" && t.state !== "started" && this.forEachTickBetween(Math.max(r.time, e), t.time - this.sampleTime, n), r = t;
		});
		let i = null;
		if (r && r.state === "started") {
			let a = Math.max(r.time, e), o = this.frequency.getTicksAtTime(a), s = o - this.frequency.getTicksAtTime(r.time), c = Math.ceil(s) - s;
			c = Ed(c, 1) ? 0 : c;
			let l = this.frequency.getTimeOfTick(o + c);
			for (; l < t;) {
				try {
					n(l, Math.round(this.getTicksAtTime(l)));
				} catch (e) {
					i = e;
					break;
				}
				l += this.frequency.getDurationOfTicks(1, l);
			}
		}
		if (i) throw i;
		return this;
	}
	dispose() {
		return super.dispose(), this._state.dispose(), this._tickOffset.dispose(), this._ticksAtTime.dispose(), this._secondsAtTime.dispose(), this.frequency.dispose(), this;
	}
}, Sf = class e extends lf {
	constructor() {
		let t = Y(e.getDefaults(), arguments, ["callback", "frequency"]);
		super(t), this.name = "Clock", this.callback = Z, this._lastUpdate = 0, this._state = new uf("stopped"), this._boundLoop = this._loop.bind(this), this.callback = t.callback, this._tickSource = new xf({
			context: this.context,
			frequency: t.frequency,
			units: t.units
		}), this._lastUpdate = 0, this.frequency = this._tickSource.frequency, X(this, "frequency"), this._state.setStateAtTime("stopped", 0), this.context.on("tick", this._boundLoop);
	}
	static getDefaults() {
		return Object.assign(lf.getDefaults(), {
			callback: Z,
			frequency: 1,
			units: "hertz"
		});
	}
	get state() {
		return this._state.getValueAtTime(this.now());
	}
	start(e, t) {
		Yu(this.context);
		let n = this.toSeconds(e);
		return this.log("start", n), this._state.getValueAtTime(n) !== "started" && (this._state.setStateAtTime("started", n), this._tickSource.start(n, t), n < this._lastUpdate && this.emit("start", n, t)), this;
	}
	stop(e) {
		let t = this.toSeconds(e);
		return this.log("stop", t), this._state.cancel(t), this._state.setStateAtTime("stopped", t), this._tickSource.stop(t), t < this._lastUpdate && this.emit("stop", t), this;
	}
	pause(e) {
		let t = this.toSeconds(e);
		return this._state.getValueAtTime(t) === "started" && (this._state.setStateAtTime("paused", t), this._tickSource.pause(t), t < this._lastUpdate && this.emit("pause", t)), this;
	}
	get ticks() {
		return Math.ceil(this.getTicksAtTime(this.now()));
	}
	set ticks(e) {
		this._tickSource.ticks = e;
	}
	get seconds() {
		return this._tickSource.seconds;
	}
	set seconds(e) {
		this._tickSource.seconds = e;
	}
	getSecondsAtTime(e) {
		return this._tickSource.getSecondsAtTime(e);
	}
	setTicksAtTime(e, t) {
		return this._tickSource.setTicksAtTime(e, t), this;
	}
	getTimeOfTick(e, t = this.now()) {
		return this._tickSource.getTimeOfTick(e, t);
	}
	getTicksAtTime(e) {
		return this._tickSource.getTicksAtTime(e);
	}
	nextTickTime(e, t) {
		let n = this.toSeconds(t), r = this.getTicksAtTime(n);
		return this._tickSource.getTimeOfTick(r + e, n);
	}
	_loop() {
		let e = this._lastUpdate, t = this.now();
		this._lastUpdate = t, this.log("loop", e, t), e !== t && (this._state.forEachBetween(e, t, (e) => {
			switch (e.state) {
				case "started":
					let t = this._tickSource.getTicksAtTime(e.time);
					this.emit("start", e.time, t);
					break;
				case "stopped":
					e.time !== 0 && this.emit("stop", e.time);
					break;
				case "paused": this.emit("pause", e.time);
			}
		}), this._tickSource.forEachTickBetween(e, t, (e, t) => {
			this.callback(e, t);
		}));
	}
	getStateAtTime(e) {
		let t = this.toSeconds(e);
		return this._state.getValueAtTime(t);
	}
	dispose() {
		return super.dispose(), this.context.off("tick", this._boundLoop), this._tickSource.dispose(), this._state.dispose(), this;
	}
};
Fd.mixin(Sf);
// node_modules/tone/build/esm/component/channel/Volume.js
var Cf = class e extends $ {
	constructor() {
		let t = Y(e.getDefaults(), arguments, ["volume"]);
		super(t), this.name = "Volume", this.input = this.output = new mf({
			context: this.context,
			gain: t.volume,
			units: "decibels"
		}), this.volume = this.output.gain, X(this, "volume"), this._unmutedVolume = t.volume, this.mute = t.mute;
	}
	static getDefaults() {
		return Object.assign($.getDefaults(), {
			mute: !1,
			volume: 0
		});
	}
	get mute() {
		return this.volume.value === -Infinity;
	}
	set mute(e) {
		!this.mute && e ? (this._unmutedVolume = this.volume.value, this.volume.value = -Infinity) : this.mute && !e && (this.volume.value = this._unmutedVolume);
	}
	dispose() {
		return super.dispose(), this.input.dispose(), this.volume.dispose(), this;
	}
}, wf = class e extends $ {
	constructor() {
		let t = Y(e.getDefaults(), arguments);
		super(t), this.name = "Destination", this.input = new Cf({ context: this.context }), this.output = new mf({ context: this.context }), this.volume = this.input.volume, df(this.input, this.output, this.context.rawContext.destination), this.mute = t.mute, this._internalChannels = [
			this.input,
			this.context.rawContext.destination,
			this.output
		];
	}
	static getDefaults() {
		return Object.assign($.getDefaults(), {
			mute: !1,
			volume: 0
		});
	}
	get mute() {
		return this.input.mute;
	}
	set mute(e) {
		this.input.mute = e;
	}
	chain(...e) {
		return this.input.disconnect(), e.unshift(this.input), e.push(this.output), df(...e), this;
	}
	get maxChannelCount() {
		return this.context.rawContext.destination.maxChannelCount;
	}
	dispose() {
		return super.dispose(), this.volume.dispose(), this;
	}
};
Ad((e) => {
	e.destination = new wf({ context: e });
}), Nd((e) => {
	e.destination.dispose();
});
// node_modules/tone/build/esm/core/context/Listener.js
var Tf = class extends $ {
	constructor() {
		super(...arguments), this.name = "Listener", this.positionX = new Q({
			context: this.context,
			param: this.context.rawContext.listener.positionX
		}), this.positionY = new Q({
			context: this.context,
			param: this.context.rawContext.listener.positionY
		}), this.positionZ = new Q({
			context: this.context,
			param: this.context.rawContext.listener.positionZ
		}), this.forwardX = new Q({
			context: this.context,
			param: this.context.rawContext.listener.forwardX
		}), this.forwardY = new Q({
			context: this.context,
			param: this.context.rawContext.listener.forwardY
		}), this.forwardZ = new Q({
			context: this.context,
			param: this.context.rawContext.listener.forwardZ
		}), this.upX = new Q({
			context: this.context,
			param: this.context.rawContext.listener.upX
		}), this.upY = new Q({
			context: this.context,
			param: this.context.rawContext.listener.upY
		}), this.upZ = new Q({
			context: this.context,
			param: this.context.rawContext.listener.upZ
		});
	}
	static getDefaults() {
		return Object.assign($.getDefaults(), {
			positionX: 0,
			positionY: 0,
			positionZ: 0,
			forwardX: 0,
			forwardY: 0,
			forwardZ: -1,
			upX: 0,
			upY: 1,
			upZ: 0
		});
	}
	dispose() {
		return super.dispose(), this.positionX.dispose(), this.positionY.dispose(), this.positionZ.dispose(), this.forwardX.dispose(), this.forwardY.dispose(), this.forwardZ.dispose(), this.upX.dispose(), this.upY.dispose(), this.upZ.dispose(), this;
	}
};
Ad((e) => {
	e.listener = new Tf({ context: e });
}), Nd((e) => {
	e.listener.dispose();
});
// node_modules/tone/build/esm/core/context/ToneAudioBuffers.js
var Ef = class e extends xd {
	constructor() {
		super(), this.name = "ToneAudioBuffers", this._buffers = /* @__PURE__ */ new Map(), this._loadingCount = 0;
		let t = Y(e.getDefaults(), arguments, [
			"urls",
			"onload",
			"baseUrl"
		], "urls");
		this.baseUrl = t.baseUrl, Object.keys(t.urls).forEach((e) => {
			this._loadingCount++;
			let n = t.urls[e];
			this.add(e, n, this._bufferLoaded.bind(this, t.onload), t.onerror);
		});
	}
	static getDefaults() {
		return {
			baseUrl: "",
			onerror: Z,
			onload: Z,
			urls: {}
		};
	}
	has(e) {
		return this._buffers.has(e.toString());
	}
	get(e) {
		return q(this.has(e), `ToneAudioBuffers has no buffer named: ${e}`), this._buffers.get(e.toString());
	}
	_bufferLoaded(e) {
		this._loadingCount--, this._loadingCount === 0 && e && e();
	}
	get loaded() {
		return Array.from(this._buffers).every(([e, t]) => t.loaded);
	}
	add(e, t, n = Z, r = Z) {
		return Ku(t) ? (this.baseUrl && t.trim().substring(0, 11).toLowerCase() === "data:audio/" && (this.baseUrl = ""), this._buffers.set(e.toString(), new Bd(this.baseUrl + t, n, r))) : this._buffers.set(e.toString(), new Bd(t, n, r)), this;
	}
	dispose() {
		return super.dispose(), this._buffers.forEach((e) => e.dispose()), this._buffers.clear(), this;
	}
}, Df = class extends cf {
	constructor() {
		super(...arguments), this.name = "Ticks", this.defaultUnits = "i";
	}
	_now() {
		return this.context.transport.ticks;
	}
	_beatsToUnits(e) {
		return this._getPPQ() * e;
	}
	_secondsToUnits(e) {
		return Math.floor(e / (60 / this._getBpm()) * this._getPPQ());
	}
	_ticksToUnits(e) {
		return e;
	}
	toTicks() {
		return this.valueOf();
	}
	toSeconds() {
		return this.valueOf() / this._getPPQ() * (60 / this._getBpm());
	}
}, Of = class extends lf {
	constructor() {
		super(...arguments), this.name = "Draw", this.expiration = .25, this.anticipation = .008, this._events = new Od(), this._boundDrawLoop = this._drawLoop.bind(this), this._animationFrame = -1;
	}
	schedule(e, t) {
		return this._events.add({
			callback: e,
			time: this.toSeconds(t)
		}), this._events.length === 1 && (this._animationFrame = requestAnimationFrame(this._boundDrawLoop)), this;
	}
	cancel(e) {
		return this._events.cancel(this.toSeconds(e)), this;
	}
	_drawLoop() {
		let e = this.context.currentTime;
		this._events.forEachBefore(e + this.anticipation, (t) => {
			e - t.time <= this.expiration && t.callback(), this._events.remove(t);
		}), this._events.length > 0 && (this._animationFrame = requestAnimationFrame(this._boundDrawLoop));
	}
	dispose() {
		return super.dispose(), this._events.dispose(), cancelAnimationFrame(this._animationFrame), this;
	}
};
Ad((e) => {
	e.draw = new Of({ context: e });
}), Nd((e) => {
	e.draw.dispose();
});
// node_modules/tone/build/esm/core/util/IntervalTimeline.js
var kf = class extends xd {
	constructor() {
		super(...arguments), this.name = "IntervalTimeline", this._root = null, this._length = 0;
	}
	add(e) {
		q(K(e.time), "Events must have a time property"), q(K(e.duration), "Events must have a duration parameter"), e.time = e.time.valueOf();
		let t = new Af(e.time, e.time + e.duration, e);
		for (this._root === null ? this._root = t : this._root.insert(t), this._length++; t !== null;) t.updateHeight(), t.updateMax(), this._rebalance(t), t = t.parent;
		return this;
	}
	remove(e) {
		if (this._root !== null) {
			let t = [];
			this._root.search(e.time, t);
			for (let n of t) if (n.event === e) {
				this._removeNode(n), this._length--;
				break;
			}
		}
		return this;
	}
	get length() {
		return this._length;
	}
	cancel(e) {
		return this.forEachFrom(e, (e) => this.remove(e)), this;
	}
	_setRoot(e) {
		this._root = e, this._root !== null && (this._root.parent = null);
	}
	_replaceNodeInParent(e, t) {
		e.parent === null ? this._setRoot(t) : (e.isLeftChild() ? e.parent.left = t : e.parent.right = t, this._rebalance(e.parent));
	}
	_removeNode(e) {
		if (e.left === null && e.right === null) this._replaceNodeInParent(e, null);
		else if (e.right === null) this._replaceNodeInParent(e, e.left);
		else if (e.left === null) this._replaceNodeInParent(e, e.right);
		else {
			let t = e.getBalance(), n, r = null;
			if (t > 0) {
				if (e.left.right === null) n = e.left, n.right = e.right, r = n;
				else {
					for (n = e.left.right; n.right !== null;) n = n.right;
					n.parent && (n.parent.right = n.left, r = n.parent, n.left = e.left, n.right = e.right);
				}
			} else if (e.right.left === null) n = e.right, n.left = e.left, r = n;
			else {
				for (n = e.right.left; n.left !== null;) n = n.left;
				n.parent && (n.parent.left = n.right, r = n.parent, n.left = e.left, n.right = e.right);
			}
			e.parent === null ? this._setRoot(n) : e.isLeftChild() ? e.parent.left = n : e.parent.right = n, r && this._rebalance(r);
		}
		e.dispose();
	}
	_rotateLeft(e) {
		let t = e.parent, n = e.isLeftChild(), r = e.right;
		r && (e.right = r.left, r.left = e), t === null ? this._setRoot(r) : n ? t.left = r : t.right = r;
	}
	_rotateRight(e) {
		let t = e.parent, n = e.isLeftChild(), r = e.left;
		r && (e.left = r.right, r.right = e), t === null ? this._setRoot(r) : n ? t.left = r : t.right = r;
	}
	_rebalance(e) {
		let t = e.getBalance();
		t > 1 && e.left ? e.left.getBalance() < 0 ? this._rotateLeft(e.left) : this._rotateRight(e) : t < -1 && e.right && (e.right.getBalance() > 0 ? this._rotateRight(e.right) : this._rotateLeft(e));
	}
	get(e) {
		if (this._root !== null) {
			let t = [];
			if (this._root.search(e, t), t.length > 0) {
				let e = t[0];
				for (let n = 1; n < t.length; n++) t[n].low > e.low && (e = t[n]);
				return e.event;
			}
		}
		return null;
	}
	forEach(e) {
		if (this._root !== null) {
			let t = [];
			this._root.traverse((e) => t.push(e)), t.forEach((t) => {
				t.event && e(t.event);
			});
		}
		return this;
	}
	forEachAtTime(e, t) {
		if (this._root !== null) {
			let n = [];
			this._root.search(e, n), n.forEach((e) => {
				e.event && t(e.event);
			});
		}
		return this;
	}
	forEachFrom(e, t) {
		if (this._root !== null) {
			let n = [];
			this._root.searchAfter(e, n), n.forEach((e) => {
				e.event && t(e.event);
			});
		}
		return this;
	}
	dispose() {
		return super.dispose(), this._root !== null && this._root.traverse((e) => e.dispose()), this._root = null, this;
	}
}, Af = class {
	constructor(e, t, n) {
		this._left = null, this._right = null, this.parent = null, this.height = 0, this.event = n, this.low = e, this.high = t, this.max = this.high;
	}
	insert(e) {
		e.low <= this.low ? this.left === null ? this.left = e : this.left.insert(e) : this.right === null ? this.right = e : this.right.insert(e);
	}
	search(e, t) {
		e > this.max || (this.left !== null && this.left.search(e, t), this.low <= e && this.high > e && t.push(this), this.low > e || this.right !== null && this.right.search(e, t));
	}
	searchAfter(e, t) {
		this.low >= e && (t.push(this), this.left !== null && this.left.searchAfter(e, t)), this.right !== null && this.right.searchAfter(e, t);
	}
	traverse(e) {
		e(this), this.left !== null && this.left.traverse(e), this.right !== null && this.right.traverse(e);
	}
	updateHeight() {
		this.height = this.left !== null && this.right !== null ? Math.max(this.left.height, this.right.height) + 1 : this.right === null ? this.left === null ? 0 : this.left.height + 1 : this.right.height + 1;
	}
	updateMax() {
		this.max = this.high, this.left !== null && (this.max = Math.max(this.max, this.left.max)), this.right !== null && (this.max = Math.max(this.max, this.right.max));
	}
	getBalance() {
		let e = 0;
		return this.left !== null && this.right !== null ? e = this.left.height - this.right.height : this.left === null ? this.right !== null && (e = -(this.right.height + 1)) : e = this.left.height + 1, e;
	}
	isLeftChild() {
		return this.parent !== null && this.parent.left === this;
	}
	get left() {
		return this._left;
	}
	set left(e) {
		this._left = e, e !== null && (e.parent = this), this.updateHeight(), this.updateMax();
	}
	get right() {
		return this._right;
	}
	set right(e) {
		this._right = e, e !== null && (e.parent = this), this.updateHeight(), this.updateMax();
	}
	dispose() {
		this.parent = null, this._left = null, this._right = null, this.event = null;
	}
}, jf = class extends xd {
	constructor(e) {
		super(), this.name = "TimelineValue", this._timeline = new Od({ memory: 10 }), this._initialValue = e;
	}
	set(e, t) {
		return this._timeline.add({
			value: e,
			time: t
		}), this;
	}
	get(e) {
		let t = this._timeline.get(e);
		return t ? t.value : this._initialValue;
	}
}, Mf = class e extends $ {
	constructor() {
		super(Y(e.getDefaults(), arguments, ["context"]));
	}
	connect(e, t = 0, n = 0) {
		return vf(this, e, t, n), this;
	}
}, Nf = class e extends Mf {
	constructor() {
		let t = Y(e.getDefaults(), arguments, ["mapping", "length"]);
		super(t), this.name = "WaveShaper", this._shaper = this.context.createWaveShaper(), this.input = this._shaper, this.output = this._shaper, Gu(t.mapping) || t.mapping instanceof Float32Array ? this.curve = Float32Array.from(t.mapping) : Vu(t.mapping) && this.setMap(t.mapping, t.length);
	}
	static getDefaults() {
		return Object.assign(_f.getDefaults(), { length: 1024 });
	}
	setMap(e, t = 1024) {
		let n = new Float32Array(t);
		for (let r = 0, i = t; r < i; r++) {
			let t = r / (i - 1) * 2 - 1;
			n[r] = e(t, r);
		}
		return this.curve = n, this;
	}
	get curve() {
		return this._shaper.curve;
	}
	set curve(e) {
		this._shaper.curve = e;
	}
	get oversample() {
		return this._shaper.oversample;
	}
	set oversample(e) {
		q([
			"none",
			"2x",
			"4x"
		].some((t) => t.includes(e)), "oversampling must be either 'none', '2x', or '4x'"), this._shaper.oversample = e;
	}
	dispose() {
		return super.dispose(), this._shaper.disconnect(), this;
	}
}, Pf = class e extends Mf {
	constructor() {
		let t = Y(e.getDefaults(), arguments, ["value"]);
		super(t), this.name = "Pow", this._exponentScaler = this.input = this.output = new Nf({
			context: this.context,
			mapping: this._expFunc(t.value),
			length: 8192
		}), this._exponent = t.value;
	}
	static getDefaults() {
		return Object.assign(Mf.getDefaults(), { value: 1 });
	}
	_expFunc(e) {
		return (t) => Math.abs(t) ** +e;
	}
	get value() {
		return this._exponent;
	}
	set value(e) {
		this._exponent = e, this._exponentScaler.setMap(this._expFunc(this._exponent));
	}
	dispose() {
		return super.dispose(), this._exponentScaler.dispose(), this;
	}
}, Ff = class e {
	constructor(t, n) {
		this.id = e._eventId++, this._remainderTime = 0;
		let r = Object.assign(e.getDefaults(), n);
		this.transport = t, this.callback = r.callback, this._once = r.once, this.time = Math.floor(r.time), this._remainderTime = r.time - this.time;
	}
	static getDefaults() {
		return {
			callback: Z,
			once: !1,
			time: 0
		};
	}
	get floatTime() {
		return this.time + this._remainderTime;
	}
	invoke(e) {
		if (this.callback) {
			let t = this.transport.bpm.getDurationOfTicks(1, e);
			this.callback(e + this._remainderTime * t), this._once && this.transport.clear(this.id);
		}
	}
	dispose() {
		return this.callback = void 0, this;
	}
};
Ff._eventId = 0;
// node_modules/tone/build/esm/core/clock/TransportRepeatEvent.js
var If = class e extends Ff {
	constructor(t, n) {
		super(t, n), this._currentId = -1, this._nextId = -1, this._nextTick = this.time, this._boundRestart = this._restart.bind(this);
		let r = Object.assign(e.getDefaults(), n);
		this.duration = r.duration, this._interval = r.interval, this._nextTick = r.time, this.transport.on("start", this._boundRestart), this.transport.on("loopStart", this._boundRestart), this.transport.on("ticks", this._boundRestart), this.context = this.transport.context, this._restart();
	}
	static getDefaults() {
		return Object.assign({}, Ff.getDefaults(), {
			duration: Infinity,
			interval: 1,
			once: !1
		});
	}
	invoke(e) {
		this._createEvents(e), super.invoke(e);
	}
	_createEvent() {
		return Td(this._nextTick, this.floatTime + this.duration) ? this.transport.scheduleOnce(this.invoke.bind(this), new Df(this.context, this._nextTick).toSeconds()) : -1;
	}
	_createEvents(e) {
		Td(this._nextTick + this._interval, this.floatTime + this.duration) && (this._nextTick += this._interval, this._currentId = this._nextId, this._nextId = this.transport.scheduleOnce(this.invoke.bind(this), new Df(this.context, this._nextTick).toSeconds()));
	}
	_restart(e) {
		this.transport.clear(this._currentId), this.transport.clear(this._nextId), this._nextTick = this.floatTime;
		let t = this.transport.getTicksAtTime(e);
		Cd(t, this.time) && (this._nextTick = this.floatTime + Math.ceil((t - this.floatTime) / this._interval) * this._interval), this._currentId = this._createEvent(), this._nextTick += this._interval, this._nextId = this._createEvent();
	}
	dispose() {
		return super.dispose(), this.transport.clear(this._currentId), this.transport.clear(this._nextId), this.transport.off("start", this._boundRestart), this.transport.off("loopStart", this._boundRestart), this.transport.off("ticks", this._boundRestart), this;
	}
}, Lf = class e extends lf {
	constructor() {
		let t = Y(e.getDefaults(), arguments);
		super(t), this.name = "Transport", this._loop = new jf(!1), this._loopStart = 0, this._loopEnd = 0, this._scheduledEvents = {}, this._timeline = new Od(), this._repeatedEvents = new kf(), this._syncedSignals = [], this._swingAmount = 0, this._ppq = t.ppq, this._clock = new Sf({
			callback: this._processTick.bind(this),
			context: this.context,
			frequency: 0,
			units: "bpm"
		}), this._bindClockEvents(), this.bpm = this._clock.frequency, this._clock.frequency.multiplier = t.ppq, this.bpm.setValueAtTime(t.bpm, 0), X(this, "bpm"), this._timeSignature = t.timeSignature, this._swingTicks = t.ppq / 2;
	}
	static getDefaults() {
		return Object.assign(lf.getDefaults(), {
			bpm: 120,
			loopEnd: "4m",
			loopStart: 0,
			ppq: 192,
			swing: 0,
			swingSubdivision: "8n",
			timeSignature: 4
		});
	}
	_processTick(e, t) {
		if (this._loop.get(e) && t >= this._loopEnd && (this.emit("loopEnd", e), this._clock.setTicksAtTime(this._loopStart, e), t = this._loopStart, this.emit("loopStart", e, this._clock.getSecondsAtTime(e)), this.emit("loop", e)), this._swingAmount > 0 && t % this._ppq !== 0 && t % (this._swingTicks * 2) != 0) {
			let n = t % (this._swingTicks * 2) / (this._swingTicks * 2), r = Math.sin(n * Math.PI) * this._swingAmount;
			e += new Df(this.context, this._swingTicks * 2 / 3).toSeconds() * r;
		}
		Qu(!0), this._timeline.forEachAtTime(t, (t) => t.invoke(e)), Qu(!1);
	}
	schedule(e, t) {
		let n = new Ff(this, {
			callback: e,
			time: new cf(this.context, t).toTicks()
		});
		return this._addEvent(n, this._timeline);
	}
	scheduleRepeat(e, t, n, r = Infinity) {
		let i = new If(this, {
			callback: e,
			duration: new rf(this.context, r).toTicks(),
			interval: new rf(this.context, t).toTicks(),
			time: new cf(this.context, n).toTicks()
		});
		return this._addEvent(i, this._repeatedEvents);
	}
	scheduleOnce(e, t) {
		let n = new Ff(this, {
			callback: e,
			once: !0,
			time: new cf(this.context, t).toTicks()
		});
		return this._addEvent(n, this._timeline);
	}
	clear(e) {
		if (this._scheduledEvents.hasOwnProperty(e)) {
			let t = this._scheduledEvents[e.toString()];
			t.timeline.remove(t.event), t.event.dispose(), delete this._scheduledEvents[e.toString()];
		}
		return this;
	}
	_addEvent(e, t) {
		return this._scheduledEvents[e.id.toString()] = {
			event: e,
			timeline: t
		}, t.add(e), e.id;
	}
	cancel(e = 0) {
		let t = this.toTicks(e);
		return this._timeline.forEachFrom(t, (e) => this.clear(e.id)), this._repeatedEvents.forEachFrom(t, (e) => this.clear(e.id)), this;
	}
	_bindClockEvents() {
		this._clock.on("start", (e, t) => {
			t = new Df(this.context, t).toSeconds(), this.emit("start", e, t);
		}), this._clock.on("stop", (e) => {
			this.emit("stop", e);
		}), this._clock.on("pause", (e) => {
			this.emit("pause", e);
		});
	}
	get state() {
		return this._clock.getStateAtTime(this.now());
	}
	start(e, t) {
		this.context.resume();
		let n;
		return K(t) && (n = this.toTicks(t)), this._clock.start(e, n), this;
	}
	stop(e) {
		return this._clock.stop(e), this;
	}
	pause(e) {
		return this._clock.pause(e), this;
	}
	toggle(e) {
		return e = this.toSeconds(e), this._clock.getStateAtTime(e) === "started" ? this.stop(e) : this.start(e), this;
	}
	get timeSignature() {
		return this._timeSignature;
	}
	set timeSignature(e) {
		Gu(e) && (e = e[0] / e[1] * 4), this._timeSignature = e;
	}
	get loopStart() {
		return new rf(this.context, this._loopStart, "i").toSeconds();
	}
	set loopStart(e) {
		this._loopStart = this.toTicks(e);
	}
	get loopEnd() {
		return new rf(this.context, this._loopEnd, "i").toSeconds();
	}
	set loopEnd(e) {
		this._loopEnd = this.toTicks(e);
	}
	get loop() {
		return this._loop.get(this.now());
	}
	set loop(e) {
		this._loop.set(e, this.now());
	}
	setLoopPoints(e, t) {
		return this.loopStart = e, this.loopEnd = t, this;
	}
	get swing() {
		return this._swingAmount;
	}
	set swing(e) {
		this._swingAmount = e;
	}
	get swingSubdivision() {
		return new Df(this.context, this._swingTicks).toNotation();
	}
	set swingSubdivision(e) {
		this._swingTicks = this.toTicks(e);
	}
	get position() {
		let e = this.now(), t = this._clock.getTicksAtTime(e);
		return new Df(this.context, t).toBarsBeatsSixteenths();
	}
	set position(e) {
		let t = this.toTicks(e);
		this.ticks = t;
	}
	get seconds() {
		return this._clock.seconds;
	}
	set seconds(e) {
		let t = this.now(), n = this._clock.frequency.timeToTicks(e, t);
		this.ticks = n;
	}
	get progress() {
		if (this.loop) {
			let e = this.now();
			return (this._clock.getTicksAtTime(e) - this._loopStart) / (this._loopEnd - this._loopStart);
		}
		return 0;
	}
	get ticks() {
		return this._clock.ticks;
	}
	set ticks(e) {
		if (this._clock.ticks !== e) {
			let t = this.now();
			if (this.state === "started") {
				let n = this._clock.getTicksAtTime(t), r = t + this._clock.frequency.getDurationOfTicks(Math.ceil(n) - n, t);
				this.emit("stop", r), this._clock.setTicksAtTime(e, r), this.emit("start", r, this._clock.getSecondsAtTime(r));
			} else this.emit("ticks", t), this._clock.setTicksAtTime(e, t);
		}
	}
	getTicksAtTime(e) {
		return this._clock.getTicksAtTime(e);
	}
	getSecondsAtTime(e) {
		return this._clock.getSecondsAtTime(e);
	}
	get PPQ() {
		return this._clock.frequency.multiplier;
	}
	set PPQ(e) {
		this._clock.frequency.multiplier = e;
	}
	nextSubdivision(e) {
		if (e = this.toTicks(e), this.state !== "started") return 0;
		{
			let t = this.now(), n = this.getTicksAtTime(t), r = e - n % e;
			return this._clock.nextTickTime(r, t);
		}
	}
	syncSignal(e, t) {
		let n = this.now(), r = this.bpm, i = 1 / (60 / r.getValueAtTime(n) / this.PPQ), a = [];
		if (e.units === "time") {
			let e = 1 / 64 / i, t = new mf(e), n = new Pf(-1), o = new mf(e);
			r.chain(t, n, o), r = o, i = 1 / i, a = [
				t,
				n,
				o
			];
		}
		t ||= e.getValueAtTime(n) === 0 ? 0 : e.getValueAtTime(n) / i;
		let o = new mf(t);
		return r.connect(o), o.connect(e._param), a.push(o), this._syncedSignals.push({
			initial: e.value,
			nodes: a,
			signal: e
		}), e.value = 0, this;
	}
	unsyncSignal(e) {
		for (let t = this._syncedSignals.length - 1; t >= 0; t--) {
			let n = this._syncedSignals[t];
			n.signal === e && (n.nodes.forEach((e) => e.dispose()), n.signal.value = n.initial, this._syncedSignals.splice(t, 1));
		}
		return this;
	}
	dispose() {
		return super.dispose(), this._clock.dispose(), zd(this, "bpm"), this._timeline.dispose(), this._repeatedEvents.dispose(), this;
	}
};
Fd.mixin(Lf), Ad((e) => {
	e.transport = new Lf({ context: e });
}), Nd((e) => {
	e.transport.dispose();
});
// node_modules/tone/build/esm/source/Source.js
var Rf = class extends $ {
	constructor(e) {
		super(e), this.input = void 0, this._state = new uf("stopped"), this._synced = !1, this._scheduled = [], this._syncedStart = Z, this._syncedStop = Z, this._state.memory = 100, this._state.increasing = !0, this._volume = this.output = new Cf({
			context: this.context,
			mute: e.mute,
			volume: e.volume
		}), this.volume = this._volume.volume, X(this, "volume"), this.onstop = e.onstop;
	}
	static getDefaults() {
		return Object.assign($.getDefaults(), {
			mute: !1,
			onstop: Z,
			volume: 0
		});
	}
	get state() {
		return this._synced ? this.context.transport.state === "started" ? this._state.getValueAtTime(this.context.transport.seconds) : "stopped" : this._state.getValueAtTime(this.now());
	}
	get mute() {
		return this._volume.mute;
	}
	set mute(e) {
		this._volume.mute = e;
	}
	_clampToCurrentTime(e) {
		return this._synced ? e : Math.max(e, this.context.currentTime);
	}
	start(e, t, n) {
		let r = Bu(e) && this._synced ? this.context.transport.seconds : this.toSeconds(e);
		if (r = this._clampToCurrentTime(r), !this._synced && this._state.getValueAtTime(r) === "started") q(Cd(r, this._state.get(r).time), "Start time must be strictly greater than previous start time"), this._state.cancel(r), this._state.setStateAtTime("started", r), this.log("restart", r), this.restart(r, t, n);
		else if (this.log("start", r), this._state.setStateAtTime("started", r), this._synced) {
			let e = this._state.get(r);
			e && (e.offset = this.toSeconds(yd(t, 0)), e.duration = n ? this.toSeconds(n) : void 0);
			let i = this.context.transport.schedule((e) => {
				this._start(e, t, n);
			}, r);
			this._scheduled.push(i), this.context.transport.state === "started" && this.context.transport.getSecondsAtTime(this.immediate()) > r && this._syncedStart(this.now(), this.context.transport.seconds);
		} else Yu(this.context), this._start(r, t, n);
		return this;
	}
	stop(e) {
		let t = Bu(e) && this._synced ? this.context.transport.seconds : this.toSeconds(e);
		if (t = this._clampToCurrentTime(t), this._state.getValueAtTime(t) === "started" || K(this._state.getNextState("started", t))) {
			if (this.log("stop", t), !this._synced) this._stop(t);
			else {
				let e = this.context.transport.schedule(this._stop.bind(this), t);
				this._scheduled.push(e);
			}
			this._state.cancel(t), this._state.setStateAtTime("stopped", t);
		}
		return this;
	}
	restart(e, t, n) {
		return e = this.toSeconds(e), this._state.getValueAtTime(e) === "started" && (this._state.cancel(e), this._restart(e, t, n)), this;
	}
	sync() {
		return this._synced || (this._synced = !0, this._syncedStart = (e, t) => {
			if (Cd(t, 0)) {
				let n = this._state.get(t);
				if (n && n.state === "started" && n.time !== t) {
					let r = t - this.toSeconds(n.time), i;
					n.duration && (i = this.toSeconds(n.duration) - r), this._start(e, this.toSeconds(n.offset) + r, i);
				}
			}
		}, this._syncedStop = (e) => {
			let t = this.context.transport.getSecondsAtTime(Math.max(e - this.sampleTime, 0));
			this._state.getValueAtTime(t) === "started" && this._stop(e);
		}, this.context.transport.on("start", this._syncedStart), this.context.transport.on("loopStart", this._syncedStart), this.context.transport.on("stop", this._syncedStop), this.context.transport.on("pause", this._syncedStop), this.context.transport.on("loopEnd", this._syncedStop)), this;
	}
	unsync() {
		return this._synced && (this.context.transport.off("stop", this._syncedStop), this.context.transport.off("pause", this._syncedStop), this.context.transport.off("loopEnd", this._syncedStop), this.context.transport.off("start", this._syncedStart), this.context.transport.off("loopStart", this._syncedStart)), this._synced = !1, this._scheduled.forEach((e) => this.context.transport.clear(e)), this._scheduled = [], this._state.cancel(0), this._stop(0), this;
	}
	dispose() {
		return super.dispose(), this.onstop = Z, this.unsync(), this._volume.dispose(), this._state.dispose(), this;
	}
}, zf = class e extends hf {
	constructor() {
		let t = Y(e.getDefaults(), arguments, ["url", "onload"]);
		super(t), this.name = "ToneBufferSource", this._source = this.context.createBufferSource(), this._internalChannels = [this._source], this._sourceStarted = !1, this._sourceStopped = !1, ff(this._source, this._gainNode), this._source.onended = () => this._stopSource(), this.playbackRate = new Q({
			context: this.context,
			param: this._source.playbackRate,
			units: "positive",
			value: t.playbackRate
		}), this.loop = t.loop, this.loopStart = t.loopStart, this.loopEnd = t.loopEnd, this._buffer = new Bd(t.url, t.onload, t.onerror), this._internalChannels.push(this._source);
	}
	static getDefaults() {
		return Object.assign(hf.getDefaults(), {
			url: new Bd(),
			loop: !1,
			loopEnd: 0,
			loopStart: 0,
			onload: Z,
			onerror: Z,
			playbackRate: 1
		});
	}
	get fadeIn() {
		return this._fadeIn;
	}
	set fadeIn(e) {
		this._fadeIn = e;
	}
	get fadeOut() {
		return this._fadeOut;
	}
	set fadeOut(e) {
		this._fadeOut = e;
	}
	get curve() {
		return this._curve;
	}
	set curve(e) {
		this._curve = e;
	}
	start(e, t, n, r = 1) {
		q(this.buffer.loaded, "buffer is either not set or not loaded");
		let i = this.toSeconds(e);
		this._startGain(i, r), t = this.loop ? yd(t, this.loopStart) : yd(t, 0);
		let a = Math.max(this.toSeconds(t), 0);
		if (this.loop) {
			let e = this.toSeconds(this.loopEnd) || this.buffer.duration, t = this.toSeconds(this.loopStart), n = e - t;
			wd(a, e) && (a = (a - t) % n + t), Ed(a, this.buffer.duration) && (a = 0);
		}
		if (this._source.buffer = this.buffer.get(), this._source.loopEnd = this.toSeconds(this.loopEnd) || this.buffer.duration, Td(a, this.buffer.duration) && (this._sourceStarted = !0, this._source.start(i, a)), K(n)) {
			let e = this.toSeconds(n);
			e = Math.max(e, 0), this.stop(i + e);
		}
		return this;
	}
	_stopSource(e) {
		!this._sourceStopped && this._sourceStarted && (this._sourceStopped = !0, this._source.stop(this.toSeconds(e)), this._onended());
	}
	get loopStart() {
		return this._source.loopStart;
	}
	set loopStart(e) {
		this._source.loopStart = this.toSeconds(e);
	}
	get loopEnd() {
		return this._source.loopEnd;
	}
	set loopEnd(e) {
		this._source.loopEnd = this.toSeconds(e);
	}
	get buffer() {
		return this._buffer;
	}
	set buffer(e) {
		this._buffer.set(e);
	}
	get loop() {
		return this._source.loop;
	}
	set loop(e) {
		this._source.loop = e, this._sourceStarted && this.cancelStop();
	}
	dispose() {
		return super.dispose(), this._source.onended = null, this._source.disconnect(), this._buffer.dispose(), this.playbackRate.dispose(), this;
	}
};
// node_modules/tone/build/esm/source/oscillator/OscillatorInterface.js
function Bf(e, t) {
	return J(this, void 0, void 0, function* () {
		let n = t / e.context.sampleRate, r = new Vd(1, n, e.context.sampleRate);
		return new e.constructor(Object.assign(e.get(), {
			frequency: 2 / n,
			detune: 0,
			context: r
		})).toDestination().start(0), (yield r.render()).getChannelData(0);
	});
}
// node_modules/tone/build/esm/source/oscillator/ToneOscillatorNode.js
var Vf = class e extends hf {
	constructor() {
		let t = Y(e.getDefaults(), arguments, ["frequency", "type"]);
		super(t), this.name = "ToneOscillatorNode", this._oscillator = this.context.createOscillator(), this._internalChannels = [this._oscillator], ff(this._oscillator, this._gainNode), this.type = t.type, this.frequency = new Q({
			context: this.context,
			param: this._oscillator.frequency,
			units: "frequency",
			value: t.frequency
		}), this.detune = new Q({
			context: this.context,
			param: this._oscillator.detune,
			units: "cents",
			value: t.detune
		}), X(this, ["frequency", "detune"]);
	}
	static getDefaults() {
		return Object.assign(hf.getDefaults(), {
			detune: 0,
			frequency: 440,
			type: "sine"
		});
	}
	start(e) {
		let t = this.toSeconds(e);
		return this.log("start", t), this._startGain(t), this._oscillator.start(t), this;
	}
	_stopSource(e) {
		this._oscillator.stop(e);
	}
	setPeriodicWave(e) {
		return this._oscillator.setPeriodicWave(e), this;
	}
	get type() {
		return this._oscillator.type;
	}
	set type(e) {
		this._oscillator.type = e;
	}
	dispose() {
		return super.dispose(), this.state === "started" && this.stop(), this._oscillator.disconnect(), this.frequency.dispose(), this.detune.dispose(), this;
	}
}, Hf = class e extends Rf {
	constructor() {
		let t = Y(e.getDefaults(), arguments, ["frequency", "type"]);
		super(t), this.name = "Oscillator", this._oscillator = null, this.frequency = new _f({
			context: this.context,
			units: "frequency",
			value: t.frequency
		}), X(this, "frequency"), this.detune = new _f({
			context: this.context,
			units: "cents",
			value: t.detune
		}), X(this, "detune"), this._partials = t.partials, this._partialCount = t.partialCount, this._type = t.type, t.partialCount && t.type !== "custom" && (this._type = this.baseType + t.partialCount.toString()), this.phase = t.phase;
	}
	static getDefaults() {
		return Object.assign(Rf.getDefaults(), {
			detune: 0,
			frequency: 440,
			partialCount: 0,
			partials: [],
			phase: 0,
			type: "sine"
		});
	}
	_start(e) {
		let t = this.toSeconds(e), n = new Vf({
			context: this.context,
			onended: () => this.onstop(this)
		});
		this._oscillator = n, this._wave ? this._oscillator.setPeriodicWave(this._wave) : this._oscillator.type = this._type, this._oscillator.connect(this.output), this.frequency.connect(this._oscillator.frequency), this.detune.connect(this._oscillator.detune), this._oscillator.start(t);
	}
	_stop(e) {
		let t = this.toSeconds(e);
		this._oscillator && this._oscillator.stop(t);
	}
	_restart(e) {
		let t = this.toSeconds(e);
		return this.log("restart", t), this._oscillator && this._oscillator.cancelStop(), this._state.cancel(t), this;
	}
	syncFrequency() {
		return this.context.transport.syncSignal(this.frequency), this;
	}
	unsyncFrequency() {
		return this.context.transport.unsyncSignal(this.frequency), this;
	}
	_getCachedPeriodicWave() {
		if (this._type === "custom") return e._periodicWaveCache.find((e) => e.phase === this._phase && _d(e.partials, this._partials));
		{
			let t = e._periodicWaveCache.find((e) => e.type === this._type && e.phase === this._phase);
			return this._partialCount = t ? t.partialCount : this._partialCount, t;
		}
	}
	get type() {
		return this._type;
	}
	set type(t) {
		this._type = t;
		let n = [
			"sine",
			"square",
			"sawtooth",
			"triangle"
		].indexOf(t) !== -1;
		if (this._phase === 0 && n) this._wave = void 0, this._partialCount = 0, this._oscillator !== null && (this._oscillator.type = t);
		else {
			let n = this._getCachedPeriodicWave();
			if (K(n)) {
				let { partials: e, wave: t } = n;
				this._wave = t, this._partials = e, this._oscillator !== null && this._oscillator.setPeriodicWave(this._wave);
			} else {
				let [n, r] = this._getRealImaginary(t, this._phase), i = this.context.createPeriodicWave(n, r);
				this._wave = i, this._oscillator !== null && this._oscillator.setPeriodicWave(this._wave), e._periodicWaveCache.push({
					imag: r,
					partialCount: this._partialCount,
					partials: this._partials,
					phase: this._phase,
					real: n,
					type: this._type,
					wave: this._wave
				}), e._periodicWaveCache.length > 100 && e._periodicWaveCache.shift();
			}
		}
	}
	get baseType() {
		return this._type.replace(this.partialCount.toString(), "");
	}
	set baseType(e) {
		this.type = this.partialCount && this._type !== "custom" && e !== "custom" ? e + this.partialCount : e;
	}
	get partialCount() {
		return this._partialCount;
	}
	set partialCount(e) {
		Ju(e, 0);
		let t = this._type, n = /^(sine|triangle|square|sawtooth)(\d+)$/.exec(this._type);
		if (n && (t = n[1]), this._type !== "custom") this.type = e === 0 ? t : t + e.toString();
		else {
			let t = new Float32Array(e);
			this._partials.forEach((e, n) => t[n] = e), this._partials = Array.from(t), this.type = this._type;
		}
	}
	_getRealImaginary(e, t) {
		let n = 2048, r = new Float32Array(n), i = new Float32Array(n), a = 1;
		if (e === "custom") {
			if (a = this._partials.length + 1, this._partialCount = this._partials.length, n = a, this._partials.length === 0) return [r, i];
		} else {
			let t = /^(sine|triangle|square|sawtooth)(\d+)$/.exec(e);
			t ? (a = parseInt(t[2], 10) + 1, this._partialCount = parseInt(t[2], 10), e = t[1], a = Math.max(a, 2), n = a) : this._partialCount = 0, this._partials = [];
		}
		for (let o = 1; o < n; ++o) {
			let n = 2 / (o * Math.PI), s;
			switch (e) {
				case "sine":
					s = +(o <= a), this._partials[o - 1] = s;
					break;
				case "square":
					s = o & 1 ? 2 * n : 0, this._partials[o - 1] = s;
					break;
				case "sawtooth":
					s = n * (o & 1 ? 1 : -1), this._partials[o - 1] = s;
					break;
				case "triangle":
					s = o & 1 ? n * n * 2 * (o - 1 >> 1 & 1 ? -1 : 1) : 0, this._partials[o - 1] = s;
					break;
				case "custom":
					s = this._partials[o - 1];
					break;
				default: throw TypeError("Oscillator: invalid type: " + e);
			}
			s === 0 ? (r[o] = 0, i[o] = 0) : (r[o] = -s * Math.sin(t * o), i[o] = s * Math.cos(t * o));
		}
		return [r, i];
	}
	_inverseFFT(e, t, n) {
		let r = 0, i = e.length;
		for (let a = 0; a < i; a++) r += e[a] * Math.cos(a * n) + t[a] * Math.sin(a * n);
		return r;
	}
	getInitialValue() {
		let [e, t] = this._getRealImaginary(this._type, 0), n = 0, r = Math.PI * 2;
		for (let i = 0; i < 32; i++) n = Math.max(this._inverseFFT(e, t, i / 32 * r), n);
		return Dd(-this._inverseFFT(e, t, this._phase) / n, -1, 1);
	}
	get partials() {
		return this._partials.slice(0, this.partialCount);
	}
	set partials(e) {
		this._partials = e, this._partialCount = this._partials.length, e.length && (this.type = "custom");
	}
	get phase() {
		return this._phase * (180 / Math.PI);
	}
	set phase(e) {
		this._phase = e * Math.PI / 180, this.type = this._type;
	}
	asArray() {
		return J(this, arguments, void 0, function* (e = 1024) {
			return Bf(this, e);
		});
	}
	dispose() {
		return super.dispose(), this._oscillator !== null && this._oscillator.dispose(), this._wave = void 0, this.frequency.dispose(), this.detune.dispose(), this;
	}
};
Hf._periodicWaveCache = [];
// node_modules/tone/build/esm/signal/AudioToGain.js
var Uf = class extends Mf {
	constructor() {
		super(...arguments), this.name = "AudioToGain", this._norm = new Nf({
			context: this.context,
			mapping: (e) => (e + 1) / 2
		}), this.input = this._norm, this.output = this._norm;
	}
	dispose() {
		return super.dispose(), this._norm.dispose(), this;
	}
}, Wf = class e extends _f {
	constructor() {
		let t = Y(e.getDefaults(), arguments, ["value"]);
		super(t), this.name = "Multiply", this.override = !1, this._mult = this.input = this.output = new mf({
			context: this.context,
			minValue: t.minValue,
			maxValue: t.maxValue
		}), this.factor = this._param = this._mult.gain, this.factor.setValueAtTime(t.value, 0);
	}
	static getDefaults() {
		return Object.assign(_f.getDefaults(), { value: 0 });
	}
	dispose() {
		return super.dispose(), this._mult.dispose(), this;
	}
}, Gf = class e extends Rf {
	constructor() {
		let t = Y(e.getDefaults(), arguments, [
			"frequency",
			"type",
			"modulationType"
		]);
		super(t), this.name = "AMOscillator", this._modulationScale = new Uf({ context: this.context }), this._modulationNode = new mf({ context: this.context }), this._carrier = new Hf({
			context: this.context,
			detune: t.detune,
			frequency: t.frequency,
			onstop: () => this.onstop(this),
			phase: t.phase,
			type: t.type
		}), this.frequency = this._carrier.frequency, this.detune = this._carrier.detune, this._modulator = new Hf({
			context: this.context,
			phase: t.phase,
			type: t.modulationType
		}), this.harmonicity = new Wf({
			context: this.context,
			units: "positive",
			value: t.harmonicity
		}), this.frequency.chain(this.harmonicity, this._modulator.frequency), this._modulator.chain(this._modulationScale, this._modulationNode.gain), this._carrier.chain(this._modulationNode, this.output), X(this, [
			"frequency",
			"detune",
			"harmonicity"
		]);
	}
	static getDefaults() {
		return Object.assign(Hf.getDefaults(), {
			harmonicity: 1,
			modulationType: "square"
		});
	}
	_start(e) {
		this._modulator.start(e), this._carrier.start(e);
	}
	_stop(e) {
		this._modulator.stop(e), this._carrier.stop(e);
	}
	_restart(e) {
		this._modulator.restart(e), this._carrier.restart(e);
	}
	get type() {
		return this._carrier.type;
	}
	set type(e) {
		this._carrier.type = e;
	}
	get baseType() {
		return this._carrier.baseType;
	}
	set baseType(e) {
		this._carrier.baseType = e;
	}
	get partialCount() {
		return this._carrier.partialCount;
	}
	set partialCount(e) {
		this._carrier.partialCount = e;
	}
	get modulationType() {
		return this._modulator.type;
	}
	set modulationType(e) {
		this._modulator.type = e;
	}
	get phase() {
		return this._carrier.phase;
	}
	set phase(e) {
		this._carrier.phase = e, this._modulator.phase = e;
	}
	get partials() {
		return this._carrier.partials;
	}
	set partials(e) {
		this._carrier.partials = e;
	}
	asArray() {
		return J(this, arguments, void 0, function* (e = 1024) {
			return Bf(this, e);
		});
	}
	dispose() {
		return super.dispose(), this.frequency.dispose(), this.detune.dispose(), this.harmonicity.dispose(), this._carrier.dispose(), this._modulator.dispose(), this._modulationNode.dispose(), this._modulationScale.dispose(), this;
	}
}, Kf = class e extends Rf {
	constructor() {
		let t = Y(e.getDefaults(), arguments, [
			"frequency",
			"type",
			"modulationType"
		]);
		super(t), this.name = "FMOscillator", this._modulationNode = new mf({
			context: this.context,
			gain: 0
		}), this._carrier = new Hf({
			context: this.context,
			detune: t.detune,
			frequency: 0,
			onstop: () => this.onstop(this),
			phase: t.phase,
			type: t.type
		}), this.detune = this._carrier.detune, this.frequency = new _f({
			context: this.context,
			units: "frequency",
			value: t.frequency
		}), this._modulator = new Hf({
			context: this.context,
			phase: t.phase,
			type: t.modulationType
		}), this.harmonicity = new Wf({
			context: this.context,
			units: "positive",
			value: t.harmonicity
		}), this.modulationIndex = new Wf({
			context: this.context,
			units: "positive",
			value: t.modulationIndex
		}), this.frequency.connect(this._carrier.frequency), this.frequency.chain(this.harmonicity, this._modulator.frequency), this.frequency.chain(this.modulationIndex, this._modulationNode), this._modulator.connect(this._modulationNode.gain), this._modulationNode.connect(this._carrier.frequency), this._carrier.connect(this.output), this.detune.connect(this._modulator.detune), X(this, [
			"modulationIndex",
			"frequency",
			"detune",
			"harmonicity"
		]);
	}
	static getDefaults() {
		return Object.assign(Hf.getDefaults(), {
			harmonicity: 1,
			modulationIndex: 2,
			modulationType: "square"
		});
	}
	_start(e) {
		this._modulator.start(e), this._carrier.start(e);
	}
	_stop(e) {
		this._modulator.stop(e), this._carrier.stop(e);
	}
	_restart(e) {
		return this._modulator.restart(e), this._carrier.restart(e), this;
	}
	get type() {
		return this._carrier.type;
	}
	set type(e) {
		this._carrier.type = e;
	}
	get baseType() {
		return this._carrier.baseType;
	}
	set baseType(e) {
		this._carrier.baseType = e;
	}
	get partialCount() {
		return this._carrier.partialCount;
	}
	set partialCount(e) {
		this._carrier.partialCount = e;
	}
	get modulationType() {
		return this._modulator.type;
	}
	set modulationType(e) {
		this._modulator.type = e;
	}
	get phase() {
		return this._carrier.phase;
	}
	set phase(e) {
		this._carrier.phase = e, this._modulator.phase = e;
	}
	get partials() {
		return this._carrier.partials;
	}
	set partials(e) {
		this._carrier.partials = e;
	}
	asArray() {
		return J(this, arguments, void 0, function* (e = 1024) {
			return Bf(this, e);
		});
	}
	dispose() {
		return super.dispose(), this.frequency.dispose(), this.harmonicity.dispose(), this._carrier.dispose(), this._modulator.dispose(), this._modulationNode.dispose(), this.modulationIndex.dispose(), this;
	}
}, qf = class e extends Rf {
	constructor() {
		let t = Y(e.getDefaults(), arguments, ["frequency", "width"]);
		super(t), this.name = "PulseOscillator", this._widthGate = new mf({
			context: this.context,
			gain: 0
		}), this._thresh = new Nf({
			context: this.context,
			mapping: (e) => e <= 0 ? -1 : 1
		}), this.width = new _f({
			context: this.context,
			units: "audioRange",
			value: t.width
		}), this._triangle = new Hf({
			context: this.context,
			detune: t.detune,
			frequency: t.frequency,
			onstop: () => this.onstop(this),
			phase: t.phase,
			type: "triangle"
		}), this.frequency = this._triangle.frequency, this.detune = this._triangle.detune, this._triangle.chain(this._thresh, this.output), this.width.chain(this._widthGate, this._thresh), X(this, [
			"width",
			"frequency",
			"detune"
		]);
	}
	static getDefaults() {
		return Object.assign(Rf.getDefaults(), {
			detune: 0,
			frequency: 440,
			phase: 0,
			type: "pulse",
			width: .2
		});
	}
	_start(e) {
		e = this.toSeconds(e), this._triangle.start(e), this._widthGate.gain.setValueAtTime(1, e);
	}
	_stop(e) {
		e = this.toSeconds(e), this._triangle.stop(e), this._widthGate.gain.cancelScheduledValues(e), this._widthGate.gain.setValueAtTime(0, e);
	}
	_restart(e) {
		this._triangle.restart(e), this._widthGate.gain.cancelScheduledValues(e), this._widthGate.gain.setValueAtTime(1, e);
	}
	get phase() {
		return this._triangle.phase;
	}
	set phase(e) {
		this._triangle.phase = e;
	}
	get type() {
		return "pulse";
	}
	get baseType() {
		return "pulse";
	}
	get partials() {
		return [];
	}
	get partialCount() {
		return 0;
	}
	set carrierType(e) {
		this._triangle.type = e;
	}
	asArray() {
		return J(this, arguments, void 0, function* (e = 1024) {
			return Bf(this, e);
		});
	}
	dispose() {
		return super.dispose(), this._triangle.dispose(), this.width.dispose(), this._widthGate.dispose(), this._thresh.dispose(), this;
	}
}, Jf = class e extends Rf {
	constructor() {
		let t = Y(e.getDefaults(), arguments, [
			"frequency",
			"type",
			"spread"
		]);
		super(t), this.name = "FatOscillator", this._oscillators = [], this.frequency = new _f({
			context: this.context,
			units: "frequency",
			value: t.frequency
		}), this.detune = new _f({
			context: this.context,
			units: "cents",
			value: t.detune
		}), this._spread = t.spread, this._type = t.type, this._phase = t.phase, this._partials = t.partials, this._partialCount = t.partialCount, this.count = t.count, X(this, ["frequency", "detune"]);
	}
	static getDefaults() {
		return Object.assign(Hf.getDefaults(), {
			count: 3,
			spread: 20,
			type: "sawtooth"
		});
	}
	_start(e) {
		e = this.toSeconds(e), this._forEach((t) => t.start(e));
	}
	_stop(e) {
		e = this.toSeconds(e), this._forEach((t) => t.stop(e));
	}
	_restart(e) {
		this._forEach((t) => t.restart(e));
	}
	_forEach(e) {
		for (let t = 0; t < this._oscillators.length; t++) e(this._oscillators[t], t);
	}
	get type() {
		return this._type;
	}
	set type(e) {
		this._type = e, this._forEach((t) => t.type = e);
	}
	get spread() {
		return this._spread;
	}
	set spread(e) {
		if (this._spread = e, this._oscillators.length > 1) {
			let t = -e / 2, n = e / (this._oscillators.length - 1);
			this._forEach((e, r) => e.detune.value = t + n * r);
		}
	}
	get count() {
		return this._oscillators.length;
	}
	set count(e) {
		if (Ju(e, 1), this._oscillators.length !== e) {
			this._forEach((e) => e.dispose()), this._oscillators = [];
			for (let t = 0; t < e; t++) {
				let n = new Hf({
					context: this.context,
					volume: -6 - e * 1.1,
					type: this._type,
					phase: this._phase + t / e * 360,
					partialCount: this._partialCount,
					onstop: t === 0 ? () => this.onstop(this) : Z
				});
				this.type === "custom" && (n.partials = this._partials), this.frequency.connect(n.frequency), this.detune.connect(n.detune), n.detune.overridden = !1, n.connect(this.output), this._oscillators[t] = n;
			}
			this.spread = this._spread, this.state === "started" && this._forEach((e) => e.start());
		}
	}
	get phase() {
		return this._phase;
	}
	set phase(e) {
		this._phase = e, this._forEach((e, t) => e.phase = this._phase + t / this.count * 360);
	}
	get baseType() {
		return this._oscillators[0].baseType;
	}
	set baseType(e) {
		this._forEach((t) => t.baseType = e), this._type = this._oscillators[0].type;
	}
	get partials() {
		return this._oscillators[0].partials;
	}
	set partials(e) {
		this._partials = e, this._partialCount = this._partials.length, e.length && (this._type = "custom", this._forEach((t) => t.partials = e));
	}
	get partialCount() {
		return this._oscillators[0].partialCount;
	}
	set partialCount(e) {
		this._partialCount = e, this._forEach((t) => t.partialCount = e), this._type = this._oscillators[0].type;
	}
	asArray() {
		return J(this, arguments, void 0, function* (e = 1024) {
			return Bf(this, e);
		});
	}
	dispose() {
		return super.dispose(), this.frequency.dispose(), this.detune.dispose(), this._forEach((e) => e.dispose()), this;
	}
}, Yf = class e extends Rf {
	constructor() {
		let t = Y(e.getDefaults(), arguments, ["frequency", "modulationFrequency"]);
		super(t), this.name = "PWMOscillator", this.sourceType = "pwm", this._scale = new Wf({
			context: this.context,
			value: 2
		}), this._pulse = new qf({
			context: this.context,
			frequency: t.modulationFrequency
		}), this._pulse.carrierType = "sine", this.modulationFrequency = this._pulse.frequency, this._modulator = new Hf({
			context: this.context,
			detune: t.detune,
			frequency: t.frequency,
			onstop: () => this.onstop(this),
			phase: t.phase
		}), this.frequency = this._modulator.frequency, this.detune = this._modulator.detune, this._modulator.chain(this._scale, this._pulse.width), this._pulse.connect(this.output), X(this, [
			"modulationFrequency",
			"frequency",
			"detune"
		]);
	}
	static getDefaults() {
		return Object.assign(Rf.getDefaults(), {
			detune: 0,
			frequency: 440,
			modulationFrequency: .4,
			phase: 0,
			type: "pwm"
		});
	}
	_start(e) {
		e = this.toSeconds(e), this._modulator.start(e), this._pulse.start(e);
	}
	_stop(e) {
		e = this.toSeconds(e), this._modulator.stop(e), this._pulse.stop(e);
	}
	_restart(e) {
		this._modulator.restart(e), this._pulse.restart(e);
	}
	get type() {
		return "pwm";
	}
	get baseType() {
		return "pwm";
	}
	get partials() {
		return [];
	}
	get partialCount() {
		return 0;
	}
	get phase() {
		return this._modulator.phase;
	}
	set phase(e) {
		this._modulator.phase = e;
	}
	asArray() {
		return J(this, arguments, void 0, function* (e = 1024) {
			return Bf(this, e);
		});
	}
	dispose() {
		return super.dispose(), this._pulse.dispose(), this._scale.dispose(), this._modulator.dispose(), this;
	}
}, Xf = {
	am: Gf,
	fat: Jf,
	fm: Kf,
	oscillator: Hf,
	pulse: qf,
	pwm: Yf
}, Zf = class e extends Rf {
	constructor() {
		let t = Y(e.getDefaults(), arguments, ["frequency", "type"]);
		super(t), this.name = "OmniOscillator", this.frequency = new _f({
			context: this.context,
			units: "frequency",
			value: t.frequency
		}), this.detune = new _f({
			context: this.context,
			units: "cents",
			value: t.detune
		}), X(this, ["frequency", "detune"]), this.set(t);
	}
	static getDefaults() {
		return Object.assign(Hf.getDefaults(), Kf.getDefaults(), Gf.getDefaults(), Jf.getDefaults(), qf.getDefaults(), Yf.getDefaults());
	}
	_start(e) {
		this._oscillator.start(e);
	}
	_stop(e) {
		this._oscillator.stop(e);
	}
	_restart(e) {
		return this._oscillator.restart(e), this;
	}
	get type() {
		let e = "";
		return [
			"am",
			"fm",
			"fat"
		].some((e) => this._sourceType === e) && (e = this._sourceType), e + this._oscillator.type;
	}
	set type(e) {
		e.substr(0, 2) === "fm" ? (this._createNewOscillator("fm"), this._oscillator = this._oscillator, this._oscillator.type = e.substr(2)) : e.substr(0, 2) === "am" ? (this._createNewOscillator("am"), this._oscillator = this._oscillator, this._oscillator.type = e.substr(2)) : e.substr(0, 3) === "fat" ? (this._createNewOscillator("fat"), this._oscillator = this._oscillator, this._oscillator.type = e.substr(3)) : e === "pwm" ? (this._createNewOscillator("pwm"), this._oscillator = this._oscillator) : e === "pulse" ? this._createNewOscillator("pulse") : (this._createNewOscillator("oscillator"), this._oscillator = this._oscillator, this._oscillator.type = e);
	}
	get partials() {
		return this._oscillator.partials;
	}
	set partials(e) {
		!this._getOscType(this._oscillator, "pulse") && !this._getOscType(this._oscillator, "pwm") && (this._oscillator.partials = e);
	}
	get partialCount() {
		return this._oscillator.partialCount;
	}
	set partialCount(e) {
		!this._getOscType(this._oscillator, "pulse") && !this._getOscType(this._oscillator, "pwm") && (this._oscillator.partialCount = e);
	}
	set(e) {
		return Reflect.has(e, "type") && e.type && (this.type = e.type), super.set(e), this;
	}
	_createNewOscillator(e) {
		if (e !== this._sourceType) {
			this._sourceType = e;
			let t = Xf[e], n = this.now();
			if (this._oscillator) {
				let e = this._oscillator;
				e.stop(n), this.context.setTimeout(() => e.dispose(), this.blockTime);
			}
			this._oscillator = new t({ context: this.context }), this.frequency.connect(this._oscillator.frequency), this.detune.connect(this._oscillator.detune), this._oscillator.connect(this.output), this._oscillator.onstop = () => this.onstop(this), this.state === "started" && this._oscillator.start(n);
		}
	}
	get phase() {
		return this._oscillator.phase;
	}
	set phase(e) {
		this._oscillator.phase = e;
	}
	get sourceType() {
		return this._sourceType;
	}
	set sourceType(e) {
		let t = "sine";
		this._oscillator.type !== "pwm" && this._oscillator.type !== "pulse" && (t = this._oscillator.type), e === "fm" ? this.type = "fm" + t : e === "am" ? this.type = "am" + t : e === "fat" ? this.type = "fat" + t : e === "oscillator" ? this.type = t : e === "pulse" ? this.type = "pulse" : e === "pwm" && (this.type = "pwm");
	}
	_getOscType(e, t) {
		return e instanceof Xf[t];
	}
	get baseType() {
		return this._oscillator.baseType;
	}
	set baseType(e) {
		!this._getOscType(this._oscillator, "pulse") && !this._getOscType(this._oscillator, "pwm") && e !== "pulse" && e !== "pwm" && (this._oscillator.baseType = e);
	}
	get width() {
		if (this._getOscType(this._oscillator, "pulse")) return this._oscillator.width;
	}
	get count() {
		if (this._getOscType(this._oscillator, "fat")) return this._oscillator.count;
	}
	set count(e) {
		this._getOscType(this._oscillator, "fat") && Hu(e) && (this._oscillator.count = e);
	}
	get spread() {
		if (this._getOscType(this._oscillator, "fat")) return this._oscillator.spread;
	}
	set spread(e) {
		this._getOscType(this._oscillator, "fat") && Hu(e) && (this._oscillator.spread = e);
	}
	get modulationType() {
		if (this._getOscType(this._oscillator, "fm") || this._getOscType(this._oscillator, "am")) return this._oscillator.modulationType;
	}
	set modulationType(e) {
		(this._getOscType(this._oscillator, "fm") || this._getOscType(this._oscillator, "am")) && Ku(e) && (this._oscillator.modulationType = e);
	}
	get modulationIndex() {
		if (this._getOscType(this._oscillator, "fm")) return this._oscillator.modulationIndex;
	}
	get harmonicity() {
		if (this._getOscType(this._oscillator, "fm") || this._getOscType(this._oscillator, "am")) return this._oscillator.harmonicity;
	}
	get modulationFrequency() {
		if (this._getOscType(this._oscillator, "pwm")) return this._oscillator.modulationFrequency;
	}
	asArray() {
		return J(this, arguments, void 0, function* (e = 1024) {
			return Bf(this, e);
		});
	}
	dispose() {
		return super.dispose(), this.detune.dispose(), this.frequency.dispose(), this._oscillator.dispose(), this;
	}
};
// node_modules/tone/build/esm/core/util/Decorator.js
function Qf(e, t = Infinity) {
	let n = /* @__PURE__ */ new WeakMap();
	return function(r, i) {
		Reflect.defineProperty(r, i, {
			configurable: !0,
			enumerable: !0,
			get: function() {
				return n.get(this);
			},
			set: function(r) {
				Ju(r, e, t), n.set(this, r);
			}
		});
	};
}
function $f(e, t = Infinity) {
	let n = /* @__PURE__ */ new WeakMap();
	return function(r, i) {
		Reflect.defineProperty(r, i, {
			configurable: !0,
			enumerable: !0,
			get: function() {
				return n.get(this);
			},
			set: function(r) {
				Ju(this.toSeconds(r), e, t), n.set(this, r);
			}
		});
	};
}
// node_modules/tone/build/esm/source/buffer/Player.js
var ep = class e extends Rf {
	constructor() {
		let t = Y(e.getDefaults(), arguments, ["url", "onload"]);
		super(t), this.name = "Player", this._activeSources = /* @__PURE__ */ new Set(), this._buffer = new Bd({
			onload: this._onload.bind(this, t.onload),
			onerror: t.onerror,
			reverse: t.reverse,
			url: t.url
		}), this.autostart = t.autostart, this._loop = t.loop, this._loopStart = t.loopStart, this._loopEnd = t.loopEnd, this._playbackRate = t.playbackRate, this.fadeIn = t.fadeIn, this.fadeOut = t.fadeOut;
	}
	static getDefaults() {
		return Object.assign(Rf.getDefaults(), {
			autostart: !1,
			fadeIn: 0,
			fadeOut: 0,
			loop: !1,
			loopEnd: 0,
			loopStart: 0,
			onload: Z,
			onerror: Z,
			playbackRate: 1,
			reverse: !1
		});
	}
	load(e) {
		return J(this, void 0, void 0, function* () {
			return yield this._buffer.load(e), this._onload(), this;
		});
	}
	_onload(e = Z) {
		e(), this.autostart && this.start();
	}
	_onSourceEnd(e) {
		this.onstop(this), this._activeSources.delete(e), this._activeSources.size === 0 && !this._synced && this._state.getValueAtTime(this.now()) === "started" && (this._state.cancel(this.now()), this._state.setStateAtTime("stopped", this.now()));
	}
	start(e, t, n) {
		return super.start(e, t, n), this;
	}
	_start(e, t, n) {
		t = this._loop ? yd(t, this._loopStart) : yd(t, 0);
		let r = this.toSeconds(t), i = n;
		n = yd(n, Math.max(this._buffer.duration - r, 0));
		let a = this.toSeconds(n);
		a /= this._playbackRate, e = this.toSeconds(e);
		let o = new zf({
			url: this._buffer,
			context: this.context,
			fadeIn: this.fadeIn,
			fadeOut: this.fadeOut,
			loop: this._loop,
			loopEnd: this._loopEnd,
			loopStart: this._loopStart,
			onended: this._onSourceEnd.bind(this),
			playbackRate: this._playbackRate
		}).connect(this.output);
		!this._loop && !this._synced && (this._state.cancel(e + a), this._state.setStateAtTime("stopped", e + a, { implicitEnd: !0 })), this._activeSources.add(o), this._loop && Bu(i) ? o.start(e, r) : o.start(e, r, a - this.toSeconds(this.fadeOut));
	}
	_stop(e) {
		let t = this.toSeconds(e);
		this._activeSources.forEach((e) => e.stop(t));
	}
	restart(e, t, n) {
		return super.restart(e, t, n), this;
	}
	_restart(e, t, n) {
		var r;
		(r = [...this._activeSources].pop()) == null || r.stop(e), this._start(e, t, n);
	}
	seek(e, t) {
		let n = this.toSeconds(t);
		if (this._state.getValueAtTime(n) === "started") {
			let t = this.toSeconds(e);
			this._stop(n), this._start(n, t);
		}
		return this;
	}
	setLoopPoints(e, t) {
		return this.loopStart = e, this.loopEnd = t, this;
	}
	get loopStart() {
		return this._loopStart;
	}
	set loopStart(e) {
		this._loopStart = e, this.buffer.loaded && Ju(this.toSeconds(e), 0, this.buffer.duration), this._activeSources.forEach((t) => {
			t.loopStart = e;
		});
	}
	get loopEnd() {
		return this._loopEnd;
	}
	set loopEnd(e) {
		this._loopEnd = e, this.buffer.loaded && Ju(this.toSeconds(e), 0, this.buffer.duration), this._activeSources.forEach((t) => {
			t.loopEnd = e;
		});
	}
	get buffer() {
		return this._buffer;
	}
	set buffer(e) {
		this._buffer.set(e);
	}
	get loop() {
		return this._loop;
	}
	set loop(e) {
		if (this._loop !== e && (this._loop = e, this._activeSources.forEach((t) => {
			t.loop = e;
		}), e)) {
			let e = this._state.getNextState("stopped", this.now());
			e && this._state.cancel(e.time);
		}
	}
	get playbackRate() {
		return this._playbackRate;
	}
	set playbackRate(e) {
		this._playbackRate = e;
		let t = this.now(), n = this._state.getNextState("stopped", t);
		n && n.implicitEnd && (this._state.cancel(n.time), this._activeSources.forEach((e) => e.cancelStop())), this._activeSources.forEach((n) => {
			n.playbackRate.setValueAtTime(e, t);
		});
	}
	get reverse() {
		return this._buffer.reverse;
	}
	set reverse(e) {
		this._buffer.reverse = e;
	}
	get loaded() {
		return this._buffer.loaded;
	}
	dispose() {
		return super.dispose(), this._activeSources.forEach((e) => e.dispose()), this._activeSources.clear(), this._buffer.dispose(), this;
	}
};
cd([$f(0)], ep.prototype, "fadeIn", void 0), cd([$f(0)], ep.prototype, "fadeOut", void 0);
// node_modules/tone/build/esm/component/envelope/Envelope.js
var tp = class e extends $ {
	constructor() {
		let t = Y(e.getDefaults(), arguments, [
			"attack",
			"decay",
			"sustain",
			"release"
		]);
		super(t), this.name = "Envelope", this._sig = new _f({
			context: this.context,
			value: 0
		}), this.output = this._sig, this.input = void 0, this.attack = t.attack, this.decay = t.decay, this.sustain = t.sustain, this.release = t.release, this.attackCurve = t.attackCurve, this.releaseCurve = t.releaseCurve, this.decayCurve = t.decayCurve;
	}
	static getDefaults() {
		return Object.assign($.getDefaults(), {
			attack: .01,
			attackCurve: "linear",
			decay: .1,
			decayCurve: "exponential",
			release: 1,
			releaseCurve: "exponential",
			sustain: .5
		});
	}
	get value() {
		return this.getValueAtTime(this.now());
	}
	_getCurve(e, t) {
		if (Ku(e)) return e;
		{
			let n;
			for (n in np) if (np[n][t] === e) return n;
			return e;
		}
	}
	_setCurve(e, t, n) {
		if (Ku(n) && Reflect.has(np, n)) {
			let r = np[n];
			Uu(r) ? e !== "_decayCurve" && (this[e] = r[t]) : this[e] = r;
		} else if (Gu(n) && e !== "_decayCurve") this[e] = n;
		else throw Error("Envelope: invalid curve: " + n);
	}
	get attackCurve() {
		return this._getCurve(this._attackCurve, "In");
	}
	set attackCurve(e) {
		this._setCurve("_attackCurve", "In", e);
	}
	get releaseCurve() {
		return this._getCurve(this._releaseCurve, "Out");
	}
	set releaseCurve(e) {
		this._setCurve("_releaseCurve", "Out", e);
	}
	get decayCurve() {
		return this._getCurve(this._decayCurve, "Out");
	}
	set decayCurve(e) {
		this._setCurve("_decayCurve", "Out", e);
	}
	triggerAttack(e, t = 1) {
		this.log("triggerAttack", e, t), e = this.toSeconds(e);
		let n = this.toSeconds(this.attack), r = this.toSeconds(this.decay), i = this.getValueAtTime(e);
		if (i > 0) {
			let e = 1 / n;
			n = (1 - i) / e;
		}
		if (n < this.sampleTime) this._sig.cancelScheduledValues(e), this._sig.setValueAtTime(t, e);
		else if (this._attackCurve === "linear") this._sig.linearRampTo(t, n, e);
		else if (this._attackCurve === "exponential") this._sig.targetRampTo(t, n, e);
		else {
			this._sig.cancelAndHoldAtTime(e);
			let r = this._attackCurve;
			for (let e = 1; e < r.length; e++) if (r[e - 1] <= i && i <= r[e]) {
				r = this._attackCurve.slice(e), r[0] = i;
				break;
			}
			this._sig.setValueCurveAtTime(r, e, n, t);
		}
		if (r && this.sustain < 1) {
			let i = t * this.sustain, a = e + n;
			this.log("decay", a), this._decayCurve === "linear" ? this._sig.linearRampToValueAtTime(i, r + a) : this._sig.exponentialApproachValueAtTime(i, a, r);
		}
		return this;
	}
	triggerRelease(e) {
		this.log("triggerRelease", e), e = this.toSeconds(e);
		let t = this.getValueAtTime(e);
		if (t > 0) {
			let n = this.toSeconds(this.release);
			n < this.sampleTime ? this._sig.setValueAtTime(0, e) : this._releaseCurve === "linear" ? this._sig.linearRampTo(0, n, e) : this._releaseCurve === "exponential" ? this._sig.targetRampTo(0, n, e) : (q(Gu(this._releaseCurve), "releaseCurve must be either 'linear', 'exponential' or an array"), this._sig.cancelAndHoldAtTime(e), this._sig.setValueCurveAtTime(this._releaseCurve, e, n, t));
		}
		return this;
	}
	getValueAtTime(e) {
		return this._sig.getValueAtTime(e);
	}
	triggerAttackRelease(e, t, n = 1) {
		return t = this.toSeconds(t), this.triggerAttack(t, n), this.triggerRelease(t + this.toSeconds(e)), this;
	}
	cancel(e) {
		return this._sig.cancelScheduledValues(this.toSeconds(e)), this;
	}
	connect(e, t = 0, n = 0) {
		return vf(this, e, t, n), this;
	}
	asArray() {
		return J(this, arguments, void 0, function* (e = 1024) {
			let t = e / this.context.sampleRate, n = new Vd(1, t, this.context.sampleRate), r = this.toSeconds(this.attack) + this.toSeconds(this.decay), i = r + this.toSeconds(this.release), a = i * .1, o = i + a, s = new this.constructor(Object.assign(this.get(), {
				attack: t * this.toSeconds(this.attack) / o,
				decay: t * this.toSeconds(this.decay) / o,
				release: t * this.toSeconds(this.release) / o,
				context: n
			}));
			return s._sig.toDestination(), s.triggerAttackRelease(t * (r + a) / o, 0), (yield n.render()).getChannelData(0);
		});
	}
	dispose() {
		return super.dispose(), this._sig.dispose(), this;
	}
};
cd([$f(0)], tp.prototype, "attack", void 0), cd([$f(0)], tp.prototype, "decay", void 0), cd([Qf(0, 1)], tp.prototype, "sustain", void 0), cd([$f(0)], tp.prototype, "release", void 0);
var np = (() => {
	let e, t, n = [];
	for (e = 0; e < 128; e++) n[e] = Math.sin(e / 127 * (Math.PI / 2));
	let r = [];
	for (e = 0; e < 127; e++) {
		t = e / 127;
		let n = Math.sin(Math.PI * 2 * t * 6.4 - Math.PI / 2) + 1;
		r[e] = n / 10 + t * .83;
	}
	r[127] = 1;
	let i = [];
	for (e = 0; e < 128; e++) i[e] = Math.ceil(e / 127 * 5) / 5;
	let a = [];
	for (e = 0; e < 128; e++) t = e / 127, a[e] = .5 * (1 - Math.cos(Math.PI * t));
	let o = [];
	for (e = 0; e < 128; e++) {
		t = e / 127;
		let n = t ** 3 * 4 + .2, r = Math.cos(n * Math.PI * 2 * t);
		o[e] = Math.abs(r * (1 - t));
	}
	function s(e) {
		let t = Array(e.length);
		for (let n = 0; n < e.length; n++) t[n] = 1 - e[n];
		return t;
	}
	function c(e) {
		return e.slice(0).reverse();
	}
	return {
		bounce: {
			In: s(o),
			Out: o
		},
		cosine: {
			In: n,
			Out: c(n)
		},
		exponential: "exponential",
		linear: "linear",
		ripple: {
			In: r,
			Out: s(r)
		},
		sine: {
			In: a,
			Out: s(a)
		},
		step: {
			In: i,
			Out: s(i)
		}
	};
})(), rp = class e extends $ {
	constructor() {
		let t = Y(e.getDefaults(), arguments);
		super(t), this._scheduledEvents = [], this._synced = !1, this._original_triggerAttack = this.triggerAttack, this._original_triggerRelease = this.triggerRelease, this._syncedRelease = (e) => this._original_triggerRelease(e), this._volume = this.output = new Cf({
			context: this.context,
			volume: t.volume
		}), this.volume = this._volume.volume, X(this, "volume");
	}
	static getDefaults() {
		return Object.assign($.getDefaults(), { volume: 0 });
	}
	sync() {
		return this._syncState() && (this._syncMethod("triggerAttack", 1), this._syncMethod("triggerRelease", 0), this.context.transport.on("stop", this._syncedRelease), this.context.transport.on("pause", this._syncedRelease), this.context.transport.on("loopEnd", this._syncedRelease)), this;
	}
	_syncState() {
		let e = !1;
		return this._synced || (this._synced = !0, e = !0), e;
	}
	_syncMethod(e, t) {
		let n = this["_original_" + e] = this[e];
		this[e] = (...e) => {
			let r = e[t], i = this.context.transport.schedule((r) => {
				e[t] = r, n.apply(this, e);
			}, r);
			this._scheduledEvents.push(i);
		};
	}
	unsync() {
		return this._scheduledEvents.forEach((e) => this.context.transport.clear(e)), this._scheduledEvents = [], this._synced && (this._synced = !1, this.triggerAttack = this._original_triggerAttack, this.triggerRelease = this._original_triggerRelease, this.context.transport.off("stop", this._syncedRelease), this.context.transport.off("pause", this._syncedRelease), this.context.transport.off("loopEnd", this._syncedRelease)), this;
	}
	triggerAttackRelease(e, t, n, r) {
		let i = this.toSeconds(n), a = this.toSeconds(t);
		return this.triggerAttack(e, i, r), this.triggerRelease(i + a), this;
	}
	dispose() {
		return super.dispose(), this._volume.dispose(), this.unsync(), this._scheduledEvents = [], this;
	}
}, ip = class e extends rp {
	constructor() {
		let t = Y(e.getDefaults(), arguments);
		super(t), this.portamento = t.portamento, this.onsilence = t.onsilence;
	}
	static getDefaults() {
		return Object.assign(rp.getDefaults(), {
			detune: 0,
			onsilence: Z,
			portamento: 0
		});
	}
	triggerAttack(e, t, n = 1) {
		this.log("triggerAttack", e, t, n);
		let r = this.toSeconds(t);
		return this._triggerEnvelopeAttack(r, n), this.setNote(e, r), this;
	}
	triggerRelease(e) {
		this.log("triggerRelease", e);
		let t = this.toSeconds(e);
		return this._triggerEnvelopeRelease(t), this;
	}
	setNote(e, t) {
		let n = this.toSeconds(t), r = e instanceof af ? e.toFrequency() : e;
		if (this.portamento > 0 && this.getLevelAtTime(n) > .05) {
			let e = this.toSeconds(this.portamento);
			this.frequency.exponentialRampTo(r, e, n);
		} else this.frequency.setValueAtTime(r, n);
		return this;
	}
};
cd([$f(0)], ip.prototype, "portamento", void 0);
// node_modules/tone/build/esm/component/envelope/AmplitudeEnvelope.js
var ap = class e extends tp {
	constructor() {
		super(Y(e.getDefaults(), arguments, [
			"attack",
			"decay",
			"sustain",
			"release"
		])), this.name = "AmplitudeEnvelope", this._gainNode = new mf({
			context: this.context,
			gain: 0
		}), this.output = this._gainNode, this.input = this._gainNode, this._sig.connect(this._gainNode.gain), this.output = this._gainNode, this.input = this._gainNode;
	}
	dispose() {
		return super.dispose(), this._gainNode.dispose(), this;
	}
}, op = class e extends ip {
	constructor() {
		let t = Y(e.getDefaults(), arguments);
		super(t), this.name = "Synth", this.oscillator = new Zf(Object.assign({
			context: this.context,
			detune: t.detune,
			onstop: () => this.onsilence(this)
		}, t.oscillator)), this.frequency = this.oscillator.frequency, this.detune = this.oscillator.detune, this.envelope = new ap(Object.assign({ context: this.context }, t.envelope)), this.oscillator.chain(this.envelope, this.output), X(this, [
			"oscillator",
			"frequency",
			"detune",
			"envelope"
		]);
	}
	static getDefaults() {
		return Object.assign(ip.getDefaults(), {
			envelope: Object.assign(bd(tp.getDefaults(), Object.keys($.getDefaults())), {
				attack: .005,
				decay: .1,
				release: 1,
				sustain: .3
			}),
			oscillator: Object.assign(bd(Zf.getDefaults(), [
				...Object.keys(Rf.getDefaults()),
				"frequency",
				"detune"
			]), { type: "triangle" })
		});
	}
	_triggerEnvelopeAttack(e, t) {
		if (this.envelope.triggerAttack(e, t), this.oscillator.start(e), this.envelope.sustain === 0) {
			let t = this.toSeconds(this.envelope.attack), n = this.toSeconds(this.envelope.decay);
			this.oscillator.stop(e + t + n);
		}
	}
	_triggerEnvelopeRelease(e) {
		this.envelope.triggerRelease(e), this.oscillator.stop(e + this.toSeconds(this.envelope.release));
	}
	getLevelAtTime(e) {
		return e = this.toSeconds(e), this.envelope.getValueAtTime(e);
	}
	dispose() {
		return super.dispose(), this.oscillator.dispose(), this.envelope.dispose(), this;
	}
}, sp = class e extends op {
	constructor() {
		let t = Y(e.getDefaults(), arguments);
		super(t), this.name = "MembraneSynth", this.portamento = 0, this.pitchDecay = t.pitchDecay, this.octaves = t.octaves, X(this, ["oscillator", "envelope"]);
	}
	static getDefaults() {
		return gd(ip.getDefaults(), op.getDefaults(), {
			envelope: {
				attack: .001,
				attackCurve: "exponential",
				decay: .4,
				release: 1.4,
				sustain: .01
			},
			octaves: 10,
			oscillator: { type: "sine" },
			pitchDecay: .05
		});
	}
	setNote(e, t) {
		let n = this.toSeconds(t), r = this.toFrequency(e instanceof af ? e.toFrequency() : e), i = r * this.octaves;
		return this.oscillator.frequency.setValueAtTime(i, n), this.oscillator.frequency.exponentialRampToValueAtTime(r, n + this.toSeconds(this.pitchDecay)), this;
	}
	dispose() {
		return super.dispose(), this;
	}
};
cd([Qf(0)], sp.prototype, "octaves", void 0), cd([$f(0)], sp.prototype, "pitchDecay", void 0);
// node_modules/tone/build/esm/core/worklet/WorkletGlobalScope.js
var cp = /* @__PURE__ */ new Set();
function lp(e) {
	cp.add(e);
}
function up(e, t) {
	let n = `registerProcessor("${e}", ${t})`;
	cp.add(n);
}
lp("\n	/**\n	 * The base AudioWorkletProcessor for use in Tone.js. Works with the {@link ToneAudioWorklet}. \n	 */\n	class ToneAudioWorkletProcessor extends AudioWorkletProcessor {\n\n		constructor(options) {\n			\n			super(options);\n			/**\n			 * If the processor was disposed or not. Keep alive until it's disposed.\n			 */\n			this.disposed = false;\n		   	/** \n			 * The number of samples in the processing block\n			 */\n			this.blockSize = 128;\n			/**\n			 * the sample rate\n			 */\n			this.sampleRate = sampleRate;\n\n			this.port.onmessage = (event) => {\n				// when it receives a dispose \n				if (event.data === \"dispose\") {\n					this.disposed = true;\n				}\n			};\n		}\n	}\n"), lp("\n	/**\n	 * Abstract class for a single input/output processor. \n	 * has a 'generate' function which processes one sample at a time\n	 */\n	class SingleIOProcessor extends ToneAudioWorkletProcessor {\n\n		constructor(options) {\n			super(Object.assign(options, {\n				numberOfInputs: 1,\n				numberOfOutputs: 1\n			}));\n			/**\n			 * Holds the name of the parameter and a single value of that\n			 * parameter at the current sample\n			 * @type { [name: string]: number }\n			 */\n			this.params = {}\n		}\n\n		/**\n		 * Generate an output sample from the input sample and parameters\n		 * @abstract\n		 * @param input number\n		 * @param channel number\n		 * @param parameters { [name: string]: number }\n		 * @returns number\n		 */\n		generate(){}\n\n		/**\n		 * Update the private params object with the \n		 * values of the parameters at the given index\n		 * @param parameters { [name: string]: Float32Array },\n		 * @param index number\n		 */\n		updateParams(parameters, index) {\n			for (const paramName in parameters) {\n				const param = parameters[paramName];\n				if (param.length > 1) {\n					this.params[paramName] = parameters[paramName][index];\n				} else {\n					this.params[paramName] = parameters[paramName][0];\n				}\n			}\n		}\n\n		/**\n		 * Process a single frame of the audio\n		 * @param inputs Float32Array[][]\n		 * @param outputs Float32Array[][]\n		 */\n		process(inputs, outputs, parameters) {\n			const input = inputs[0];\n			const output = outputs[0];\n			// get the parameter values\n			const channelCount = Math.max(input && input.length || 0, output.length);\n			for (let sample = 0; sample < this.blockSize; sample++) {\n				this.updateParams(parameters, sample);\n				for (let channel = 0; channel < channelCount; channel++) {\n					const inputSample = input && input.length ? input[channel][sample] : 0;\n					output[channel][sample] = this.generate(inputSample, channel, this.params);\n				}\n			}\n			return !this.disposed;\n		}\n	};\n"), lp("\n	/**\n	 * A multichannel buffer for use within an AudioWorkletProcessor as a delay line\n	 */\n	class DelayLine {\n		\n		constructor(size, channels) {\n			this.buffer = [];\n			this.writeHead = []\n			this.size = size;\n\n			// create the empty channels\n			for (let i = 0; i < channels; i++) {\n				this.buffer[i] = new Float32Array(this.size);\n				this.writeHead[i] = 0;\n			}\n		}\n\n		/**\n		 * Push a value onto the end\n		 * @param channel number\n		 * @param value number\n		 */\n		push(channel, value) {\n			this.writeHead[channel] += 1;\n			if (this.writeHead[channel] > this.size) {\n				this.writeHead[channel] = 0;\n			}\n			this.buffer[channel][this.writeHead[channel]] = value;\n		}\n\n		/**\n		 * Get the recorded value of the channel given the delay\n		 * @param channel number\n		 * @param delay number delay samples\n		 */\n		get(channel, delay) {\n			let readHead = this.writeHead[channel] - Math.floor(delay);\n			if (readHead < 0) {\n				readHead += this.size;\n			}\n			return this.buffer[channel][readHead];\n		}\n	}\n"), up("feedback-comb-filter", "\n	class FeedbackCombFilterWorklet extends SingleIOProcessor {\n\n		constructor(options) {\n			super(options);\n			this.delayLine = new DelayLine(this.sampleRate, options.channelCount || 2);\n		}\n\n		static get parameterDescriptors() {\n			return [{\n				name: \"delayTime\",\n				defaultValue: 0.1,\n				minValue: 0,\n				maxValue: 1,\n				automationRate: \"k-rate\"\n			}, {\n				name: \"feedback\",\n				defaultValue: 0.5,\n				minValue: 0,\n				maxValue: 0.9999,\n				automationRate: \"k-rate\"\n			}];\n		}\n\n		generate(input, channel, parameters) {\n			const delayedSample = this.delayLine.get(channel, parameters.delayTime * this.sampleRate);\n			this.delayLine.push(channel, input + delayedSample * parameters.feedback);\n			return delayedSample;\n		}\n	}\n");
// node_modules/tone/build/esm/instrument/Sampler.js
var dp = class e extends rp {
	constructor() {
		let t = Y(e.getDefaults(), arguments, [
			"urls",
			"onload",
			"baseUrl"
		], "urls");
		super(t), this.name = "Sampler", this._activeSources = /* @__PURE__ */ new Map();
		let n = {};
		Object.keys(t.urls).forEach((e) => {
			let r = parseInt(e, 10);
			if (q(qu(e) || Hu(r) && isFinite(r), `url key is neither a note or midi pitch: ${e}`), qu(e)) {
				let r = new af(this.context, e).toMidi();
				n[r] = t.urls[e];
			} else Hu(r) && isFinite(r) && (n[r] = t.urls[r]);
		}), this._buffers = new Ef({
			urls: n,
			onload: t.onload,
			baseUrl: t.baseUrl,
			onerror: t.onerror
		}), this.attack = t.attack, this.release = t.release, this.curve = t.curve, this._buffers.loaded && Promise.resolve().then(t.onload);
	}
	static getDefaults() {
		return Object.assign(rp.getDefaults(), {
			attack: 0,
			baseUrl: "",
			curve: "exponential",
			onload: Z,
			onerror: Z,
			release: .1,
			urls: {}
		});
	}
	_findClosest(e) {
		let t = 0;
		for (; t < 96;) {
			if (this._buffers.has(e + t)) return -t;
			if (this._buffers.has(e - t)) return t;
			t++;
		}
		throw Error(`No available buffers for note: ${e}`);
	}
	triggerAttack(e, t, n = 1) {
		return this.log("triggerAttack", e, t, n), Array.isArray(e) || (e = [e]), e.forEach((e) => {
			let r = ef(new af(this.context, e).toFrequency()), i = Math.round(r), a = r - i, o = this._findClosest(i), s = i - o, c = this._buffers.get(s), l = Yd(o + a), u = new zf({
				url: c,
				context: this.context,
				curve: this.curve,
				fadeIn: this.attack,
				fadeOut: this.release,
				playbackRate: l
			}).connect(this.output);
			u.start(t, 0, c.duration / l, n), Gu(this._activeSources.get(i)) || this._activeSources.set(i, []), this._activeSources.get(i).push(u), u.onended = () => {
				if (this._activeSources && this._activeSources.has(i)) {
					let e = this._activeSources.get(i), t = e.indexOf(u);
					t !== -1 && e.splice(t, 1);
				}
			};
		}), this;
	}
	triggerRelease(e, t) {
		return this.log("triggerRelease", e, t), Array.isArray(e) || (e = [e]), e.forEach((e) => {
			let n = new af(this.context, e).toMidi();
			if (this._activeSources.has(n) && this._activeSources.get(n).length) {
				let e = this._activeSources.get(n);
				t = this.toSeconds(t), e.forEach((e) => {
					e.stop(t);
				}), this._activeSources.set(n, []);
			}
		}), this;
	}
	releaseAll(e) {
		let t = this.toSeconds(e);
		return this._activeSources.forEach((e) => {
			for (; e.length;) e.shift().stop(t);
		}), this;
	}
	sync() {
		return this._syncState() && (this._syncMethod("triggerAttack", 1), this._syncMethod("triggerRelease", 1)), this;
	}
	triggerAttackRelease(e, t, n, r = 1) {
		let i = this.toSeconds(n);
		return this.triggerAttack(e, i, r), Gu(t) ? (q(Gu(e), "notes must be an array when duration is array"), e.forEach((e, n) => {
			let r = t[Math.min(n, t.length - 1)];
			this.triggerRelease(e, i + this.toSeconds(r));
		})) : this.triggerRelease(e, i + this.toSeconds(t)), this;
	}
	add(e, t, n) {
		if (q(qu(e) || isFinite(e), `note must be a pitch or midi: ${e}`), qu(e)) {
			let r = new af(this.context, e).toMidi();
			this._buffers.add(r, t, n);
		} else this._buffers.add(e, t, n);
		return this;
	}
	get loaded() {
		return this._buffers.loaded;
	}
	dispose() {
		return super.dispose(), this._buffers.dispose(), this._activeSources.forEach((e) => {
			e.forEach((e) => e.dispose());
		}), this._activeSources.clear(), this;
	}
};
cd([$f(0)], dp.prototype, "attack", void 0), cd([$f(0)], dp.prototype, "release", void 0);
// node_modules/tone/build/esm/component/channel/Panner.js
var fp = class e extends $ {
	constructor() {
		let t = Y(e.getDefaults(), arguments, ["pan"]);
		super(t), this.name = "Panner", this._panner = this.context.createStereoPanner(), this.input = this._panner, this.output = this._panner, this.pan = new Q({
			context: this.context,
			param: this._panner.pan,
			value: t.pan,
			minValue: -1,
			maxValue: 1
		}), this._panner.channelCount = t.channelCount, this._panner.channelCountMode = "explicit", X(this, "pan");
	}
	static getDefaults() {
		return Object.assign($.getDefaults(), {
			pan: 0,
			channelCount: 1
		});
	}
	dispose() {
		return super.dispose(), this._panner.disconnect(), this.pan.dispose(), this;
	}
};
up("bit-crusher", "\n	class BitCrusherWorklet extends SingleIOProcessor {\n\n		static get parameterDescriptors() {\n			return [{\n				name: \"bits\",\n				defaultValue: 12,\n				minValue: 1,\n				maxValue: 16,\n				automationRate: 'k-rate'\n			}];\n		}\n\n		generate(input, _channel, parameters) {\n			const step = Math.pow(0.5, parameters.bits - 1);\n			const val = step * Math.floor(input / step + 0.5);\n			return val;\n		}\n	}\n");
// node_modules/tone/build/esm/component/channel/Solo.js
var pp = class e extends $ {
	constructor() {
		let t = Y(e.getDefaults(), arguments, ["solo"]);
		super(t), this.name = "Solo", this.input = this.output = new mf({ context: this.context }), e._allSolos.has(this.context) || e._allSolos.set(this.context, /* @__PURE__ */ new Set()), e._allSolos.get(this.context).add(this), this.solo = t.solo;
	}
	static getDefaults() {
		return Object.assign($.getDefaults(), { solo: !1 });
	}
	get solo() {
		return this._isSoloed();
	}
	set solo(t) {
		t ? this._addSolo() : this._removeSolo(), e._allSolos.get(this.context).forEach((e) => e._updateSolo());
	}
	get muted() {
		return this.input.gain.value === 0;
	}
	_addSolo() {
		e._soloed.has(this.context) || e._soloed.set(this.context, /* @__PURE__ */ new Set()), e._soloed.get(this.context).add(this);
	}
	_removeSolo() {
		e._soloed.has(this.context) && e._soloed.get(this.context).delete(this);
	}
	_isSoloed() {
		return e._soloed.has(this.context) && e._soloed.get(this.context).has(this);
	}
	_noSolos() {
		return !e._soloed.has(this.context) || e._soloed.has(this.context) && e._soloed.get(this.context).size === 0;
	}
	_updateSolo() {
		this._isSoloed() || this._noSolos() ? this.input.gain.value = 1 : this.input.gain.value = 0;
	}
	dispose() {
		return super.dispose(), e._allSolos.get(this.context).delete(this), this._removeSolo(), this;
	}
};
pp._allSolos = /* @__PURE__ */ new Map(), pp._soloed = /* @__PURE__ */ new Map();
// node_modules/tone/build/esm/component/channel/PanVol.js
var mp = class e extends $ {
	constructor() {
		let t = Y(e.getDefaults(), arguments, ["pan", "volume"]);
		super(t), this.name = "PanVol", this._panner = this.input = new fp({
			context: this.context,
			pan: t.pan,
			channelCount: t.channelCount
		}), this.pan = this._panner.pan, this._volume = this.output = new Cf({
			context: this.context,
			volume: t.volume
		}), this.volume = this._volume.volume, this._panner.connect(this._volume), this.mute = t.mute, X(this, ["pan", "volume"]);
	}
	static getDefaults() {
		return Object.assign($.getDefaults(), {
			mute: !1,
			pan: 0,
			volume: 0,
			channelCount: 1
		});
	}
	get mute() {
		return this._volume.mute;
	}
	set mute(e) {
		this._volume.mute = e;
	}
	dispose() {
		return super.dispose(), this._panner.dispose(), this.pan.dispose(), this._volume.dispose(), this.volume.dispose(), this;
	}
}, hp = class e extends $ {
	constructor() {
		let t = Y(e.getDefaults(), arguments, ["volume", "pan"]);
		super(t), this.name = "Channel", this._solo = this.input = new pp({
			solo: t.solo,
			context: this.context
		}), this._panVol = this.output = new mp({
			context: this.context,
			pan: t.pan,
			volume: t.volume,
			mute: t.mute,
			channelCount: t.channelCount
		}), this.pan = this._panVol.pan, this.volume = this._panVol.volume, this._solo.connect(this._panVol), X(this, ["pan", "volume"]);
	}
	static getDefaults() {
		return Object.assign($.getDefaults(), {
			pan: 0,
			volume: 0,
			mute: !1,
			solo: !1,
			channelCount: 1
		});
	}
	get solo() {
		return this._solo.solo;
	}
	set solo(e) {
		this._solo.solo = e;
	}
	get muted() {
		return this._solo.muted || this.mute;
	}
	get mute() {
		return this._panVol.mute;
	}
	set mute(e) {
		this._panVol.mute = e;
	}
	_getBus(t) {
		return e.buses.has(t) || e.buses.set(t, new mf({ context: this.context })), e.buses.get(t);
	}
	send(e, t = 0) {
		let n = this._getBus(e), r = new mf({
			context: this.context,
			units: "decibels",
			gain: t
		});
		return this.connect(r), r.connect(n), r;
	}
	receive(e) {
		return this._getBus(e).connect(this), this;
	}
	dispose() {
		return super.dispose(), this._panVol.dispose(), this.pan.dispose(), this.volume.dispose(), this._solo.dispose(), this;
	}
};
hp.buses = /* @__PURE__ */ new Map(), Wd().transport, Wd().destination, Wd().destination;
function gp() {
	return Wd().destination;
}
Wd().listener, Wd().draw, Wd();
// src/sound-mix.ts
var _p = kr.find((e) => e.zone === "near").max, vp = kr.find((e) => e.zone === "touch").max;
function yp(e) {
	let t = (_p - e) / (_p - vp), n = Math.max(0, Math.min(1, t));
	return n * n;
}
function bp(e, t) {
	return Math.max(-1, Math.min(1, e / t));
}
var xp = class {
	objects;
	constructor(e, t) {
		this.objects = e;
		for (let n of e) n.voice.setPan(bp(n.x, t));
	}
	update(e) {
		let t = {};
		for (let n of this.objects) {
			let r = e[n.id];
			t[n.id] = r === void 0 ? 0 : yp(r), n.voice.setGain(t[n.id]);
		}
		return t;
	}
}, Sp = class {
	gain = new mf(0);
	panner = new fp(0);
	osc;
	constructor(e) {
		this.osc = new Hf(e, "sine"), this.osc.chain(this.gain, this.panner, gp()), this.osc.start();
	}
	setGain(e) {
		this.gain.gain.rampTo(e * .3, .1);
	}
	setPan(e) {
		this.panner.pan.value = e;
	}
}, Cp = [
	220,
	261.63,
	329.63,
	392,
	440
];
function wp() {
	let e = () => void Kd();
	addEventListener("pointerdown", e, { once: !0 }), addEventListener("keydown", e, { once: !0 });
}
// src/sound-element.ts
var Tp = class extends HTMLElement {
	#e = document.createElement("div");
	#t;
	#n = [];
	#r = "127.0.0.1";
	#i = !1;
	constructor() {
		super(), this.#e.style.cssText = "font:12px ui-monospace,monospace;color:var(--muted,#666);padding:4px 0", this.#e.textContent = "sound: click the page once to enable", this.attachShadow({ mode: "open" }).append(this.#e);
	}
	set config(e) {
		this.#t = e, this.#a();
	}
	set objects(e) {
		this.#n = e ?? [], this.#a();
	}
	set host(e) {
		this.#r = e;
	}
	connectedCallback() {
		this.#a();
	}
	#a() {
		if (this.#i || !this.isConnected || !this.#t || !this.#n.length) return;
		this.#i = !0;
		let e = this.#t, t = this.#n.map(Or), n = new xp(t.map((e, t) => ({
			id: e.spec.id,
			x: e.spec.position[0],
			voice: new Sp(Cp[t % Cp.length])
		})), e.size[0] / 2);
		wp();
		let r = () => {
			let i = new WebSocket(`ws://${this.#r}:${e.services.fusion}`);
			i.onmessage = (e) => {
				let r = JSON.parse(e.data), i = {};
				for (let e of r.people) {
					let n = jr(e.joints);
					if (n) for (let e of t) i[e.spec.id] = Math.min(i[e.spec.id] ?? Infinity, Ar(n, e.footprint));
				}
				let a = n.update(i);
				this.#e.textContent = "sound: " + Object.entries(a).map(([e, t]) => `${e} ${t.toFixed(2)}`).join("  ");
			}, i.onclose = () => setTimeout(r, 1e3);
		};
		r();
	}
};
export { Tp as default };
