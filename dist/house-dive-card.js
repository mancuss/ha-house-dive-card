// node_modules/@lit/reactive-element/css-tag.js
var e = globalThis, t = e.ShadowRoot && (e.ShadyCSS === void 0 || e.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, n = Symbol(), r = /* @__PURE__ */ new WeakMap(), i = class {
	constructor(e, t, r) {
		if (this._$cssResult$ = !0, r !== n) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
		this.cssText = e, this.t = t;
	}
	get styleSheet() {
		let e = this.o, n = this.t;
		if (t && e === void 0) {
			let t = n !== void 0 && n.length === 1;
			t && (e = r.get(n)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), t && r.set(n, e));
		}
		return e;
	}
	toString() {
		return this.cssText;
	}
}, a = (e) => new i(typeof e == "string" ? e : e + "", void 0, n), o = (e, ...t) => new i(e.length === 1 ? e[0] : t.reduce((t, n, r) => t + ((e) => {
	if (!0 === e._$cssResult$) return e.cssText;
	if (typeof e == "number") return e;
	throw Error("Value passed to 'css' function must be a 'css' function result: " + e + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
})(n) + e[r + 1], e[0]), e, n), s = (n, r) => {
	if (t) n.adoptedStyleSheets = r.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
	else for (let t of r) {
		let r = document.createElement("style"), i = e.litNonce;
		i !== void 0 && r.setAttribute("nonce", i), r.textContent = t.cssText, n.appendChild(r);
	}
}, c = t ? (e) => e : (e) => e instanceof CSSStyleSheet ? ((e) => {
	let t = "";
	for (let n of e.cssRules) t += n.cssText;
	return a(t);
})(e) : e, { is: l, defineProperty: u, getOwnPropertyDescriptor: d, getOwnPropertyNames: f, getOwnPropertySymbols: p, getPrototypeOf: m } = Object, h = globalThis, ee = h.trustedTypes, te = ee ? ee.emptyScript : "", ne = h.reactiveElementPolyfillSupport, g = (e, t) => e, re = {
	toAttribute(e, t) {
		switch (t) {
			case Boolean:
				e = e ? te : null;
				break;
			case Object:
			case Array: e = e == null ? e : JSON.stringify(e);
		}
		return e;
	},
	fromAttribute(e, t) {
		let n = e;
		switch (t) {
			case Boolean:
				n = e !== null;
				break;
			case Number:
				n = e === null ? null : Number(e);
				break;
			case Object:
			case Array: try {
				n = JSON.parse(e);
			} catch {
				n = null;
			}
		}
		return n;
	}
}, ie = (e, t) => !l(e, t), ae = {
	attribute: !0,
	type: String,
	converter: re,
	reflect: !1,
	useDefault: !1,
	hasChanged: ie
};
Symbol.metadata ??= Symbol("metadata"), h.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
var _ = class extends HTMLElement {
	static addInitializer(e) {
		this._$Ei(), (this.l ??= []).push(e);
	}
	static get observedAttributes() {
		return this.finalize(), this._$Eh && [...this._$Eh.keys()];
	}
	static createProperty(e, t = ae) {
		if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
			let n = Symbol(), r = this.getPropertyDescriptor(e, n, t);
			r !== void 0 && u(this.prototype, e, r);
		}
	}
	static getPropertyDescriptor(e, t, n) {
		let { get: r, set: i } = d(this.prototype, e) ?? {
			get() {
				return this[t];
			},
			set(e) {
				this[t] = e;
			}
		};
		return {
			get: r,
			set(t) {
				let a = r?.call(this);
				i?.call(this, t), this.requestUpdate(e, a, n);
			},
			configurable: !0,
			enumerable: !0
		};
	}
	static getPropertyOptions(e) {
		return this.elementProperties.get(e) ?? ae;
	}
	static _$Ei() {
		if (this.hasOwnProperty(g("elementProperties"))) return;
		let e = m(this);
		e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
	}
	static finalize() {
		if (this.hasOwnProperty(g("finalized"))) return;
		if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(g("properties"))) {
			let e = this.properties, t = [...f(e), ...p(e)];
			for (let n of t) this.createProperty(n, e[n]);
		}
		let e = this[Symbol.metadata];
		if (e !== null) {
			let t = litPropertyMetadata.get(e);
			if (t !== void 0) for (let [e, n] of t) this.elementProperties.set(e, n);
		}
		this._$Eh = /* @__PURE__ */ new Map();
		for (let [e, t] of this.elementProperties) {
			let n = this._$Eu(e, t);
			n !== void 0 && this._$Eh.set(n, e);
		}
		this.elementStyles = this.finalizeStyles(this.styles);
	}
	static finalizeStyles(e) {
		let t = [];
		if (Array.isArray(e)) {
			let n = new Set(e.flat(1 / 0).reverse());
			for (let e of n) t.unshift(c(e));
		} else e !== void 0 && t.push(c(e));
		return t;
	}
	static _$Eu(e, t) {
		let n = t.attribute;
		return !1 === n ? void 0 : typeof n == "string" ? n : typeof e == "string" ? e.toLowerCase() : void 0;
	}
	constructor() {
		super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
	}
	_$Ev() {
		this._$ES = new Promise((e) => this.enableUpdating = e), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((e) => e(this));
	}
	addController(e) {
		(this._$EO ??= /* @__PURE__ */ new Set()).add(e), this.renderRoot !== void 0 && this.isConnected && e.hostConnected?.();
	}
	removeController(e) {
		this._$EO?.delete(e);
	}
	_$E_() {
		let e = /* @__PURE__ */ new Map(), t = this.constructor.elementProperties;
		for (let n of t.keys()) this.hasOwnProperty(n) && (e.set(n, this[n]), delete this[n]);
		e.size > 0 && (this._$Ep = e);
	}
	createRenderRoot() {
		let e = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
		return s(e, this.constructor.elementStyles), e;
	}
	connectedCallback() {
		this.renderRoot ??= this.createRenderRoot(), this.enableUpdating(!0), this._$EO?.forEach((e) => e.hostConnected?.());
	}
	enableUpdating(e) {}
	disconnectedCallback() {
		this._$EO?.forEach((e) => e.hostDisconnected?.());
	}
	attributeChangedCallback(e, t, n) {
		this._$AK(e, n);
	}
	_$ET(e, t) {
		let n = this.constructor.elementProperties.get(e), r = this.constructor._$Eu(e, n);
		if (r !== void 0 && !0 === n.reflect) {
			let i = (n.converter?.toAttribute === void 0 ? re : n.converter).toAttribute(t, n.type);
			this._$Em = e, i == null ? this.removeAttribute(r) : this.setAttribute(r, i), this._$Em = null;
		}
	}
	_$AK(e, t) {
		let n = this.constructor, r = n._$Eh.get(e);
		if (r !== void 0 && this._$Em !== r) {
			let e = n.getPropertyOptions(r), i = typeof e.converter == "function" ? { fromAttribute: e.converter } : e.converter?.fromAttribute === void 0 ? re : e.converter;
			this._$Em = r;
			let a = i.fromAttribute(t, e.type);
			this[r] = a ?? this._$Ej?.get(r) ?? a, this._$Em = null;
		}
	}
	requestUpdate(e, t, n, r = !1, i) {
		if (e !== void 0) {
			let a = this.constructor;
			if (!1 === r && (i = this[e]), n ??= a.getPropertyOptions(e), !((n.hasChanged ?? ie)(i, t) || n.useDefault && n.reflect && i === this._$Ej?.get(e) && !this.hasAttribute(a._$Eu(e, n)))) return;
			this.C(e, t, n);
		}
		!1 === this.isUpdatePending && (this._$ES = this._$EP());
	}
	C(e, t, { useDefault: n, reflect: r, wrapped: i }, a) {
		n && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(e) && (this._$Ej.set(e, a ?? t ?? this[e]), !0 !== i || a !== void 0) || (this._$AL.has(e) || (this.hasUpdated || n || (t = void 0), this._$AL.set(e, t)), !0 === r && this._$Em !== e && (this._$Eq ??= /* @__PURE__ */ new Set()).add(e));
	}
	async _$EP() {
		this.isUpdatePending = !0;
		try {
			await this._$ES;
		} catch (e) {
			Promise.reject(e);
		}
		let e = this.scheduleUpdate();
		return e != null && await e, !this.isUpdatePending;
	}
	scheduleUpdate() {
		return this.performUpdate();
	}
	performUpdate() {
		if (!this.isUpdatePending) return;
		if (!this.hasUpdated) {
			if (this.renderRoot ??= this.createRenderRoot(), this._$Ep) {
				for (let [e, t] of this._$Ep) this[e] = t;
				this._$Ep = void 0;
			}
			let e = this.constructor.elementProperties;
			if (e.size > 0) for (let [t, n] of e) {
				let { wrapped: e } = n, r = this[t];
				!0 !== e || this._$AL.has(t) || r === void 0 || this.C(t, void 0, n, r);
			}
		}
		let e = !1, t = this._$AL;
		try {
			(e = this.shouldUpdate(t)) ? (this.willUpdate(t), this._$EO?.forEach((e) => e.hostUpdate?.()), this.update(t)) : this._$EM();
		} catch (t) {
			throw e = !1, this._$EM(), t;
		}
		e && this._$AE(t);
	}
	willUpdate(e) {}
	_$AE(e) {
		this._$EO?.forEach((e) => e.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(e)), this.updated(e);
	}
	_$EM() {
		this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = !1;
	}
	get updateComplete() {
		return this.getUpdateComplete();
	}
	getUpdateComplete() {
		return this._$ES;
	}
	shouldUpdate(e) {
		return !0;
	}
	update(e) {
		this._$Eq &&= this._$Eq.forEach((e) => this._$ET(e, this[e])), this._$EM();
	}
	updated(e) {}
	firstUpdated(e) {}
};
_.elementStyles = [], _.shadowRootOptions = { mode: "open" }, _[g("elementProperties")] = /* @__PURE__ */ new Map(), _[g("finalized")] = /* @__PURE__ */ new Map(), ne?.({ ReactiveElement: _ }), (h.reactiveElementVersions ??= []).push("2.1.2");
// node_modules/lit-html/lit-html.js
var oe = globalThis, se = (e) => e, v = oe.trustedTypes, ce = v ? v.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, le = "$lit$", y = `lit$${Math.random().toFixed(9).slice(2)}$`, ue = "?" + y, de = `<${ue}>`, b = document, x = () => b.createComment(""), S = (e) => e === null || typeof e != "object" && typeof e != "function", et = Array.isArray, tt = (e) => et(e) || typeof e?.[Symbol.iterator] == "function", nt = "[ 	\n\f\r]", C = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, rt = /-->/g, it = />/g, w = RegExp(`>|${nt}(?:([^\\s"'>=/]+)(${nt}*=${nt}*(?:[^ 	
\r"'\`<>=]|("|')|))|$)`, "g"), at = /'/g, ot = /"/g, st = /^(?:script|style|textarea|title)$/i, ct = (e) => (t, ...n) => ({
	_$litType$: e,
	strings: t,
	values: n
}), T = ct(1), E = ct(2), D = Symbol.for("lit-noChange"), O = Symbol.for("lit-nothing"), lt = /* @__PURE__ */ new WeakMap(), k = b.createTreeWalker(b, 129);
function ut(e, t) {
	if (!et(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
	return ce === void 0 ? t : ce.createHTML(t);
}
var dt = (e, t) => {
	let n = e.length - 1, r = [], i, a = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = C;
	for (let t = 0; t < n; t++) {
		let n = e[t], s, c, l = -1, u = 0;
		for (; u < n.length && (o.lastIndex = u, (c = o.exec(n)) !== null);) u = o.lastIndex, o === C ? c[1] === "!--" ? o = rt : c[1] === void 0 ? c[2] === void 0 ? c[3] !== void 0 && (o = w) : (st.test(c[2]) && (i = RegExp("</" + c[2], "g")), o = w) : o = it : o === w ? c[0] === ">" ? (o = i ?? C, l = -1) : c[1] === void 0 ? l = -2 : (l = o.lastIndex - c[2].length, s = c[1], o = c[3] === void 0 ? w : c[3] === "\"" ? ot : at) : o === ot || o === at ? o = w : o === rt || o === it ? o = C : (o = w, i = void 0);
		let d = o === w && e[t + 1].startsWith("/>") ? " " : "";
		a += o === C ? n + de : l >= 0 ? (r.push(s), n.slice(0, l) + le + n.slice(l) + y + d) : n + y + (l === -2 ? t : d);
	}
	return [ut(e, a + (e[n] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), r];
}, en = class e {
	constructor({ strings: t, _$litType$: n }, r) {
		let i;
		this.parts = [];
		let a = 0, o = 0, s = t.length - 1, c = this.parts, [l, u] = dt(t, n);
		if (this.el = e.createElement(l, r), k.currentNode = this.el.content, n === 2 || n === 3) {
			let e = this.el.content.firstChild;
			e.replaceWith(...e.childNodes);
		}
		for (; (i = k.nextNode()) !== null && c.length < s;) {
			if (i.nodeType === 1) {
				if (i.hasAttributes()) for (let e of i.getAttributeNames()) if (e.endsWith(le)) {
					let t = u[o++], n = i.getAttribute(e).split(y), r = /([.?@])?(.*)/.exec(t);
					c.push({
						type: 1,
						index: a,
						name: r[2],
						strings: n,
						ctor: r[1] === "." ? nn : r[1] === "?" ? rn : r[1] === "@" ? an : M
					}), i.removeAttribute(e);
				} else e.startsWith(y) && (c.push({
					type: 6,
					index: a
				}), i.removeAttribute(e));
				if (st.test(i.tagName)) {
					let e = i.textContent.split(y), t = e.length - 1;
					if (t > 0) {
						i.textContent = v ? v.emptyScript : "";
						for (let n = 0; n < t; n++) i.append(e[n], x()), k.nextNode(), c.push({
							type: 2,
							index: ++a
						});
						i.append(e[t], x());
					}
				}
			} else if (i.nodeType === 8) {
				if (i.data === ue) c.push({
					type: 2,
					index: a
				});
				else {
					let e = -1;
					for (; (e = i.data.indexOf(y, e + 1)) !== -1;) c.push({
						type: 7,
						index: a
					}), e += y.length - 1;
				}
			}
			a++;
		}
	}
	static createElement(e, t) {
		let n = b.createElement("template");
		return n.innerHTML = e, n;
	}
};
function A(e, t, n = e, r) {
	if (t === D) return t;
	let i = r === void 0 ? n._$Cl : n._$Co?.[r], a = S(t) ? void 0 : t._$litDirective$;
	return i?.constructor !== a && (i?._$AO?.(!1), a === void 0 ? i = void 0 : (i = new a(e))._$AT(e, n, r), r === void 0 ? n._$Cl = i : (n._$Co ??= [])[r] = i), i !== void 0 && (t = A(e, i._$AS(e, t.values), i, r)), t;
}
var tn = class {
	constructor(e, t) {
		this._$AV = [], this._$AN = void 0, this._$AD = e, this._$AM = t;
	}
	get parentNode() {
		return this._$AM.parentNode;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	u(e) {
		let { el: { content: t }, parts: n } = this._$AD, r = (e?.creationScope ?? b).importNode(t, !0);
		k.currentNode = r;
		let i = k.nextNode(), a = 0, o = 0, s = n[0];
		for (; s !== void 0;) {
			if (a === s.index) {
				let t;
				s.type === 2 ? t = new j(i, i.nextSibling, this, e) : s.type === 1 ? t = new s.ctor(i, s.name, s.strings, this, e) : s.type === 6 && (t = new on(i, this, e)), this._$AV.push(t), s = n[++o];
			}
			a !== s?.index && (i = k.nextNode(), a++);
		}
		return k.currentNode = b, r;
	}
	p(e) {
		let t = 0;
		for (let n of this._$AV) n !== void 0 && (n.strings === void 0 ? n._$AI(e[t]) : (n._$AI(e, n, t), t += n.strings.length - 2)), t++;
	}
}, j = class e {
	get _$AU() {
		return this._$AM?._$AU ?? this._$Cv;
	}
	constructor(e, t, n, r) {
		this.type = 2, this._$AH = O, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = n, this.options = r, this._$Cv = r?.isConnected ?? !0;
	}
	get parentNode() {
		let e = this._$AA.parentNode, t = this._$AM;
		return t !== void 0 && e?.nodeType === 11 && (e = t.parentNode), e;
	}
	get startNode() {
		return this._$AA;
	}
	get endNode() {
		return this._$AB;
	}
	_$AI(e, t = this) {
		e = A(this, e, t), S(e) ? e === O || e == null || e === "" ? (this._$AH !== O && this._$AR(), this._$AH = O) : e !== this._$AH && e !== D && this._(e) : e._$litType$ === void 0 ? e.nodeType === void 0 ? tt(e) ? this.k(e) : this._(e) : this.T(e) : this.$(e);
	}
	O(e) {
		return this._$AA.parentNode.insertBefore(e, this._$AB);
	}
	T(e) {
		this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
	}
	_(e) {
		this._$AH !== O && S(this._$AH) ? this._$AA.nextSibling.data = e : this.T(b.createTextNode(e)), this._$AH = e;
	}
	$(e) {
		let { values: t, _$litType$: n } = e, r = typeof n == "number" ? this._$AC(e) : (n.el === void 0 && (n.el = en.createElement(ut(n.h, n.h[0]), this.options)), n);
		if (this._$AH?._$AD === r) this._$AH.p(t);
		else {
			let e = new tn(r, this), n = e.u(this.options);
			e.p(t), this.T(n), this._$AH = e;
		}
	}
	_$AC(e) {
		let t = lt.get(e.strings);
		return t === void 0 && lt.set(e.strings, t = new en(e)), t;
	}
	k(t) {
		et(this._$AH) || (this._$AH = [], this._$AR());
		let n = this._$AH, r, i = 0;
		for (let a of t) i === n.length ? n.push(r = new e(this.O(x()), this.O(x()), this, this.options)) : r = n[i], r._$AI(a), i++;
		i < n.length && (this._$AR(r && r._$AB.nextSibling, i), n.length = i);
	}
	_$AR(e = this._$AA.nextSibling, t) {
		for (this._$AP?.(!1, !0, t); e !== this._$AB;) {
			let t = se(e).nextSibling;
			se(e).remove(), e = t;
		}
	}
	setConnected(e) {
		this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
	}
}, M = class {
	get tagName() {
		return this.element.tagName;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	constructor(e, t, n, r, i) {
		this.type = 1, this._$AH = O, this._$AN = void 0, this.element = e, this.name = t, this._$AM = r, this.options = i, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(/* @__PURE__ */ new String()), this.strings = n) : this._$AH = O;
	}
	_$AI(e, t = this, n, r) {
		let i = this.strings, a = !1;
		if (i === void 0) e = A(this, e, t, 0), (a = !S(e) || e !== this._$AH && e !== D) && (this._$AH = e);
		else {
			let r = e, o, s;
			for (e = i[0], o = 0; o < i.length - 1; o++) (s = A(this, r[n + o], t, o)) === D && (s = this._$AH[o]), a ||= !S(s) || s !== this._$AH[o], s === O ? e = O : e !== O && (e += (s ?? "") + i[o + 1]), this._$AH[o] = s;
		}
		a && !r && this.j(e);
	}
	j(e) {
		e === O ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
	}
}, nn = class extends M {
	constructor() {
		super(...arguments), this.type = 3;
	}
	j(e) {
		this.element[this.name] = e === O ? void 0 : e;
	}
}, rn = class extends M {
	constructor() {
		super(...arguments), this.type = 4;
	}
	j(e) {
		this.element.toggleAttribute(this.name, !!e && e !== O);
	}
}, an = class extends M {
	constructor(e, t, n, r, i) {
		super(e, t, n, r, i), this.type = 5;
	}
	_$AI(e, t = this) {
		if ((e = A(this, e, t, 0) ?? O) === D) return;
		let n = this._$AH, r = e === O && n !== O || e.capture !== n.capture || e.once !== n.once || e.passive !== n.passive, i = e !== O && (n === O || r);
		r && this.element.removeEventListener(this.name, this, n), i && this.element.addEventListener(this.name, this, e), this._$AH = e;
	}
	handleEvent(e) {
		typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
	}
}, on = class {
	constructor(e, t, n) {
		this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = n;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AI(e) {
		A(this, e);
	}
}, sn = {
	M: le,
	P: y,
	A: ue,
	C: 1,
	L: dt,
	R: tn,
	D: tt,
	V: A,
	I: j,
	H: M,
	N: rn,
	U: an,
	B: nn,
	F: on
};
(0, oe.litHtmlPolyfillSupport)?.(en, j), (oe.litHtmlVersions ??= []).push("3.3.3");
var cn = (e, t, n) => {
	let r = n?.renderBefore ?? t, i = r._$litPart$;
	if (i === void 0) {
		let e = n?.renderBefore ?? null;
		r._$litPart$ = i = new j(t.insertBefore(x(), e), e, void 0, n ?? {});
	}
	return i._$AI(e), i;
}, ln = globalThis, N = class extends _ {
	constructor() {
		super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
	}
	createRenderRoot() {
		let e = super.createRenderRoot();
		return this.renderOptions.renderBefore ??= e.firstChild, e;
	}
	update(e) {
		let t = this.render();
		this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = cn(t, this.renderRoot, this.renderOptions);
	}
	connectedCallback() {
		super.connectedCallback(), this._$Do?.setConnected(!0);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this._$Do?.setConnected(!1);
	}
	render() {
		return D;
	}
};
N._$litElement$ = !0, N.finalized = !0, ln.litElementHydrateSupport?.({ LitElement: N }), (0, ln.litElementPolyfillSupport)?.({ LitElement: N }), (ln.litElementVersions ??= []).push("4.2.2");
// src/actions.ts
var un = 5e3, dn = 4e3;
function er(e) {
	return !!e && e.state !== "unavailable";
}
var tr = class {
	constructor(e, t) {
		this.getHass = e, this.onChange = t, this.requests = /* @__PURE__ */ new Map();
	}
	pending(e, t) {
		let n = this.requests.get(`${e}|${t}`);
		return n && {
			value: n.value,
			error: n.error
		};
	}
	async run(e, t, n, r, i) {
		await this.send([e], t, n, r, i, e);
	}
	async toggleLights(e) {
		let t = this.getHass(), n = e.filter((e) => er(t.states[e]));
		if (!n.length) return;
		let r = n.some((e) => t.states[e].state === "on") ? "off" : "on";
		await this.send(n, "state", r, {
			domain: "light",
			service: `turn_${r}`
		}, (e) => e.state === r, n);
	}
	hassChanged() {
		let { states: e } = this.getHass();
		for (let [t, n] of this.requests) {
			let r = e[t.split("|")[0]];
			!n.error && r && n.confirmed(r) && this.forget(t);
		}
	}
	dispose() {
		for (let e of [...this.requests.keys()]) this.forget(e);
	}
	async send(e, t, n, r, i, a) {
		let o = this.getHass();
		if (!e.every((e) => er(o.states[e]))) return;
		let s = e.map((e) => {
			let r = `${e}|${t}`;
			this.forget(r);
			let a = {
				value: n,
				error: !1,
				confirmed: i ?? (() => !0),
				timer: void 0
			};
			return a.timer = setTimeout(() => this.fail(r, a), un), this.requests.set(r, a), {
				id: r,
				request: a
			};
		});
		this.onChange();
		try {
			if (await o.callService(r.domain, r.service, r.data ?? {}, { entity_id: a }), !i) for (let { id: e, request: t } of s) this.requests.get(e) === t && this.forget(e);
			this.hassChanged(), this.onChange();
		} catch {
			for (let { id: e, request: t } of s) this.fail(e, t);
		}
	}
	fail(e, t) {
		this.requests.get(e) === t && (clearTimeout(t.timer), t.value = void 0, t.error = !0, t.timer = setTimeout(() => {
			this.forget(e), this.onChange();
		}, dn), this.onChange());
	}
	forget(e) {
		clearTimeout(this.requests.get(e)?.timer), this.requests.delete(e);
	}
}, nr = ["outside", "inside"];
function P(e, t) {
	throw Error(`house-dive-card: ${e}: ${t}`);
}
function F(e, t) {
	return e && typeof e == "object" && !Array.isArray(e) ? e : P(t, "a section is required");
}
function I(e, t) {
	return typeof e == "string" && e ? e : P(t, "text is required");
}
function L(e, t) {
	return e == null ? void 0 : I(e, t);
}
function R(e, t) {
	return e == null ? [] : Array.isArray(e) ? e : P(t, "a list is required");
}
function z(e, t, n, r) {
	return e == null ? n : t.includes(e) ? e : P(r, `use one of ${t.join(", ")}`);
}
function rr(e, t) {
	return typeof e == "number" && Number.isFinite(e) ? e : P(t, "a number is required");
}
function B(e, t) {
	return Array.isArray(e) && e.length === 2 || P(t, "two numbers [x, y] in percent are required"), [rr(e[0], t), rr(e[1], t)];
}
function ir(e, t) {
	return (!Array.isArray(e) || e.length < 3) && P(t, "at least 3 points are required"), e.map((e, n) => B(e, `${t}[${n}]`));
}
function ar(e, t) {
	return Array.isArray(e) && e.length === 2 || P(t, "exactly 2 points are required"), [B(e[0], `${t}[0]`), B(e[1], `${t}[1]`)];
}
function or(e, t) {
	let n = F(e, t), r = (e) => {
		let r = F(n[e], `${t}.${e}`);
		return {
			power: I(r.power, `${t}.${e}.power`),
			position: B(r.position, `${t}.${e}.position`)
		};
	}, i = {
		home: r("home"),
		stale_minutes: n.stale_minutes === void 0 ? 15 : rr(n.stale_minutes, `${t}.stale_minutes`),
		details_path: L(n.details_path, `${t}.details_path`)
	};
	if (n.solar && (i.solar = r("solar")), n.grid && (i.grid = {
		...r("grid"),
		positive: z(n.grid.positive, ["import", "export"], "import", `${t}.grid.positive`)
	}), n.battery && (i.battery = {
		...r("battery"),
		level: L(n.battery.level, `${t}.battery.level`),
		positive: z(n.battery.positive, ["charge", "discharge"], "charge", `${t}.battery.positive`)
	}), n.today) {
		let e = F(n.today, `${t}.today`);
		i.today = {
			production: L(e.production, `${t}.today.production`),
			consumption: L(e.consumption, `${t}.today.consumption`)
		};
	}
	return i;
}
function sr(e, t) {
	return R(e, t).map((e, n) => {
		let r = `${t}[${n}]`, i = F(e, r), a = [
			"camera",
			"entity",
			"area"
		].filter((e) => i[e] !== void 0 && i[e] !== null);
		a.length !== 1 && P(r, "give exactly one of camera, entity or area");
		let o = a[0], s = I(i[o], `${r}.${o}`);
		return o === "area" ? {
			type: "area",
			area: s
		} : (o === "camera" && !s.startsWith("camera.") && P(`${r}.camera`, "a camera entity is required"), {
			type: o,
			entity: s,
			name: L(i.name, `${r}.name`)
		});
	});
}
function cr(e, t) {
	let n = new Set(nr);
	return R(e, t).map((e, r) => {
		let i = `${t}[${r}]`, a = F(e, i), o = I(a.id, `${i}.id`);
		n.has(o) && P(`${i}.id`, `"${o}" is already used or reserved`), n.add(o);
		let s = ir(a.outline, `${i}.outline`), c = (e) => s.reduce((t, n) => t + n[e], 0) / s.length;
		return {
			id: o,
			name: I(a.name, `${i}.name`),
			area: L(a.area, `${i}.area`),
			icon: L(a.icon, `${i}.icon`),
			outline: s,
			label: a.label ? B(a.label, `${i}.label`) : [c(0), c(1)],
			add: R(a.add, `${i}.add`).map((e, t) => I(e, `${i}.add[${t}]`)),
			hide: R(a.hide, `${i}.hide`).map((e, t) => I(e, `${i}.hide[${t}]`))
		};
	});
}
function lr(e) {
	let t = F(e, "config"), n = F(t.outside, "outside"), r = t.transition ? F(t.transition, "transition") : {}, i = r.anchors ? {
		outside: ar(r.anchors.outside, "transition.anchors.outside"),
		inside: ar(r.anchors.inside, "transition.anchors.inside")
	} : void 0, a = z(r.type, ["zoom", "fade"], i ? "zoom" : "fade", "transition.type");
	a === "zoom" && !i && P("transition.anchors", "zoom needs two matching points on each picture");
	let o = {
		type: I(t.type, "type"),
		title: L(t.title, "title") ?? "",
		start: z(t.start, ["last", "outside"], "last", "start"),
		outside: {
			image: I(n.image, "outside.image"),
			image_day: L(n.image_day, "outside.image_day") ?? null,
			house: { outline: ir(F(n.house, "outside.house").outline, "outside.house.outline") },
			weather: L(n.weather, "outside.weather"),
			energy: n.energy ? or(n.energy, "outside.energy") : void 0,
			markers: R(n.markers, "outside.markers").map((e, t) => {
				let n = `outside.markers[${t}]`;
				return {
					entity: I(F(e, n).entity, `${n}.entity`),
					position: B(e.position, `${n}.position`),
					name: L(e.name, `${n}.name`)
				};
			}),
			panels: sr(n.panels, "outside.panels"),
			panels_side: z(n.panels_side, ["left", "right"], "right", "outside.panels_side")
		},
		transition: {
			type: a,
			anchors: i
		}
	};
	if (t.inside) {
		let e = F(t.inside, "inside");
		o.inside = {
			image: I(e.image, "inside.image"),
			heat_range: e.heat_range ? B(e.heat_range, "inside.heat_range") : [16, 26],
			rooms: cr(e.rooms, "inside.rooms"),
			panels: sr(e.panels, "inside.panels"),
			panels_side: z(e.panels_side, ["left", "right"], "right", "inside.panels_side")
		};
	}
	return o;
}
// src/i18n.ts
var ur = {
	en: {
		solar: "Solar",
		battery: "Battery",
		grid: "Grid",
		home: "Home",
		no_data: "no data",
		no_history: "no history",
		enter: "Enter",
		enter_house: "Enter the house",
		back: "Back",
		close: "Close",
		today: "Today",
		produced: "produced",
		used: "used",
		last_reading: "Last reading",
		charging: "charging",
		discharging: "discharging",
		idle: "idle",
		importing: "importing",
		exporting: "exporting",
		more: "Full dashboard",
		last_24h: "Last 24 hours",
		picture_error: "The picture could not be loaded.",
		heat_map: "Temperature",
		lights_toggle: "Switch the lights",
		on: "on",
		off: "off",
		heating: "heating",
		lights: "Lights",
		all_off: "All off",
		empty_room: "Nothing here yet. Assign devices to this room's area in Home Assistant, or list them under \"add\".",
		unavailable: "unavailable",
		failed: "Didn't work",
		climate: "Heating",
		media: "TV and speakers",
		covers: "Blinds",
		cameras: "Cameras",
		sensors: "Conditions",
		others: "Other",
		temperature: "Temperature",
		humidity: "Humidity",
		target: "Target",
		warmer: "Warmer",
		cooler: "Cooler",
		mode_off: "Off",
		mode_auto: "Auto",
		mode_heat: "Heat",
		brightness: "Brightness",
		play: "Play",
		pause: "Pause",
		power: "Power",
		volume: "Volume",
		volume_up: "Louder",
		volume_down: "Quieter",
		open: "Open",
		stop: "Stop",
		close_cover: "Close",
		rooms: "Rooms",
		previous_room: "Previous room",
		next_room: "Next room",
		live: "Live"
	},
	pl: {
		solar: "Panele",
		battery: "Bateria",
		grid: "Sieć",
		home: "Dom",
		no_data: "brak danych",
		no_history: "brak historii",
		enter: "Wejdź",
		enter_house: "Wejdź do domu",
		back: "Wstecz",
		close: "Zamknij",
		today: "Dziś",
		produced: "produkcja",
		used: "zużycie",
		last_reading: "Ostatni odczyt",
		charging: "ładowanie",
		discharging: "rozładowywanie",
		idle: "bezczynna",
		importing: "pobór",
		exporting: "oddawanie",
		more: "Pełny dashboard",
		last_24h: "Ostatnie 24 godziny",
		picture_error: "Nie udało się wczytać obrazka.",
		heat_map: "Temperatura",
		lights_toggle: "Przełącz światła",
		on: "wł.",
		off: "wył.",
		heating: "grzeje",
		lights: "Światła",
		all_off: "Wyłącz wszystkie",
		empty_room: "Na razie pusto. Przypisz urządzenia do obszaru tego pokoju w Home Assistant albo wpisz je w „add”.",
		unavailable: "niedostępne",
		failed: "Nie udało się",
		climate: "Ogrzewanie",
		media: "TV i głośniki",
		covers: "Rolety",
		cameras: "Kamery",
		sensors: "Warunki",
		others: "Pozostałe",
		temperature: "Temperatura",
		humidity: "Wilgotność",
		target: "Cel",
		warmer: "Cieplej",
		cooler: "Chłodniej",
		mode_off: "Wył.",
		mode_auto: "Auto",
		mode_heat: "Grzanie",
		brightness: "Jasność",
		play: "Odtwórz",
		pause: "Pauza",
		power: "Zasilanie",
		volume: "Głośność",
		volume_up: "Głośniej",
		volume_down: "Ciszej",
		open: "Otwórz",
		stop: "Zatrzymaj",
		close_cover: "Zamknij",
		rooms: "Pokoje",
		previous_room: "Poprzedni pokój",
		next_room: "Następny pokój",
		live: "Na żywo"
	}
};
function V(e, t) {
	return (t.toLowerCase().startsWith("pl") ? ur.pl : ur.en)[e];
}
// src/layout.ts
var dr = 1.16;
function ei(e) {
	let t = e.map((e) => e[0]), n = e.map((e) => e[1]), r = Math.min(...t), i = Math.min(...n);
	return {
		left: r,
		top: i,
		width: Math.max(...t) - r,
		height: Math.max(...n) - i
	};
}
function ti(e, t, n) {
	if (!n) {
		let n = Math.min(e.width, e.height * t), r = n / t;
		return {
			left: (e.width - n) / 2,
			top: (e.height - r) / 2,
			width: n,
			height: r
		};
	}
	let r = e.width / (n.width / 100 * dr), i = e.height / (n.height / 100), a = Math.min(r, i * t), o = a / t;
	return {
		left: e.width / 2 - (n.left + n.width / 2) / 100 * a,
		top: e.height / 2 - (n.top + n.height / 2) / 100 * o,
		width: a,
		height: o
	};
}
var ni = (e) => `translate(${e.x}px, ${e.y}px) scale(${e.scale})`, ri = 1.1;
function ii(e, t, n) {
	let r = ei(e), i = {
		left: r.left / 100 * t.width,
		top: r.top / 100 * t.height,
		width: r.width / 100 * t.width,
		height: r.height / 100 * t.height
	}, a = Math.min(n.width / (i.width * ri), n.height / (i.height * ri)), o = Math.min(5, Math.max(1, a));
	return {
		scale: o,
		x: n.width / 2 - t.left - (i.left + i.width / 2) * o,
		y: n.height / 2 - t.top - (i.top + i.height / 2) * o
	};
}
function ai(e, t, n, r) {
	let i = (e, t) => [t.left + e[0] / 100 * t.width, t.top + e[1] / 100 * t.height], [a, o] = e.map((e) => i(e, n)), [s, c] = t.map((e) => i(e, r)), l = Math.hypot(c[0] - s[0], c[1] - s[1]) / (Math.hypot(o[0] - a[0], o[1] - a[1]) || 1);
	return {
		scale: l,
		x: (s[0] + c[0]) / 2 - (a[0] + o[0]) / 2 * l,
		y: (s[1] + c[1]) / 2 - (a[1] + o[1]) / 2 * l
	};
}
var oi = (e) => ({
	scale: 1 / e.scale,
	x: -e.x / e.scale,
	y: -e.y / e.scale
}), si = (e) => e.width < 700 && e.height > e.width, ci = (e) => Math.max(e.width * .38, 360), H = (e) => Math.round(Math.min(380, Math.max(260, e.width * .24)));
// src/panels.ts
function li(e, t) {
	return Object.keys(e.states).filter((n) => {
		if (!n.startsWith("camera.")) return !1;
		let r = e.entities[n];
		if (!r || r.hidden || r.entity_category) return !1;
		let i = r.device_id ? e.devices[r.device_id] : void 0;
		return (r.area_id ?? i?.area_id) === t;
	}).sort();
}
function ui(e, t) {
	let n = /* @__PURE__ */ new Set(), r = [], i = (e) => {
		n.has(e.entity) || (n.add(e.entity), r.push(e));
	};
	for (let n of t) if (n.type === "area") {
		let t = li(e, n.area), r = (t) => e.entities[t]?.device_id ?? void 0;
		for (let n of t) {
			let a = r(n), o = a ? e.devices[a] : void 0;
			i({
				kind: "camera",
				entity: n,
				name: a !== void 0 && t.filter((e) => r(e) === a).length === 1 ? o?.name_by_user ?? o?.name ?? void 0 : void 0
			});
		}
	} else i({
		kind: n.type,
		entity: n.entity,
		name: n.name
	});
	return r;
}
// src/room-devices.ts
var di = {
	light: "lights",
	switch: "switches",
	climate: "climate",
	media_player: "media",
	cover: "covers",
	camera: "cameras"
}, ea = [
	"sensor",
	"binary_sensor",
	"vacuum",
	"fan",
	"lock",
	"humidifier",
	"valve",
	"lawn_mower",
	"water_heater",
	"siren"
];
function ta(e, t) {
	return t ? Object.values(e.entities).filter((n) => (n.area_id ?? (n.device_id ? e.devices[n.device_id]?.area_id : null)) === t && !n.hidden && !n.entity_category).map((e) => e.entity_id) : [];
}
var na = [
	[/bed|sypial/i, "mdi:bed"],
	[/office|study|biur|gabinet/i, "mdi:desk"],
	[/bath|shower|toilet|wc|łazien|lazien/i, "mdi:shower"],
	[/kitchen|dining|kuchni|jadal/i, "mdi:silverware-fork-knife"],
	[/living|lounge|salon/i, "mdi:sofa"],
	[/garage|garaż|garaz/i, "mdi:garage"],
	[/hall|corridor|foyer|entr|korytarz|hol|wiatro/i, "mdi:walk"]
];
function ra(e) {
	return e.icon ?? na.find(([t]) => t.test(`${e.id} ${e.name}`))?.[1] ?? "mdi:door";
}
function ia(e, t) {
	let { weather: n, energy: r, markers: i, panels: a } = t.outside, o = [
		"sun.sun",
		n,
		r?.solar?.power,
		r?.home.power,
		r?.grid?.power,
		r?.battery?.power,
		r?.battery?.level,
		r?.today?.production,
		r?.today?.consumption,
		...i.map((e) => e.entity),
		...ui(e, [...a, ...t.inside?.panels ?? []]).map((e) => e.entity),
		...(t.inside?.rooms ?? []).flatMap((t) => [...t.add, ...ta(e, t.area)])
	];
	return new Set(o.filter((e) => !!e));
}
function aa(e, t) {
	let n = {
		lights: [],
		switches: [],
		climate: [],
		media: [],
		covers: [],
		cameras: [],
		temperature: null,
		humidity: null,
		others: []
	}, r = [.../* @__PURE__ */ new Set([...t.add, ...ta(e, t.area)])].filter((e) => !t.hide.includes(e)), i = /* @__PURE__ */ new Set(), a = (t) => e.entities[t]?.device_id ?? null, o = [];
	for (let t of r) {
		let r = t.split(".")[0], s = e.states[t]?.attributes.device_class;
		if (di[r]) n[di[r]].push(t);
		else if (r === "sensor" && s === "temperature") n.temperature ??= t;
		else if (r === "sensor" && s === "humidity") n.humidity ??= t;
		else {
			o.push(t);
			continue;
		}
		let c = a(t);
		c && i.add(c);
	}
	for (let r of o) {
		let o = t.add.includes(r), s = a(r);
		if (!o && (!ea.includes(r.split(".")[0]) || !s || i.has(s))) continue;
		let c = s ? e.devices[s] : void 0, l = e.states[r]?.attributes.friendly_name;
		n.others.push({
			name: (o ? l : void 0) ?? c?.name_by_user ?? c?.name ?? l ?? r,
			entity: r
		}), s && i.add(s);
	}
	return n.temperature ??= n.climate[0] ?? null, n;
}
function oa(e, t) {
	let n = (t) => {
		let n = t ? e.states[t] : void 0;
		if (!n) return null;
		let r = t.startsWith("climate.") ? n.attributes.current_temperature : n.state, i = r == null || r === "" ? NaN : Number(r);
		return Number.isFinite(i) ? i : null;
	};
	return {
		lightsOn: t.lights.filter((t) => e.states[t]?.state === "on").length,
		lightsTotal: t.lights.length,
		temperature: n(t.temperature),
		humidity: n(t.humidity),
		heating: t.climate.some((t) => e.states[t]?.attributes.hvac_action === "heating")
	};
}
function sa(e, [t, n]) {
	let r = Math.min(1, Math.max(0, (e - t) / (n - t || 1)));
	return `hsl(${Math.round(220 - 210 * r)} 85% 52%)`;
}
// src/picture-guard.ts
var ca = 3e4, la = class {
	constructor(e) {
		this.host = e, this.src = null, e.addController(this);
	}
	failed(e) {
		return this.src === e;
	}
	fail(e) {
		this.src = e, this.watch(), this.host.requestUpdate();
	}
	hostConnected() {
		this.src && this.watch();
	}
	hostDisconnected() {
		clearInterval(this.timer);
	}
	watch() {
		clearInterval(this.timer), this.timer = setInterval(() => {
			let e = this.src, t = new Image();
			t.onload = () => {
				this.src === e && (clearInterval(this.timer), this.src = null, this.host.requestUpdate());
			}, t.src = e;
		}, ca);
	}
}, U = {
	solar: "#ffc94a",
	battery: "#4ade80",
	grid: "#60a5fa",
	home: "#f4f7ff"
}, W = o`
  * { box-sizing: border-box; }
  :host { color: #eaf1ff; font-family: var(--primary-font-family, system-ui, sans-serif); }
  button { font: inherit; color: inherit; background: none; border: 0; padding: 0; cursor: pointer; -webkit-tap-highlight-color: transparent; }
  .glass {
    background: rgba(9, 18, 40, 0.66); border: 1px solid rgba(124, 170, 255, 0.24); border-radius: 14px;
    backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); box-shadow: 0 6px 24px rgba(0, 0, 0, 0.35);
  }
  button.glass:hover { border-color: rgba(124, 170, 255, 0.6); }
  :focus-visible { outline: 2px solid #8fc0ff; outline-offset: 2px; }
  ha-icon { --mdc-icon-size: 20px; display: inline-flex; }
`;
// src/navigate.ts
function ua(e) {
	history.pushState(null, "", e), window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: !1 } }));
}
function G(e, t) {
	e.dispatchEvent(new CustomEvent("hass-more-info", {
		detail: { entityId: t },
		bubbles: !0,
		composed: !0
	}));
}
// src/camera-tile.ts
var da = 1e4, eo = (e, t) => e.startsWith("data:") ? e : `${e}${e.includes("?") ? "&" : "?"}_shot=${t}`, to = 5e3, no = class extends N {
	static {
		this.properties = {
			hass: { attribute: !1 },
			entity: {},
			name: {},
			live: { type: Boolean },
			shot: { state: !0 },
			src: { state: !0 },
			failed: { state: !0 }
		};
	}
	static {
		this.styles = [W, o`
    :host { display: block; }
    .tile { display: block; width: 100%; position: relative; overflow: hidden; background: #0b1428; aspect-ratio: 16 / 9; text-align: left; }
    img { display: block; width: 100%; height: 100%; object-fit: cover; }
    .caption { position: absolute; left: 12px; right: 12px; bottom: 8px; display: flex; justify-content: space-between; gap: 8px; font-size: 14px; font-weight: 600; text-shadow: 0 1px 4px #000; }
    .live { font-weight: 400; opacity: 0.85; }
    .live::before { content: ''; display: inline-block; width: 8px; height: 8px; margin-right: 6px; border-radius: 50%; background: #f87171; }
    .off { display: flex; align-items: center; justify-content: center; gap: 8px; opacity: 0.7; font-size: 14px; }
  `];
	}
	constructor() {
		super(), this.live = !0, this.shot = 0, this.failed = !1;
	}
	connectedCallback() {
		super.connectedCallback(), this.timer = setInterval(() => {
			!document.hidden && this.live && !this.stream && this.shot++;
		}, da);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), clearInterval(this.timer), clearTimeout(this.retry), this.src = void 0;
	}
	get state() {
		return this.hass?.states[this.entity];
	}
	get label() {
		return this.name ?? this.state?.attributes.friendly_name ?? this.entity;
	}
	get stream() {
		let e = this.state?.attributes.access_token;
		return e ? `/api/camera_proxy_stream/${this.entity}?token=${e}` : void 0;
	}
	willUpdate(e) {
		(e.has("entity") || !this.live) && (this.src = void 0), this.live && !this.src && !this.failed && (this.src = this.stream);
	}
	onError() {
		this.src = void 0, this.failed = !0, clearTimeout(this.retry), this.retry = setTimeout(() => {
			this.failed = !1;
		}, to);
	}
	render() {
		let e = this.state, t = this.label, n = this.hass.language;
		if (!e || e.state === "unavailable") return T`<div class="tile glass off"><ha-icon icon="mdi:cctv-off"></ha-icon>${t}: ${V("unavailable", n)}</div>`;
		let r = e.attributes.entity_picture, i = this.live && !this.failed ? this.src ?? (r ? eo(r, this.shot) : void 0) : void 0;
		return T`<button class="tile glass" aria-label=${t} @click=${() => G(this, this.entity)}>
      ${i ? T`<img alt="" src=${i} @error=${this.onError}>` : O}
      <span class="caption"><span>${t}</span>${i && i === this.src ? T`<span class="live">${V("live", n)}</span>` : O}</span>
    </button>`;
	}
};
customElements.define("hdc-camera-tile", no);
// src/tiles.ts
var ro = o`
  .panels { position: absolute; top: 16px; bottom: 16px; z-index: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 12px; padding: 2px; }
  .panels.right { right: 16px; }
  .panels.left { left: 16px; top: 68px; bottom: 68px; }
  .tile { display: flex; align-items: center; gap: 10px; padding: 12px; min-height: 60px; text-align: left; }
  .tile ha-icon { color: #c4b5fd; }
  .tile b { display: block; font-size: 16px; font-weight: 600; line-height: 1.2; }
  .tile small { display: block; font-size: 12px; opacity: 0.8; }
  .list hdc-camera-tile { grid-column: 1 / -1; }
`;
function io(e, t, n) {
	let r = e.states[t], i = t.startsWith("camera.");
	return {
		label: n ?? r?.attributes.friendly_name ?? t,
		value: i ? "" : r ? e.formatEntityState?.(r) ?? r.state : V("no_data", e.language),
		icon: i ? "mdi:cctv" : r?.attributes.icon ?? "mdi:information-outline"
	};
}
function ao(e, t, n, r) {
	if (n.kind === "camera") return T`<hdc-camera-tile .hass=${t} .entity=${n.entity} .name=${n.name} .live=${r}></hdc-camera-tile>`;
	let { label: i, value: a, icon: o } = io(t, n.entity, n.name);
	return T`<button class="tile entity glass" aria-label=${`${i}: ${a}`} @click=${() => G(e, n.entity)}>
    <ha-icon icon=${o}></ha-icon><span><small>${i}</small><b>${a}</b></span></button>`;
}
// src/inside-view.ts
var oo = "house-dive:heat", so = class extends N {
	static {
		this.properties = {
			config: { attribute: !1 },
			hass: { attribute: !1 },
			actions: { attribute: !1 },
			room: { attribute: !1 },
			tick: { type: Number },
			size: { attribute: !1 },
			active: { attribute: !1 },
			aspect: { state: !0 },
			heat: { state: !0 }
		};
	}
	static {
		this.styles = [
			W,
			ro,
			o`
    :host { display: block; position: absolute; inset: 0; overflow: hidden; }
    .ambient { position: absolute; inset: 0; pointer-events: none; background:
      radial-gradient(ellipse at 12% 40%, rgba(46, 78, 200, 0.34), transparent 55%),
      radial-gradient(ellipse at 92% 55%, rgba(124, 58, 170, 0.26), transparent 50%),
      radial-gradient(ellipse at 50% 108%, rgba(200, 118, 30, 0.3), transparent 55%); }
    .stage { position: absolute; transform-origin: 0 0; transition: transform var(--hdc-room-zoom, 0.6s) cubic-bezier(0.4, 0, 0.2, 1); }
    .picture { position: absolute; inset: 0; width: 100%; height: 100%; user-select: none;
      mask-image: linear-gradient(to right, transparent, #000 3%, #000 97%, transparent), linear-gradient(transparent, #000 3%, #000 97%, transparent);
      mask-composite: intersect; -webkit-mask-composite: source-in; }
    svg { position: absolute; inset: 0; width: 100%; height: 100%; }
    polygon { transition: fill-opacity 0.4s; pointer-events: none; }
    .dim { fill: #030814; fill-opacity: 0.56; }
    .away { fill: #030814; fill-opacity: 0.6; }
    .glow { fill: #ffd21a; fill-opacity: 0.62; mix-blend-mode: overlay; filter: url(#hdc-soft); }
    .glow.shine { fill: #ffc400; fill-opacity: 0.2; mix-blend-mode: screen; }
    .heat { fill-opacity: 0.42; }
    .room { fill: transparent; stroke: transparent; stroke-width: 2; vector-effect: non-scaling-stroke; pointer-events: all; cursor: pointer; outline: none; transition: stroke 0.2s; }
    .room:hover, .room:focus-visible { stroke: #8fc0ff; }
    .room.current { pointer-events: none; }
    .label { position: absolute; transform: translate(-50%, -50%); display: flex; align-items: stretch; white-space: nowrap; }
    .open { text-align: left; padding: 6px 11px; min-height: 44px; font-size: 14px; font-weight: 500; }
    .open .name { display: flex; align-items: center; gap: 7px; }
    .open .name ha-icon { --mdc-icon-size: 17px; opacity: 0.9; }
    .open .readings { display: flex; align-items: center; gap: 4px; color: #ffd98a; opacity: 1; font-weight: 600; margin-top: 2px; }
    .open .readings ha-icon { --mdc-icon-size: 14px; color: #7cc0ff; }
    .open .readings span + ha-icon, .open .readings span + span { margin-left: 6px; }
    .lit { border-color: rgba(255, 205, 80, 0.55); box-shadow: 0 0 18px rgba(255, 196, 0, 0.28), 0 6px 24px rgba(0, 0, 0, 0.35); }
    .open small { display: block; font-size: 13px; opacity: 0.85; font-weight: 400; }
    .open .error { color: #ff9d9d; opacity: 1; }
    .flame { color: #ff9a4d; --mdc-icon-size: 16px; vertical-align: -3px; }
    .bulb { width: 44px; min-height: 44px; display: grid; place-items: center; border-left: 1px solid rgba(124, 170, 255, 0.2); color: #9fb2d6; }
    .bulb[aria-pressed='true'] { color: #ffc94a; filter: drop-shadow(0 0 6px rgba(255, 190, 80, 0.8)); }
    .tools { position: absolute; right: 24px; bottom: 20px; display: flex; gap: 12px; align-items: center; z-index: 1; }
    .heat-switch { display: flex; gap: 8px; align-items: center; padding: 0 16px; min-height: 44px; font-size: 14px; }
    .heat-switch[aria-pressed='true'] { border-color: #ff9a4d; }
    .scale { padding: 9px 14px; font-size: 13px; display: flex; gap: 8px; align-items: center; }
    .scale i { width: 110px; height: 8px; border-radius: 4px; }
    .list { position: absolute; left: 16px; right: 16px; bottom: 76px; overflow-y: auto; display: grid; grid-template-columns: 1fr 1fr; gap: 10px; align-content: start; }
    .list .item { display: flex; min-width: 0; }
    .list .open { flex: 1; min-width: 0; min-height: 56px; overflow: hidden; text-overflow: ellipsis; }
    .narrow .label .open { padding: 2px 7px; font-size: 12px; min-height: 26px; }
    .narrow .tools { right: 16px; bottom: 16px; }
    @media (prefers-reduced-motion: reduce) { .stage { transition: none; } }
  `
		];
	}
	constructor() {
		super(), this.guard = new la(this), this.room = null, this.size = {
			width: 1400,
			height: 800
		}, this.aspect = 4 / 3, this.heat = !1, this.active = !0;
		try {
			this.heat = localStorage.getItem(oo) === "on";
		} catch {}
	}
	get narrow() {
		return si(this.size);
	}
	get planHeight() {
		return this.narrow ? Math.min(this.size.width / this.aspect + 72, this.size.height * .55) : this.size.height;
	}
	get pictureBox() {
		if (this.narrow) {
			let e = ti({
				width: this.size.width,
				height: this.planHeight - 64
			}, this.aspect);
			return {
				...e,
				top: e.top + 64
			};
		}
		let e = this.sideSpace, t = ti({
			width: this.size.width - e,
			height: this.size.height - 48
		}, this.aspect);
		return {
			...t,
			top: t.top + 24,
			left: t.left + (e && this.config.inside.panels_side === "left" ? e : 0)
		};
	}
	get tiles() {
		return ui(this.hass, this.config.inside?.panels ?? []);
	}
	get sideSpace() {
		return !this.narrow && this.tiles.length ? H(this.size) + 32 : 0;
	}
	get roomArea() {
		return this.narrow ? {
			width: this.size.width,
			height: this.size.height * .4
		} : {
			width: this.size.width - ci(this.size),
			height: this.size.height
		};
	}
	render() {
		let e = this.config.inside;
		if (!e) return O;
		let t = this.pictureBox, n = this.guard.failed(e.image), r = e.rooms.map((e) => {
			let t = aa(this.hass, e);
			return {
				room: e,
				devices: t,
				summary: oa(this.hass, t)
			};
		}), i = e.rooms.find((e) => e.id === this.room), a = i ? `transform:${ni(ii(i.outline, t, this.roomArea))}` : "", o = this.tiles, s = this.active && !i;
		return T`<div class=${this.narrow ? "narrow" : ""}>
      <div class="ambient"></div>
      <div class="stage" style="left:${t.left}px;top:${t.top}px;width:${t.width}px;height:${t.height}px;${a}">
        ${n ? O : T`<img class="picture" alt="" draggable="false" src=${e.image} @load=${this.onLoad} @error=${() => this.guard.fail(e.image)}>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none">
            <defs><filter id="hdc-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="0.9"></feGaussianBlur></filter></defs>
            ${r.map((e) => this.shapes(e))}</svg>
          ${i ? O : r.map((e) => this.label(e))}`}
      </div>
      ${!i && !this.narrow && o.length ? T`<div class="panels ${e.panels_side}" style="width:${H(this.size)}px">${o.map((e) => ao(this, this.hass, e, s))}</div>` : O}
      ${!i && (n || this.narrow) ? this.list(r, n, o, s) : O}
      ${i ? O : this.tools()}
    </div>`;
	}
	onLoad(e) {
		let t = e.target;
		t.naturalWidth && t.naturalHeight && (this.aspect = t.naturalWidth / t.naturalHeight);
	}
	shapes({ room: e, summary: t }) {
		let n = e.outline.map((e) => e.join(",")).join(" "), { id: r } = e, i = t.lightsOn > 0, a = this.heat && !this.room && t.temperature !== null ? sa(t.temperature, this.config.inside.heat_range) : null;
		return E`
      ${this.room !== null && this.room !== r ? E`<polygon class="away" data-room=${r} points=${n}></polygon>` : i ? E`<polygon class="glow" data-room=${r} points=${n}></polygon><polygon class="glow shine" points=${n}></polygon>` : E`<polygon class="dim" data-room=${r} points=${n}></polygon>`}
      ${a ? E`<polygon class="heat" data-room=${r} points=${n} style="fill:${a}"></polygon>` : O}
      <polygon class=${this.room === r ? "room current" : "room"} data-room=${r} points=${n} role="button" tabindex=${this.room ? -1 : 0} aria-label=${e.name}
        @click=${() => this.open(r)} @keydown=${(e) => this.onKey(e, r)}></polygon>`;
	}
	values(e, t) {
		let n = (e, t) => new Intl.NumberFormat(this.hass.language, { maximumFractionDigits: t }).format(e), r = [];
		return e.temperature !== null && r.push(`${n(e.temperature, 1)}°`), e.humidity !== null && !t && r.push(`${n(e.humidity, 0)}%`), r.join("  ");
	}
	readings(e) {
		if (e.temperature === null && e.humidity === null) return O;
		let t = (e, t) => new Intl.NumberFormat(this.hass.language, { maximumFractionDigits: t }).format(e);
		return T`<small class="readings">${e.humidity === null ? O : T`<ha-icon icon="mdi:water-outline"></ha-icon><span>${t(e.humidity, 0)}%</span>`}
      ${e.temperature === null ? O : T`<span>${t(e.temperature, 1)}°</span>`}</small>`;
	}
	flame(e) {
		return e.heating ? T`<ha-icon class="flame" icon="mdi:fire" title=${V("heating", this.hass.language)}></ha-icon>` : O;
	}
	error({ devices: e }) {
		return e.lights.some((e) => this.actions.pending(e, "state")?.error) ? T`<small class="error" role="alert">${V("failed", this.hass.language)}</small>` : O;
	}
	bulb({ room: e, devices: t, summary: n }) {
		if (!n.lightsTotal) return O;
		let r = t.lights.map((e) => this.actions.pending(e, "state")).find((e) => e && !e.error);
		return T`<button class="bulb" aria-pressed=${(r ? r.value === "on" : n.lightsOn > 0) ? "true" : "false"} aria-label="${e.name}: ${V("lights_toggle", this.hass.language)}"
      @click=${(e) => {
			e.stopPropagation(), this.actions.toggleLights(t.lights);
		}}><ha-icon icon="mdi:lightbulb"></ha-icon></button>`;
	}
	label(e) {
		let { room: t, summary: n } = e, r = this.values(n, this.narrow);
		return this.narrow && !r ? O : T`<div class="label glass ${n.lightsOn > 0 ? "lit" : ""}" data-room=${t.id} style="left:${t.label[0]}%;top:${t.label[1]}%">
      <button class="open" aria-label=${[t.name, r].filter(Boolean).join(": ")} @click=${() => this.open(t.id)}>
        ${this.narrow ? r : T`<span class="name"><ha-icon icon=${ra(t)}></ha-icon>${t.name}${this.flame(n)}</span>${this.readings(n)}${this.error(e)}`}</button>
      ${this.narrow ? O : this.bulb(e)}</div>`;
	}
	list(e, t, n, r) {
		return T`<div class="list" style="top:${t ? 76 : this.planHeight + 12}px">${n.map((e) => ao(this, this.hass, e, r))}${e.map((e) => T`
      <div class="item glass"><button class="open" @click=${() => this.open(e.room.id)}>${e.room.name}${this.flame(e.summary)}
        <small>${this.values(e.summary, !1) || "–"}</small>${this.error(e)}</button>${this.bulb(e)}</div>`)}</div>`;
	}
	tools() {
		let [e, t] = this.config.inside.heat_range, n = [
			0,
			.25,
			.5,
			.75,
			1
		].map((n) => sa(e + (t - e) * n, [e, t])).join(",");
		return T`<div class="tools">
      ${this.heat ? T`<div class="scale glass">${e}°<i style="background:linear-gradient(to right,${n})"></i>${t}°</div>` : O}
      <button class="heat-switch glass" aria-pressed=${this.heat ? "true" : "false"} @click=${this.toggleHeat}><ha-icon icon="mdi:thermometer"></ha-icon>${V("heat_map", this.hass.language)}</button>
    </div>`;
	}
	toggleHeat() {
		this.heat = !this.heat;
		try {
			localStorage.setItem(oo, this.heat ? "on" : "off");
		} catch {}
	}
	open(e) {
		this.dispatchEvent(new CustomEvent("hdc-room", {
			detail: e,
			bubbles: !0,
			composed: !0
		}));
	}
	onKey(e, t) {
		(e.key === "Enter" || e.key === " ") && (e.preventDefault(), this.open(t));
	}
};
customElements.define("hdc-inside", so);
// src/history.ts
var co = 864e5;
async function lo(e, t, n) {
	return ((await e.callWS({
		type: "history/history_during_period",
		start_time: (/* @__PURE__ */ new Date(n - co)).toISOString(),
		entity_ids: [t],
		minimal_response: !0,
		no_attributes: !0,
		significant_changes_only: !1
	}))[t] ?? []).map((e) => [(e.lu ?? e.lc ?? NaN) * 1e3, e.s === "" ? NaN : Number(e.s)]).filter(([e, t]) => Number.isFinite(e) && Number.isFinite(t));
}
function uo(e, t, n) {
	if (e.length < 2) return "";
	let r = e[0][0], i = e[e.length - 1][0] - r || 1, a = /* @__PURE__ */ new Map();
	for (let [n, o] of e) {
		let e = Math.round((n - r) / i * t), s = a.get(e) ?? {
			sum: 0,
			count: 0
		};
		s.sum += o, s.count++, a.set(e, s);
	}
	let o = [...a].map(([e, t]) => [e, t.sum / t.count]), s = o.map((e) => e[1]), c = Math.min(...s), l = Math.max(...s) - c, u = (e) => l ? n - (e - c) / l * n : n / 2;
	return o.map(([e, t], n) => `${n ? "L" : "M"}${e} ${Number(u(t).toFixed(1))}`).join("");
}
// src/chart.ts
var es = 280, K = 64, ts = 3e5, ns = class extends N {
	static {
		this.properties = {
			hass: { attribute: !1 },
			entity: {},
			samples: { state: !0 }
		};
	}
	static {
		this.styles = [W, o`
    :host { display: block; }
    svg { display: block; width: 100%; height: 64px; overflow: visible; }
    .line { fill: none; stroke: var(--chart-color, #8fc0ff); stroke-width: 2; vector-effect: non-scaling-stroke; stroke-linejoin: round; }
    .area { fill: var(--chart-color, #8fc0ff); opacity: 0.12; }
    .legend { display: flex; justify-content: space-between; font-size: 12px; opacity: 0.75; margin-top: 4px; }
    .empty { font-size: 13px; opacity: 0.7; padding: 12px 0; }
  `];
	}
	constructor() {
		super(), this.samples = null;
	}
	connectedCallback() {
		super.connectedCallback(), this.hasUpdated && this.load(this.entity), this.timer = setInterval(() => {
			document.hidden || this.load(this.entity);
		}, ts);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), clearInterval(this.timer);
	}
	willUpdate(e) {
		e.has("entity") && this.entity && (this.samples = null, this.load(this.entity));
	}
	async load(e) {
		let t = [];
		try {
			t = await lo(this.hass, e, Date.now());
		} catch {}
		e === this.entity && (this.samples = t);
	}
	render() {
		let e = this.hass?.language ?? "en";
		if (!this.samples) return T`<div class="empty">…</div>`;
		let t = uo(this.samples, es, K);
		if (!t) return T`<div class="empty">${V("no_history", e)}</div>`;
		let n = this.samples.map((e) => e[1]), r = this.hass.states[this.entity]?.attributes.unit_of_measurement ?? "", i = (t) => `${new Intl.NumberFormat(e, { maximumFractionDigits: 1 }).format(t)} ${r}`.trim(), a = i(n.reduce((e, t) => Math.min(e, t))), o = i(n.reduce((e, t) => Math.max(e, t)));
		return T`
      <svg viewBox="0 0 ${es} ${K}" preserveAspectRatio="none" role="img" aria-label="${V("last_24h", e)}: ${a} – ${o}">
        ${E`<path class="area" d="${t}L${es} ${K}L0 ${K}Z"></path><path class="line" d=${t}></path>`}
      </svg>
      <div class="legend"><span>${V("last_24h", e)}</span><span>${a} – ${o}</span></div>`;
	}
};
customElements.define("hdc-chart", ns);
// src/energy-flow.ts
function rs(e) {
	let t = Math.max(e.solar, 0), n = Math.max(e.home, 0), r = Math.max(e.battery, 0), i = Math.max(-e.battery, 0), a = Math.max(e.grid, 0), o = Math.max(-e.grid, 0), s = Math.min(t, n);
	t -= s, n -= s;
	let c = Math.min(t, r);
	t -= c, r -= c;
	let l = Math.min(t, o);
	o -= l;
	let u = Math.min(i, n);
	i -= u, n -= u;
	let d = Math.min(i, o), f = Math.min(a, n);
	return a -= f, {
		solarToHome: s,
		solarToBattery: c,
		solarToGrid: l,
		batteryToHome: u,
		batteryToGrid: d,
		gridToHome: f,
		gridToBattery: Math.min(a, r)
	};
}
// src/readings.ts
var is = {
	kW: 1e3,
	MW: 1e6,
	GW: 1e9,
	kWh: 1e3,
	MWh: 1e6,
	GWh: 1e9,
	mW: .001
};
function q(e, t) {
	if (!t) return null;
	let n = e.states[t];
	if (!n || n.state.trim() === "") return "missing";
	let r = Number(n.state);
	return Number.isFinite(r) ? r * (is[n.attributes.unit_of_measurement] ?? 1) : "missing";
}
var as = (e, t) => t && typeof e == "number" && e !== 0 ? -e : e;
function os(e, t, n) {
	let r = q(e, t.solar?.power), i = q(e, t.home.power), a = as(q(e, t.grid?.power), t.grid?.positive === "export"), o = as(q(e, t.battery?.power), t.battery?.positive === "discharge"), s = [
		r,
		i,
		a,
		o
	].includes("missing") ? null : rs({
		solar: r ?? 0,
		home: i ?? 0,
		grid: a ?? 0,
		battery: o ?? 0
	}), c = [
		t.solar?.power,
		t.home.power,
		t.grid?.power,
		t.battery?.power
	].filter((t) => typeof q(e, t) == "number").map((t) => Date.parse(e.states[t].last_updated)), l = c.length ? Math.max(...c) : null;
	return {
		solar: r,
		home: i,
		grid: a,
		battery: o,
		flows: s,
		lastUpdate: l,
		level: q(e, t.battery?.level),
		production: q(e, t.today?.production),
		consumption: q(e, t.today?.consumption),
		stale: l !== null && n - l > t.stale_minutes * 6e4
	};
}
var ss = (e, t, n) => new Intl.NumberFormat(n, { maximumFractionDigits: t }).format(e);
function cs(e, t) {
	let n = Math.round(e);
	return Math.abs(n) < 1e3 ? `${ss(n, 0, t)} W` : `${ss(e / 1e3, 1, t)} kW`;
}
function ls(e, t) {
	return `${ss(e / 1e3, 1, t)} kWh`;
}
// src/details-panel.ts
var us = class extends N {
	static {
		this.properties = {
			config: { attribute: !1 },
			hass: { attribute: !1 },
			energy: { attribute: !1 },
			kind: { state: !0 }
		};
	}
	static {
		this.styles = [W, o`
    .panel { position: absolute; right: 24px; bottom: 24px; width: min(340px, calc(100% - 32px)); padding: 16px 18px; z-index: 5; background: rgba(9, 18, 40, 0.9); }
    header { display: flex; justify-content: space-between; align-items: center; font-weight: 600; font-size: 17px; }
    .close { width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; }
    .row { display: flex; justify-content: space-between; padding: 6px 0; font-size: 15px; }
    .row b { font-weight: 600; }
    hdc-chart { margin: 10px 0 6px; }
    a.more { color: #8fc0ff; font-size: 14px; text-decoration: none; display: inline-block; padding: 8px 0; }
    @media (max-width: 700px) { .panel { left: 16px; right: 16px; bottom: 16px; width: auto; } }
  `];
	}
	constructor() {
		super(), this.kind = null, this.energy = null;
	}
	open(e, t) {
		this.kind = e, this.opener = t, this.updateComplete.then(() => this.renderRoot.querySelector(".close")?.focus());
	}
	close() {
		this.kind && (this.kind = null, this.opener?.focus(), this.opener = void 0);
	}
	rows(e, t) {
		let n = this.energy, r = (e, n) => typeof e == "number" ? n(e) : V("no_data", t), i = (e) => r(e, (e) => cs(Math.abs(e), t)), a = (e, n, r) => typeof e != "number" || Math.abs(e) < 1 ? V("power", t) : e > 0 ? n : r, o = (e) => e.charAt(0).toUpperCase() + e.slice(1), s = [];
		return e === "solar" ? (s.push([V("power", t), i(n?.solar)]), n && n.production !== null && s.push([V("today", t), r(n.production, (e) => ls(e, t))])) : e === "battery" ? (n && n.level !== null && s.push([V("battery", t), r(n.level, (e) => `${Math.round(e)}%`)]), s.push([o(a(n?.battery, V("charging", t), V("discharging", t))), i(n?.battery)])) : s.push([o(a(n?.grid, V("importing", t), V("exporting", t))), i(n?.grid)]), s;
	}
	render() {
		let e = this.kind, t = this.config?.outside.energy;
		if (!e || !t) return O;
		let n = this.hass.language, r = e === "battery" ? t.battery?.level ?? t.battery?.power : t[e]?.power;
		return T`
      <section class="panel glass" role="dialog" aria-label=${V(e, n)} @keydown=${this.onKey}>
        <header><span>${V(e, n)}</span>
          <button class="close" aria-label=${V("close", n)} @click=${this.close}><ha-icon icon="mdi:close"></ha-icon></button></header>
        ${this.rows(e, n).map(([e, t]) => T`<div class="row"><span>${e}</span><b>${t}</b></div>`)}
        ${r ? T`<hdc-chart style="--chart-color:${U[e]}" .hass=${this.hass} .entity=${r}></hdc-chart>` : O}
        ${t.details_path ? T`<a class="more" href=${t.details_path} @click=${this.onMore}>${V("more", n)} →</a>` : O}
      </section>`;
	}
	onKey(e) {
		e.key === "Escape" && (e.stopPropagation(), this.close());
	}
	onMore(e) {
		e.metaKey || e.ctrlKey || (e.preventDefault(), ua(this.config.outside.energy.details_path));
	}
};
customElements.define("hdc-details", us);
// src/flow-layer.ts
var ds = {
	solarToHome: ["solar", "home"],
	solarToBattery: ["solar", "battery"],
	solarToGrid: ["solar", "grid"],
	batteryToHome: ["battery", "home"],
	batteryToGrid: ["battery", "grid"],
	gridToHome: ["grid", "home"],
	gridToBattery: ["grid", "battery"]
}, ec = 50, tc = 8e3;
function nc(e) {
	if (e < ec) return null;
	let t = Math.sqrt(Math.min(e, tc) / tc);
	return {
		seconds: 6 - 4.5 * t,
		sparks: 2 + Math.round(8 * t)
	};
}
function rc(e, t, n) {
	let r = Math.hypot(t[0] - e[0], t[1] - e[1]) * .18, i = [(e[0] + t[0]) / 2, (e[1] + t[1]) / 2 - r], a = (r) => (1 - n) ** 2 * e[r] + 2 * (1 - n) * n * i[r] + n ** 2 * t[r];
	return [a(0), a(1)];
}
var ic = class {
	constructor(e) {
		this.canvas = e, this.lines = [], this.phase = {}, this.box = {
			left: 0,
			top: 0,
			width: 0,
			height: 0
		}, this.started = !1, this.onScreen = !0, this.frame = 0, this.last = 0, this.refresh = () => {
			let e = window.matchMedia("(prefers-reduced-motion: reduce)").matches, t = this.started && this.onScreen && !document.hidden && this.lines.length > 0 && !e;
			t && !this.frame ? (this.last = performance.now(), this.frame = requestAnimationFrame(this.tick)) : t || (cancelAnimationFrame(this.frame), this.frame = 0, this.started && this.draw(e));
		}, this.tick = (e) => {
			let t = Math.min((e - this.last) / 1e3, .1);
			this.last = e;
			for (let e of this.lines) this.phase[e.key] = ((this.phase[e.key] ?? 0) + t / e.seconds) % 1;
			this.draw(!1), this.frame = requestAnimationFrame(this.tick);
		};
	}
	get running() {
		return this.frame !== 0;
	}
	update(e, t, n) {
		this.lines = [];
		for (let n of Object.keys(ds)) {
			let [r, i] = ds[n], a = nc(e?.[n] ?? 0), o = t[r], s = t[i];
			a && o && s && this.lines.push({
				key: n,
				from: o,
				to: s,
				color: U[r],
				...a
			});
		}
		if (n.width !== this.box.width || n.height !== this.box.height) {
			let e = window.devicePixelRatio || 1;
			this.canvas.width = Math.round(n.width * e), this.canvas.height = Math.round(n.height * e);
		}
		this.box = n, this.refresh();
	}
	start() {
		this.started || (this.started = !0, document.addEventListener("visibilitychange", this.refresh), typeof IntersectionObserver < "u" && (this.observer = new IntersectionObserver((e) => {
			this.onScreen = e[e.length - 1].isIntersecting, this.refresh();
		}), this.observer.observe(this.canvas)), this.refresh());
	}
	stop() {
		this.started = !1, document.removeEventListener("visibilitychange", this.refresh), this.observer?.disconnect(), this.refresh();
	}
	draw(e) {
		let t = this.canvas.getContext("2d");
		if (!t) return;
		let n = window.devicePixelRatio || 1;
		t.setTransform(n, 0, 0, n, 0, 0), t.clearRect(0, 0, this.box.width, this.box.height);
		for (let n of this.lines) {
			let r = (e) => {
				let t = rc(n.from, n.to, e);
				return [t[0] / 100 * this.box.width, t[1] / 100 * this.box.height];
			};
			t.strokeStyle = n.color, t.fillStyle = n.color, t.globalAlpha = .35, t.lineWidth = 2, t.shadowBlur = 0, t.beginPath(), t.moveTo(...r(0));
			for (let e = 1; e <= 24; e++) t.lineTo(...r(e / 24));
			if (t.stroke(), t.globalAlpha = 1, e) this.arrow(t, r(.48), r(.54));
			else {
				t.shadowColor = n.color, t.shadowBlur = 12;
				for (let e = 0; e < n.sparks; e++) {
					let i = ((this.phase[n.key] ?? 0) + e / n.sparks) % 1, a = Math.min(1, i * 8, (1 - i) * 8);
					t.globalAlpha = Math.max(a, 0), t.beginPath(), t.arc(...r(i), 3.2, 0, Math.PI * 2), t.fill();
				}
				t.globalAlpha = 1, t.shadowBlur = 0;
			}
		}
	}
	arrow(e, t, n) {
		let r = Math.atan2(n[1] - t[1], n[0] - t[0]);
		e.save(), e.translate(n[0], n[1]), e.rotate(r), e.beginPath(), e.moveTo(9, 0), e.lineTo(-6, -7), e.lineTo(-6, 7), e.closePath(), e.fill(), e.restore();
	}
}, ac = {
	"clear-night": "weather-night",
	cloudy: "weather-cloudy",
	fog: "weather-fog",
	hail: "weather-hail",
	lightning: "weather-lightning",
	"lightning-rainy": "weather-lightning-rainy",
	partlycloudy: "weather-partly-cloudy",
	pouring: "weather-pouring",
	rainy: "weather-rainy",
	snowy: "weather-snowy",
	"snowy-rainy": "weather-snowy-rainy",
	sunny: "weather-sunny",
	windy: "weather-windy",
	"windy-variant": "weather-windy-variant"
}, oc = {
	solar: "mdi:solar-power-variant",
	battery: "mdi:home-battery",
	grid: "mdi:transmission-tower",
	home: "mdi:home"
}, sc = class extends N {
	static {
		this.properties = {
			config: { attribute: !1 },
			hass: { attribute: !1 },
			energy: { attribute: !1 },
			size: { attribute: !1 },
			active: { attribute: !1 },
			aspect: { state: !0 }
		};
	}
	static {
		this.styles = [
			W,
			ro,
			o`
    :host { display: block; position: absolute; inset: 0; overflow: hidden; }
    .view { position: absolute; inset: 0; }
    .stage { position: absolute; transform-origin: 0 0; }
    .picture {
      position: absolute; inset: 0; width: 100%; height: 100%; display: block; user-select: none;
      mask-image: linear-gradient(to right, transparent, #000 7%, #000 93%, transparent), linear-gradient(transparent, #000 7%, #000 93%, transparent);
      mask-composite: intersect; -webkit-mask-composite: source-in;
    }
    canvas, svg.outline { position: absolute; inset: 0; width: 100%; height: 100%; }
    canvas { pointer-events: none; }
    .house { fill: transparent; stroke: transparent; stroke-width: 2; vector-effect: non-scaling-stroke; transition: fill 0.2s, stroke 0.2s; outline: none; }
    .house.way-in { cursor: pointer; }
    .house.way-in:hover, .house.way-in:focus-visible { fill: rgba(96, 165, 250, 0.13); stroke: #8fc0ff; filter: drop-shadow(0 0 8px #60a5fa); }
    .marker { position: absolute; transform: translate(-50%, -50%); display: flex; align-items: center; gap: 8px; padding: 7px 12px; min-height: 44px; white-space: nowrap; text-align: left; }
    .marker ha-icon, .item ha-icon { color: var(--node); }
    .marker b, .item b { display: block; font-size: 16px; font-weight: 600; line-height: 1.2; }
    .marker small, .item small { display: block; font-size: 12px; opacity: 0.8; }
    .marker .hint { color: #8fc0ff; display: none; }
    .touch .marker .hint, .marker:hover .hint, .marker:focus-visible .hint, svg.outline:hover ~ .home .hint, svg.outline:focus-within ~ .home .hint { display: block; }
    .stale .marker:not(.entity), .stale .item:not(.entity), .stale .summary { filter: grayscale(1); opacity: 0.65; }
    .top { position: absolute; left: 24px; top: 20px; display: flex; align-items: center; gap: 18px; pointer-events: none; z-index: 1; }
    h1 { margin: 0; font-size: 24px; font-weight: 600; }
    .weather { display: flex; align-items: center; gap: 8px; font-size: 17px; }
    .weather ha-icon { --mdc-icon-size: 26px; color: #ffc94a; }
    .bottom { position: absolute; left: 24px; bottom: 20px; display: flex; gap: 12px; align-items: center; flex-wrap: wrap; z-index: 1; }
    .summary, .stale-note, .picture-error { padding: 9px 14px; font-size: 14px; }
    .stale-note { color: #ffd38a; }
    .picture-error { position: absolute; left: 50%; top: 12%; transform: translateX(-50%); }
    .list { position: absolute; left: 16px; right: 16px; bottom: 68px; overflow-y: auto; align-content: start; display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .item { display: flex; align-items: center; gap: 10px; padding: 12px; min-height: 60px; text-align: left; }
    .narrow .marker { padding: 0; width: 44px; min-width: 44px; justify-content: center; border-radius: 50%; }
    .narrow .marker span { display: none; }
    .narrow .marker.home { width: auto; border-radius: 14px; padding: 4px 12px; }
    .narrow .marker.home span { display: block; }
    .narrow .top { left: 16px; top: 14px; right: 16px; justify-content: space-between; }
    .narrow .bottom { left: 16px; right: 16px; bottom: 14px; }
  `
		];
	}
	constructor() {
		super(), this.guard = new la(this), this.energy = null, this.size = {
			width: 1400,
			height: 800
		}, this.aspect = 16 / 9, this.active = !0;
	}
	connectedCallback() {
		super.connectedCallback(), this.layer && this.layer.start();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.layer?.stop();
	}
	get narrow() {
		return si(this.size);
	}
	get pictureHeight() {
		return this.narrow ? Math.round(this.size.height * .56) : this.size.height;
	}
	get tiles() {
		return ui(this.hass, this.config.outside.panels);
	}
	get sideSpace() {
		return !this.narrow && this.tiles.length ? H(this.size) + 32 : 0;
	}
	get pictureBox() {
		let e = this.sideSpace, t = ti({
			width: this.size.width - e,
			height: this.pictureHeight
		}, this.aspect, this.narrow ? ei(this.config.outside.house.outline) : void 0);
		return e && this.config.outside.panels_side === "left" ? {
			...t,
			left: t.left + e
		} : t;
	}
	get locale() {
		return this.hass.language;
	}
	text(e) {
		let t = this.energy, n = (e) => typeof e == "number" ? cs(Math.abs(e), this.locale) : V("no_data", this.locale);
		return e !== "battery" || !t || t.level === null ? { main: n(t?.[e]) } : {
			main: typeof t.level == "number" ? `${Math.round(t.level)}%` : V("no_data", this.locale),
			sub: (typeof t.battery == "number" && Math.abs(t.battery) >= 1 ? t.battery > 0 ? "+" : "−" : "") + n(t.battery)
		};
	}
	label(e) {
		let { main: t, sub: n } = this.text(e);
		return [V(e, this.locale), [t, n].filter(Boolean).join(", ")].join(": ");
	}
	updated() {
		let e = this.renderRoot.querySelector("canvas");
		if (!e) return;
		this.layer || (this.layer = new ic(e), this.layer.start());
		let t = this.config.outside.energy;
		this.layer.update(this.energy?.stale ? null : this.energy?.flows ?? null, {
			solar: t?.solar?.position,
			home: t?.home.position,
			grid: t?.grid?.position,
			battery: t?.battery?.position
		}, this.pictureBox);
	}
	render() {
		let { outside: e, title: t } = this.config, n = this.pictureBox, r = e.energy, i = this.tiles;
		return T`<div class=${[
			"view",
			this.narrow && "narrow",
			this.energy?.stale && "stale",
			window.matchMedia("(hover: none)").matches && "touch"
		].filter(Boolean).join(" ")}>
      <div class="top">${t ? T`<h1>${t}</h1>` : O}${this.weather()}</div>
      <div class="stage" style="left:${n.left}px;top:${n.top}px;width:${n.width}px;height:${n.height}px">
        ${this.picture()}
        <canvas></canvas>
        ${this.outline(e.house.outline)}
        ${r ? [
			"solar",
			"battery",
			"grid",
			"home"
		].map((e) => r[e] ? this.marker(e, r[e].position) : O) : this.enterButton()}
        ${e.markers.map((e) => this.entityMarker(e.entity, e.position, e.name))}
      </div>
      ${!this.narrow && i.length ? T`<div class="panels ${e.panels_side}" style="width:${H(this.size)}px">${i.map((e) => this.tile(e))}</div>` : O}
      ${this.narrow && (r || e.markers.length || i.length) ? this.list(i) : O}
      <div class="bottom">${this.summary()}${this.staleNote()}</div>
      <hdc-details .config=${this.config} .hass=${this.hass} .energy=${this.energy}></hdc-details>
    </div>`;
	}
	picture() {
		let { image: e, image_day: t } = this.config.outside, n = this.hass.states["sun.sun"]?.state === "above_horizon", r = n && t ? t : e, i = n && !t ? "brightness(1.15)" : "";
		return this.guard.failed(r) ? T`<div class="picture-error glass">${V("picture_error", this.locale)}</div>` : T`<img class="picture" alt="" draggable="false" src=${r} style=${i ? `filter: ${i}` : ""}
      @load=${this.onLoad} @error=${() => this.guard.fail(r)}>`;
	}
	onLoad(e) {
		let t = e.target;
		t.naturalWidth && t.naturalHeight && (this.aspect = t.naturalWidth / t.naturalHeight);
	}
	outline(e) {
		let t = e.map((e) => e.join(",")).join(" "), n = !!this.config.inside;
		return T`<svg class="outline" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden=${n ? "false" : "true"}>
      ${n ? E`<polygon class="house way-in" points=${t} role="button" tabindex="0" aria-label=${V("enter_house", this.locale)}
            @click=${this.enter} @keydown=${this.onHouseKey}></polygon>` : E`<polygon class="house" points=${t}></polygon>`}
    </svg>`;
	}
	marker(e, [t, n]) {
		let { main: r, sub: i } = this.text(e), a = `left:${t}%;top:${n}%;--node:${U[e]}`, o = e === "home" && this.config.inside, s = T`<ha-icon icon=${oc[e]}></ha-icon><span><b>${r}</b>${i ? T`<small>${i}</small>` : O}
      ${o ? T`<small class="hint">${V("enter", this.locale)}</small>` : O}</span>`;
		return e === "home" && !o ? T`<div class="marker glass home" style=${a}>${s}</div>` : T`<button class="marker glass ${e}" style=${a} aria-label=${o ? `${this.label(e)}. ${V("enter_house", this.locale)}` : this.label(e)}
      @click=${(t) => e === "home" ? this.enter() : this.details(e, t)}>${s}</button>`;
	}
	enterButton() {
		if (!this.config.inside) return O;
		let e = ei(this.config.outside.house.outline);
		return T`<button class="marker glass home" style="left:${e.left + e.width / 2}%;top:${e.top + e.height / 2}%;--node:${U.home}"
      aria-label=${V("enter_house", this.locale)} @click=${this.enter}><ha-icon icon="mdi:home"></ha-icon><span><b>${V("enter", this.locale)}</b></span></button>`;
	}
	describe(e, t) {
		return io(this.hass, e, t);
	}
	entityMarker(e, [t, n], r) {
		let { label: i, value: a, icon: o } = this.describe(e, r);
		return T`<button class="marker glass entity" style="left:${t}%;top:${n}%;--node:#c4b5fd" aria-label=${a ? `${i}: ${a}` : i}
      @click=${() => G(this, e)}><ha-icon icon=${o}></ha-icon><span><b>${i}</b>${a ? T`<small>${a}</small>` : O}</span></button>`;
	}
	tile(e) {
		return ao(this, this.hass, e, this.active);
	}
	list(e) {
		let { energy: t, markers: n } = this.config.outside, r = [
			"solar",
			"battery",
			"grid",
			"home"
		].filter((e) => t?.[e]);
		return T`<div class="list" style="top:${this.pictureHeight + 12}px">${e.map((e) => this.tile(e))}${r.map((e) => {
			let { main: t, sub: n } = this.text(e), r = T`<ha-icon icon=${oc[e]}></ha-icon><span><small>${V(e, this.locale)}</small><b>${t}</b>${n ? T`<small>${n}</small>` : O}</span>`, i = `--node:${U[e]}`;
			return e === "home" ? T`<div class="item glass" style=${i}>${r}</div>` : T`<button class="item glass" style=${i} aria-label=${this.label(e)} @click=${(t) => this.details(e, t)}>${r}</button>`;
		})}${n.map((e) => {
			let { label: t, value: n, icon: r } = this.describe(e.entity, e.name);
			return T`<button class="item entity glass" style="--node:#c4b5fd" aria-label=${n ? `${t}: ${n}` : t} @click=${() => G(this, e.entity)}>
        <ha-icon icon=${r}></ha-icon><span>${n ? T`<small>${t}</small><b>${n}</b>` : T`<b>${t}</b>`}</span></button>`;
		})}</div>`;
	}
	weather() {
		let e = this.config.outside.weather, t = e ? this.hass.states[e] : void 0;
		return !t || !Number.isFinite(t.attributes.temperature) ? O : T`<div class="weather"><ha-icon icon=${`mdi:${ac[t.state] ?? "weather-cloudy"}`}></ha-icon><span>${new Intl.NumberFormat(this.locale).format(t.attributes.temperature)}${t.attributes.temperature_unit ?? "°"}</span>
      ${this.hass.formatEntityState ? T`<span>${this.hass.formatEntityState(t)}</span>` : O}</div>`;
	}
	summary() {
		let e = this.energy;
		if (!e || e.production === null && e.consumption === null) return O;
		let t = (e, t) => t === null ? [] : [`${V(e, this.locale)} ${typeof t == "number" ? ls(t, this.locale) : V("no_data", this.locale)}`];
		return T`<div class="summary glass">${V("today", this.locale)}: ${[...t("produced", e.production), ...t("used", e.consumption)].join(" · ")}</div>`;
	}
	staleNote() {
		if (!this.energy?.stale || !this.energy.lastUpdate) return O;
		let e = new Date(this.energy.lastUpdate), t = e.toDateString() === (/* @__PURE__ */ new Date()).toDateString(), n = e.toLocaleTimeString(this.locale, {
			hour: "2-digit",
			minute: "2-digit"
		});
		return T`<div class="stale-note glass">${V("last_reading", this.locale)}: ${t ? n : `${e.toLocaleDateString(this.locale)} ${n}`}</div>`;
	}
	details(e, t) {
		this.dispatchEvent(new CustomEvent("hdc-details", {
			detail: e,
			bubbles: !0,
			composed: !0
		})), this.renderRoot.querySelector("hdc-details").open(e, t.currentTarget);
	}
	enter() {
		this.dispatchEvent(new CustomEvent("hdc-enter", {
			bubbles: !0,
			composed: !0
		}));
	}
	onHouseKey(e) {
		(e.key === "Enter" || e.key === " ") && (e.preventDefault(), this.enter());
	}
};
customElements.define("hdc-outside", sc);
// node_modules/lit-html/directive.js
var cc = {
	ATTRIBUTE: 1,
	CHILD: 2,
	PROPERTY: 3,
	BOOLEAN_ATTRIBUTE: 4,
	EVENT: 5,
	ELEMENT: 6
}, lc = (e) => (...t) => ({
	_$litDirective$: e,
	values: t
}), uc = class {
	constructor(e) {}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AT(e, t, n) {
		this._$Ct = e, this._$AM = t, this._$Ci = n;
	}
	_$AS(e, t) {
		return this.update(e, t);
	}
	update(e, t) {
		return this.render(...t);
	}
}, { I: dc } = sn, el = (e) => e, tl = () => document.createComment(""), J = (e, t, n) => {
	let r = e._$AA.parentNode, i = t === void 0 ? e._$AB : t._$AA;
	if (n === void 0) n = new dc(r.insertBefore(tl(), i), r.insertBefore(tl(), i), e, e.options);
	else {
		let t = n._$AB.nextSibling, a = n._$AM, o = a !== e;
		if (o) {
			let t;
			n._$AQ?.(e), n._$AM = e, n._$AP !== void 0 && (t = e._$AU) !== a._$AU && n._$AP(t);
		}
		if (t !== i || o) {
			let e = n._$AA;
			for (; e !== t;) {
				let t = el(e).nextSibling;
				el(r).insertBefore(e, i), e = t;
			}
		}
	}
	return n;
}, Y = (e, t, n = e) => (e._$AI(t, n), e), nl = {}, rl = (e, t = nl) => e._$AH = t, il = (e) => e._$AH, al = (e) => {
	e._$AR(), e._$AA.remove();
}, ol = (e, t, n) => {
	let r = /* @__PURE__ */ new Map();
	for (let i = t; i <= n; i++) r.set(e[i], i);
	return r;
}, sl = lc(class extends uc {
	constructor(e) {
		if (super(e), e.type !== cc.CHILD) throw Error("repeat() can only be used in text expressions");
	}
	dt(e, t, n) {
		let r;
		n === void 0 ? n = t : t !== void 0 && (r = t);
		let i = [], a = [], o = 0;
		for (let t of e) i[o] = r ? r(t, o) : o, a[o] = n(t, o), o++;
		return {
			values: a,
			keys: i
		};
	}
	render(e, t, n) {
		return this.dt(e, t, n).values;
	}
	update(e, [t, n, r]) {
		let i = il(e), { values: a, keys: o } = this.dt(t, n, r);
		if (!Array.isArray(i)) return this.ut = o, a;
		let s = this.ut ??= [], c = [], l, u, d = 0, f = i.length - 1, p = 0, m = a.length - 1;
		for (; d <= f && p <= m;) if (i[d] === null) d++;
		else if (i[f] === null) f--;
		else if (s[d] === o[p]) c[p] = Y(i[d], a[p]), d++, p++;
		else if (s[f] === o[m]) c[m] = Y(i[f], a[m]), f--, m--;
		else if (s[d] === o[m]) c[m] = Y(i[d], a[m]), J(e, c[m + 1], i[d]), d++, m--;
		else if (s[f] === o[p]) c[p] = Y(i[f], a[p]), J(e, i[d], i[f]), f--, p++;
		else if (l === void 0 && (l = ol(o, p, m), u = ol(s, d, f)), l.has(s[d])) {
			if (l.has(s[f])) {
				let t = u.get(o[p]), n = t === void 0 ? null : i[t];
				if (n === null) {
					let t = J(e, i[d]);
					Y(t, a[p]), c[p] = t;
				} else c[p] = Y(n, a[p]), J(e, i[d], n), i[t] = null;
				p++;
			} else al(i[f]), f--;
		} else al(i[d]), d++;
		for (; p <= m;) {
			let t = J(e, c[m + 1]);
			Y(t, a[p]), c[p++] = t;
		}
		for (; d <= f;) {
			let e = i[d++];
			e !== null && al(e);
		}
		return this.ut = o, rl(e, c), D;
	}
}), X = class extends N {
	static {
		this.properties = {
			hass: { attribute: !1 },
			entity: {},
			actions: { attribute: !1 },
			tick: { type: Number }
		};
	}
	static {
		this.styles = [W, o`
    :host { display: block; }
    .row { display: flex; align-items: center; gap: 12px; min-height: 52px; padding: 6px 0; }
    .name { flex: 1; min-width: 0; font-size: 15px; }
    .name > span { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .name small { display: block; font-size: 12.5px; opacity: 0.75; }
    .unavailable { opacity: 0.45; }
    .unavailable button { cursor: not-allowed; }
    .error { color: #ff9d9d; opacity: 1 !important; }
    .value { font-size: 16px; font-weight: 600; white-space: nowrap; }
    .round { width: 44px; height: 44px; border-radius: 50%; display: grid; place-items: center; background: rgba(124, 170, 255, 0.12); flex: none; }
    .round:hover { background: rgba(124, 170, 255, 0.24); }
    .round:disabled { opacity: 0.35; cursor: default; }
    .toggle { width: 52px; height: 44px; flex: none; position: relative; }
    .toggle::before { content: ''; position: absolute; inset: 7px 0; border-radius: 15px; background: rgba(150, 175, 220, 0.28); transition: background 0.15s; }
    .toggle::after { content: ''; position: absolute; left: 4px; top: 11px; width: 22px; height: 22px; border-radius: 50%; background: #fff; transition: transform 0.15s; }
    .toggle[aria-checked='true']::before { background: #ffb84d; }
    .toggle[aria-checked='true']::after { transform: translateX(22px); }
  `];
	}
	get state() {
		return this.hass.states[this.entity];
	}
	get available() {
		return er(this.state);
	}
	get friendlyName() {
		return this.state?.attributes.friendly_name ?? this.entity;
	}
	supports(e) {
		return !!((this.state?.attributes.supported_features ?? 0) & e);
	}
	text(e) {
		return V(e, this.hass.language);
	}
	number(e, t = 1) {
		return new Intl.NumberFormat(this.hass.language, { maximumFractionDigits: t }).format(e);
	}
	current(e, t) {
		let n = this.actions.pending(this.entity, e);
		return n && !n.error ? n.value : t;
	}
	call(e, t, n, r, i = null) {
		if (!this.available) return;
		let [a, o] = n.split(".");
		this.actions.run(this.entity, e, t, {
			domain: a,
			service: o,
			data: r
		}, i);
	}
	heading(e, t) {
		let n = e.some((e) => this.actions.pending(this.entity, e)?.error), r = this.available ? n ? T`<small class="error" role="alert">${this.text("failed")}</small>` : t ? T`<small>${t}</small>` : O : T`<small>${this.text("unavailable")}</small>`;
		return T`<div class="name"><span>${this.friendlyName}</span>${r}</div>`;
	}
	toggle(e, t) {
		return T`<button class="toggle" role="switch" aria-checked=${e ? "true" : "false"} aria-label=${this.friendlyName}
      ?disabled=${!this.available} @click=${t}></button>`;
	}
	get rowClass() {
		return this.available ? "row" : "row unavailable";
	}
}, cl = class extends N {
	static {
		this.properties = {
			value: { type: Number },
			min: { type: Number },
			max: { type: Number },
			label: {}
		};
	}
	static {
		this.styles = [W, o`
    :host { display: block; }
    input { width: 100%; height: 36px; margin: 0; accent-color: var(--slider-color, #ffb84d); cursor: pointer; }
  `];
	}
	constructor() {
		super(), this.held = !1, this.letGo = () => {
			setTimeout(() => {
				this.held = !1, this.requestUpdate();
			});
		}, this.value = 0, this.min = 0, this.max = 100, this.label = "";
	}
	render() {
		return T`<input type="range" min=${this.min} max=${this.max} aria-label=${this.label}
      @input=${() => {
			this.held = !0;
		}} @change=${this.released} @pointerup=${this.letGo} @pointercancel=${this.letGo} @blur=${this.letGo}>`;
	}
	updated() {
		this.held || (this.renderRoot.querySelector("input").value = String(Math.round(this.value)));
	}
	released(e) {
		this.held = !1, this.dispatchEvent(new CustomEvent("hdc-slide", { detail: Number(e.target.value) }));
	}
};
customElements.define("hdc-slider", cl);
// src/controls/switches.ts
var ll = class extends X {
	render() {
		let e = this.current("state", this.state?.state) === "on", t = this.state?.attributes.supported_color_modes ?? [], n = this.available && e && t.some((e) => e !== "onoff"), r = this.current("brightness", Math.round((this.state?.attributes.brightness ?? 0) / 2.55)), i = e ? "off" : "on";
		return T`<div class=${this.rowClass}>
        ${this.heading(["state", "brightness"], n ? `${r}%` : void 0)}
        ${this.toggle(e, () => this.call("state", i, `light.turn_${i}`, void 0, (e) => e.state === i))}
      </div>
      ${n ? T`<hdc-slider .value=${r} .min=${1} .label=${`${this.friendlyName}: ${this.text("brightness")}`}
        @hdc-slide=${(e) => this.dim(e.detail)}></hdc-slider>` : O}`;
	}
	dim(e) {
		this.call("brightness", e, "light.turn_on", { brightness_pct: e }, (t) => Math.abs((t.attributes.brightness ?? 0) / 2.55 - e) <= 1);
	}
}, ul = class extends X {
	render() {
		let e = this.current("state", this.state?.state) === "on", t = e ? "off" : "on";
		return T`<div class=${this.rowClass}>${this.heading(["state"])}
      ${this.toggle(e, () => this.call("state", t, `switch.turn_${t}`, void 0, (e) => e.state === t))}</div>`;
	}
}, dl = 1, eu = 2, tu = 8, nu = class extends X {
	render() {
		let e = this.state?.attributes.current_position, t = typeof e == "number" ? `${e}%` : this.state && (this.hass.formatEntityState?.(this.state) ?? this.state.state), n = (e, t, n, r, i) => this.supports(e) ? T`<button class="round ${t}" ?disabled=${!this.available} aria-label="${this.friendlyName}: ${r}" @click=${i}><ha-icon icon=${n}></ha-icon></button>` : O, r = (...e) => (t) => e.includes(t.state);
		return T`<div class=${this.rowClass}>${this.heading(["move"], t)}
      ${n(dl, "open", "mdi:arrow-up", this.text("open"), () => this.call("move", "open", "cover.open_cover", void 0, r("open", "opening")))}
      ${n(tu, "stop", "mdi:stop", this.text("stop"), () => this.call("move", "stop", "cover.stop_cover"))}
      ${n(eu, "close", "mdi:arrow-down", this.text("close_cover"), () => this.call("move", "close", "cover.close_cover", void 0, r("closed", "closing")))}
    </div>`;
	}
}, ru = class extends X {
	static {
		this.properties = {
			...X.properties,
			name: {}
		};
	}
	render() {
		let e = this.state ? this.hass.formatEntityState?.(this.state) ?? this.state.state : this.text("unavailable"), t = this.name ?? this.friendlyName;
		return T`<button class=${this.rowClass} style="width:100%;text-align:left" aria-label="${t}: ${e}" @click=${() => G(this, this.entity)}>
      <span class="name"><span>${t}</span></span>
      <span class="value">${e}</span></button>`;
	}
};
customElements.define("hdc-light", ll), customElements.define("hdc-switch", ul), customElements.define("hdc-cover", nu), customElements.define("hdc-other", ru);
// src/controls/climate.ts
var iu = {
	off: "mode_off",
	auto: "mode_auto",
	heat: "mode_heat"
}, au = 600, ou = class extends X {
	static {
		this.properties = {
			...X.properties,
			draft: { state: !0 }
		};
	}
	static {
		this.styles = [...X.styles, o`
    .target { font-size: 22px; font-weight: 600; min-width: 74px; text-align: center; }
    .modes { display: flex; gap: 8px; padding-bottom: 6px; }
    .mode { flex: 1; min-height: 44px; border-radius: 12px; background: rgba(124, 170, 255, 0.12); font-size: 14px; }
    .mode[aria-pressed='true'] { background: #ff9a4d; color: #1b0f04; font-weight: 600; }
  `];
	}
	constructor() {
		super(), this.draft = null;
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.send();
	}
	get target() {
		let e = this.state?.attributes.temperature;
		return this.draft ?? this.current("target", typeof e == "number" ? e : null);
	}
	step(e) {
		let t = this.state.attributes, n = t.target_temp_step || .5, r = Math.round((this.target + e * n) / n) * n;
		this.draft = Number(Math.min(t.max_temp ?? 30, Math.max(t.min_temp ?? 5, r)).toFixed(2)), clearTimeout(this.timer), this.timer = setTimeout(() => this.send(), au);
	}
	send() {
		clearTimeout(this.timer);
		let e = this.draft;
		e !== null && (this.draft = null, e !== this.current("target", this.state?.attributes.temperature) && this.call("target", e, "climate.set_temperature", { temperature: e }, (t) => t.attributes.temperature === e));
	}
	render() {
		let e = this.state?.attributes ?? {}, t = this.target, n = this.current("mode", this.state?.state), r = Object.keys(iu).filter((t) => e.hvac_modes?.includes(t)), i = [typeof e.current_temperature == "number" ? `${this.number(e.current_temperature)}°` : "", e.hvac_action === "heating" ? this.text("heating") : ""].filter(Boolean).join(" · ");
		return T`<div class=${this.rowClass}>${this.heading(["target", "mode"], i)}
        ${this.available && t !== null ? T`
          <button class="round cooler" aria-label=${this.text("cooler")} @click=${() => this.step(-1)}><ha-icon icon="mdi:minus"></ha-icon></button>
          <span class="target" aria-live="polite" aria-label="${this.text("target")}: ${this.number(t, 2)}°">${this.number(t, 2)}°</span>
          <button class="round warmer" aria-label=${this.text("warmer")} @click=${() => this.step(1)}><ha-icon icon="mdi:plus"></ha-icon></button>` : O}
      </div>
      ${this.available && r.length > 1 ? T`<div class="modes">${r.map((e) => T`
        <button class="mode" data-mode=${e} aria-pressed=${e === n ? "true" : "false"}
          @click=${() => this.call("mode", e, "climate.set_hvac_mode", { hvac_mode: e }, (t) => t.state === e)}>${this.text(iu[e])}</button>`)}</div>` : O}`;
	}
};
customElements.define("hdc-climate", ou);
// src/controls/media.ts
var su = 1, cu = 4, lu = 128, uu = 256, du = 1024, ed = 16384, td = class extends X {
	static {
		this.styles = [...X.styles, o`.volume { display: flex; align-items: center; gap: 12px; } .volume hdc-slider { flex: 1; }`];
	}
	render() {
		let e = this.state?.attributes ?? {}, t = this.state?.state ?? "off", n = this.current("power", t !== "off" && t !== "standby"), r = this.current("play", t === "playing"), i = [e.media_title, e.media_artist].filter(Boolean).join(" · ") || e.source || this.state && this.hass.formatEntityState?.(this.state), a = this.available && n, o = (e, t, n, r) => T`<button class="round ${e}" aria-label="${this.friendlyName}: ${n}" @click=${r}><ha-icon icon=${t}></ha-icon></button>`, s = this.available && this.supports(n ? uu : lu), c = Math.round(this.current("volume", (e.volume_level ?? 0) * 100));
		return T`<div class=${this.rowClass}>${this.heading([
			"power",
			"play",
			"volume",
			"step"
		], i)}
        ${a && this.supports(r ? su : ed) ? o("play", r ? "mdi:pause" : "mdi:play", this.text(r ? "pause" : "play"), () => this.call("play", !r, r ? "media_player.media_pause" : "media_player.media_play", void 0, (e) => e.state === "playing" == !r)) : O}
        ${s ? o("power", "mdi:power", this.text("power"), () => this.call("power", !n, n ? "media_player.turn_off" : "media_player.turn_on", void 0, (e) => [
			"off",
			"standby",
			"unavailable"
		].includes(e.state) === n)) : O}
      </div>
      ${a ? this.supports(cu) ? T`<div class="volume"><ha-icon icon="mdi:volume-high"></ha-icon><hdc-slider .value=${c} .label="${this.friendlyName}: ${this.text("volume")}"
            @hdc-slide=${(e) => this.call("volume", e.detail, "media_player.volume_set", { volume_level: e.detail / 100 }, (t) => Math.abs((t.attributes.volume_level ?? 0) * 100 - e.detail) <= 2)}></hdc-slider></div>` : this.supports(du) ? T`<div class="volume"><ha-icon icon="mdi:volume-high"></ha-icon>
              ${o("quieter", "mdi:minus", this.text("volume_down"), () => this.call("step", "down", "media_player.volume_down"))}
              ${o("louder", "mdi:plus", this.text("volume_up"), () => this.call("step", "up", "media_player.volume_up"))}</div>` : O : O}`;
	}
};
customElements.define("hdc-media", td);
// src/controls/camera.ts
var nd = 1e4, rd = class extends X {
	static {
		this.properties = {
			...X.properties,
			shot: { state: !0 }
		};
	}
	static {
		this.styles = [...X.styles, o`
    button { display: block; width: 100%; border-radius: 12px; overflow: hidden; position: relative; background: #0b1428; min-height: 120px; }
    img { display: block; width: 100%; }
    .caption { position: absolute; left: 12px; bottom: 8px; text-shadow: 0 1px 4px #000; font-size: 14px; }
  `];
	}
	constructor() {
		super(), this.shot = 0;
	}
	connectedCallback() {
		super.connectedCallback(), this.timer = setInterval(() => {
			document.hidden || this.shot++;
		}, nd);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), clearInterval(this.timer);
	}
	render() {
		let e = this.available ? this.state.attributes.entity_picture : void 0;
		if (!e) return T`<div class="row unavailable">${this.heading([], this.text("unavailable"))}</div>`;
		let t = eo(e, this.shot);
		return T`<button aria-label=${this.friendlyName} @click=${() => G(this, this.entity)}>
      <img alt="" src=${t}><span class="caption">${this.friendlyName}</span></button>`;
	}
};
customElements.define("hdc-camera", rd);
// src/controls/sensor.ts
var id = class extends X {
	static {
		this.properties = {
			...X.properties,
			name: {},
			color: {}
		};
	}
	render() {
		let e = this.state && this.state.state !== "" ? Number(this.state.state) : NaN, t = this.state?.attributes.unit_of_measurement ?? "", n = Number.isFinite(e) ? `${this.number(e)}${t === "%" || t.startsWith("°") ? "" : " "}${t}` : this.text("no_data");
		return T`<div class="row"><div class="name"><span>${this.name}</span></div><span class="value">${n}</span></div>
      <hdc-chart style="--chart-color:${this.color}" .hass=${this.hass} .entity=${this.entity}></hdc-chart>`;
	}
};
customElements.define("hdc-sensor", id);
// src/room-panel.ts
var ad = class extends N {
	static {
		this.properties = {
			config: { attribute: !1 },
			hass: { attribute: !1 },
			actions: { attribute: !1 },
			room: {},
			tick: { type: Number }
		};
	}
	static {
		this.styles = [W, o`
    :host { display: flex; flex-direction: column; min-height: 0; }
    nav { display: flex; gap: 8px; overflow-x: auto; padding: 4px 4px 12px; scrollbar-width: none; flex: none; }
    nav button { flex: none; padding: 0 14px; min-height: 44px; border-radius: 22px; font-size: 14px; background: rgba(124, 170, 255, 0.1); }
    nav button[aria-selected='true'] { background: #3b6fd8; font-weight: 600; }
    .body { overflow-y: auto; flex: 1; min-height: 0; padding: 2px 4px 20px; }
    h2 { margin: 4px 0 12px; font-size: 26px; font-weight: 600; }
    section { padding: 10px 16px; margin-bottom: 12px; }
    h3 { margin: 4px 0; font-size: 13px; font-weight: 600; opacity: 0.7; display: flex; justify-content: space-between; align-items: center; min-height: 28px; }
    .all-off { font-size: 13px; color: #ffcf8a; min-height: 44px; padding: 0 4px; margin: -8px 0; }
    .empty { font-size: 15px; line-height: 1.5; padding: 16px; }
    section > * + * { border-top: 1px solid rgba(124, 170, 255, 0.12); }
    section > h3 + * { border-top: 0; }
  `];
	}
	updated(e) {
		e.has("room") && (this.renderRoot.querySelector(".body").scrollTop = 0, this.renderRoot.querySelector("[aria-selected=true]")?.scrollIntoView?.({
			block: "nearest",
			inline: "center"
		}));
	}
	get rooms() {
		return this.config.inside.rooms;
	}
	go(e) {
		this.dispatchEvent(new CustomEvent("hdc-room", {
			detail: e,
			bubbles: !0,
			composed: !0
		}));
	}
	onTabKey(e) {
		let t = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
		if (!t) return;
		e.preventDefault();
		let n = this.rooms.findIndex((e) => e.id === this.room);
		this.go(this.rooms[(n + t + this.rooms.length) % this.rooms.length].id), this.updateComplete.then(() => this.renderRoot.querySelector("[aria-selected=true]")?.focus());
	}
	render() {
		let e = this.rooms.find((e) => e.id === this.room);
		if (!e) return O;
		let t = this.hass.language, n = aa(this.hass, e), r = n.lights.some((e) => this.hass.states[e]?.state === "on"), i = (e, t) => e.map((e) => ({
			id: e,
			body: t(e)
		})), a = (e, n, r = O) => n.length ? T`<section class="glass" data-kind=${e}><h3>${V(e, t)}${r}</h3>${sl(n, (e) => e.id, (e) => e.body)}</section>` : O, { hass: o, actions: s, tick: c } = this, l = [n.temperature, n.humidity].filter((e) => e && !e.startsWith("climate.")), u = !l.length && [
			n.lights,
			n.switches,
			n.climate,
			n.media,
			n.covers,
			n.cameras,
			n.others
		].every((e) => !e.length), d = n.lights.length > 1 && r ? T`<button class="all-off" @click=${() => this.actions.toggleLights(n.lights)}>${V("all_off", t)}</button>` : O;
		return T`
      <nav role="tablist" aria-label=${V("rooms", t)} @keydown=${this.onTabKey}>${this.rooms.map((t) => T`
        <button role="tab" aria-selected=${t.id === e.id ? "true" : "false"} tabindex=${t.id === e.id ? 0 : -1} @click=${() => this.go(t.id)}>${t.name}</button>`)}</nav>
      <div class="body" role="tabpanel" aria-label=${e.name}>
        <h2>${e.name}</h2>
        ${u ? T`<div class="empty glass">${V("empty_room", t)}</div>` : O}
        ${a("lights", [...i(n.lights, (e) => T`<hdc-light .hass=${o} .actions=${s} .tick=${c} .entity=${e}></hdc-light>`), ...i(n.switches, (e) => T`<hdc-switch .hass=${o} .actions=${s} .tick=${c} .entity=${e}></hdc-switch>`)], d)}
        ${a("climate", i(n.climate, (e) => T`<hdc-climate .hass=${o} .actions=${s} .tick=${c} .entity=${e}></hdc-climate>`))}
        ${a("media", i(n.media, (e) => T`<hdc-media .hass=${o} .actions=${s} .tick=${c} .entity=${e}></hdc-media>`))}
        ${a("covers", i(n.covers, (e) => T`<hdc-cover .hass=${o} .actions=${s} .tick=${c} .entity=${e}></hdc-cover>`))}
        ${a("cameras", i(n.cameras, (e) => T`<hdc-camera .hass=${o} .actions=${s} .entity=${e}></hdc-camera>`))}
        ${a("sensors", i(l, (e) => T`<hdc-sensor .hass=${o} .actions=${s} .entity=${e}
          .name=${V(e === n.humidity ? "humidity" : "temperature", t)} .color=${e === n.humidity ? "#60a5fa" : "#ffb84d"}></hdc-sensor>`))}
        ${a("others", n.others.map((e) => ({
			id: e.entity,
			body: T`<hdc-other .hass=${o} .actions=${s} .entity=${e.entity} .name=${e.name}></hdc-other>`
		})))}
      </div>`;
	}
};
customElements.define("hdc-room", ad);
// src/router.ts
var Z = { level: "outside" }, od = { level: "inside" }, Q = (e) => e.level === "outside" ? 0 : e.level === "inside" ? 1 : 2, $ = (e) => `#${encodeURIComponent(e.level === "room" ? e.room : e.level)}`, sd = (e, t) => $(e) === $(t), cd = class {
	constructor(e) {
		this.options = e, this.current = Z, this.path = "", this.search = "", this.pushed = !1, this.onAddress = (e) => {
			if (e.type === "popstate" ? this.pushed = !1 : e.detail?.replace || (this.pushed = !0), location.pathname !== this.path) return;
			let t = this.parse(location.hash), n = this.pushed && !location.hash && location.search === this.search && history.state?.hdc === void 0;
			this.pushed = !1, this.search = location.search, n ? history.back() : t ? sd(t, this.current) || this.set(t) : this.write(this.current, !1);
		};
	}
	get route() {
		return this.current;
	}
	connect() {
		if (this.options.isolated) {
			this.current = this.parse($(this.options.initial ?? Z)) ?? Z;
			return;
		}
		this.path = location.pathname, this.search = location.search, this.pushed = !1;
		let e = this.parse(location.hash), t = this.stored(), n = !location.hash && t && history.state?.hdc === Q(t) ? t : null;
		this.current = e ?? n ?? (this.options.start === "last" ? t : null) ?? Z, n ? this.write(n, !1) : e && history.state?.hdc === Q(e) || this.seed(), this.remember(), window.addEventListener("popstate", this.onAddress), window.addEventListener("location-changed", this.onAddress);
	}
	disconnect() {
		window.removeEventListener("popstate", this.onAddress), window.removeEventListener("location-changed", this.onAddress);
	}
	go(e) {
		if (sd(e, this.current)) return;
		if (this.options.isolated) return this.set(e);
		let t = Q(e) > Q(this.current);
		t && Q(e) - Q(this.current) > 1 && this.write(od, !0), this.write(e, t), this.set(e);
	}
	up() {
		let e = Q(this.current);
		if (e === 0) return;
		let t = e === 2 ? od : Z;
		if (this.options.isolated) return this.set(t);
		history.state?.hdc === e ? history.back() : (this.write(t, !1), this.set(t));
	}
	set(e) {
		this.current = e, this.options.isolated || this.remember(), this.options.onChange(e);
	}
	seed() {
		let e = Q(this.current);
		this.write(Z, !1), e > 0 && this.write(od, !0), e > 1 && this.write(this.current, !0);
	}
	write(e, t) {
		let n = `${this.path}${location.search}${$(e)}`, r = {
			...history.state,
			hdc: Q(e)
		};
		t ? history.pushState(r, "", n) : history.replaceState(r, "", n);
	}
	parse(e) {
		if (!e) return null;
		let t;
		try {
			t = decodeURIComponent(e.replace(/^#/, ""));
		} catch {
			return null;
		}
		return t === "outside" ? Z : t === "inside" ? od : this.options.roomIds.includes(t) ? {
			level: "room",
			room: t
		} : null;
	}
	stored() {
		try {
			return this.parse(localStorage.getItem(this.options.storageKey));
		} catch {
			return null;
		}
	}
	remember() {
		try {
			localStorage.setItem(this.options.storageKey, $(this.current));
		} catch {}
	}
}, ld = 800, ud = 3e4, dd = "cubic-bezier(0.45, 0, 0.2, 1)", ef = class extends N {
	static {
		this.properties = {
			config: { state: !0 },
			route: { state: !0 },
			leaving: { state: !0 },
			size: { state: !0 },
			tick: { state: !0 },
			now: { state: !0 }
		};
	}
	static {
		this.styles = [W, o`
    :host { display: block; }
    .frame {
      position: relative; overflow: hidden; outline: none; height: calc(100vh - var(--header-height, 56px)); height: calc(100dvh - var(--header-height, 56px)); min-height: 420px;
      background: radial-gradient(ellipse at 50% 40%, #0b1836, #040913 70%);
    }
    hdc-outside, hdc-inside { transform-origin: 0 0; }
    [hidden] { display: none !important; }
    [inert] { pointer-events: none; }
    hdc-room { position: absolute; z-index: 2; right: 0; top: 0; bottom: 0; padding: 16px 20px 0 28px; background: linear-gradient(to right, transparent, rgba(4, 9, 19, 0.88) 28px); animation: rise 0.45s 0.15s both; }
    .narrow hdc-room { left: 0; top: 40%; width: auto !important; padding: 8px 12px 0; background: linear-gradient(transparent, #040913 24px); }
    .back { position: absolute; z-index: 3; left: 20px; top: 16px; min-height: 48px; padding: 0 18px 0 12px; display: flex; align-items: center; gap: 8px; font-size: 15px; border-radius: 24px; }
    @keyframes rise { from { opacity: 0; transform: translateY(14px); } }
    @media (prefers-reduced-motion: reduce) { hdc-room { animation: none; } }
  `];
	}
	constructor() {
		super(), this.inEditor = !1, this.tracked = /* @__PURE__ */ new Set(), this.actions = new tr(() => this.currentHass, () => {
			this.tick++;
		}), this.animations = [], this.transition = 0, this.route = { level: "outside" }, this.leaving = null, this.size = {
			width: 1400,
			height: 800
		}, this.tick = 0, this.now = Date.now();
	}
	setConfig(e) {
		this.config = lr(e), this.currentHass && (this.tracked = ia(this.currentHass, this.config)), this.isConnected && this.startRouter();
	}
	get preview() {
		return this.inEditor;
	}
	set preview(e) {
		e !== this.inEditor && (this.inEditor = e, this.isConnected && this.config && this.startRouter());
	}
	get hass() {
		return this.currentHass;
	}
	set hass(e) {
		let t = this.currentHass;
		this.currentHass = e;
		let n = !t || t.entities !== e.entities || t.devices !== e.devices;
		n && this.config && (this.tracked = ia(e, this.config)), this.actions.hassChanged(), (n || t.language !== e.language || [...this.tracked].some((n) => t.states[n] !== e.states[n])) && this.requestUpdate();
	}
	getCardSize() {
		return 14;
	}
	getGridOptions() {
		return {
			columns: "full",
			rows: "auto"
		};
	}
	static getStubConfig() {
		return {
			title: "My home",
			outside: {
				image: "/local/house-outside.jpg",
				house: { outline: [
					[25, 30],
					[75, 30],
					[75, 80],
					[25, 80]
				] }
			}
		};
	}
	connectedCallback() {
		super.connectedCallback(), this.now = Date.now(), this.clock = setInterval(() => {
			this.now = Date.now();
		}, ud), typeof ResizeObserver < "u" && (this.observer = new ResizeObserver(() => {
			let { clientWidth: e, clientHeight: t } = this;
			e && t && (e !== this.size.width || t !== this.size.height) && (this.size = {
				width: e,
				height: t
			});
		}), this.observer.observe(this)), this.config && this.startRouter();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), clearInterval(this.clock), this.observer?.disconnect(), this.router?.disconnect(), this.actions.dispose(), this.endTransition();
	}
	startRouter() {
		this.router?.disconnect(), this.router = new cd({
			roomIds: this.config.inside?.rooms.map((e) => e.id) ?? [],
			start: this.config.start,
			storageKey: `house-dive:${location.pathname}`,
			isolated: this.preview,
			initial: this.route,
			onChange: (e) => void this.move(e)
		}), this.router.connect(), this.endTransition(), this.route = this.router.route, this.route.level !== "outside" && !this.config.inside && this.router.up();
	}
	endTransition() {
		this.transition++, this.animations.forEach((e) => e.cancel()), this.animations = [], this.leaving = null;
	}
	async move(e) {
		let t = this.route;
		this.endTransition(), this.route = e;
		let n = t.level === "outside" != (e.level === "outside"), r = window.matchMedia("(prefers-reduced-motion: reduce)").matches, i = n && !r && typeof this.animate == "function";
		i && (this.leaving = t.level === "outside" ? "outside" : "inside");
		let a = this.transition;
		if (await this.updateComplete, t.level !== e.level && this.renderRoot.querySelector(".frame")?.focus({ preventScroll: !0 }), !i || a !== this.transition) return;
		let o = this.renderRoot.querySelector("hdc-outside"), s = this.renderRoot.querySelector("hdc-inside");
		await s.updateComplete, a === this.transition && (this.animations = this.dive(o, s, e.level !== "outside"), await Promise.allSettled(this.animations.map((e) => e.finished)), a === this.transition && this.endTransition());
	}
	dive(e, t, n) {
		let { type: r, anchors: i } = this.config.transition, a = r === "zoom" && i ? ai(i.outside, i.inside, e.pictureBox, t.pictureBox) : null, o = "translate(0px, 0px) scale(1)", s = {
			duration: ld,
			easing: dd,
			direction: n ? "normal" : "reverse",
			fill: "both"
		}, c = [
			{
				opacity: 1,
				transform: o
			},
			{
				opacity: 1,
				offset: .35
			},
			{
				opacity: 0,
				transform: a ? ni(a) : o
			}
		], l = [
			{
				opacity: 0,
				transform: a ? ni(oi(a)) : o
			},
			{
				opacity: 0,
				offset: .25
			},
			{
				opacity: 1,
				offset: .85
			},
			{
				opacity: 1,
				transform: o
			}
		];
		return [e.animate(c, s), t.animate(l, s)];
	}
	onKey(e) {
		e.key === "Escape" && this.route.level !== "outside" && (e.stopPropagation(), this.router.up());
	}
	render() {
		let { config: e, currentHass: t, route: n, leaving: r } = this;
		if (!e || !t) return O;
		let i = e.outside.energy ? os(t, e.outside.energy, this.now) : null, a = n.level === "outside", o = n.level === "room" ? n.room : null;
		return T`
      <div class="frame ${si(this.size) ? "narrow" : ""}" tabindex="-1" @keydown=${this.onKey}
        @hdc-enter=${() => e.inside && this.router.go({ level: "inside" })}
        @hdc-room=${(e) => this.router.go({
			level: "room",
			room: e.detail
		})}>
        ${e.inside ? T`<hdc-inside ?inert=${a} ?hidden=${a && r !== "inside"}
          .config=${e} .hass=${t} .actions=${this.actions} .tick=${this.tick} .room=${o} .size=${this.size} .active=${n.level === "inside"}></hdc-inside>` : O}
        <hdc-outside ?inert=${!a} ?hidden=${!a && r !== "outside"} .config=${e} .hass=${t} .energy=${i} .size=${this.size} .active=${a}></hdc-outside>
        ${o ? T`<hdc-room style="width:${ci(this.size)}px" .config=${e} .hass=${t} .actions=${this.actions} .tick=${this.tick} .room=${o}></hdc-room>` : O}
        ${a ? O : T`<button class="back glass" @click=${() => this.router.up()}><ha-icon icon="mdi:arrow-left"></ha-icon>${V("back", t.language)}</button>`}
      </div>`;
	}
};
customElements.get("house-dive-card") || customElements.define("house-dive-card", ef);
var tf = window.customCards ??= [];
tf.some((e) => e.type === "house-dive-card") || tf.push({
	type: "house-dive-card",
	name: "House Dive Card",
	preview: !1,
	description: "Dive from the outside of your house into its rooms",
	documentationURL: "https://github.com/mancuss/ha-house-dive-card"
});
export { ef as HouseDiveCard };
