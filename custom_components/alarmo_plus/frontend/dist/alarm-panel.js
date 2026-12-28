var e=function(a,t){return e=Object.setPrototypeOf||{__proto__:[]}instanceof Array&&function(e,a){e.__proto__=a;}||function(e,a){for(var t in a)Object.prototype.hasOwnProperty.call(a,t)&&(e[t]=a[t]);},e(a,t);};function a(a,t){if("function"!=typeof t&&null!==t)throw new TypeError("Class extends value "+String(t)+" is not a constructor or null");function i(){this.constructor=a;}e(a,t),a.prototype=null===t?Object.create(t):(i.prototype=t.prototype,new i());}var t=function(){return t=Object.assign||function(e){for(var a,t=1,i=arguments.length;t<i;t++)for(var s in a=arguments[t])Object.prototype.hasOwnProperty.call(a,s)&&(e[s]=a[s]);return e;},t.apply(this,arguments);};function i(e,a){var t={};for(var i in e)Object.prototype.hasOwnProperty.call(e,i)&&a.indexOf(i)<0&&(t[i]=e[i]);if(null!=e&&"function"==typeof Object.getOwnPropertySymbols){var s=0;for(i=Object.getOwnPropertySymbols(e);s<i.length;s++)a.indexOf(i[s])<0&&Object.prototype.propertyIsEnumerable.call(e,i[s])&&(t[i[s]]=e[i[s]]);}return t;}function s(e,a,t,i){var s,n=arguments.length,r=n<3?a:null===i?i=Object.getOwnPropertyDescriptor(a,t):i;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)r=Reflect.decorate(e,a,t,i);else for(var o=e.length-1;o>=0;o--)(s=e[o])&&(r=(n<3?s(r):n>3?s(a,t,r):s(a,t))||r);return n>3&&r&&Object.defineProperty(a,t,r),r;}function n(e,a,t){if(t||2===arguments.length)for(var i,s=0,n=a.length;s<n;s++)!i&&s in a||(i||(i=Array.prototype.slice.call(a,0,s)),i[s]=a[s]);return e.concat(i||Array.prototype.slice.call(a));}"function"==typeof SuppressedError&&SuppressedError;/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */const r=globalThis,o=r.ShadowRoot&&(void 0===r.ShadyCSS||r.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,d=Symbol(),l=new WeakMap();let c=class{constructor(e,a,t){if(this._$cssResult$=!0,t!==d)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=a;}get styleSheet(){let e=this.o;const a=this.t;if(o&&void 0===e){const t=void 0!==a&&1===a.length;t&&(e=l.get(a)),void 0===e&&((this.o=e=new CSSStyleSheet()).replaceSync(this.cssText),t&&l.set(a,e));}return e;}toString(){return this.cssText;}};const h=(e,...a)=>{const t=1===e.length?e[0]:a.reduce((a,t,i)=>a+(e=>{if(!0===e._$cssResult$)return e.cssText;if("number"==typeof e)return e;throw Error("Value passed to 'css' function must be a 'css' function result: "+e+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");})(t)+e[i+1],e[0]);return new c(t,e,d);},m=o?e=>e:e=>e instanceof CSSStyleSheet?(e=>{let a="";for(const t of e.cssRules)a+=t.cssText;return(e=>new c("string"==typeof e?e:e+"",void 0,d))(a);})(e):e,{is:u,defineProperty:p,getOwnPropertyDescriptor:g,getOwnPropertyNames:v,getOwnPropertySymbols:_,getPrototypeOf:b}=Object,f=globalThis,y=f.trustedTypes,k=y?y.emptyScript:"",w=f.reactiveElementPolyfillSupport,$=(e,a)=>e,z={toAttribute(e,a){switch(a){case Boolean:e=e?k:null;break;case Object:case Array:e=null==e?e:JSON.stringify(e);}return e;},fromAttribute(e,a){let t=e;switch(a){case Boolean:t=null!==e;break;case Number:t=null===e?null:Number(e);break;case Object:case Array:try{t=JSON.parse(e);}catch(e){t=null;}}return t;}},A=(e,a)=>!u(e,a),j={attribute:!0,type:String,converter:z,reflect:!1,useDefault:!1,hasChanged:A};/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */Symbol.metadata??=Symbol("metadata"),f.litPropertyMetadata??=new WeakMap();let T=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e);}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()];}static createProperty(e,a=j){if(a.state&&(a.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((a=Object.create(a)).wrapped=!0),this.elementProperties.set(e,a),!a.noAccessor){const t=Symbol(),i=this.getPropertyDescriptor(e,t,a);void 0!==i&&p(this.prototype,e,i);}}static getPropertyDescriptor(e,a,t){const{get:i,set:s}=g(this.prototype,e)??{get(){return this[a];},set(e){this[a]=e;}};return{get:i,set(a){const n=i?.call(this);s?.call(this,a),this.requestUpdate(e,n,t);},configurable:!0,enumerable:!0};}static getPropertyOptions(e){return this.elementProperties.get(e)??j;}static _$Ei(){if(this.hasOwnProperty($("elementProperties")))return;const e=b(this);e.finalize(),void 0!==e.l&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties);}static finalize(){if(this.hasOwnProperty($("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty($("properties"))){const e=this.properties,a=[...v(e),..._(e)];for(const t of a)this.createProperty(t,e[t]);}const e=this[Symbol.metadata];if(null!==e){const a=litPropertyMetadata.get(e);if(void 0!==a)for(const[e,t]of a)this.elementProperties.set(e,t);}this._$Eh=new Map();for(const[e,a]of this.elementProperties){const t=this._$Eu(e,a);void 0!==t&&this._$Eh.set(t,e);}this.elementStyles=this.finalizeStyles(this.styles);}static finalizeStyles(e){const a=[];if(Array.isArray(e)){const t=new Set(e.flat(1/0).reverse());for(const e of t)a.unshift(m(e));}else void 0!==e&&a.push(m(e));return a;}static _$Eu(e,a){const t=a.attribute;return!1===t?void 0:"string"==typeof t?t:"string"==typeof e?e.toLowerCase():void 0;}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev();}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map(),this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this));}addController(e){(this._$EO??=new Set()).add(e),void 0!==this.renderRoot&&this.isConnected&&e.hostConnected?.();}removeController(e){this._$EO?.delete(e);}_$E_(){const e=new Map(),a=this.constructor.elementProperties;for(const t of a.keys())this.hasOwnProperty(t)&&(e.set(t,this[t]),delete this[t]);e.size>0&&(this._$Ep=e);}createRenderRoot(){const e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return((e,a)=>{if(o)e.adoptedStyleSheets=a.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(const t of a){const a=document.createElement("style"),i=r.litNonce;void 0!==i&&a.setAttribute("nonce",i),a.textContent=t.cssText,e.appendChild(a);}})(e,this.constructor.elementStyles),e;}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.());}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.());}attributeChangedCallback(e,a,t){this._$AK(e,t);}_$ET(e,a){const t=this.constructor.elementProperties.get(e),i=this.constructor._$Eu(e,t);if(void 0!==i&&!0===t.reflect){const s=(void 0!==t.converter?.toAttribute?t.converter:z).toAttribute(a,t.type);this._$Em=e,null==s?this.removeAttribute(i):this.setAttribute(i,s),this._$Em=null;}}_$AK(e,a){const t=this.constructor,i=t._$Eh.get(e);if(void 0!==i&&this._$Em!==i){const e=t.getPropertyOptions(i),s="function"==typeof e.converter?{fromAttribute:e.converter}:void 0!==e.converter?.fromAttribute?e.converter:z;this._$Em=i;const n=s.fromAttribute(a,e.type);this[i]=n??this._$Ej?.get(i)??n,this._$Em=null;}}requestUpdate(e,a,t,i=!1,s){if(void 0!==e){const n=this.constructor;if(!1===i&&(s=this[e]),t??=n.getPropertyOptions(e),!((t.hasChanged??A)(s,a)||t.useDefault&&t.reflect&&s===this._$Ej?.get(e)&&!this.hasAttribute(n._$Eu(e,t))))return;this.C(e,a,t);}!1===this.isUpdatePending&&(this._$ES=this._$EP());}C(e,a,{useDefault:t,reflect:i,wrapped:s},n){t&&!(this._$Ej??=new Map()).has(e)&&(this._$Ej.set(e,n??a??this[e]),!0!==s||void 0!==n)||(this._$AL.has(e)||(this.hasUpdated||t||(a=void 0),this._$AL.set(e,a)),!0===i&&this._$Em!==e&&(this._$Eq??=new Set()).add(e));}async _$EP(){this.isUpdatePending=!0;try{await this._$ES;}catch(e){Promise.reject(e);}const e=this.scheduleUpdate();return null!=e&&(await e),!this.isUpdatePending;}scheduleUpdate(){return this.performUpdate();}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(const[e,a]of this._$Ep)this[e]=a;this._$Ep=void 0;}const e=this.constructor.elementProperties;if(e.size>0)for(const[a,t]of e){const{wrapped:e}=t,i=this[a];!0!==e||this._$AL.has(a)||void 0===i||this.C(a,void 0,t,i);}}let e=!1;const a=this._$AL;try{e=this.shouldUpdate(a),e?(this.willUpdate(a),this._$EO?.forEach(e=>e.hostUpdate?.()),this.update(a)):this._$EM();}catch(a){throw e=!1,this._$EM(),a;}e&&this._$AE(a);}willUpdate(e){}_$AE(e){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e);}_$EM(){this._$AL=new Map(),this.isUpdatePending=!1;}get updateComplete(){return this.getUpdateComplete();}getUpdateComplete(){return this._$ES;}shouldUpdate(e){return!0;}update(e){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM();}updated(e){}firstUpdated(e){}};T.elementStyles=[],T.shadowRootOptions={mode:"open"},T[$("elementProperties")]=new Map(),T[$("finalized")]=new Map(),w?.({ReactiveElement:T}),(f.reactiveElementVersions??=[]).push("2.1.2");/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */const S=globalThis,O=e=>e,x=S.trustedTypes,C=x?x.createPolicy("lit-html",{createHTML:e=>e}):void 0,E="$lit$",M=`lit$${Math.random().toFixed(9).slice(2)}$`,N="?"+M,L=`<${N}>`,H=document,q=()=>H.createComment(""),D=e=>null===e||"object"!=typeof e&&"function"!=typeof e,P=Array.isArray,B="[ \t\n\f\r]",V=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,R=/-->/g,I=/>/g,U=RegExp(`>|${B}(?:([^\\s"'>=/]+)(${B}*=${B}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,"g"),G=/'/g,F=/"/g,K=/^(?:script|style|textarea|title)$/i,Z=e=>(a,...t)=>({_$litType$:e,strings:a,values:t}),W=Z(1),Q=Z(2),Y=Symbol.for("lit-noChange"),X=Symbol.for("lit-nothing"),J=new WeakMap(),ee=H.createTreeWalker(H,129);function ae(e,a){if(!P(e)||!e.hasOwnProperty("raw"))throw Error("invalid template strings array");return void 0!==C?C.createHTML(a):a;}const te=(e,a)=>{const t=e.length-1,i=[];let s,n=2===a?"<svg>":3===a?"<math>":"",r=V;for(let a=0;a<t;a++){const t=e[a];let o,d,l=-1,c=0;for(;c<t.length&&(r.lastIndex=c,d=r.exec(t),null!==d);)c=r.lastIndex,r===V?"!--"===d[1]?r=R:void 0!==d[1]?r=I:void 0!==d[2]?(K.test(d[2])&&(s=RegExp("</"+d[2],"g")),r=U):void 0!==d[3]&&(r=U):r===U?">"===d[0]?(r=s??V,l=-1):void 0===d[1]?l=-2:(l=r.lastIndex-d[2].length,o=d[1],r=void 0===d[3]?U:'"'===d[3]?F:G):r===F||r===G?r=U:r===R||r===I?r=V:(r=U,s=void 0);const h=r===U&&e[a+1].startsWith("/>")?" ":"";n+=r===V?t+L:l>=0?(i.push(o),t.slice(0,l)+E+t.slice(l)+M+h):t+M+(-2===l?a:h);}return[ae(e,n+(e[t]||"<?>")+(2===a?"</svg>":3===a?"</math>":"")),i];};class ie{constructor({strings:e,_$litType$:a},t){let i;this.parts=[];let s=0,n=0;const r=e.length-1,o=this.parts,[d,l]=te(e,a);if(this.el=ie.createElement(d,t),ee.currentNode=this.el.content,2===a||3===a){const e=this.el.content.firstChild;e.replaceWith(...e.childNodes);}for(;null!==(i=ee.nextNode())&&o.length<r;){if(1===i.nodeType){if(i.hasAttributes())for(const e of i.getAttributeNames())if(e.endsWith(E)){const a=l[n++],t=i.getAttribute(e).split(M),r=/([.?@])?(.*)/.exec(a);o.push({type:1,index:s,name:r[2],strings:t,ctor:"."===r[1]?de:"?"===r[1]?le:"@"===r[1]?ce:oe}),i.removeAttribute(e);}else e.startsWith(M)&&(o.push({type:6,index:s}),i.removeAttribute(e));if(K.test(i.tagName)){const e=i.textContent.split(M),a=e.length-1;if(a>0){i.textContent=x?x.emptyScript:"";for(let t=0;t<a;t++)i.append(e[t],q()),ee.nextNode(),o.push({type:2,index:++s});i.append(e[a],q());}}}else if(8===i.nodeType)if(i.data===N)o.push({type:2,index:s});else{let e=-1;for(;-1!==(e=i.data.indexOf(M,e+1));)o.push({type:7,index:s}),e+=M.length-1;}s++;}}static createElement(e,a){const t=H.createElement("template");return t.innerHTML=e,t;}}function se(e,a,t=e,i){if(a===Y)return a;let s=void 0!==i?t._$Co?.[i]:t._$Cl;const n=D(a)?void 0:a._$litDirective$;return s?.constructor!==n&&(s?._$AO?.(!1),void 0===n?s=void 0:(s=new n(e),s._$AT(e,t,i)),void 0!==i?(t._$Co??=[])[i]=s:t._$Cl=s),void 0!==s&&(a=se(e,s._$AS(e,a.values),s,i)),a;}class ne{constructor(e,a){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=a;}get parentNode(){return this._$AM.parentNode;}get _$AU(){return this._$AM._$AU;}u(e){const{el:{content:a},parts:t}=this._$AD,i=(e?.creationScope??H).importNode(a,!0);ee.currentNode=i;let s=ee.nextNode(),n=0,r=0,o=t[0];for(;void 0!==o;){if(n===o.index){let a;2===o.type?a=new re(s,s.nextSibling,this,e):1===o.type?a=new o.ctor(s,o.name,o.strings,this,e):6===o.type&&(a=new he(s,this,e)),this._$AV.push(a),o=t[++r];}n!==o?.index&&(s=ee.nextNode(),n++);}return ee.currentNode=H,i;}p(e){let a=0;for(const t of this._$AV)void 0!==t&&(void 0!==t.strings?(t._$AI(e,t,a),a+=t.strings.length-2):t._$AI(e[a])),a++;}}class re{get _$AU(){return this._$AM?._$AU??this._$Cv;}constructor(e,a,t,i){this.type=2,this._$AH=X,this._$AN=void 0,this._$AA=e,this._$AB=a,this._$AM=t,this.options=i,this._$Cv=i?.isConnected??!0;}get parentNode(){let e=this._$AA.parentNode;const a=this._$AM;return void 0!==a&&11===e?.nodeType&&(e=a.parentNode),e;}get startNode(){return this._$AA;}get endNode(){return this._$AB;}_$AI(e,a=this){e=se(this,e,a),D(e)?e===X||null==e||""===e?(this._$AH!==X&&this._$AR(),this._$AH=X):e!==this._$AH&&e!==Y&&this._(e):void 0!==e._$litType$?this.$(e):void 0!==e.nodeType?this.T(e):(e=>P(e)||"function"==typeof e?.[Symbol.iterator])(e)?this.k(e):this._(e);}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB);}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e));}_(e){this._$AH!==X&&D(this._$AH)?this._$AA.nextSibling.data=e:this.T(H.createTextNode(e)),this._$AH=e;}$(e){const{values:a,_$litType$:t}=e,i="number"==typeof t?this._$AC(e):(void 0===t.el&&(t.el=ie.createElement(ae(t.h,t.h[0]),this.options)),t);if(this._$AH?._$AD===i)this._$AH.p(a);else{const e=new ne(i,this),t=e.u(this.options);e.p(a),this.T(t),this._$AH=e;}}_$AC(e){let a=J.get(e.strings);return void 0===a&&J.set(e.strings,a=new ie(e)),a;}k(e){P(this._$AH)||(this._$AH=[],this._$AR());const a=this._$AH;let t,i=0;for(const s of e)i===a.length?a.push(t=new re(this.O(q()),this.O(q()),this,this.options)):t=a[i],t._$AI(s),i++;i<a.length&&(this._$AR(t&&t._$AB.nextSibling,i),a.length=i);}_$AR(e=this._$AA.nextSibling,a){for(this._$AP?.(!1,!0,a);e!==this._$AB;){const a=O(e).nextSibling;O(e).remove(),e=a;}}setConnected(e){void 0===this._$AM&&(this._$Cv=e,this._$AP?.(e));}}class oe{get tagName(){return this.element.tagName;}get _$AU(){return this._$AM._$AU;}constructor(e,a,t,i,s){this.type=1,this._$AH=X,this._$AN=void 0,this.element=e,this.name=a,this._$AM=i,this.options=s,t.length>2||""!==t[0]||""!==t[1]?(this._$AH=Array(t.length-1).fill(new String()),this.strings=t):this._$AH=X;}_$AI(e,a=this,t,i){const s=this.strings;let n=!1;if(void 0===s)e=se(this,e,a,0),n=!D(e)||e!==this._$AH&&e!==Y,n&&(this._$AH=e);else{const i=e;let r,o;for(e=s[0],r=0;r<s.length-1;r++)o=se(this,i[t+r],a,r),o===Y&&(o=this._$AH[r]),n||=!D(o)||o!==this._$AH[r],o===X?e=X:e!==X&&(e+=(o??"")+s[r+1]),this._$AH[r]=o;}n&&!i&&this.j(e);}j(e){e===X?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"");}}class de extends oe{constructor(){super(...arguments),this.type=3;}j(e){this.element[this.name]=e===X?void 0:e;}}class le extends oe{constructor(){super(...arguments),this.type=4;}j(e){this.element.toggleAttribute(this.name,!!e&&e!==X);}}class ce extends oe{constructor(e,a,t,i,s){super(e,a,t,i,s),this.type=5;}_$AI(e,a=this){if((e=se(this,e,a,0)??X)===Y)return;const t=this._$AH,i=e===X&&t!==X||e.capture!==t.capture||e.once!==t.once||e.passive!==t.passive,s=e!==X&&(t===X||i);i&&this.element.removeEventListener(this.name,this,t),s&&this.element.addEventListener(this.name,this,e),this._$AH=e;}handleEvent(e){"function"==typeof this._$AH?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e);}}class he{constructor(e,a,t){this.element=e,this.type=6,this._$AN=void 0,this._$AM=a,this.options=t;}get _$AU(){return this._$AM._$AU;}_$AI(e){se(this,e);}}const me=S.litHtmlPolyfillSupport;me?.(ie,re),(S.litHtmlVersions??=[]).push("3.3.3");const ue=globalThis;/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */let pe=class extends T{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0;}createRenderRoot(){const e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e;}update(e){const a=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=((e,a,t)=>{const i=t?.renderBefore??a;let s=i._$litPart$;if(void 0===s){const e=t?.renderBefore??null;i._$litPart$=s=new re(a.insertBefore(q(),e),e,void 0,t??{});}return s._$AI(e),s;})(a,this.renderRoot,this.renderOptions);}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0);}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1);}render(){return Y;}};pe._$litElement$=!0,pe.finalized=!0,ue.litElementHydrateSupport?.({LitElement:pe});const ge=ue.litElementPolyfillSupport;ge?.({LitElement:pe}),(ue.litElementVersions??=[]).push("4.2.2");/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */const ve=e=>(a,t)=>{void 0!==t?t.addInitializer(()=>{customElements.define(e,a);}):customElements.define(e,a);},_e={attribute:!0,type:String,converter:z,reflect:!1,hasChanged:A},be=(e=_e,a,t)=>{const{kind:i,metadata:s}=t;let n=globalThis.litPropertyMetadata.get(s);if(void 0===n&&globalThis.litPropertyMetadata.set(s,n=new Map()),"setter"===i&&((e=Object.create(e)).wrapped=!0),n.set(t.name,e),"accessor"===i){const{name:i}=t;return{set(t){const s=a.get.call(this);a.set.call(this,t),this.requestUpdate(i,s,e,!0,t);},init(a){return void 0!==a&&this.C(i,void 0,e,a),a;}};}if("setter"===i){const{name:i}=t;return function(t){const s=this[i];a.call(this,t),this.requestUpdate(i,s,e,!0,t);};}throw Error("Unsupported decorator location: "+i);};/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */function fe(e){return(a,t)=>"object"==typeof t?be(e,a,t):((e,a,t)=>{const i=a.hasOwnProperty(t);return a.constructor.createProperty(t,e),i?Object.getOwnPropertyDescriptor(a,t):void 0;})(e,a,t);}/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */function ye(e){return fe({...e,state:!0,attribute:!1});}/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 *//**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */function ke(e,a){return(a,t,i)=>{const s=a=>a.renderRoot?.querySelector(e)??null;{const{get:e,set:n}="object"==typeof t?a:i??(()=>{const e=Symbol();return{get(){return this[e];},set(a){this[e]=a;}};})();return((e,a,t)=>(t.configurable=!0,t.enumerable=!0,Reflect.decorate&&"object"!=typeof a&&Object.defineProperty(e,a,t),t))(a,t,{get(){let a=e.call(this);return void 0===a&&(a=s(this),(null!==a||this.hasUpdated)&&n.call(this,a)),a;}});}};}const we=async()=>{if(customElements.get("ha-checkbox")&&customElements.get("ha-slider")&&customElements.get("ha-panel-config"))return;await customElements.whenDefined("partial-panel-resolver");const e=document.createElement("partial-panel-resolver");e.hass={panels:[{url_path:"tmp",component_name:"config"}]},e._updateRoutes(),await e.routerOptions.routes.tmp.load(),await customElements.whenDefined("ha-panel-config");const a=document.createElement("ha-panel-config");await a.routerOptions.routes.automation.load();},$e=async()=>{var e,a,t,i,s,n,r;if(customElements.get("ha-yaml-editor"))return;const o=document.createElement("partial-panel-resolver").getRoutes([{component_name:"developer-tools",url_path:"a"}]);await(null===(t=null===(a=null===(e=null==o?void 0:o.routes)||void 0===e?void 0:e.a)||void 0===a?void 0:a.load)||void 0===t?void 0:t.call(a));const d=document.createElement("developer-tools-router");await(null===(r=null===(n=null===(s=null===(i=null==d?void 0:d.routerOptions)||void 0===i?void 0:i.routes)||void 0===s?void 0:s.service)||void 0===n?void 0:n.load)||void 0===r?void 0:r.call(n));},ze=e=>e.callWS({type:"alarmo_plus/config"}),Ae=e=>e.callWS({type:"alarmo_plus/sensors"}),je=e=>e.callWS({type:"alarmo_plus/users"}),Te=e=>e.callWS({type:"alarmo_plus/automations"}),Se=e=>e.callWS({type:"alarmo_plus/sensor_groups"}),Oe=(e,a)=>e.callApi("POST","alarmo_plus/config",a),xe=(e,a)=>e.callApi("POST","alarmo_plus/sensors",a),Ce=(e,a)=>e.callApi("POST","alarmo_plus/users",a),Ee=(e,a)=>e.callApi("POST","alarmo_plus/automations",a),Me=(e,a)=>e.callApi("POST","alarmo_plus/automations",{automation_id:a,remove:!0}),Ne=e=>e.callWS({type:"alarmo_plus/areas"}),Le=(e,a)=>e.callApi("POST","alarmo_plus/area",a),He=e=>e.callWS({type:"alarmo_plus/sensor_health"}),qe=["failed","check","battery"],De=e=>{class a extends e{connectedCallback(){super.connectedCallback(),this.__checkSubscribed();}disconnectedCallback(){if(super.disconnectedCallback(),this.__unsubs){for(;this.__unsubs.length;){const e=this.__unsubs.pop();e instanceof Promise?e.then(e=>e()):e();}this.__unsubs=void 0;}}updated(e){super.updated(e),e.has("hass")&&this.__checkSubscribed();}hassSubscribe(){return[];}__checkSubscribed(){void 0===this.__unsubs&&this.isConnected&&void 0!==this.hass&&(this.__unsubs=this.hassSubscribe());}}return s([fe({attribute:!1})],a.prototype,"hass",void 0),a;};var Pe={modes_short:{armed_away:"Weg",armed_home:"Tuis",armed_night:"Nag",armed_custom_bypass:"Pasgemaak",armed_vacation:"Vakansie"},enabled:"Gestel",disabled:"Afgesit"},Be={time_picker:{seconds:"sekondes",minutes:"minute"},editor:{ui_mode:"Na UI",yaml_mode:"Na YAML",edit_in_yaml:"Werk by in YAML"},table:{filter:{label:"Filter items",item:"Filter volgens {name}",hidden_items:"{number} {number, plural,\n  one {item is}\n  other {items is}\n} versteek"}}},Ve="Alarm-paneel",Re={general:{title:"Algemeen",cards:{general:{description:"Hierdie paneel definieer globale verstellings vir die alarm.",fields:{disarm_after_trigger:{heading:"Sit af na voorval",description:"Sit die alarm outomaties af na 'n voorval, eerder as om terug te gaan na die geaktiveerde status."},ignore_blocking_sensors_after_trigger:{heading:"Ignoreer aktiewe sensors voor aktivering",description:"Aktiveer weer die alarm sonder om seker te maak dat daar nog aktiewe sensors is."},enable_mqtt:{heading:"Aktiveer MQTT",description:"Laat toe dat die alarm-paneel deur MQTT beheer kan word."},enable_master:{heading:"Aktiveer meester alarm",description:"Skep 'n entiteit om alle areas gelyk te beheer."}},actions:{setup_mqtt:"MQTT-opstelling",setup_master:"Meester-opstelling"}},modes:{title:"Modusse",description:"Hierdie paneel kan gebruik word om verskeie modusse te aktiveer.",modes:{armed_away:"Gestel | Weg sal gebruik word wanneer niemand tuis is nie. Alle deure en vensters wat toegang tot die huis toelaat sal aktief wees, asook enige bewegingsensors binne die huis.",armed_home:"Gestel | Tuis sal gebruik word as die alarm geaktiveer word terwyl daar mense in die huis is. Alle deure en vensters wat toegang tot die huis toelaat sal aktief wees, maar geen bewegingsensors binne die huis nie.",armed_night:"Gestel | Nag sal gebruik word wanneer die alarm geaktiveer word voor slapenstyd. Al die deure en vensters wat toegang tot die huis toelaat sal aktief wees, asook sekere bewegingsensors in die huis.",armed_vacation:"Gestel | Vakansie sal gebruik word as uitbreiding van Gestel | Weg-modus in die geval dat die huis vir langer tye leeg is. Die wagperiodes en sneller-responses kan daarvolgens aangepas word.",armed_custom_bypass:"An extra mode for defining your own security perimeter."},number_sensors_active:"{number} {number, plural,\n  one {sensor}\n  other {sensors}\n} aktief",fields:{status:{heading:"Status",description:"Bevestig of die alarm geaktiveer kan word in die betrokke modus."},exit_delay:{heading:"Aktiveer-wagperiode",description:"Wanneer die alarm geaktiveer word, sal die sensors binne hierdie periode nie aktief wees nie."},entry_delay:{heading:"Afsit-wagpeiode",description:"Wagperiode voordat die alarm 'n voorval registreer nadat 'n sensor aktief is."},trigger_time:{heading:"Voorval-tydperk",description:"Periode waartydens die alarm in voorval-modues sal bly nadat 'n voorval geregistreer is."}}},mqtt:{title:"MQTT-opstelling",description:"Hierdie paneel kan gebruik word om MQTT op te stel.",fields:{state_topic:{heading:"State topic",description:"Topic waarop statusse gepubliseer word"},event_topic:{heading:"Event topic",description:"Topic waarop events gepubliseer word"},command_topic:{heading:"Command topic",description:"Topic waarop commands gepubliseer word"},require_code:{heading:"Vereis kode",description:"Vereis die kode om saam met die command gestuur te word"},state_payload:{heading:"Stel payload per status op",item:"Definieer 'n payload vir status ''{state}''"},command_payload:{heading:"Stel payload op per command",item:"Definieer 'n payload vir command ''{command}''"}}},areas:{title:"Areas",description:"Areas kan gebruik word om jou huis is afdelings op te deel.",no_items:"Daar is nog geen areas gedefinieer nie.",table:{remarks:"Opmerkings",summary:"Hierdie area bevat {summary_sensors} en {summary_automations}.",summary_sensors:"{number} {number, plural,\n  one {sensor}\n  other {sensors}\n}",summary_automations:"{number} {number, plural,\n  one {outomatisasie}\n  other {outomatisasies}\n}"},actions:{add:"Voeg by"}}},dialogs:{create_area:{title:"Nuwe area",fields:{copy_from:"Dupliseer verstellings vanaf"}},edit_area:{title:"Bywerk van area ''{area}''",name_warning:"Let wel! Deur die naam te verander gaan die enditeit-id ook verander"},remove_area:{title:"Verwyder area?",description:"Is jy seker jy wil die area verwyder? Hierdie area bevat {sensors} sensors en {automations} automations, wat ook verwyder gaan word."},edit_master:{title:"Meester-opstelling"},disable_master:{title:"Sit meester af?",description:"Is jy seker jy wil meester verwyder? Hierdie area bevat {automations} automations, wat ook verwyder gaan word."}}},sensors:{title:"Sensors",cards:{sensors:{description:"Huidig-opgestelde sensors. Kies 'n item om veranderinge te maak.",table:{no_items:"Daar is geen sensors wat hier gewys kan word nie.",no_area_warning:"Sensor is aan geen area gekoppel nie.",arm_modes:"Aktiveer-modusse",always_on:"(Altyd)"}},add_sensors:{title:"Boeg sensors by",description:"Voeg nog sensors by. Maak seker dat jou sensors se name gepas is sodat jy hulle kan identifiseer.",no_items:"Daar is geen HA-entiteite war vir die alarm opgestel kan word nie. Maak seker om entiteit-tipe, binary_sensor in te sluit.",table:{type:"Tipe opgetel"},actions:{add_to_alarm:"Voeg by die alarm",filter_supported:"Versteek items van onbekende tipes."}},editor:{title:"Verstel Sensor",description:"Stel die sensor-verstellings op vir ''{entity}''.",fields:{entity:{heading:"Entiteit",description:"Entiteit geassosieer met die sensor"},area:{heading:"Area",description:"Kies die area waar die sensor is."},group:{heading:"Groep",description:"Groepeer saam met ander sensors vir gekombineerde voorvalregistrasie."},device_type:{heading:"Toestel-tipe",description:"Kies die tipe toestel om die opstelling van beste gepas aan te wend.",choose:{door:{name:"Deur",description:"'n Deur, hek of ander toegangspunt vir die huis."},window:{name:"Venster",description:"'n Venster of deur wat nie vir toegang gebruik word nie, soos balkon skuifdeure"},motion:{name:"Beweging",description:"Bewegingsensor of soortgelyk, wat 'n wagperiode het tussen voorvalle."},tamper:{name:"Peuter",description:"Sensor om die verwyder van bedekking, breek van glas ens. op te tel."},environmental:{name:"Omgewing",description:"Rook/gas-sensor, optel van waterlekke ens."},other:{name:"Generies"}}},always_on:{heading:"Altyd aan",description:"Sensor should always trigger the alarm."},modes:{heading:"Aktiewe modusse",description:"Alarm modes in which this sensor is active."},arm_on_close:{heading:"Aktiveer na toemaak",description:"After deactivation of this sensor, the remaining exit delay will automatically be skipped."},use_exit_delay:{heading:"Gebruik aktivering-wagperiode",description:"Sensor is allowed to be active when the exit delay starts."},use_entry_delay:{heading:"Gebruik afsit-wagperiode",description:"Sensor activation triggers the alarm after the entry delay rather than directly."},entry_delay:{heading:"Afsit-wagperiode",description:"Vervang die vertraging (soos ingestel vir die sekuriteitsmodus) met 'n spesifieke waarde."},delay_on:{heading:"Delay on",description:"Sensor must remain active for this duration before triggering. Resets if sensor deactivates."},allow_open:{heading:"Laat toe om aanvanklik oop te wees",description:"Open state while arming is ignored (subsequent sensor activation will trigger alarm)."},auto_bypass:{heading:"Ignoreer outomaties",description:"Exclude this sensor from the alarm if it is open while arming.",modes:"Modusse waarin die sensor geïgnoreer moet word."},trigger_unavailable:{heading:"Registreer voorvan wanneer nie beskikbaar",description:"When the sensor state becomes 'unavailable', this will activate the sensor."}},actions:{toggle_advanced:"Gevorderde verstellings",remove:"Verwyder",setup_groups:"Stel groepe op"},errors:{description:"Stel die volgende foute reg:",no_area:"Geen area is gekies nie",no_modes:"Geen modusse is gekies waarvoor die sensor aktief moet wees nie.",no_auto_bypass_modes:"Geen modusse is gekies vir die sensor om outomaties geïgnoreer te word nie."}}},dialogs:{manage_groups:{title:"Vestuur sensor-groepe",description:"In 'n sensor-groep, moet verskeie sensors geaktiveer word binne 'n gegewe tydperk vir die alarm om 'n voorval te registreer.",no_items:"Nog geen groepe nie",actions:{new_group:"Nuwe groep"}},create_group:{title:"Nuwe sensor-groep",fields:{name:{heading:"Name",description:"Naam van die sensor-groep"},timeout:{heading:"Tyd op",description:"Tydperiode waatydens opeenvolgende sensoraktiverings 'n voorval registreer."},event_count:{heading:"Telling",description:"Hoeveelheid verskillende sensors wat aktief moet wees om 'n voorval te registreer."},sensors:{heading:"Sensors",description:"Kies die sensors vir die groep."}},errors:{invalid_name:"Ongeldige naam",insufficient_sensors:"Ten minste 2 sensors moet gekies word."}},edit_group:{title:"Werk sensorgroep by ''{name}''"}}},codes:{title:"Kodes",cards:{codes:{description:"Verander die kode-verstellings.",fields:{code_arm_required:{heading:"Vereis 'n kode om te aktiveer",description:"'n Geldige kode word vereis om die alarm te aktiveer."},code_disarm_required:{heading:"Vereis 'n kode om af te sit",description:"'n Geldige kode word vereis om die alarm af te sit."},code_mode_change_required:{heading:"Require code for switching mode",description:"'n Geldige kode word vereis om die alarm se aktiewe modus te verander."},code_format:{heading:"Kode-formaat",description:"Sets the input type for Lovelace alarm card.",code_format_number:"Pinkode",code_format_text:"Wagwoord"}}},user_management:{title:"Bestuur gebruikers",description:"Elke gebruik het hulle eie kode om die alarm aan en af te skakel.",no_items:"Daar is nog geen gebruikers nie",actions:{new_user:"Nuwe gebruiker"}},new_user:{title:"Skep nuwe wagwoord",description:"Users can be created for providing access to operating the alarm.",fields:{name:{heading:"Naam",description:"Naam van die gebruiker."},code:{heading:"Kode",description:"Kode vir die gebruiker."},confirm_code:{heading:"Bevestig kode",description:"Bevestig die kode."},can_arm:{heading:"Laat kode toe om die alarm aan te sit",description:"Deur die kode in te tik sal die alarm geaktiveer word"},can_disarm:{heading:"Laat die kode toe om die alarm af te sit",description:"Deur die kode in te voeg sal die alarm afgesit word."},is_override_code:{heading:"Oorheers die kode",description:"Deur die kode in te tik sal die alarm geforseer wees om aan te sit"},area_limit:{heading:"Beperkte areas",description:"Beperk die gebruiker tot sekere areas"}},errors:{no_name:"Die naam is nie voorsien nie.",no_code:"Die kode moet ten minste 4 karakters bevat.",code_mismatch:"Die kodes verskil."}},edit_user:{title:"Werk gebruiker by",description:"Verander verstelling vir gebruiker, ''{name}''.",fields:{old_code:{heading:"Huidige kode",description:"Huidige kode, los leeg om die kode dieselfde te hou."}}}}},actions:{title:"Aksies",cards:{notifications:{title:"Kennisgewings",description:"Deur die paneel te gebruik, kan jy die kennisgewings bestuur wat gestuur word na sekere aksies.",table:{no_items:"Daar is nog geen kennisgewings nie.",no_area_warning:"Aksie is nie aan enige area toegeken nie."},actions:{new_notification:"Nuwe kennisgewing"}},actions:{description:"Hierdie paneel kan gebruik word om 'n toestel te skakel wanneer die alarm-modus verander.",table:{no_items:"Daar is nog geen nuwe aksies nie."},actions:{new_action:"Nuwe aksie"}},new_notification:{title:"Stel kennisgewing",description:"Ontvang 'n kennisgewing wanneer die alarm aan- of afgesit word.",trigger:"Voorvereiste",action:"Taak",options:"Opsies",fields:{event:{heading:"Voorval",description:"Wanneer moet die kennisgewing gestuur word.",choose:{armed:{name:"Alarm is gestel",description:"Die alarm is uksesvol gestel."},disarmed:{name:"Alarm is af",description:"Die alarm is afgesit."},triggered:{name:"'n Voorval vind plaas'",description:"Die alarm het 'n voorval geregistreer."},untriggered:{name:"Voorval het gestop",description:"Die voorval vind nie meer plaas nie."},arm_failure:{name:"Die alarm is nie gestel nie",description:"Die alarm kan nie gestel word nie, as gevolg van een of meer oop sensors."},arming:{name:"Uitgang-wagperiode het begin",description:"Die uitgang-wagperiode het begin. Maak reg om uit te gaan."},pending:{name:"Die inkom-wagperiode het begin",description:"Die inkom-wagperiode het begin en die alarm gaan binnekort afgaan."}}},mode:{heading:"Modus",description:"Beperk die aksie tot sekere modusse (opsioneel)"},title:{heading:"Titel",description:"Titel vir die kennisgewing-boodskap"},message:{heading:"Boodskap",description:"Inhou dvan die kennisgewing-boodskap",insert_wildcard:"Voeg wildcard in",placeholders:{armed:"Die alarm is gestel op {{arm_mode}}",disarmed:"Die alarm is nou af",triggered:"'n Voorval het plaasgevind, as gevolg van {{open_sensors}}.",untriggered:"Die voorval is gestop.",arm_failure:"Die alarm kan nie aangesit word nie, as gevolg van {{open_sensors}}.",arming:"Die alarm gaan binnekort aangesit word, gaan uit.",pending:"'n Voorval gaan binnekort registreer, sit vinnig die alarm af!"}},open_sensors_format:{heading:"Formaat vir die open_sensors wildcard",description:"Kies watter sensor-inligting in die boodskap gevoeg moet word",options:{default:"Name en statusse",short:"Slegs name"}},arm_mode_format:{heading:"Vertaling van arm_mode wildcard",description:"Kies die taal waarin die modus in die boodskap gevoeg moet word"},target:{heading:"Teiken",description:"Toestel om die kennisgewing heen te stuur"},media_player_entity:{heading:"Media-speler entiteit",description:"Media-speler om die kennisgewing op te speel"},name:{heading:"Naam",description:"Beskrywing vir die kennisgewing",placeholders:{armed:"Stel {target} in kennis wanneer die alarm aangesit word",disarmed:"Stel {target} in kennis wanneer die alarm afgesit word",triggered:"Stel {target} in kennis wanneer 'n voorval plaasvind",untriggered:"Stel {target} in kennis wanneer die voorval stop",arm_failure:"Stel {target} in kennis wanneer die alarm nie geaktiveer kan word nie",arming:"Stel {target} in kennis wanneer uitgaan",pending:"Stel {target} in kennis wanneer terugkom"}},delete:{heading:"Skrap automation",description:"Skrap die automation permanent"}},actions:{test:"Probeer dit nou"}},new_action:{title:"Stel aksie",description:"Skakel ligte of toestelle, soos sirenes, wanneer die alarm aan- of afgesit word, met aktivering ens.",fields:{event:{heading:"Voorval",description:"Wanneer moet die aksie plaasvind?"},area:{heading:"Area",description:"Area waar die voorval plaasvind"},mode:{heading:"Modus",description:"Beperk die aksie tot spesifieke alarm-modusse (opsioneel)"},entity:{heading:"Entiteit",description:"Entiteit waarop die aksie plaasvind"},action:{heading:"Aksie",description:"Aksie om op die entiteit uit te voer",no_common_actions:"Aksies vir die gesellekteerde entiteite kan slegs deur YAML bygewerk word."},name:{heading:"Naam",description:"Beskrywing vir die aksie",placeholders:{armed:"Stel {entity} na {state} wanneer die alarm aangesit word",disarmed:"Stel {entity} na {state} wanneer die alarm afgesit word",triggered:"Stel {entity} na {state} wanneer 'n voorval plaasvind",untriggered:"Stel {entity} na {state} wanneer die voorval stop",arm_failure:"Stel {entity} na {state} as die alarm nie aangesit kan word nie",arming:"Stel {entity} na {state} wanneer uitgaan",pending:"Stel {entity} na {state} wanneer terugkom"}}}}}}},Ie={common:Pe,components:Be,title:Ve,panels:Re},Ue=Object.freeze({__proto__:null,common:Pe,components:Be,default:Ie,panels:Re,title:Ve}),Ge={modes_short:{armed_away:"Fora",armed_home:"Casa",armed_night:"Nit",armed_custom_bypass:"Personalitzat",armed_vacation:"Vacation"},enabled:"Activat",disabled:"Desactivat"},Fe={time_picker:{seconds:"segons",minutes:"minuts"},editor:{ui_mode:"Canvia a UI",yaml_mode:"Canvia a YAML",edit_in_yaml:"Edit in YAML"},table:{filter:{label:"Filter items",item:"Filter by {name}",hidden_items:"{number} {number, plural,\n  one {item is}\n  other {items are}\n} hidden"}}},Ke="Tauler alarma",Ze={general:{title:"General",cards:{general:{description:"Aquest tauler defineix alguns paràmetres globals de l'alarma.",fields:{disarm_after_trigger:{heading:"Desactivar després del disparador",description:"Quan hagi transcorregut el temps d’activació, desactiveu l’alarma en lloc de tornar a l’estat armat."},ignore_blocking_sensors_after_trigger:{heading:"Ignora els sensors de bloqueig en rearmar",description:"Torna a l'estat armat sense comprovar si hi ha sensors que encara puguin estar actius."},enable_mqtt:{heading:"Activa MQTT",description:"Permet controlar el tauler d'alarma mitjançant MQTT."},enable_master:{heading:"Activa l'alarma mestra",description:"Crea una entitat per controlar totes les àrees simultàniament."}},actions:{setup_mqtt:"Configuració MQTT",setup_master:"Configuració mestra"}},modes:{title:"Modes",description:"Aquest tauler es pot utilitzar per configurar els modes d'activació de l'alarma.",modes:{armed_away:"El mode fora de casa s'utilitzarà quan totes les persones surtin de casa. Es controlen totes les portes i finestres que permeten l'accés a la casa, així com els sensors de moviment dins de la casa.",armed_home:"El mode a casa (també conegut com mode casa) s'utilitzarà quan configureu l'alarma mentre hi hagi persones a la casa. Es controlen totes les portes i finestres que permetin l'accés a la casa, però no els sensors de moviment a l'interior de la casa.",armed_night:"El mode nit s'utilitzarà quan configureu l'alarma abans d'anar a dormir. Es controlaran totes les portes i finestres que permetin l'accés a la casa i es seleccionaran els sensors de moviment (per exemple, a la planta baixa) de la casa.",armed_vacation:"Armed vacation can be used as an extension to the armed away mode in case of absence for longer duration. The delay times and trigger responses can be adapted (as desired) to being distant from home.",armed_custom_bypass:"Un mode addicional per definir el vostre propi perímetre de seguretat."},number_sensors_active:"{number} {number, plural,\n  one {sensor}\n  other {sensors}\n} activa",fields:{status:{heading:"Status",description:"Controls whether the alarm can be armed in this mode."},exit_delay:{heading:"Retard de sortida",description:"Quan activeu l'alarma, en aquest període de temps els sensors encara no activaran l'alarma."},entry_delay:{heading:"Retard d'entrada",description:"Temps de retard fins que s'activi l'alarma després que s'activi un dels sensors."},trigger_time:{heading:"Temps d'activació",description:"Temps durant el qual sonarà la sirena"}}},mqtt:{title:"Configuració MQTT",description:"Aquest tauler es pot utilitzar per configurar la interfície MQTT.",fields:{state_topic:{heading:"Tema d'estat",description:"Tema sobre el qual es publiquen les actualitzacions d'estat"},event_topic:{heading:"Tema d'esdeveniment",description:"Tema sobre el qual es publiquen els esdeveniments d'alarma"},command_topic:{heading:"Tama d'ordre",description:"Tema sobre el qual s'envien les ordres d'activació/desactivació."},require_code:{heading:"Requereix codi",description:"Requereix l'enviament d'un codi amb l'ordre."},state_payload:{heading:"Configura la càrrega útil per estat",item:"Definiu una càrrega útil per a l'estat ''{state}''"},command_payload:{heading:"Configura la càrrega útil per ordre",item:"Definiu una càrrega útil per a l'ordre ''{command}''"}}},areas:{title:"Àrees",description:"Les àrees es poden utilitzar per dividir el sistema d'alarma en diversos compartiments.",no_items:"Encara no hi ha àrees definides.",table:{remarks:"Observacions",summary:"Aquesta àrea conté {summary_sensors} i {summary_automations}.",summary_sensors:"{number} {number, plural,\n  one {sensor}\n  other {sensors}\n}",summary_automations:"{number} {number, plural,\n  one {automatisme}\n  other {automatismes}\n}"},actions:{add:"Afegeix"}}},dialogs:{create_area:{title:"Àrea nova",fields:{copy_from:"Copia la configuració de"}},edit_area:{title:"Edita l'àrea ''{area}''",name_warning:"Nota: si canvieu el nom, es canviarà l'identificador d'entitat"},remove_area:{title:"Voleu eliminar l'àrea?",description:"Confirmeu que voleu eliminar aquesta àrea? Aquesta àrea conté {sensors} sensors i {automatismes} automatismes, que també s'eliminaran."},edit_master:{title:"Configuració mestra"},disable_master:{title:"Voleu desactivar l'alarma mestra?",description:"Confirmeu que voleu eliminar l'alarma mestra? Aquesta àrea conté automatismes {automatismes}, que s'eliminaran amb aquesta acció."}}},sensors:{title:"Sensors",cards:{sensors:{description:"Sensors configurats actualment. Feu clic a una entitat per fer canvis.",table:{no_items:"No hi ha cap sensor per mostrar",arm_modes:"Modes d'armat",always_on:"(Sempre)",no_area_warning:"Sensor is not assigned to any area."}},add_sensors:{title:"Afegeix sensors",description:"Afegiu més sensors. Assegureu-vos que els vostres sensors tinguin un friendly_name perquè pugueu identificar-los.",no_items:"No hi ha entitats HA disponibles que es puguin configurar per a l'alarma. Assegureu-vos d'incloure entitats del tipus binary_sensor.",table:{type:"Detected type"},actions:{add_to_alarm:"Afegeix a l'alarma",show_all:"Mostra-ho tot"}},editor:{title:"Edita el sensor",description:"Edita la configuració del sensor de ''{entity}''.",fields:{entity:{heading:"Entidad",description:"Entidad asociada a este sensor"},area:{heading:"Àrea",description:"Seleccioneu una àrea que contingui aquest sensor."},group:{heading:"Group",description:"Group with other sensors for combined triggering."},device_type:{heading:"Tipus de dispositiu",description:"Trieu un tipus de dispositiu per aplicar automàticament la configuració adequada.",choose:{door:{name:"Porta",description:"Porta, porta de garatge o altra entrada que s'utilitzi per entrar/sortir de casa."},window:{name:"Finestra",description:"Finestra o una porta que no s'utilitza per entrar a la casa, com ara un balcó."},motion:{name:"Moviment",description:"Sensor de presència o dispositiu similar que té un retard entre les activacions."},tamper:{name:"Antisabotatge",description:"Detector de retirada de la coberta del sensor, sensor de trencament de vidre, etc."},environmental:{name:"Ambiental",description:"Sensor de fum o gas, detector de fuites, etc. (no relacionat amb la protecció antirobatori)."},other:{name:"Genèric"}}},always_on:{heading:"Sempre activat",description:"El sensor sempre ha de disparar l'alarma."},modes:{heading:"Modes habilitats",description:"Modes d'alarma en què aquest sensor està actiu."},arm_on_close:{heading:"Arma després de tancar",description:"Després de la desactivació d'aquest sensor, s'omet automàticament el temps de retard de sortida restant."},use_exit_delay:{heading:"Use exit delay",description:"Sensor is allowed to be active when the exit delay starts."},use_entry_delay:{heading:"Use entry delay",description:"Sensor activation triggers the alarm after the entry delay rather than directly."},entry_delay:{heading:"Entry delay",description:"Override the entry delay (as configured for the arm mode) with a delay specific to the sensor."},delay_on:{heading:"Delay on",description:"Sensor must remain active for this duration before triggering. Resets if sensor deactivates."},allow_open:{heading:"Permet obrir mentre s'arma l'alarma",description:"Permeteu que aquest sensor estigui actiu poc després de configurar-lo de manera que no bloquegi l'activació de l'alarma."},auto_bypass:{heading:"Omet automàticament",description:"Excloeu aquest sensor de l'alarma si està obert mentre s'arma l'alarma.",modes:"Modes in which sensor may be bypassed"},trigger_unavailable:{heading:"Activador quan no estigui disponible",description:"Quan l'estat del sensor no estigui disponible, això activarà el sensor."}},actions:{toggle_advanced:"Configuració avançada",remove:"Elimina",setup_groups:"Setup groups"},errors:{description:"Corregiu els errors següents:",no_area:"No s'ha seleccionat cap àrea",no_modes:"No s'han seleccionat modes per als quals el sensor hauria d'estar actiu",no_auto_bypass_modes:"No modes are selected for the sensor may be automatically bypassed"}}},dialogs:{manage_groups:{title:"Manage sensor groups",description:"In a sensor group multiple sensors must be activated within a time period before the alarm is triggered.",no_items:"No groups yet",actions:{new_group:"New group"}},create_group:{title:"New sensor group",fields:{name:{heading:"Name",description:"Name for sensor group"},timeout:{heading:"Time-out",description:"Time period during which consecutive sensor activations triggers the alarm."},event_count:{heading:"Nombre",description:"Quantitat de sensors diferents que cal activar per activar l'alarma."},sensors:{heading:"Sensors",description:"Select the sensors which are contained by this group."}},errors:{invalid_name:"Invalid name provided.",insufficient_sensors:"At least 2 sensors need to be selected."}},edit_group:{title:"Edit sensor group ''{name}''"}}},codes:{title:"Codis",cards:{codes:{description:"Canvieu la configuració del codi.",fields:{code_arm_required:{heading:"Utilitzeu un codi d'activació",description:"Requereix un codi per activar l'alarma."},code_disarm_required:{heading:"Utilitzeu un codi de desactivació",description:"Requereix un codi per desactivar l'alarma."},code_mode_change_required:{heading:"Requerir un codi para cambiar de modo",description:"Se necesita un codi válido para cambiar el modo de armado que está activo."},code_format:{heading:"Format del codi",description:"Estableix el tipus de codi per a la targeta d'alarma Lovelace.",code_format_number:"Codi PIN",code_format_text:"Contrasenya"}}},user_management:{title:"Gestió d'usuaris",description:"Cada usuari té el seu propi codi per activar/desactivar l'alarma.",no_items:"Encara no hi ha usuaris",actions:{new_user:"Usuari nou"}},new_user:{title:"Crea un usuari nou",description:"Es poden crear usuaris per proporcionar accés al funcionament de l'alarma.",fields:{name:{heading:"Nom",description:"Nom de l'usuari."},code:{heading:"Codi",description:"Codi d'aquest usuari."},confirm_code:{heading:"Confirmeu el codi",description:"Repetiu el codi."},can_arm:{heading:"Permetre que el codi active l'alarma",description:"Entering this code activates the alarm"},can_disarm:{heading:"Permetre que el codi desactive l'alarma",description:"Entering this code deactivates the alarm"},is_override_code:{heading:"És un codi de sobreescriptura",description:"Si introduïu aquest codi, es forçarà l'estat d'activació de l'alarma"},area_limit:{heading:"Restricted areas",description:"Limit user to control only the selected areas"}},errors:{no_name:"No s'ha proporcionat cap nom.",no_code:"El codi ha de tenir 4 caràcters o números com a mínim.",code_mismatch:"Els codis no coincideixen."}},edit_user:{title:"Edita l'usuari",description:"Canvia la configuració de l'usuari ''{name}''.",fields:{old_code:{heading:"Codi actual",description:"Codi actual, deixeu-lo en blanc per deixar-lo sense canvis."}}}}},actions:{title:"Accions",cards:{notifications:{title:"Notificacions",description:"Utilitzant aquest tauler, podeu gestionar les notificacions que s'envien quan es produeix un determinat esdeveniment d'alarma.",table:{no_items:"Encara no s'han creat notificacions.",no_area_warning:"Action is not assigned to any area."},actions:{new_notification:"Nova notificació"}},actions:{description:"Aquest tauler es pot utilitzar per canviar un dispositiu quan l'estat d'alarma canvia.",table:{no_items:"Encara no s'han creat accions."},actions:{new_action:"Nova acció"}},new_notification:{title:"Crea una notificació",description:"Crea una nova notificació.",trigger:"Condition",action:"Task",options:"Options",fields:{event:{heading:"Esdeveniment",description:"Quan s'ha d'enviar la notificació",choose:{armed:{name:"L'alarma està activada",description:"L'alarma s'ha activat correctament"},disarmed:{name:"L'alarma està desactivada",description:"L'alarma està desactivada"},triggered:{name:"L'alarma s'activat per esdeveniment",description:"L'alarma s'activat per esdeveniment"},untriggered:{name:"Alarm not longer triggered",description:"The triggered state of the alarm has ended"},arm_failure:{name:"No s'ha pogut activar l'alarma",description:"L'activació de l'alarma ha fallat a causa d'un o més sensors estan oberts"},arming:{name:"S'ha iniciat el retard de sortida",description:"S'ha iniciat el retard de sortida, a punt per sortir de casa."},pending:{name:"S'ha iniciat el retard d'entrada",description:"El retard d'entrada s'ha iniciat, l'alarma s'activarà aviat."}}},mode:{heading:"Mode",description:"Limita l'acció a modes específics d'activació (opcional)"},title:{heading:"Títol",description:"Títol del missatge de notificació"},message:{heading:"Missatge",description:"Contingut del missatge de notificació",insert_wildcard:"Insert wildcard",placeholders:{armed:"The alarm is set to {{arm_mode}}",disarmed:"The alarm is now OFF",triggered:"The alarm is triggered! Cause: {{open_sensors}}.",untriggered:"The alarm is not longer triggered.",arm_failure:"The alarm could not be armed right now, due to: {{open_sensors}}.",arming:"The alarm will be armed soon, please leave the house.",pending:"The alarm is about to trigger, disarm it quickly!"}},open_sensors_format:{heading:"Format for open_sensors wildcard",description:"Choose which sensor information in inserted in the message",options:{default:"Names and states",short:"Names only"}},arm_mode_format:{heading:"Translation for arm_mode wildcard",description:"Choose in which language the arm mode is inserted in the message"},target:{heading:"Destinatari",description:"Dispositiu al qual enviar el missatge"},media_player_entity:{heading:"Entitat de reproductor multimèdia",description:"Reproductor multimèdia a reproduir el missatge."},name:{heading:"Nom",description:"Descripció d'aquesta notificació",placeholders:{armed:"Notify {target} upon arming",disarmed:"Notify {target} upon disarming",triggered:"Notify {target} when triggered",untriggered:"Notify {target} when triggering stops",arm_failure:"Notify {target} on failure",arming:"Notify {target} when leaving",pending:"Notify {target} when arriving"}},delete:{heading:"Delete automation",description:"Permanently remove this automation"}},actions:{test:"Prova-ho"}},new_action:{title:"Crea una acció",description:"Aquest tauler es pot utilitzar per canviar un dispositiu quan l'estat d'alarma canvia.",fields:{event:{heading:"Esdeveniment",description:"Quan s'ha d'executar l'acció"},area:{heading:"Àrea",description:"Àrea per a la qual s'aplica l'esdeveniment."},mode:{heading:"Mode",description:"Limita l'acció a modes específics d'activació (opcional)"},entity:{heading:"Entitat",description:"Entitat en què es realitzarà l'acció"},action:{heading:"Acció",description:"Acció a realitzar a l'entitat",no_common_actions:"Actions can only be assigned in YAML mode for the selected entities."},name:{heading:"Nom",description:"Descripció d'aquesta acció",placeholders:{armed:"Set {entity} to {state} upon arming",disarmed:"Set {entity} to {state} upon disarming",triggered:"Set {entity} to {state} when triggered",untriggered:"Set {entity} to {state} when triggering stops",arm_failure:"Set {entity} to {state} on failure",arming:"Set {entity} to {state} when leaving",pending:"Set {entity} to {state} when arriving"}}}}}}},We={common:Ge,components:Fe,title:Ke,panels:Ze},Qe=Object.freeze({__proto__:null,common:Ge,components:Fe,default:We,panels:Ze,title:Ke}),Ye={modes_short:{armed_away:"Pryč",armed_home:"Doma",armed_night:"Noc",armed_custom_bypass:"Vlastní",armed_vacation:"Dovolená"},enabled:"Povoleno",disabled:"Zakázáno"},Xe={time_picker:{seconds:"sekundy",minutes:"minuty"},editor:{ui_mode:"Do UI",yaml_mode:"Do YAML",edit_in_yaml:"Upravit v YAML"},table:{filter:{label:"Filtrovat položky",item:"Filtrovat podle {name}",hidden_items:"{number} {number, plural,\n  one {položka je}\n  other {položky jsou}\n} skryté"}}},Je="Alarm panel",ea={general:{title:"Obecné",cards:{general:{description:"Tento panel definuje obecné nastavení alarmu.",fields:{disarm_after_trigger:{heading:"Deaktivovat alarm po spuštění",description:"Po vypršení času spuštěného alarmu, deatkivovat alarm místo návratu do zajištěného stavu."},ignore_blocking_sensors_after_trigger:{heading:"Ignorovat blokující senzory při opětovném zapnutí",description:"Návrat do zapnutého stavu bez kontroly senzorů, které by mohly být stále aktivní."},enable_mqtt:{heading:"Povolit MQTT",description:"Povolení kontroly alarmu přes MQTT."},enable_master:{heading:"Povolit centrální alarm",description:"Vytvoří entitu pro kontrolu alarmu pro všechny zóny."}},actions:{setup_mqtt:"Nastavení MQTT",setup_master:"Nastavení centrálního alarmu"}},modes:{title:"Režimy",description:"Tento panel slouží k nastavení režimů alarmu.",modes:{armed_away:"Zajištěno Pryč se používá v případě, že nikdo není doma. Veškeré dveře a okna jsou hlídaná proti otevření a pohybové senzory kontrolují uvnitř",armed_home:"Zajištěno Doma se používá v případě, že se někdo v domě pohybuje. Veškeré dveře a okna jsou hlídaná proti otevření, ale pohybové senzory hlídané nejsou.",armed_night:"Zajištěno Noc se používá v případe, že chceme zajistit při spánku. Můžete vybrat které dveře a pohybové senzory spustí alarm a které ne. (například v přízemí domu)",armed_vacation:"Zajištěno Dovolená se používá jako rošíření Zajištěno Pryč, pro nastavení různého chování alarmu. Například delší doba sirény, odeslání notifikace ...",armed_custom_bypass:"Speciální režim pro kompletní kontrolu nad nastavením alarmu."},number_sensors_active:"{number} {number, plural,\n  one {senzor}\n  other {senzorů}\n} aktivní",fields:{status:{heading:"Stav",description:"Určuje, zda v tomto režimu je možné alarm zajistit."},exit_delay:{heading:"Čekání na odchod",description:"V případě zajištění alarmu, po tuto dobu nebudou vyhodnoceny změny seznorů (například otevření hlavních dveří)"},entry_delay:{heading:"Čekání při příchodu",description:"Zpoždění spuštění alarmu pro možnost zadání kódu při příchodu domů."},trigger_time:{heading:"Délka spuštění alarmu",description:"Doba po kterou alarm zůstane ve spuštěném stavu."}}},mqtt:{title:"Nastavení MQTT",description:"Tento panel slouží pro nastavení MQTT komunikace.",fields:{state_topic:{heading:"State topic",description:"Topic on which state updates are published"},event_topic:{heading:"Event topic",description:"Topic on which alarm events are published"},command_topic:{heading:"Command topic",description:"Topic which Alarmo listens to for arm/disarm commands."},require_code:{heading:"Require code",description:"Require the code to be sent with the command."},state_payload:{heading:"Configure payload per state",item:"Define a payload for state ''{state}''"},command_payload:{heading:"Configure payload per command",item:"Define a payload for command ''{command}''"}}},areas:{title:"Zóny",description:"Zóny mohou být použity pro rozdělení alarmu do více oblastí.",no_items:"Zatím nejsou definované žádné zóny.",table:{remarks:"Poznámka",summary:"Tato zóna obsahuje {summary_sensors} a {summary_automations}.",summary_sensors:"{number} {number, plural,\n  one {senzor}\n  other {senzorů}\n}",summary_automations:"{number} {number, plural,\n  one {automatizace}\n  other {automatiací}\n}"},actions:{add:"Přidat"}}},dialogs:{create_area:{title:"Nové zóna",fields:{copy_from:"Zkopírovat nastavení z"}},edit_area:{title:"Úprava zóny ''{area}''",name_warning:"Poznámka: změna jména zárověň změní i ID entity"},remove_area:{title:"Odebrat zónu?",description:"Jste si jistí? Tato zóna obsahuje {sensors} senzory a {automations} automatizace, které budou odstraněny také."},edit_master:{title:"Centrální nastavení"},disable_master:{title:"Zakázat centrální ovládání?",description:"Jste si jistí?  Tato zóna obsahuje {sensors} senzory a {automations} automatizace, které budou odstraněny také."}}},sensors:{title:"Senzory",cards:{sensors:{description:"Aktuálně nastavené senzory. Pro změnu klikněte na položku.",table:{no_items:"Žádné senzory k zobrazení.",no_area_warning:"Senzor není přiřazen k žádné zóně",arm_modes:"Režimy alarmu",always_on:"(Vždy)"}},add_sensors:{title:"Přidat Senzor",description:"Přidat další senzory. Ujistěte se, že vaše senzory jsou správně pojmenovány.",no_items:"Nejsou žádné dostupné HA entity, které mohou být nastaveny pro alarm. Přidejte prosím pouze entity typu binary_sensor.",table:{type:"Zjištěný typ"},actions:{add_to_alarm:"Přidat do alarmu",filter_supported:"Skrýt položky neznámého typu"}},editor:{title:"Upravit Senzor",description:"Nastavení senzoru entity ''{entity}''.",fields:{entity:{heading:"Entita",description:"Entidad asociada a este sensor"},area:{heading:"Zóna",description:"Vyberte zónu do které má senzor patřit."},group:{heading:"Skupina",description:"Seskupit senzory pro kombinované spuštění alarmu."},device_type:{heading:"Typ zařízení",description:"Vyberte typ zařízení pro automatické předvyplnění parametrů.",choose:{door:{name:"Dveře",description:"Dveře, brána nebo jiný prostředek pro vstup/opuštění domu."},window:{name:"Okno",description:"Okno nebo balkonové dveře, které neslouží pro vstup do domu."},motion:{name:"Pohyb",description:"Pohybový senzor nebo podobné zařízeni pro zjištění přítomnosti osob."},tamper:{name:"Manipulace",description:"Detektor manipulace se senzorem, senzor rozbitého okna, atd."},environmental:{name:"Prostředí",description:"Senzor kouře/plynu, detektor úniku vody, atd. (neslouží k ochraně před zloději)."},other:{name:"Obecné"}}},always_on:{heading:"Vždy zapnuto",description:"Senzor vždy spustí alarm."},modes:{heading:"Povolené režimy",description:"Režimy alarmu, pro které se má senzor vyhodnocovat."},arm_on_close:{heading:"Zajistit po zavření",description:"Po deaktivaci tohoto senzoru, přeskočit čekání na odchod."},use_exit_delay:{heading:"Použít při čekání na odchod",description:"Senzor může být aktivní když začne čekání na odchod."},use_entry_delay:{heading:"Použíy čekání na vstup",description:"Aktivace senzoru spustí alarm až uplyne doba čekání na vstup."},entry_delay:{heading:"Zpoždění při příjezdu",description:"Přepsat vstupní zpoždění (nakonfigurované pro režim zapnutí) zpožděním specifickým pro daný senzor."},delay_on:{heading:"Delay on",description:"Sensor must remain active for this duration before triggering. Resets if sensor deactivates."},allow_open:{heading:"Povolit aktivní senzor po zajištění",description:"Pokud je senzor stále aktivní i po čekání na odchod, nezpůsobí chybu zajištění."},auto_bypass:{heading:"Automaticky vyřadit senzor",description:"Pokud je senzor v době zajištění aktivní, bude automaticky vyřazen z alarmu.",modes:"Režimy, ve kterých může být senzor automaticky vyřazen"},trigger_unavailable:{heading:"Spustit alarm při nedostupnosti",description:"Pokud stav senzoru není dostupný, spustí alarm."}},actions:{toggle_advanced:"Rozšířené nastavení",remove:"Odebrat",setup_groups:"Nastavit skupiny"},errors:{description:"Prosím opravte následující chyby:",no_area:"Není vybrána žádná zóna",no_modes:"Není vybrán žádný režim, ve kterém má být seznor aktivní",no_auto_bypass_modes:"Není vybrán žádný režim, ve kterém má být senzor automaticky vyřazen"}}},dialogs:{manage_groups:{title:"Spravovat skupiny senzorů",description:"Ve skupině senzorů musí byt aktivováno více senzorů v určitém časovém úseku pro spuštění alarmu.",no_items:"Nejsou žádné skupiny",actions:{new_group:"Nová skupina"}},create_group:{title:"Nová skupina senzorů",fields:{name:{heading:"Název",description:"Název skupiny senzorů"},timeout:{heading:"Časový úsek",description:"Časový úsek ve kterém musí být aktivovány senzory aby byl alarm spuštěn."},event_count:{heading:"Počet",description:"Množství různých senzorů, které je třeba aktivovat ke spuštění poplachu."},sensors:{heading:"Senzory",description:"Vyberte senzory, které mají být v této skupině."}},errors:{invalid_name:"Neplatné jméno.",insufficient_sensors:"Musí být vybrány alespoň 2 senzory."}},edit_group:{title:"Upravit skupinu senzorů ''{name}''"}}},codes:{title:"Kódy",cards:{codes:{description:"Změnit nastavení kódu.",fields:{code_arm_required:{heading:"Použít kód k zajištění",description:"Vyžadovat kód při zajištění alarmu"},code_disarm_required:{heading:"Použít kód k deaktivaci alarmu",description:"Vyžadovat kód pro deaktivaci alarmu"},code_mode_change_required:{heading:"Vyžadovat kód pro přepínání režimu",description:"Pro změnu aktivního režimu aktivace je nutné zadat platný kód."},code_format:{heading:"Formát kódu",description:"Nastaví typ klávesnice pro kartu alarmu v Lovelace.",code_format_number:"Pin",code_format_text:"Heslo"}}},user_management:{title:"Správa uživatelů",description:"Každý uživatel má svůj vlastní kód pro zajištění/deaktivaci alarmu.",no_items:"Neexistují žádní uživatelé",actions:{new_user:"Nový uživatel"}},new_user:{title:"Vytvořit nového uživatele",description:"Uživatelé mohou být vytvořeni pro práci s alarmem.",fields:{name:{heading:"Jméno",description:"Jméno uživatele."},code:{heading:"Kód",description:"Kód uživatele."},confirm_code:{heading:"Ověření kódu",description:"Zopakujte kód."},can_arm:{heading:"Povolit kód pro zajištění",description:"Zadání tohoto kódu zajistí alarm"},can_disarm:{heading:"Povolit kód pro deaktivaci",description:"Zadání tohoto kódu deaktivuje alarm"},is_override_code:{heading:"Je to override kód",description:"Zadání tohoto kódu zajistí alarm i přes otevřené senzory"},area_limit:{heading:"Povolené zóny",description:"Omezení uživatele ovládat pouze vybrané zóny alarmu"}},errors:{no_name:"Není zadáno jméno.",no_code:"Kód by měl mít minimálně 4 znaky.",code_mismatch:"Kódy se neshodují."}},edit_user:{title:"Upravit uživatele",description:"ZMěnit nastavení uživatele ''{name}''.",fields:{old_code:{heading:"Aktuální kód",description:"Aktuální kód, nechte prázdné pokud nechcete měnit."}}}}},actions:{title:"Akce",cards:{notifications:{title:"Notifikace",description:"Tento panel slouží k nastavení notifikací, které mají být odeslány v případě určitých událostí alarmu.",table:{no_items:"Nejsou žádné vytvořené notifikace.",no_area_warning:"Akce není přiřazena k žádné zóně."},actions:{new_notification:"Nová notifikace"}},actions:{description:"Tento panel slouží k nastavení změny zařízení v případě změny stavu alarmu.",table:{no_items:"Nejsou žádné vytvořené akce."},actions:{new_action:"Nová akce"}},new_notification:{title:"Nastavení notifikací",description:"Odeslání notifikace při zajištění/deaktivaci alarmu, při spuštění alarmu, atd.",trigger:"Podmínka",action:"Akce",options:"Možnosti",fields:{event:{heading:"Událost",description:"Kdy by měla být notifikace odeslána",choose:{armed:{name:"Alarm je zajištěný",description:"Zajištění alarmu proběhlo úspěšně"},disarmed:{name:"Alarm je deaktivovaný",description:"Deaktivace alarmu proběhla úspěšně"},triggered:{name:"Alarm je spuštěný",description:"Byl spustěný alarm"},untriggered:{name:"Spuštěný alarm skončil",description:"Skončilo spustění alarmu (například vypršením nastavené doby nebo deaktivací)"},arm_failure:{name:"Zajištění se nepodařilo",description:"Zajištění alarmu se nepodařilo díky jendomu nebo více aktivním senzorům"},arming:{name:"Čas na odchod začal",description:"Začal odpočet času pro odchod."},pending:{name:"Čas na příchod",description:"Začal odpočet času na příchod."}}},mode:{heading:"Režim",description:"Omezit notifikaci na specifický režim alarmu (nepovinné)"},title:{heading:"Nadpis",description:"Nadpis notifikace"},message:{heading:"Zpráva",description:"Obsah zprávy v notifikaci",insert_wildcard:"Vložit proměnnou",placeholders:{armed:"Alarm je nastaven na {{arm_mode}}",disarmed:"Alarm je deaktovovaný",triggered:"Alarm je spuštěný! Příčina: {{open_sensors}}.",untriggered:"Alarm byl ukončen.",arm_failure:"Alarm nemohl být zajištěný v tuto chvíli, kvůli: {{open_sensors}}.",arming:"Probíhá zajištění alarmu, můžete opustit dům.",pending:"Alarm bude brzy spuštěný, rychle ho deaktivujte!"}},open_sensors_format:{heading:"Formát pro open_sensors proměnnou",description:"Vyberte, které informace o senzoru budou do zprávy přidány",options:{default:"Jména a stavy",short:"Pouze jména"}},arm_mode_format:{heading:"Překlad pro arm_mode proměnnou",description:"Vyberte ve kterém jazyce se má do zprávy přidat režim alarmu"},target:{heading:"Přijemce",description:"Na které zařízení má být notifikace odeslána"},media_player_entity:{heading:"Entita přehrávače médií",description:"Přehrávače médií pro přehrání zprávy."},name:{heading:"Jméno",description:"Popis této notifikace",placeholders:{armed:"Upozornit {target} při zajištění",disarmed:"Upozornit {target} při deaktivaci",triggered:"Upozornit {target} při spuštění",untriggered:"Upozornit {target} když se alarm ukončí",arm_failure:"Upozornit {target} při chybě v zajištění",arming:"Upozornit {target} při odchodu",pending:"Upozornit {target} při příchodu"}},delete:{heading:"Odstranit automatizaci",description:"Trvale odstranit tuto automatizaci"}},actions:{test:"Vyzkoušet"}},new_action:{title:"Nastavení akce",description:"Rozsvítit světla, spustit sirénu například při spuštění alarmu.",fields:{event:{heading:"Událost",description:"Kdy by měla být akce provedena"},area:{heading:"Zóna",description:"Pro kterou zónu se má akce provést."},mode:{heading:"Režim",description:"Omezit akci na specifický režim alarmu (nepovinné)"},entity:{heading:"Entita",description:"Na které entitě má být akce provedena"},action:{heading:"Akce",description:"Akce, která má být provedena na entitě",no_common_actions:"Pro vybrané entity může být akce nastavena pouze v YAML."},name:{heading:"Název",description:"Popis této akce",placeholders:{armed:"Nastav {entity} na {state} při zajištění",disarmed:"Nastav {entity} na {state} při deaktivaci",triggered:"Nastav {entity} na {state} při spuštění",untriggered:"Nastav {entity} na {state} když se alarm ukončí",arm_failure:"Nastav {entity} na {state} při chybě v zajištění",arming:"Nastav {entity} na {state} při odchod",pending:"Nastav {entity} na {state} při příchodu"}}}}}}},aa={common:Ye,components:Xe,title:Je,panels:ea},ta=Object.freeze({__proto__:null,common:Ye,components:Xe,default:aa,panels:ea,title:Je}),ia={modes_short:{armed_away:"Ude",armed_home:"Hjemme",armed_night:"Nat",armed_custom_bypass:"Tilpasset",armed_vacation:"Ferie"},enabled:"Aktiveret",disabled:"deaktiveret"},sa={time_picker:{seconds:"sekunder",minutes:"minutter"},editor:{ui_mode:"Til UI",yaml_mode:"Til YAML",edit_in_yaml:"Ret i YAML"},table:{filter:{label:"Filtrer genstande",item:"Filtrer efter {name}",hidden_items:"{number} {number, plural,\n one {enhed er}\n  other {enheder er}\n} skjult"}}},na="Alarm panel",ra={general:{title:"Generelt",cards:{general:{description:"Dette panel definerer nogle globale indstillinger for alarmen.",fields:{disarm_after_trigger:{heading:"Frakobling efter alarm",description:"Efter udløsningstid er udløbet, deaktiver alarmen i stedet for at vende tilbage til aktiveret tilstand."},ignore_blocking_sensors_after_trigger:{heading:"Ignorer blokeringssensorer ved genaktivering",description:"Gå tilbage til aktiveret tilstand uden at kontrollere for sensorer, der stadig kan være aktive."},enable_mqtt:{heading:"Aktiver MQTT",description:"Tillad at alarmpanelet blive styret igennem MQTT."},enable_master:{heading:"Aktiver alarmmaster",description:"Opretter en enhed til at kontrollere alle områder samtidigt."}},actions:{setup_mqtt:"MQTT indstillinger",setup_master:"Master indstillinger"}},modes:{title:"Tilstande",description:"Dette panel kan bruges til at indstille alarmens tilkoblingstilstande.",modes:{armed_away:"Tilkobling ude bliver brugt når alle mennesker forlader huset. Alle døre og vinduer der giver adgang til huset vil blive overvåget, samt bevægelsessensorer inde i huset.",armed_home:"Tilkobling hjemme (også kendt som tilkoblet ophold), bliver brugt når alarmen aktiveret når der er mennesker i huset. Alle døre og vinduer der giver adgang til huset vil være overvåget, men ikke bevægelsessensorer inde i huset.",armed_night:"Tilkobling nat vil blive brugt når du aktiveret alarmen før du går i seng. Alle døre og vinduer der giver adgang til huset vil være overvåget og udvalgte bevægelsessensorer i huset.",armed_vacation:"Tilkobling ferie kan bruges som en forlængelse af tilkobet udetilstand i tilfælde af længerevarende fravær. Forsinkelsestider og udløsningstider kan tilpasses (efter ønske) til at være lang tid hjemmefra.",armed_custom_bypass:"En ekstra tilstand til at definere din egen sikkerhedsperimeter."},number_sensors_active:"{number} {number, plural,\n  one {sensor}\n  other {sensorer}\n} aktive",fields:{status:{heading:"Status",description:"Styrer om alarmen kan aktiveres i denne tilstand."},exit_delay:{heading:"Udgangstid",description:"Når alarmen aktiveres, vil sensorerne ikke udløse alarmen inden for denne tidsperiode."},entry_delay:{heading:"Indgangstid",description:"Forsinkelsestid indtil alarmen udløses, efter at en af sensorerne er aktiveret."},trigger_time:{heading:"Sirenetid",description:"Tid hvor sirenen er aktiv efter udløsning."}}},mqtt:{title:"MQTT indstillinger",description:"Dette panel kan bruges til indstilling af MQTT-grænsefladen.",fields:{state_topic:{heading:"Status topic",description:"Topic hvor status sendes til."},event_topic:{heading:"Event topic",description:"Topic hvor alarm events sendes til."},command_topic:{heading:"Kommando topic",description:"Topic som alarmo lytter efter tilkobling/frakobling kommandoer."},require_code:{heading:"Kræv kode",description:"Kræv at koden bliver sendt med kommandoen."},state_payload:{heading:"Indstil last pr tilstand",item:"Definerer en last for tilstanden ''{state}''"},command_payload:{heading:"Indstil last pr kommando",item:"Definerer en last for kommando ''{command}''"}}},areas:{title:"Områder",description:"Områder kan bruges til at opdele dit alarmsystem i flere rum.",no_items:"Der er ikke defineret områder endnu.",table:{remarks:"Kommentarer",summary:"Dette område indeholder {summary_sensors} og {summary_automations}.",summary_sensors:"{number} {number, plural,\n  one {sensor}\n  other {sensorer}\n}",summary_automations:"{number} {number, plural,\n  one {automation}\n  other {automationer}\n}"},actions:{add:"Tilføj"}}},dialogs:{create_area:{title:"Nyt område",fields:{copy_from:"Kopier indstillinger fra"}},edit_area:{title:"Redigerer område ''{area}''",name_warning:"Note: ændring af navnet ændrer også enheds id"},remove_area:{title:"Fjern område?",description:"Er du sikker på at du ønsker at fjerne området? Dette område indeholder {sensors} sensorer og {automations} automationer, hvilket også vil blive fjernet."},edit_master:{title:"Master indstillinger"},disable_master:{title:"Deaktiver master?",description:"Er du sikker på du ønsker at fjerne alarm master? Dette område indeholder {automations} automationer, hvilket vil blive fjernet."}}},sensors:{title:"Sensorer",cards:{sensors:{description:"Aktuelt konfigurerede sensorer. Klik på et element for at foretage ændringer.",table:{no_items:"Der er ingen sensorer der kan vises her.",no_area_warning:"Sensoren er ikke tildelt noget område.",arm_modes:"Tilkoblings tilstande",always_on:"(Altid)"}},add_sensors:{title:"Tilføj Sensorer",description:"Tilføj flere sensorer. Sørg for din sensor har en passende navn, så du senere kan identificere dem.",no_items:"Der er ingen tilgængelige HA-enheder, der kan konfigureres til alarmen. Sørg for at inkludere enheder af typen binary_sensor.",table:{type:"Registreret type"},actions:{add_to_alarm:"Tilføj til alarm",filter_supported:"Gem enheder af ukendt type"}},editor:{title:"Rediger Sensor",description:"Konfigurer sensor indstillinger for ''{entity}''.",fields:{entity:{heading:"Entitet",description:"Entitet tilknyttet denne sensor"},area:{heading:"Område",description:"Vælg det område som indeholder denne sensor."},group:{heading:"Gruppe",description:"Gruppe med andre sensorer for kombineret udløsning."},device_type:{heading:"enheds type",description:"Vælg enheds typen for automatisk at tilføje de korrekte indstillinger.",choose:{door:{name:"Dør",description:"En dør, åbning eller anden indgang der bruges til at komme ind/ud af huset."},window:{name:"Vindue",description:"Et vindue, eller en dør som ikke bruges til at komme ind/ud af huset (f.eks. en balkon/altan)."},motion:{name:"Bevægelsessensor",description:"Tilstedeværelses sensorer eller lignende enheder som har en forsinkelse imellem aktiveringer."},tamper:{name:"Tamper",description:"Detektor for fjernelse af sensordæksel, glasbrudssensor mv."},environmental:{name:"Miljømæssige",description:"Røg-/gassensor, lækagedetektor osv. (ikke relateret til tyverisikring)."},other:{name:"Generisk"}}},always_on:{heading:"Altid til",description:"Sensor skal altid udløse alarmen."},modes:{heading:"Aktiveret tilstande",description:"Alarmtilstande hvor denne sensor er aktiv."},arm_on_close:{heading:"Tilkoble efter lukning",description:"Efter deaktivering af denne sensor, springes den resterende udgangstid automatisk over."},use_exit_delay:{heading:"Brug udgangstid",description:"Sensorer må være aktiv når udgangstid starter."},use_entry_delay:{heading:"Brug indgangstid",description:"Sensor aktivering udløser alarmen efter indgangstiden i stedet for med det samme."},entry_delay:{heading:"Indgangstid",description:"Tilsidesæt forsinkelsen (som konfigureret for aktiveringstilstand) med en specifik værdi."},delay_on:{heading:"Delay on",description:"Sensor must remain active for this duration before triggering. Resets if sensor deactivates."},allow_open:{heading:"Tillad åbning efter tilkobling",description:"Oprindelige tilstand på sensoren ignoreres ved tilkobling."},auto_bypass:{heading:"Omgå automatisk",description:"Udeluk denne sensor fra alarmen, hvis den er åben under aktivering.",modes:"Tilstande hvor sensoren kan omgås"},trigger_unavailable:{heading:"Udløs når den ikke er tilgængelig",description:"Når sensortilstanden bliver 'utilgængelig', vil dette aktivere sensoren."}},actions:{toggle_advanced:"Avancerede indstillinger",remove:"Fjern",setup_groups:"Opsæt grupper"},errors:{description:"Ret venligst følgende fejl:",no_area:"Intet område er valgt",no_modes:"Der er ikke valgt tilstande, som sensoren skal være aktiv for",no_auto_bypass_modes:"Ingen tilstande er valgt for sensoren som automatisk kan omgås"}}},dialogs:{manage_groups:{title:"Administrer sensorgrupper",description:"I en sensorgruppe skal flere sensorer aktiveres inden for et tidsrum, før alarmen udløses.",no_items:"Ingen gruppe endnu",actions:{new_group:"Ny gruppe"}},create_group:{title:"Ny sensorgruppe",fields:{name:{heading:"Navn",description:"Sensorgruppe navn"},timeout:{heading:"Tiden er gået",description:"Tidsperioden i hvilken på hinanden følgende sensoraktiveringer udløser alarmen."},event_count:{heading:"Tælle",description:"Antal forskellige sensorer, der skal aktiveres for at udløse alarmen."},sensors:{heading:"Sensorer",description:"Vælg de sensorer, som denne gruppe indeholder."}},errors:{invalid_name:"Ugyldigt navn angivet.",insufficient_sensors:"Der skal vælges mindst 2 sensorer."}},edit_group:{title:"Rediger sensorgruppe ''{name}''"}}},codes:{title:"Koder",cards:{codes:{description:"Skift indstillinger for koden.",fields:{code_arm_required:{heading:"Brug kode ved tilkobling",description:"Kræv kode for at tilkoble alarmen"},code_disarm_required:{heading:"Brug kode ved frakobling",description:"Kræv kode for at frakoble alarmen"},code_mode_change_required:{heading:"Kræv kode for at skifte tilstand",description:"En gyldig kode skal angives for at ændre aktiveringstilstanden."},code_format:{heading:"Kode format",description:"Indstil input typen for lovelace alarm kortet.",code_format_number:"Pinkode",code_format_text:"Kodeord"}}},user_management:{title:"Brugeradministration",description:"Hver bruger har sin egen kode til at til/fra-koble alarmen.",no_items:"Der er ingen brugere endnu",actions:{new_user:"Ny bruger"}},new_user:{title:"Opret ny bruger",description:"Brugere kan oprettes for at give adgang til at styre alarmen.",fields:{name:{heading:"Navn",description:"Brugeren navn."},code:{heading:"Kode",description:"Kode til denne bruger."},confirm_code:{heading:"Bekræft kode",description:"Gentag koden."},can_arm:{heading:"Tillad at bruge til tilkobling",description:"Indtastning af koden tilkobler alarmen"},can_disarm:{heading:"Tillad kode for frakobling",description:"Indtastning af koden frakobler alarmen"},is_override_code:{heading:"Overstyringskode",description:"Indtastning af denne kode vil tilkoble alarmen uanset tilstande"},area_limit:{heading:"Begrænset område",description:"Begræns brugeren til kun at styre det valgte område"}},errors:{no_name:"Ingen navn givet.",no_code:"Koden skal være på mindst 4 karakterer/numre.",code_mismatch:"Koderne er ikke ens."}},edit_user:{title:"Rediger bruger",description:"Ændre indstillinger for brugeren ''{name}''.",fields:{old_code:{heading:"Nuværende kode",description:"Nuværende kode, lad være tomt hvis uændret."}}}}},actions:{title:"Handlinger",cards:{notifications:{title:"Meddelelser",description:"Ved hjælp af dette panel kan du administrere meddelelser, der skal sendes når en bestemt alarmhændelse opstår.",table:{no_items:"Der er ingen meddelelser oprettet endnu.",no_area_warning:"Handlingen er ikke tildelt noget område."},actions:{new_notification:"Ny meddelelse"}},actions:{description:"Dette panel kan bruges til at ændre en enhed, når alarmtilstanden ændres.",table:{no_items:"Der er ingen handlinger oprettet endnu."},actions:{new_action:"Ny handling"}},new_notification:{title:"Konfigurer meddelelse",description:"Modtag en besked ved til-/frakobling af alarmen, ved aktivering osv.",trigger:"Betingelse",action:"Opgave",options:"Valgmuligheder",fields:{event:{heading:"Event",description:"Hvornår skal meddelelsen sendes",choose:{armed:{name:"Alarm aktiveret",description:"Alarmen er aktiveret med succes"},disarmed:{name:"Alarm frakoblet",description:"Alarmen er frakoblet"},triggered:{name:"Alarm udløst",description:"Alarmen er blevet udløst"},untriggered:{name:"Alarm ikke længere udløst",description:"Udløst tilstanden på alarmen er slut"},arm_failure:{name:"Kunne ikke tilkoble",description:"Alarmen kunne ikke tilkobles pga en eller flere åbne sensorer"},arming:{name:"Udgangstid startet",description:"Udgangstiden tæller ned, klar til at forlade huset."},pending:{name:"Indgangstid startet",description:"Indgangstiden tæller ned, alarmen udløses snart."}}},mode:{heading:"Tilstand",description:"Begræns handlingen til specifikke til/fra-koblings tilstande (valgfrit)"},title:{heading:"Titel",description:"Titel for en meddelelse"},message:{heading:"Meddelelse",description:"Indhold på meddelelse",insert_wildcard:"Indsæt wildcard",placeholders:{armed:"Alarmen er nu {{arm_mode}}",disarmed:"Alarmen er nu frakoblet",triggered:"Alarmen er udløst! Årsag: {{open_sensors}}.",untriggered:"Alarmen er ikke længere udløst.",arm_failure:"Alarmen kan ikke tilkobles lige nu pga: {{open_sensors}}.",arming:"Alarmen til blive tilkoblet snart, venligst forlad huset.",pending:"Alarmen udløses snart, vær hurtig til at frakoble!"}},open_sensors_format:{heading:"Format for open_sensors wildcard",description:"Vælg hvilken sensorinformation der skal indsættes i meddelelsen",options:{default:"Navne og tilstande",short:"Kun navne"}},arm_mode_format:{heading:"Oversættelse for arm_mode wildcard",description:"Vælg på hvilket sprog tilkoblingstilstanden indsættes i beskeden"},target:{heading:"Target",description:"Enhed meddelelsen sendes til"},media_player_entity:{heading:"Medieafspillerenhed",description:"Medieafspiller til at afspille beskeden på"},name:{heading:"Navn",description:"Beskrivelse af denne meddelelse",placeholders:{armed:"Underret {target} ved tilkobling",disarmed:"Underret {target} ved frakobling",triggered:"Underret {target} når udløst",untriggered:"Underret {target} når udløst tilstant stoppes",arm_failure:"Underret {target} ved fejl",arming:"Underret {target} når tilkobling er i gang",pending:"Underret {target} når frakobling er i gang"}},delete:{heading:"Slet automatisering",description:"Fjern automatiseringen permanent"}},actions:{test:"Prøv det"}},new_action:{title:"Konfigurer handling",description:"Skift lys eller anden enhed (såsom sirener) ved til-/frakobling af alarmen, ved aktivering osv.",fields:{event:{heading:"Event",description:"Hvornår skal handlingen udføres"},area:{heading:"Område",description:"Område som hændelsen gælder for."},mode:{heading:"Tilstand",description:"Begræns handlingen til specifikke tilkonlingstilstande (valgfrit)"},entity:{heading:"Enhed",description:"Enhed handlingen udføres på"},action:{heading:"Handling",description:"Handling som skal udføres på enhed",no_common_actions:"Handlinger kan kun tildeles i YAML-tilstand for de valgte enheder."},name:{heading:"Navn",description:"Beskrivelse for denne handling",placeholders:{armed:"Sæt {entity} til {state} ved tilkobling",disarmed:"Sæt {entity} til {state} ved frakobling",triggered:"Sæt {entity} til {state} når alarm udløses",untriggered:"Sæt {entity} til {state} når udløst alarm stopper",arm_failure:"Sæt {entity} til {state} ved fejl",arming:"Sæt {entity} til {state} når tilkobling er i gang",pending:"Sæt {entity} til {state} når frakobling er i gang"}}}}}}},oa={common:ia,components:sa,title:na,panels:ra},da=Object.freeze({__proto__:null,common:ia,components:sa,default:oa,panels:ra,title:na}),la={modes_short:{armed_away:"Abwesend",armed_home:"Zuhause",armed_night:"Nacht",armed_custom_bypass:"Benutzerdefiniert",armed_vacation:"Urlaub"},enabled:"Aktiviert",disabled:"Deaktiviert"},ca={time_picker:{seconds:"Sekunden",minutes:"Minuten"},editor:{ui_mode:"Zu UI",yaml_mode:"Zu YAML",edit_in_yaml:"In YAML bearbeiten"},table:{filter:{label:"Elemente filtern",item:"Filtern nach {name}",hidden_items:"{number} {number, plural,\n  one {item is}\n other {items are}\n} versteckt"}}},ha="Alarm Panel",ma={general:{title:"Allgemein",cards:{general:{description:"Dieses Panel legt globale Einstellungen für den Alarm fest.",fields:{disarm_after_trigger:{heading:"Entschärfen nach Auslösung",description:"Nach Ablauf der Auslösezeit wird der Alarm entschärft, anstatt in den scharfen Zustand zurückzukehren."},ignore_blocking_sensors_after_trigger:{heading:"Blockierende Sensoren beim erneuten Scharfschalten ignorieren",description:"Kehren Sie in den scharfgeschalteten Zustand zurück, ohne zu prüfen, ob die Sensoren noch aktiv sind."},enable_mqtt:{heading:"MQTT aktivieren",description:"Erlaubt die Steuerung der Alarmzentrale über MQTT."},enable_master:{heading:"Alarm-Master aktivieren",description:"Erzeugt eine Entität zur gleichzeitigen Kontrolle aller Bereiche."}},actions:{setup_mqtt:"MQTT Konfiguration",setup_master:"Master Konfiguration"}},modes:{title:"Modi",description:"Mit diesem Panel können die Scharfschaltmodi des Alarms eingestellt werden.",modes:{armed_away:"Abwesend wird verwendet, wenn alle Personen das Haus verlassen haben. Alle Türen und Fenster, die den Zugang zum Haus ermöglichen, werden bewacht, ebenso wie die Bewegungsmelder im Haus.",armed_home:"Zuhause wird verwendet, wenn der Alarm ausgelöst wird, während sich Personen im Haus befinden. Alle Türen und Fenster, die den Zugang zum Haus ermöglichen, werden bewacht, aber nicht die Bewegungsmelder im Haus.",armed_night:"Nacht wird verwendet, wenn der Alarm vor dem Schlafengehen eingestellt wird. Alle Türen und Fenster, die den Zugang zum Haus ermöglichen, werden überwacht, und ausgewählte Bewegungssensoren (im Erdgeschoss) im Haus.",armed_vacation:"Urlaub kann als Erweiterung von Abwesend bei längerer Abwesenheit verwendet werden. Die Verzögerungszeiten und Auslösereaktionen können (wie gewünscht) an die Abwesenheit angepasst werden.",armed_custom_bypass:"Individuell: ein zusätzlicher Modus, um Ihren eigenen Sicherheitsbereich zu definieren."},number_sensors_active:"{number} {number, plural,\n one {Sensor}\n other {Sensoren}\n} aktiv",fields:{status:{heading:"Status",description:"Steuert, ob der Alarm in diesem Modus aktiviert werden kann."},exit_delay:{heading:"Aktivierungsverzögerung",description:"Beim Scharfschalten des Alarms lösen die Sensoren innerhalb dieser Zeitspanne noch nicht den Alarm aus."},entry_delay:{heading:"Auslöseverzögerung",description:"Verzögerungszeit bis zur Auslösung des Alarms, nachdem einer der Sensoren aktiviert wurde."},trigger_time:{heading:"Auslösezeit",description:"Zeit, in der der Alarm nach der Aktivierung im ausgelösten Zustand bleibt."}}},mqtt:{title:"MQTT Konfiguration",description:"Dieses Panel kann für die Konfiguration der MQTT-Schnittstelle verwendet werden.",fields:{state_topic:{heading:"Status-Topic",description:"Topic, unter dem Statusaktualisierungen veröffentlicht werden"},event_topic:{heading:"Ereignis-Topic",description:"Topic, unter dem Alarmereignisse veröffentlicht werden"},command_topic:{heading:"Kommando-Topic",description:"Topic, auf das Alarmo bei Scharf-/Unscharfschaltbefehlen hört"},require_code:{heading:"Code notwendig",description:"Code muss mit dem Befehl gesendet werden"},state_payload:{heading:"Konfiguriere Payload pro Zustand",item:"Definiere Payload für den Zustand ''{state}''"},command_payload:{heading:"Konfiguriere Payload pro Kommando",item:"Definiere Payload für das Kommando ''{command}''"}}},areas:{title:"Bereiche",description:"Bereiche können verwendet werden, um Ihr Alarmsystem zu unterteilen.",no_items:"Es sind noch keine Bereiche definiert.",table:{remarks:"Bemerkungen",summary:"Dieser Bereich enthält {summary_sensors} und {summary_automations}.",summary_sensors:"{number} {number, plural,\n  one {Sensor}\n  other {Sensoren}\n}",summary_automations:"{number} {number, plural,\n  one {Aktion}\n  other {Aktionen}\n}"},actions:{add:"Hinzufügen"}}},dialogs:{create_area:{title:"Neuer Bereich",fields:{copy_from:"Einstellungen kopieren von"}},edit_area:{title:"Bereich  ''{area}'' bearbeiten",name_warning:"Hinweis: Das Ändern des Namens ändert die Entity-ID!"},remove_area:{title:"Bereich entfernen?",description:"Sind Sie sicher, dass Sie diesen Bereich entfernen möchten? Dieser Bereich enthält {sensors} Sensoren und {automations} Aktionen, die ebenfalls entfernt werden."},edit_master:{title:"Master-Konfiguration"},disable_master:{title:"Master deaktivieren?",description:"Sind Sie sicher, dass Sie den Alarmmaster entfernen möchten? Dieser Bereich enthält {automations} Aktionen, die ebenfalls entfernt werden."}}},sensors:{title:"Sensoren",cards:{sensors:{description:"Derzeit konfigurierte Sensoren. Klicken Sie auf ein Element, um Änderungen vorzunehmen.",table:{no_items:"Hier gibt es keine Sensoren, die angezeigt werden sollen.",no_area_warning:"Der Sensor ist keinem Bereich zugeordnet.",arm_modes:"Aktivierungsmodi",always_on:"(Immer)"}},add_sensors:{title:"Sensoren hinzufügen",description:"Fügen Sie weitere Sensoren hinzu. Achten Sie darauf, dass Ihre Sensoren einen passenden Namen haben, damit Sie sie identifizieren können.",no_items:"Es gibt keine verfügbaren HA-Entitäten, die für den Alarm konfiguriert werden können. Stellen Sie sicher, dass Sie Entitäten des Typs binary_sensor einschließen.",table:{type:"Erkannter Typ"},actions:{add_to_alarm:"Zum Alarm hinzufügen",filter_supported:"Elemente mit unbekanntem Typ ausblenden"}},editor:{title:"Sensor bearbeiten",description:"Konfigurieren der Sensoreinstellungen von ''{entity}''.",fields:{entity:{heading:"Entität",description:"Entität, die diesem Sensor zugeordnet ist"},area:{heading:"Bereich",description:"Wählen Sie einen Bereich, der diesen Sensor enthält."},group:{heading:"Gruppieren",description:"Mit anderen Sensoren gruppieren für kombinierte Auslösung."},device_type:{heading:"Gerätetyp",description:"Wählen Sie einen Gerätetyp, um die entsprechenden Einstellungen automatisch anzuwenden.",choose:{door:{name:"Tür",description:"Eine Tür, ein Tor oder ein anderer Eingang, die/das/der zum Betreten/Verlassen der Wohnung verwendet wird."},window:{name:"Fenster",description:"Ein Fenster oder eine Tür, das/die nicht zum Betreten des Hauses verwendet wird, z. B. ein Balkon."},motion:{name:"Bewegung",description:"Anwesenheitssensor oder ähnliches Gerät mit einer Verzögerung zwischen den Aktivierungen."},tamper:{name:"Sabotagekontakt",description:"Detektor für das Entfernen der Sensorabdeckung, Glasbruchsensor usw."},environmental:{name:"Umwelt",description:"Rauch-/Gassensor, Leckdetektor usw. (nicht im Zusammenhang mit Einbruchschutz)."},other:{name:"Allgemein"}}},always_on:{heading:"Immer aktiv",description:"Der Sensor soll immer den Alarm auslösen."},modes:{heading:"Aktivierte Modi",description:"Alarmmodi, in denen dieser Sensor aktiv ist."},arm_on_close:{heading:"Scharfschalten nach Schließen",description:"Nach der Deaktivierung dieses Sensors wird die verbleibende Ausgangsverzögerung automatisch übersprungen."},use_exit_delay:{heading:"Aktivierungsverzögerung verwenden",description:"Der Sensor darf aktiv sein, wenn die Aktivierungsverzögerung beginnt."},use_entry_delay:{heading:"Auslöseverzögerung verwenden",description:"Die Sensoraktivierung löst den Alarm nach der Auslöseverzögerung aus und nicht direkt."},entry_delay:{heading:"Auslöseverzögerung",description:"Ersetzt die Verzögerung (wie für den Scharfschaltmodus konfiguriert) durch einen spezifischer Wert."},delay_on:{heading:"Delay on",description:"Sensor must remain active for this duration before triggering. Resets if sensor deactivates."},allow_open:{heading:"Offen bei Scharfschaltung zulassen",description:"Der Zustand OFFEN während der Scharfschaltung wird ignoriert (eine nachfolgende Sensoraktivierung löst den Alarm aus)."},auto_bypass:{heading:"Automatische Umgehung",description:"Diesen Sensor vom Alarm ausschließen, wenn er während des Scharfschaltens offen ist.",modes:"Modi, in denen der Sensor umgangen werden kann"},trigger_unavailable:{heading:"Auslösen, wenn nicht verfügbar",description:"Wenn der Sensorstatus 'nicht verfügbar' wird, wird der Sensor aktiviert."}},actions:{toggle_advanced:"Erweiterte Einstellungen",remove:"Entfernen",setup_groups:"Gruppen einrichten"},errors:{description:"Bitte korrigieren Sie die folgenden Fehler:",no_area:"Es ist kein Bereich ausgewählt",no_modes:"Es sind keine Modi ausgewählt, für die der Sensor aktiv sein sollte",no_auto_bypass_modes:"Es sind keine Modi ausgewählt, für die der Sensor automatisch umgangen werden kann"}}},dialogs:{manage_groups:{title:"Sensorgruppen verwalten",description:"In einer Sensorgruppe müssen mehrere Sensoren innerhalb eines Zeitraums aktiviert werden, bevor der Alarm ausgelöst wird.",no_items:"Noch keine Gruppen",actions:{new_group:"Neue Gruppe"}},create_group:{title:"Neue Sensorgruppe",fields:{name:{heading:"Name",description:"Name der Sensorgruppe"},timeout:{heading:"Time-out",description:"Zeitspanne, in der aufeinanderfolgende Sensoraktivierungen den Alarm auslösen."},event_count:{heading:"Menge",description:"Anzahl verschiedener Sensoren, die aktiviert werden müssen, um den Alarm auszulösen."},sensors:{heading:"Sensoren",description:"Wählen Sie die Sensoren aus, die in dieser Gruppe enthalten sind."}},errors:{invalid_name:"Ungültiger Name angegeben.",insufficient_sensors:"Es müssen mindestens 2 Sensoren ausgewählt werden."}},edit_group:{title:"Sensorgruppe ''{name}'' bearbeiten"}}},codes:{title:"Codes",cards:{codes:{description:"Einstellungen für den Code ändern.",fields:{code_arm_required:{heading:"Scharfschalt-Code verwenden",description:"Scharfschaltung erfordert einen Code"},code_disarm_required:{heading:"Entschärfungscode verwenden",description:"Unscharfschaltung erfordert einen Code"},code_mode_change_required:{heading:"Code verwenden zum Umschalten des Modus",description:"Um den aktiven Scharfschaltmodus zu ändern, ist ein gültiger Code erforderlich."},code_format:{heading:"Code-Format",description:"Legt den Eingabetyp für die Lovelace-Alarmkarte fest.",code_format_number:"Pincode",code_format_text:"Passwort"}}},user_management:{title:"Benutzerverwaltung",description:"Jeder Benutzer hat seinen eigenen Code zum Scharf-/Unscharfschalten des Alarms.",no_items:"Es sind noch keine Benutzer vorhanden",actions:{new_user:"Neuer Benutzer"}},new_user:{title:"Neuen Benutzer anlegen",description:"Es können Benutzer angelegt werden, die Zugriff auf die Bedienung des Alarms haben.",fields:{name:{heading:"Name",description:"Name des Benutzers."},code:{heading:"Code",description:"Code für diesen Benutzer."},confirm_code:{heading:"Code wiederholen",description:"Geben Sie den Code erneut ein."},can_arm:{heading:"Code für Scharfschaltung zulassen",description:"Durch Eingabe dieses Codes wird der Alarm aktiviert"},can_disarm:{heading:"Code zur Entschärfung zulassen",description:"Durch Eingabe dieses Codes wird der Alarm deaktiviert"},is_override_code:{heading:"Ist Übersteuerungs-Code",description:"Die Eingabe dieses Codes schaltet den Alarm zwangsweise scharf"},area_limit:{heading:"Eingeschränkte Bereiche",description:"Beschränkung der Kontrolle des Benutzers auf die ausgewählten Bereiche"}},errors:{no_name:"Kein Name angegeben.",no_code:"Der Code sollte mindestens 4 Zeichen/Zahlen enthalten.",code_mismatch:"Die Codes stimmen nicht überein."}},edit_user:{title:"Nutzer bearbeiten",description:"Ändere die Konfiguration für den Nutzer ''{name}''.",fields:{old_code:{heading:"Aktueller Code",description:"Aktueller Code (leer lassen, um Code nicht zu ändern)."}}}}},actions:{title:"Aktionen",cards:{notifications:{title:"Benachrichtigungen",description:"Mit diesem Panel können Sie Benachrichtigungen verwalten, die beim Auftreten eines bestimmten Alarmereignisses gesendet werden.",table:{no_items:"Es sind noch keine Benachrichtigungen erstellt worden.",no_area_warning:"Die Aktion ist keinem Bereich zugeordnet."},actions:{new_notification:"Neue Benachrichtigung"}},actions:{description:"Dieses Panel kann verwendet werden, um ein Gerät zu schalten, wenn sich der Alarmzustand ändert.",table:{no_items:"Es sind noch keine Aktionen erstellt worden."},actions:{new_action:"Neue Aktion"}},new_notification:{title:"Benachrichtigung konfigurieren",description:"Erhalten Sie eine Benachrichtigung beim Scharf-/Unscharfschalten des Alarms, bei Aktivierung usw.",trigger:"Bedingung",action:"Aktion",options:"Optionen",fields:{event:{heading:"Ereignis",description:"Wann soll die Benachrichtigung gesendet werden",choose:{armed:{name:"Alarm ist scharf",description:"Der Alarm wurde erfolgreich scharfgeschaltet"},disarmed:{name:"Alarm ist unscharf",description:"Der Alarm wurde unscharf"},triggered:{name:"Alarm ist ausgelöst",description:"Der Alarm wurde ausgelöst"},untriggered:{name:"Alarm ist nicht mehr ausgelöst",description:"Der ausgelöste Zustand des Alarms ist beendet"},arm_failure:{name:"Scharfschaltung fehlgeschlagen",description:"Die Scharfschaltung des Alarms ist aufgrund eines oder mehrerer offener Sensoren fehlgeschlagen"},arming:{name:"Aktivierungsverzögerung gestartet",description:"Aktivierungsverzögerung ist gestartet, bereit, das Haus zu verlassen."},pending:{name:"Auslöseverzögerung gestartet",description:"Auslöseverzögerung ist gestartet, der Alarm wird bald ausgelöst."}}},mode:{heading:"Modus",description:"Beschränkung der Aktion auf bestimmte Alarm-Modi (optional)"},title:{heading:"Titel",description:"Titel für die Benachrichtigungsmeldung"},message:{heading:"Nachricht",description:"Inhalt der Benachrichtigungsmeldung",insert_wildcard:"Platzhalter einfügen",placeholders:{armed:"Der Alarm ist auf {{arm_mode}} eingestellt",disarmed:"Der Alarm ist jetzt AUS",triggered:"Der Alarm wurde ausgelöst! Ursache: {{open_sensors}}.",untriggered:"Der Alarm ist nicht mehr ausgelöst.",arm_failure:"Der Alarm konnte im Moment nicht scharfgeschaltet werden, aufgrund von: {{open_sensors}}.",arming:"Der Alarm wird bald scharf geschaltet, bitte verlassen Sie das Haus.",pending:"Der Alarm wird in Kürze ausgelöst, bitte entschärfen Sie ihn schnell!"}},open_sensors_format:{heading:"Format für open_sensors Platzhalter",description:"Wählen Sie, welche Sensorinformationen in die Nachricht eingefügt werden",options:{default:"Namen und Zustände",short:"Nur Namen"}},arm_mode_format:{heading:"Übersetzung für arm_mode Platzhalter",description:"Wählen Sie, in welcher Sprache der Scharfschaltungsmodus in die Nachricht eingefügt wird"},target:{heading:"Ziel",description:"Gerät, an das die Benachrichtigung gesendet werden soll"},media_player_entity:{heading:"Mediaplayer-Entität",description:"Mediaplayer zum Abspielen der Nachricht."},name:{heading:"Name",description:"Beschreibung für diese Meldung",placeholders:{armed:"Benachrichtigt {target} beim Scharfschalten",disarmed:"Benachrichtigt {target} beim Entschärfen",triggered:"Benachrichtigt {target} bei Auslösung",untriggered:"Benachrichtigt {target}, wenn Auslösung beendet",arm_failure:"Benachrichtigt {target}, wenn Scharfschaltung nicht möglich",arming:"Benachrichtigt {target} bei Beginn Aktivierungsverzögerung",pending:"Benachrichtigt {target} bei Beginn Auslöseverzögerung"}},delete:{heading:"Automatisierung löschen",description:"Diese Automatisierung dauerhaft entfernen"}},actions:{test:"Testen"}},new_action:{title:"Aktion konfigurieren",description:"Schaltet Lichter oder Geräte (z. B. Sirenen) beim Scharf-/Unscharfschalten des Alarms, bei Aktivierung usw.",fields:{event:{heading:"Ereignis",description:"Wann soll die Aktion ausgeführt werden"},area:{heading:"Bereich",description:"Bereich, für den das Ereignis gilt."},mode:{heading:"Modus",description:"Beschränkung der Aktion auf bestimmte Alarm-Modi (optional)"},entity:{heading:"Entität",description:"Entität, für die eine Aktion durchgeführt werden soll"},action:{heading:"Aktion",description:"Aktion, die mit der Entität durchgeführt werden soll",no_common_actions:"Aktionen können nur im YAML-Modus für die ausgewählten Entitäten zugewiesen werden."},name:{heading:"Name",description:"Beschreibung für diese Aktion",placeholders:{armed:"Setzt {entity} beim Scharfschalten auf {state}",disarmed:"Setzt {entity} bei Entschärfung auf {state}",triggered:"Setzt {entity} bei Auslösung auf {state}",untriggered:"Setzt {entity} auf {state}, wenn die Auslösung endet",arm_failure:"Setzt {entity} im Fehlerfall auf {state}",arming:"Setzt {entity} bei Beginn Aktivierungsverzögerung auf {state}",pending:"Setzt {entity} bei Beginn Auslöseverzögerung auf {state}"}}}}}}},ua={common:la,components:ca,title:ha,panels:ma},pa=Object.freeze({__proto__:null,common:la,components:ca,default:ua,panels:ma,title:ha}),ga={modes_short:{armed_away:"Away",armed_home:"Home",armed_night:"Night",armed_custom_bypass:"Custom",armed_vacation:"Vacation"},enabled:"Enabled",disabled:"Disabled"},va={time_picker:{seconds:"seconds",minutes:"minutes"},editor:{ui_mode:"To UI",yaml_mode:"To YAML",edit_in_yaml:"Edit in YAML"},table:{filter:{label:"Filter items",item:"Filter by {name}",hidden_items:"{number} {number, plural,\n  one {item is}\n  other {items are}\n} hidden"},search:{label:"Search",clear:"Clear the search"}}},_a="Alarm panel",ba={general:{title:"General",cards:{general:{description:"This panel defines some global settings for the alarm.",fields:{disarm_after_trigger:{heading:"Disarm after triggering",description:"Automatically disarm the alarm rather than returning to the armed state."},ignore_blocking_sensors_after_trigger:{heading:"Ignore blocking sensors when re-arming",description:"Return to armed state without checking for sensors that may still be active."},enable_mqtt:{heading:"Enable MQTT",description:"Allow the alarm panel to be controlled through MQTT."},enable_master:{heading:"Enable alarm master",description:"Creates an entity for controlling all areas simultaneously."}},actions:{setup_mqtt:"MQTT Configuration",setup_master:"Master Configuration"}},modes:{title:"Modes",description:"This panel can be used to set up the arm modes of the alarm.",modes:{armed_away:"Armed away will be used when all people left the house. All doors and windows allowing access to the house will be guarded, as well as motion sensors inside the house.",armed_home:"Armed home (also known as armed stay) will be used when setting the alarm while people are in the house. All doors and windows allowing access to the house will be guarded, but not motion sensors inside the house.",armed_night:"Armed night will be used when setting the alarm before going to sleep. All doors and windows allowing access to the house will be guarded, and selected motion sensors (downstairs) in the house.",armed_vacation:"Armed vacation can be used as an extension to the armed away mode in case of absence for longer duration. The delay times and trigger responses can be adapted (as desired) to being distant from home.",armed_custom_bypass:"An extra mode for defining your own security perimeter."},number_sensors_active:"{number} {number, plural,\n  one {sensor}\n  other {sensors}\n} active",fields:{status:{heading:"Status",description:"Controls whether the alarm can be armed in this mode."},exit_delay:{heading:"Exit delay",description:"When arming the alarm, within this time period the sensors will not trigger the alarm yet."},entry_delay:{heading:"Entry delay",description:"Delay time until the alarm is triggered after one of the sensors is activated."},trigger_time:{heading:"Trigger time",description:"Time during which the alarm will remain in the triggered state after activation."}}},mqtt:{title:"MQTT configuration",description:"This panel can be used for configuration of the MQTT interface.",fields:{state_topic:{heading:"State topic",description:"Topic on which state updates are published"},event_topic:{heading:"Event topic",description:"Topic on which alarm events are published"},command_topic:{heading:"Command topic",description:"Topic which Alarmo listens to for arm/disarm commands."},require_code:{heading:"Require code",description:"Require the code to be sent with the command."},state_payload:{heading:"Configure payload per state",item:"Define a payload for state ''{state}''"},command_payload:{heading:"Configure payload per command",item:"Define a payload for command ''{command}''"}}},areas:{title:"Areas",description:"Areas can be used for dividing your alarm system into multiple compartments.",no_items:"There are no areas defined yet.",table:{remarks:"Remarks",summary:"This area contains {summary_sensors} and {summary_automations}.",summary_sensors:"{number} {number, plural,\n  one {sensor}\n  other {sensors}\n}",summary_automations:"{number} {number, plural,\n  one {automation}\n  other {automations}\n}"},actions:{add:"Add"}},import_alarmo:{title:"Import from Alarmo",description:"An original Alarmo configuration was found. Import copies its areas, sensors, codes, automations and settings into Alarmo Plus. The original Alarmo entry is then removed so that Alarmo Plus takes over its entities (a copy of the imported data is kept in .storage/alarmo_plus.import_backup).",action:"Import from Alarmo",confirm:"Import the Alarmo configuration and remove the original Alarmo entry? Your current Alarmo Plus configuration will be replaced.",done:"Import done: {areas} area(s), {sensors} sensor(s). Please restart Home Assistant now, then uninstall the original Alarmo files.",failed:"The import failed."},panel_access:{title:"Panel access",description:"Administrators always have access. Grant access to the Alarmo panel to these other Home Assistant users:"}},dialogs:{create_area:{title:"New area",fields:{copy_from:"Copy settings from"}},edit_area:{title:"Editing area ''{area}''",name_warning:"Note: changing the name will change the entity ID"},remove_area:{title:"Remove area?",description:"Are you sure you want to remove this area? This area contains {sensors} sensors and {automations} automations, which will be removed as well."},edit_master:{title:"Master configuration"},disable_master:{title:"Disable master?",description:"Are you sure you want to remove the alarm master? This area contains {automations} automations, which will be removed with this action."}}},sensors:{title:"Sensors",tabs:{normal:"Normal alarm",silent:"Silent alarm",add:"Add a sensor"},cards:{sensors:{no_silent_items:"No silent sensors. Add some from the “Add a sensor” tab.",description:"Currently configured sensors. Click on an item to make changes.",table:{no_items:"There are no sensors to be displayed here.",no_area_warning:"Sensor is not assigned to any area.",arm_modes:"Arm Modes",always_on:"(Always)",type:"Type",area:"Area"},health:{title:"Health",alert_title:"Sensors that need attention",status:{ok:"OK",watch:"To watch",check:"Check it",failed:"Not responding"},reasons:{battery_low:"battery low",unavailable:"unavailable",entity_missing:"entity not found",silent:"silent for {time}"},usually:"(usually every {time})"}},add_sensors:{title:"Add Sensors",description:"Add more sensors. Make sure that your sensors have a suitable name, so you can identify them.",no_items:"There are no available HA entities that can be configured for the alarm. Make sure to include entities of the type binary_sensor.",table:{type:"Detected type"},actions:{silent_option:"Add as a silent alarm sensor",add_to_alarm:"Add to alarm",filter_supported:"Hide items with unknown type"}},editor:{title:"Edit Sensor",description:"Configuring the sensor settings of ''{entity}''.",fields:{entity:{heading:"Entity",description:"Entity associated with this sensor"},area:{heading:"Area",description:"Select an area which contains this sensor."},group:{heading:"Group",description:"Group with other sensors for combined triggering."},device_type:{heading:"Device Type",description:"Choose a device type to automatically apply appropriate settings.",choose:{door:{name:"Door",description:"A door, gate or other entrance that is used for entering/leaving the home."},window:{name:"Window",description:"A window, or a door not used for entering the house such as balcony."},motion:{name:"Motion",description:"Presence sensor or similar device having a delay between activations."},tamper:{name:"Tamper",description:"Detector of sensor cover removal, glass break sensor, etc."},environmental:{name:"Environmental",description:"Smoke/gas sensor, leak detector, etc. (not related to burglar protection)."},other:{name:"Generic"}}},always_on:{heading:"Always on",description:"Sensor should always trigger the alarm."},modes:{heading:"Enabled modes",description:"Alarm modes in which this sensor is active."},arm_on_close:{heading:"Arm after closing",description:"After deactivation of this sensor, the remaining exit delay will automatically be skipped."},use_exit_delay:{heading:"Use exit delay",description:"Sensor is allowed to be active when the exit delay starts."},use_entry_delay:{heading:"Use entry delay",description:"Sensor activation triggers the alarm after the entry delay rather than directly."},entry_delay:{heading:"Entry delay",description:"Override the entry delay (as configured for the arm mode) with a delay specific to the sensor."},delay_on:{heading:"Delay on",description:"Sensor must remain active for this duration before triggering. Resets if sensor deactivates."},allow_open:{heading:"Allow open initially",description:"Open state while arming is ignored (subsequent sensor activation will trigger alarm)."},auto_bypass:{heading:"Bypass automatically",description:"Exclude this sensor from the alarm if it is open while arming.",modes:"Modes in which sensor may be bypassed"},trigger_unavailable:{heading:"Trigger when unavailable",description:"When the sensor state becomes 'unavailable', this will activate the sensor."},silent:{heading:"Silent trigger",description:'When this sensor triggers the alarm, the alarm is silent: actions set to "only normal alarms" are not run. Use the "Silent alarms" option of your actions to choose what happens.'}},actions:{toggle_advanced:"Advanced settings",remove:"Remove",setup_groups:"Setup groups"},errors:{description:"Please correct the following errors:",no_area:"No area is selected",no_modes:"No modes are selected for which the sensor should be active",no_auto_bypass_modes:"No modes are selected for the sensor may be automatically bypassed"}}},dialogs:{manage_groups:{title:"Manage sensor groups",description:"In a sensor group multiple sensors must be activated within a time period before the alarm is triggered.",no_items:"No groups yet",actions:{new_group:"New group"}},create_group:{title:"New sensor group",fields:{name:{heading:"Name",description:"Name for sensor group"},timeout:{heading:"Time-out",description:"Time period during which consecutive sensor activations triggers the alarm."},event_count:{heading:"Count",description:"Amount of different sensors that need to be activated to trigger the alarm."},sensors:{heading:"Sensors",description:"Select the sensors which are contained by this group."}},errors:{invalid_name:"Invalid name provided.",insufficient_sensors:"At least 2 sensors need to be selected."}},edit_group:{title:"Edit sensor group ''{name}''"}}},codes:{title:"Codes",cards:{codes:{description:"Change settings for the code.",fields:{code_arm_required:{heading:"Require code for arming",description:"A valid code must be provided to arm the alarm."},code_disarm_required:{heading:"Require code for disarming",description:"A valid code must be provided to disarm the alarm."},code_mode_change_required:{heading:"Require code for switching mode",description:"A valid code must be provided to change the arm mode which is active."},code_format:{heading:"Code format",description:"Sets the input type for Lovelace alarm card.",code_format_number:"Pincode",code_format_text:"Password"},push_actions_without_code:{heading:"Allow notification buttons without code",description:"The buttons of a notification (disarm, arm, force arm...) cannot ask for a code. When a code is required, they are ignored unless you switch this on. Anyone who can press such a button on a registered phone, or fire the matching event, can then arm or disarm without the code."}}},user_management:{title:"User management",description:"Each user has its own code to arm/disarm the alarm.",no_items:"There are no users yet",actions:{new_user:"New user"}},new_user:{title:"Create new user",description:"Users can be created for providing access to operating the alarm.",fields:{name:{heading:"Name",description:"Name of the user."},code:{heading:"Code",description:"Code for this user."},confirm_code:{heading:"Confirm code",description:"Repeat the code."},can_arm:{heading:"Allow code for arming",description:"Entering this code activates the alarm"},can_disarm:{heading:"Allow code for disarming",description:"Entering this code deactivates the alarm"},is_override_code:{heading:"Is override code",description:"Entering this code will arm the alarm in force"},area_limit:{heading:"Restricted areas",description:"Limit user to control only the selected areas"}},errors:{no_name:"No name provided.",no_code:"Code should have 4 characters/numbers minimum.",code_mismatch:"The codes don't match."}},edit_user:{title:"Edit User",description:"Change configuration for user ''{name}''.",fields:{old_code:{heading:"Current code",description:"Current code, leave empty to leave unchanged."}}}}},actions:{title:"Actions",cards:{notifications:{title:"Notifications",description:"Using this panel, you can manage notifications to be sent when a certain alarm event occurs.",table:{no_items:"There are no notifications created yet.",no_area_warning:"Action is not assigned to any area."},actions:{new_notification:"New notification"}},actions:{description:"This panel can be used to switch a device when the alarm state changes.",table:{no_items:"There are no actions created yet."},actions:{new_action:"New action"}},new_notification:{title:"Configure notification",description:"Receive a notification when arming/disarming the alarm, on activation, etc.",trigger:"Condition",action:"Task",options:"Options",fields:{event:{heading:"Event",description:"When should the notification be sent",choose:{armed:{name:"Alarm is armed",description:"The alarm is succesfully armed"},disarmed:{name:"Alarm is disarmed",description:"The alarm is disarmed"},triggered:{name:"Alarm is triggered",description:"The alarm is triggered"},untriggered:{name:"Alarm no longer triggered",description:"The triggered state of the alarm has ended"},arm_failure:{name:"Failed to arm",description:"The arming of the alarm failed due to one or more open sensors"},arming:{name:"Exit delay started",description:"Exit delay started, ready to leave the house."},pending:{name:"Entry delay started",description:"Entry delay started, the alarm will trigger soon."},sensor_problem:{name:"A sensor needs attention",description:"A sensor used by Alarmo has a low battery or stopped communicating."},sensor_ok:{name:"A sensor is back in order",description:"A sensor that needed attention reports normally again."}}},mode:{heading:"Mode",description:"Limit the action to specific arm modes (optional)"},title:{heading:"Title",description:"Title for the notification message",placeholders:{sensor_problem:"Alarm sensor needs attention",sensor_ok:"Alarm sensor back in order"}},message:{heading:"Message",description:"Content of the notification message",insert_wildcard:"Insert wildcard",placeholders:{armed:"The alarm is set to {{arm_mode}}",disarmed:"The alarm is now OFF",triggered:"The alarm is triggered! Cause: {{open_sensors}}.",untriggered:"The alarm is no longer triggered.",arm_failure:"The alarm could not be armed right now, due to: {{open_sensors}}.",arming:"The alarm will be armed soon, please leave the house.",pending:"The alarm is about to trigger, disarm it quickly!",sensor_problem:"Sensor needing attention: {{sensor_name}} ({{sensor_reason}}).",sensor_ok:"{{sensor_name}} is back in order."}},open_sensors_format:{heading:"Format for open_sensors wildcard",description:"Choose which sensor information is inserted in the message",options:{default:"Names and states",short:"Names only"}},arm_mode_format:{heading:"Translation for arm_mode wildcard",description:"Choose in which language the arm mode is inserted in the message"},target:{heading:"Target",description:"Device to send the notification to"},media_player_entity:{heading:"Media player entity",description:"Media player to play the message on"},name:{heading:"Name",description:"Description for this notification",placeholders:{armed:"Notify {target} upon arming",disarmed:"Notify {target} upon disarming",triggered:"Notify {target} when triggered",untriggered:"Notify {target} when triggering stops",arm_failure:"Notify {target} on failure",arming:"Notify {target} when leaving",pending:"Notify {target} when arriving",sensor_problem:"Notify {target} when a sensor needs attention",sensor_ok:"Notify {target} when a sensor is back in order"}},delete:{heading:"Delete automation",description:"Permanently remove this automation"},extra_targets:{heading:"Additional targets",description:"Optional. These targets receive the same notification, for example the phones of the other family members."}},actions:{test:"Try it"},test_prefix:"[TEST]"},new_action:{title:"Configure action",description:"Switch lights or devices (such as sirens) when arming/disarming the alarm, on activation, etc.",fields:{event:{heading:"Event",description:"When should the action be executed"},area:{heading:"Area",description:"Alarm area for which the event applies."},mode:{heading:"Mode",description:"Limit the action to specific arm modes (optional)"},entity:{heading:"Entity",description:"Entity to perform action on"},action:{heading:"Action",description:"Action to perform on the entity",no_common_actions:"Actions can only be assigned in YAML mode for the selected entities."},name:{heading:"Name",description:"Description for this action",placeholders:{armed:"Set {entity} to {state} upon arming",disarmed:"Set {entity} to {state} upon disarming",triggered:"Set {entity} to {state} when triggered",untriggered:"Set {entity} to {state} when triggering stops",arm_failure:"Set {entity} to {state} on failure",arming:"Set {entity} to {state} when leaving",pending:"Set {entity} to {state} when arriving",sensor_problem:"Set {entity} to {state} when a sensor needs attention",sensor_ok:"Set {entity} to {state} when a sensor is back in order"}}}},filters:{sensors:{heading:"Only for these sensors",description:"Optional. The action only runs when one of these sensors caused the event. Leave empty for any sensor."},silent:{heading:"Silent alarms",description:"Choose whether the action runs for normal alarms, silent alarms, or both. Sirens should be limited to normal alarms.",any:"Normal and silent",normal:"Only normal alarms",silent:"Only silent alarms"}}},table:{event:"Event",area:"Area"}},presence:{title:"Presence simulation",cards:{simulations:{description:"Replay the recorded behaviour of your lights, covers and other devices some days later, to make the house look inhabited while you are away.",no_items:"There are no presence simulations yet.",imported:"{number, plural,\n  =0 {No simulation to import.}\n  one {# simulation imported.}\n  other {# simulations imported.}\n}",fields:{entities:"Entities",status:"Active",lighting:"Lamps",shutters:"Shutters",modes:"Automatic start",next:"Next action"},actions:{new_simulation:"New simulation",import:"Import from presence_simulation"},manual:"Manual"},editor:{title_new:"New simulation",title_edit:"Edit simulation",description:"A simulation replays the history of the selected entities. Turn it on with its switch (or the alarmo.presence_start service), for instance from an Alarmo automation.",fields:{name:{heading:"Name",description:"Name of the switch that starts and stops this simulation."},entities:{heading:"Entities",description:"Lights, covers, switches... to simulate. Groups are expanded to their members."},labels:{heading:"Labels",description:"All entities carrying one of these labels are simulated too."},delta:{heading:"Days of history",description:"Number of days of recorded history to draw from (14 or more gives more variety). The recorder must keep at least this many days."},random:{heading:"Random offset (seconds)",description:"Each event is shifted by a random duration up to this value. 0 disables it."},brightness:{heading:"Light brightness (%)",description:"Fixed brightness for lights. 0 keeps the recorded brightness."},interval:{heading:"Polling interval (seconds)",description:"How quickly a stop request is noticed. Smaller values use more resources."},restore_states:{heading:"Restore states",description:"Put the lamps and other devices back in their previous state when the simulation stops (the shutters have their own setting)."},unavailable_as_off:{heading:"Unavailable means off",description:"Needed for devices that become unavailable instead of off."},modes:{heading:"Alarm modes",description:"The simulation starts by itself when the alarm enters one of these modes, and stops when it leaves them. Leave empty to start it manually only."},keep_on_entities:{heading:"Lamps kept on",description:"Lamps that stay on when they are already on while it is dark (evening/night), instead of being switched off by the simulation."},illuminance_entity:{heading:"Illuminance sensor",description:"Optional. Dark means the sensor reads below the darkness threshold set just below (in the sensor's own unit, usually lux - adjust it to your sensor). Without a sensor, dark means the sun is below the horizon."},illuminance_threshold:{heading:"Darkness threshold (lx)",description:"Below this value the room is considered dark. Use the unit of your sensor (lux for most). Only used when an illuminance sensor is selected."},variety:{heading:"Vary the days",description:'Each day of the simulation replays a recorded day drawn at random from the history, never the same one twice in a row, instead of "the same weekday last week". This avoids a Thursday that looks exactly like the previous Thursday, week after week.'},same_day_type:{heading:"Working days like working days",description:"A working day replays another working day, a weekend day replays a weekend day (but not necessarily the same weekday). Turn it off to draw from any day."}},errors:{no_name:"Please enter a name.",no_entities:"Select at least one entity or label."},status:{title:"Status",running:"The simulation is running.",stopped:"The simulation is stopped.",active:"Active entities",snapshot_ready:"Saved history: {number} events captured on {date}.",snapshot_missing:"No saved history: the recorder is used.",automatic:"Started by the alarm mode",next:"Next events",shutters_next:"Next shutter move",shutter_open:"opening",shutter_close:"closing",shutters_heat:"lowered because of the heat",source_day:"Today replays"},actions:{start:"Start",stop:"Stop",snapshot:"Save history now",help:"Start / Stop run the simulation right now, like the switch (useful to test it). Save history now stores the last days of history locally, so the simulation keeps working even if the recorder purges them."},sections:{general:{title:"General",description:"Name, automatic start with the alarm, and how the simulation runs."},automatic:{title:"Automatic start",description:"Let the alarm start and stop the simulation by itself."},behavior:{title:"Behaviour",description:"How the history is replayed."},night:{title:"Lamps kept on at night",description:"Lamps that stay on when they are already on while it is dark."},shutters:{title:"Shutters",description:"Open the electric shutters in the morning and close them in the evening, like someone living there, and lower them when it is hot and bright."},lighting:{title:"Lighting and devices",description:"The lamps and other devices to simulate, their brightness, and the lamps that stay on at night."},realism:{title:"Realism",description:"How the recorded history is replayed so that it does not look repeated."}},shutters:{enabled:{heading:"Simulate the shutters",description:"The selected shutters follow this schedule while the simulation runs, instead of replaying their history."},entities:{heading:"Shutters",description:"The cover entities to open and close."},open:{heading:"Opening",description:"When the shutters open in the morning."},close:{heading:"Closing",description:"When the shutters close in the evening."},modes:{sunrise:"Around sunrise",sunset:"Around sunset",time:"At a fixed time"},offset:{heading:"Offset (minutes)",description:"Minutes after sunrise/sunset (negative = before)."},time:{heading:"Time",description:"Time of the day (HH:MM)."},random:{heading:"Random shift (minutes)",description:"Opening and closing are shifted by up to this many minutes, differently every day."},stagger:{heading:"Delay between shutters (seconds)",description:"The shutters move one after the other, a few seconds apart, within this delay."},open_position:{heading:"Open position (%)",description:"100 = fully open."},closed_position:{heading:"Closed position (%)",description:"0 = fully closed."},heat:{heading:"Lower them when it is hot and bright",description:"During the day, lower the shutters to the given position when it is bright and hot, and raise them again afterwards (needs shutters that report their position). Without sensors it relies on the weather and on the sun.",source_info:'The temperature is always needed, so that the shutters are never lowered on a cold sunny day: it comes from your temperature sensor, or else from the weather entity. "Bright" comes from your light sensor, or else from the sun (Home Assistant computes its height from the location of your home, Settings > General > Map) and a sunny or partly cloudy weather.'},heat_position:{heading:"Position when hot (%)",description:"How far the shutters are lowered in the sun."},lux_entity:{heading:"Light sensor",description:"Outdoor illuminance sensor (optional)."},lux_threshold:{heading:"Brightness threshold",description:"Lowered above this value (lux for most sensors, about 30000 in direct sun)."},temp_entity:{heading:"Temperature sensor",description:"Outdoor or room temperature sensor (optional). When both sensors are set, both must be above their threshold."},temp_threshold:{heading:"Target temperature (°C)",description:"The shutters are lowered from this temperature, measured by your temperature sensor or, without one, by the weather entity. Raise it if they come down too early, lower it if too late."},restore:{heading:"Restore the shutters when it stops",description:'Put the shutters back where they were before the simulation started. Independent of "Restore states", which only concerns the lamps and other devices.'},weather_entity:{heading:"Weather",description:"Weather entity used when there is no sensor. Empty = the first available one, usually the one created for the location of your home."},sun_elevation_min:{heading:"Minimum sun height (°)",description:"Without a light sensor, the sun must be at least this high above the horizon (about 25° in summer around midday). 0 ignores the height of the sun."},no_source_warning:"Heat lowering is on but no temperature can be known: there is no temperature sensor and no weather entity. The shutters will never be lowered. Choose a temperature sensor, or add a weather integration in Home Assistant.",heat_now:"Currently measured",bright:"bright",not_bright:"not bright",hot:"hot",not_hot:"not hot"},tabs:{status:"Status",general:"General",lighting:"Lighting",shutters:"Shutters",realism:"Realism"}}}},health:{title:"Health",description:'Battery and communication of the devices behind your Alarmo sensors. A sensor that needs attention is shown here, in the Sensors tab, in binary_sensor.alarmo_plus_sensor_problems and can start an action or notification (Actions tab, event "A sensor needs attention").',no_items:"No sensors are configured yet.",summary:{ok:"{number} in order",watch:"{number} to watch",problem:"{number} need attention"},columns:{status:"Status",battery:"Battery",last_seen:"Last report",heartbeat:"Heartbeat (7 days)"},status:{ok:"In order",learning:"Learning",watch:"To watch",check:"Check it",failed:"Not responding"},reasons:{battery_low:"battery low",unavailable:"not responding",entity_missing:"entity not found",silent:"silent for {time}"},usually:"usually every {time}",settings:{title:"Settings",rhythm:{heading:"Learn the reporting rhythm",description:"Learns how often each device talks and flags a device that stays silent much longer than usual, like the Pulse integration. Devices that only report on events are flagged after 2 days (to watch) and 7 days (check it)."}},how:{title:"How it works",intro:"Alarmo only listens, it never asks a device anything (no battery or radio use). The status is the worst of:",battery:'Battery: 20 % or less = to watch, 10 % or less = check it (or the "battery low" flag of the device).',unavailable:"Communication: unavailable for 20 minutes = check it, for 2 hours = not responding.",rhythm:"Rhythm (when enabled): silent for 2.5 times the usual gap (at least 45 min) = to watch, 4 times (2 h) = check it, 8 times (6 h) = not responding. About 7 reports are needed to know the rhythm.",pulse:"If the Pulse integration is installed, its verdict for the device is used as well.",report:'To be notified, create an action or notification in the Actions tab with the event "A sensor needs attention". The placeholders {{sensor_name}}, {{sensor_reason}} and {{problem_sensors}} are available.'},heading:"Sensor health",heartbeat_label:"Reports of the device over the last 7 days: one bar per 2 hours, red = nothing received, grey = not followed",notifications:{title:"Notifications",description:"Choose when you are told about a sensor that needs attention: right away, in a daily summary or never, for each kind of problem. Messages go to your phones (Companion app) unless you choose other recipients. A sensor that does not respond also appears in Settings > Repairs of Home Assistant.",phone:"Phone (Companion app)",targets:{heading:"Recipients",description:"Leave empty to notify every phone that has the Companion app. Other notification services only get the title and the text."},levels:{now:"Right away",daily:"In the daily summary",off:"Never"},kinds:{failed:{heading:"Sensor not responding",description:"Unavailable for 2 hours, or silent much longer than usual."},check:{heading:"Sensor to check",description:"Unavailable for 20 minutes, or silent for a long time."},battery:{heading:"Battery low",description:"The battery is at 10 % or less, or the device says it is low."}},summary_time:{heading:"Time of the daily summary",description:"One message with every problem that waits for the summary. Nothing is sent when there is nothing to report."},quiet:{heading:"Quiet hours",description:"Messages are held back during these hours and sent afterwards (only the latest per sensor). Critical alerts are not held back.",to:"to"},recovered:{heading:"Tell when it works again",description:"Send a message when a sensor you were told about is back to normal."},critical:{heading:"Critical alert",description:"A sensor that does not respond is sent as a critical alert on phones (ignores silent mode and quiet hours)."},repairs:{heading:"Show in Repairs",description:"A sensor that does not respond appears in Settings > Repairs of Home Assistant and disappears by itself when it reports again."},weekly:{heading:"Weekly overview",description:"Once a week, at the time of the summary: how many sensors are in order and which ones are not."},weekly_day:{heading:"Day of the weekly overview"},days:{0:"Monday",1:"Tuesday",2:"Wednesday",3:"Thursday",4:"Friday",5:"Saturday",6:"Sunday"},send_test:"Send a test notification",send_summary:"Send the summary now",simulate:"Simulate a sensor problem",simulate_help:'Creates a fake "sensor not responding" problem: you get the notification on the chosen recipients and a repair in Settings > Repairs of Home Assistant, which disappears by itself after 2 minutes.'},tabs:{status:"Sensors",notifications:"Notifications",settings:"Settings",how:"How it works"}},indicators:{description:"Colour lamps that show the state of the alarm: when it changes (armed, disarmed, exit delay, triggered...), the lamps take the colour of the new state for a few seconds, then go back exactly as they were (on or off, brightness and colour).",enabled:{heading:"Use the indicator lights",description:"Switch the whole feature on or off."},lights:{heading:"Lamps and plugs",description:"The lamps or plugs that show the state. Several can be chosen: coloured lamps take the colour, lamps without colour and plugs flash. Afterwards each goes back exactly to what it was (on or off, brightness and colour)."},duration:{heading:"Duration (seconds)",description:"How long the colour is shown before the lamps go back to what they were doing."},brightness:{heading:"Brightness (%)",description:"Brightness of the lamps while the colour is shown."},test:"Test",states:{title:"Colour of each state",description:"Choose a colour for the states you want to see, and switch off the others. Lamps that cannot show colours flash instead, as many times as indicated (0 = they just stay on). The Test button shows it right now.",names:{disarmed:"Disarmed",armed_home:"Armed (home)",armed_away:"Armed (away)",armed_night:"Armed (night)",armed_custom_bypass:"Armed (custom)",armed_vacation:"Armed (vacation)",arming:"Exit delay (arming)",pending:"Entry delay (pending)",triggered:"Alarm triggered"}},title:"Lights",heading:"Indicator lights",disabled_warning:'The indicator lights are switched off: they do not react to the alarm. The Test buttons below work anyway. Switch on "Use the indicator lights" to use them.',last_change:{title:"Last alarm change seen",none:"No alarm change seen since Home Assistant started.",results:{shown:"lamps lit",disabled:"ignored, the indicator lights are switched off",state_disabled:"ignored, this state is switched off",no_lights:"ignored, no available lamp",other_origin:"ignored, the alarm did not come from one of the chosen modes"}},blink_interval:{heading:"Flash speed (seconds)",description:"For lamps without colour: how long they stay on and then off at each flash."},blinks:"Flashes",only_from:{heading:"Disarmed: only after these modes",description:'Show the "Disarmed" colour only when the alarm was in one of these modes just before (also when it was triggered in between). Empty = after any mode. For example choose "Away" to see the lights only when you come home.'}},notifications:{title:"Notifications"}},fa={common:ga,components:va,title:_a,panels:ba},ya=Object.freeze({__proto__:null,common:ga,components:va,default:fa,panels:ba,title:_a}),ka={modes_short:{armed_away:"Ausente",armed_home:"En casa",armed_night:"Nocturno",armed_custom_bypass:"Personalizado",armed_vacation:"Vacaciones"},enabled:"Habilitar",disabled:"Deshabilitar"},wa={time_picker:{seconds:"segundos",minutes:"minutos"},editor:{ui_mode:"Editar en la UI",yaml_mode:"Editar en YAML",edit_in_yaml:"Editar en YAML"},table:{filter:{label:"Filtrar entidades",item:"Filtrar por {name}",hidden_items:"{number} {number, plural,\n  one {entidas está}\n  other {entidades están}\n} oculta"}}},$a="Panel de alarma",za={general:{title:"General",cards:{general:{description:"Este panel define algunos ajustes globales para la alarma.",fields:{disarm_after_trigger:{heading:"Desarmar después de disparar",description:"Una vez transcurrido el tiempo de activación, desactivar la alarma en lugar de volver al estado de armada."},ignore_blocking_sensors_after_trigger:{heading:"Ignorar los sensores de bloqueo al rearmar",description:"Regresar al estado armado sin verificar si hay sensores que aún puedan estar activos."},enable_mqtt:{heading:"Habilitar MQTT",description:"Permitir que el panel de alarma se controle a través de MQTT."},enable_master:{heading:"Habilitar alarma maestra",description:"Crea una entidad para controlar todas las áreas simultáneamente."}},actions:{setup_mqtt:"Configuración MQTT",setup_master:"Configuración maestra"}},modes:{title:"Modos",description:"Este panel se puede utilizar para configurar los modos de armado de la alarma.",modes:{armed_away:"Armado ausente se utilizará cuando todas las personas salgan de la casa. Todas las puertas y ventanas que permitan el acceso a la casa estarán vigiladas, así como los sensores de movimiento dentro de la casa.",armed_home:"Armado en casa (también conocido como estancia armada) se utilizará cuando se active la alarma mientras haya personas en la casa. Todas las puertas y ventanas que permitan el acceso a la casa estarán protegidas, pero no los sensores de movimiento dentro de la casa.",armed_night:"Armado nocturno se usará al configurar la alarma antes de irse a dormir. Todas las puertas y ventanas que permitan el acceso a la casa estarán resguardadas y se seleccionarán sensores de movimiento en la casa.",armed_vacation:"Armado en vacaciones se puede usar como una extensión del modo armado ausente en caso de ausencia de mayor duración. Los tiempos de retardo y las respuestas de activación se pueden adaptar (como se desee) a estar lejos de casa.",armed_custom_bypass:"Un modo adicional para definir su propio perímetro de seguridad."},number_sensors_active:"{number} {number, plural,\n  one {sensor}\n  other {sensores}\n} activo",fields:{status:{heading:"Estado",description:"Controla si la alarma se puede armar en este modo."},exit_delay:{heading:"Retardo de salida",description:"Al armar la alarma, dentro de este período de tiempo, los sensores aún no dispararán la alarma."},entry_delay:{heading:"Retardo de entrada",description:"Tiempo de retardo hasta que se activa la alarma después de que se active alguno de los sensores."},trigger_time:{heading:"Tiempo de activación",description:"Tiempo durante el cual sonará la sirena."}}},mqtt:{title:"Configuración MQTT",description:"Este panel se puede utilizar para configurar la interfaz MQTT.",fields:{state_topic:{heading:"Tema del estado",description:"Tema sobre el que se publican las actualizaciones de estado."},event_topic:{heading:"Tema del evento",description:"Tema sobre el que se publican los eventos de alarma."},command_topic:{heading:"Tema del comando",description:"Tema sobre el que se envían los comandos de armado / desarmado."},require_code:{heading:"Requerir código",description:"Requiere que el código se envíe con el comando."},state_payload:{heading:"Configurar la carga útil por estado",item:"Defina una carga útil para el estado ''{state}''"},command_payload:{heading:"Configurar la carga útil por comando",item:"Defina una carga útil para el comando ''{command}''"}}},areas:{title:"Áreas",description:"Las áreas se pueden utilizar para dividir su sistema de alarma en varios compartimentos.",no_items:"Aún no hay áreas definidas.",table:{remarks:"Comentarios",summary:"Esta área contiene {summary_sensors} y {summary_automations}.",summary_sensors:"{number} {number, plural,\n  one {sensor}\n  other {sensores}\n}",summary_automations:"{number} {number, plural,\n  one {automatizacion}\n  other {automatizaciones}\n}"},actions:{add:"Agregar"}}},dialogs:{create_area:{title:"Nueva área",fields:{copy_from:"Copiar la configuración de"}},edit_area:{title:"Editando área ''{area}''",name_warning:"Nota: cambiar el nombre cambiará el ID de la entidad."},remove_area:{title:"¿Eliminar área?",description:"¿Está seguro de que desea eliminar esta área? Esta área contiene {sensors} sensores y {automations} automatizaciones que también se eliminarán."},edit_master:{title:"Configuración maestra"},disable_master:{title:"¿Deshabilitar maestro?",description:"¿Está seguro de que desea eliminar la alarma maestra? Esta área contiene {sensors} sensores y {automations} automatizaciones que también se eliminarán."}}},sensors:{title:"Sensores",cards:{sensors:{description:"Sensores configurados actualmente. Haga clic en una entidad para realizar cambios.",table:{no_items:"No hay sensores para mostrar aquí.",no_area_warning:"El sensor no está asignado a ningún área.",arm_modes:"Modos de armado",always_on:"(Siempre)"}},add_sensors:{title:"Agregar sensores",description:"Agrega más sensores. Asegúrate de que tus sensores tengan un nombre amigable, para que puedas identificarlos.",no_items:"No hay entidades HA disponibles que se puedan configurar para la alarma. Asegúrese de incluir entidades del tipo sensor binario.",table:{type:"Tipo detectado"},actions:{add_to_alarm:"Agregar a la alarma",filter_supported:"Ocultar elementos con tipo desconocido"}},editor:{title:"Editar sensor",description:"Configurando los ajustes del sensor de ''{entity}''.",fields:{entity:{heading:"Entidad",description:"Entidad asociada a este sensor"},area:{heading:"Área",description:"Seleccione un área que contenga este sensor."},group:{heading:"Grupo",description:"Agrupar con otros sensores para un disparado combinado."},device_type:{heading:"Tipo de dispositivo",description:"Elija un tipo de dispositivo para aplicar automáticamente la configuración adecuada.",choose:{door:{name:"Puerta",description:"Una puerta, portón u otra entrada que se utilice para entrar / salir de la casa."},window:{name:"Ventana",description:"Una ventana o una puerta que no se use para entrar a la casa, como un balcón."},motion:{name:"Movimiento",description:"Sensor de presencia o dispositivo similar que tiene un retardo entre activaciones."},tamper:{name:"Sabotaje",description:"Detector de extracción de la cubierta del sensor, sensor de rotura de vidrio, etc."},environmental:{name:"Medioambiental",description:"Sensor de humo / gas, detector de fugas, etc. (no relacionado con la protección antirrobo)."},other:{name:"Genérico"}}},always_on:{heading:"Siempre encendido",description:"El sensor siempre debe activar la alarma."},modes:{heading:"Modos habilitados",description:"Modos de alarma en los que este sensor está activo."},arm_on_close:{heading:"Armar después de cerrar",description:"Después de la desactivación de este sensor, se saltará automáticamente el retardo de salida restante."},use_exit_delay:{heading:"Usar retardo de salida",description:"Se permite que el sensor esté activo cuando comienza el retardo de salida."},use_entry_delay:{heading:"Usar retardo de entrada",description:"La activación del sensor activa la alarma después del retardo de entrada en lugar de directamente."},entry_delay:{heading:"Retardo de entrada",description:"Reemplace el retraso (como se establece para el modo de seguridad) con un valor específico."},delay_on:{heading:"Delay on",description:"Sensor must remain active for this duration before triggering. Resets if sensor deactivates."},allow_open:{heading:"Permitir abrir mientras se arma",description:"Si el sensor aún está activo después del retardo de salida, esto no hará que falle el armado."},auto_bypass:{heading:"Omitir automáticamente",description:"Excluya este sensor de la alarma si está abierto mientras se arma.",modes:"Modos en los que se puede omitir el sensor"},trigger_unavailable:{heading:"Activar cuando no esté disponible",description:"Cuando el estado del sensor se vuelve 'no disponible', esto activará el sensor."}},actions:{toggle_advanced:"Configuración avanzada",remove:"Eliminar",setup_groups:"Configurar grupos"},errors:{description:"Por favor, corrija los siguientes errores:",no_area:"No se ha seleccionado ninguna área",no_modes:"No se han seleccionados modos para los que el sensor deba estar activo",no_auto_bypass_modes:"No se han seleccionados modos para los que el sensor pueda ser omitido"}}},dialogs:{manage_groups:{title:"Administrar grupos de sensores",description:"En un grupo de sensores, se deben activar varios sensores dentro de un período de tiempo antes de que se dispare la alarma.",no_items:"Todavía no hay grupos",actions:{new_group:"Nuevo grupo"}},create_group:{title:"Nuevo grupo de sensores",fields:{name:{heading:"Nombre",description:"Nombre del grupo de sensores"},timeout:{heading:"Tiempo muerto",description:"Período de tiempo durante el cual las activaciones consecutivas del sensor activan la alarma."},event_count:{heading:"Nombre",description:"Cantidad de sensores diferentes que deben activarse para activar la alarma."},sensors:{heading:"Sensores",description:"Seleccione los sensores que están contenidos en este grupo."}},errors:{invalid_name:"Nombre proporcionado no válido.",insufficient_sensors:"Se deben seleccionar al menos 2 sensores."}},edit_group:{title:"Editar grupo de sensores '{name}'"}}},codes:{title:"Códigos",cards:{codes:{description:"Cambiar la configuración del código.",fields:{code_arm_required:{heading:"Usar código de armado",description:"Requiere un código para armar la alarma."},code_disarm_required:{heading:"Usar código de desarmado",description:"Requiere un código para desarmar la alarma."},code_mode_change_required:{heading:"Requerir código para cambiar de modo",description:"Se necesita un código válido para cambiar el modo de armado que está activo."},code_format:{heading:"Formato del código",description:"Establece el tipo de entrada para la tarjeta de la alarma.",code_format_number:"Código PIN",code_format_text:"Contraseña"}}},user_management:{title:"Gestión de usuarios",description:"Cada usuario tiene su propio código para armar / desarmar la alarma.",no_items:"Aún no hay usuarios",actions:{new_user:"Nuevo usuario"}},new_user:{title:"Crear nuevo usuario",description:"Se pueden crear usuarios para proporcionar acceso a la operación de la alarma.",fields:{name:{heading:"Nombre",description:"Nombre del usuario."},code:{heading:"Código",description:"Código para este usuario."},confirm_code:{heading:"Confirmar código",description:"Repite el código."},can_arm:{heading:"Permitir código para armar",description:"Al ingresar este código se activa la alarma."},can_disarm:{heading:"Permitir código para desarmar",description:"Al ingresar este código se desactiva la alarma."},is_override_code:{heading:"Es un código de anulación",description:"Al ingresar este código se forzará el armado de la alarma."},area_limit:{heading:"Áreas restringidas",description:"Limitar al usuario a controlar solo las áreas seleccionadas"}},errors:{no_name:"No se proporcionó ningún nombre.",no_code:"El código debe tener 4 caracteres / números como mínimo.",code_mismatch:"Los códigos no coinciden."}},edit_user:{title:"Editar usuario",description:"Cambiar la configuración del usuario ''{name}''.",fields:{old_code:{heading:"Código actual",description:"Código actual, déjelo en blanco para no modificarlo."}}}}},actions:{title:"Acciones",cards:{notifications:{title:"Notificaciones",description:"Usando este panel, puede administrar las notificaciones que se enviarán durante un evento de alarma determinado.",table:{no_items:"Aún no se han creado notificaciones.",no_area_warning:"La acción no está asignada a ningún área."},actions:{new_notification:"Nueva notificación"}},actions:{description:"Este panel se puede utilizar para cambiar un dispositivo cuando cambia el estado de alarma.",table:{no_items:"Aún no se han creado acciones."},actions:{new_action:"Nueva acción"}},new_notification:{title:"Crear notificación",description:"Crear una nueva notificación.",trigger:"Condición",action:"Tarea",options:"Opciones",fields:{event:{heading:"Evento",description:"Cuándo debe enviarse la notificación.",choose:{armed:{name:"La alarma está armada",description:"La alarma está correctamente armada."},disarmed:{name:"La alarma está desarmada",description:"La alarma está desarmada."},triggered:{name:"Se ha disparado la alarma",description:"La alarma se ha disparado."},untriggered:{name:"Alarm not longer triggered",description:"The triggered state of the alarm has ended"},arm_failure:{name:"No se pudo armar",description:"El armado de la alarma falló debido a uno o más sensores abiertos."},arming:{name:"Se ha iniciado el retardo de salida",description:"Se ha iniciado el retardo de salida, listo para salir de la casa."},pending:{name:"Se ha iniciado el retardo de entrada",description:"Se ha iniciado el retardo de entrada, la alarma se disparará pronto."}}},mode:{heading:"Modo",description:"Limita la acción a modos de armado específicos (opcional)."},title:{heading:"Título",description:"Título del mensaje de notificación."},message:{heading:"Mensaje",description:"Contenido del mensaje de notificación.",insert_wildcard:"Insertar comodín",placeholders:{armed:"La alarma está configurada en {{arm_mode}}",disarmed:"Ahora la alarma está APAGADA",triggered:"¡Se ha disparado la alarma! Causa: {{open_sensors}}.",untriggered:"The alarm is not longer triggered.",arm_failure:"No se pudo armar la alarma en este momento debido a: {{open_sensors}}.",arming:"Se armará pronto la alarma, por favor, salga de la casa.",pending:"¡La alarma está a punto de dispararse, desarme rápidamente!"}},open_sensors_format:{heading:"Formato para el comodín open_sensors",description:"Elija qué información del sensor se inserta en el mensaje",options:{default:"Nombres y estados",short:"Solo nombres"}},arm_mode_format:{heading:"Traducción del comodín arm_mode",description:"Elija en qué idioma se inserta el modo de armado en el mensaje"},target:{heading:"Objetivo",description:"Dispositivo al que enviar el mensaje push."},media_player_entity:{heading:"Entidad de reproductor multimedia",description:"Reproductores multimedia para reproducir el mensaje."},name:{heading:"Nombre",description:"Descripción de esta notificación.",placeholders:{armed:"Notificar a {target} al armar",disarmed:"Notificar a {target} al desarmar",triggered:"Notificar a {target} cuando se dispare",untriggered:"Notify {target} when triggering stops",arm_failure:"Notificar a {target} si falla",arming:"Notificar a {target} cuando se vaya",pending:"Notificar a {target} cuando llegue"}},delete:{heading:"Eliminar automatización",description:"Eliminar esta automatización de forma permanente"}},actions:{test:"Pruébelo"}},new_action:{title:"Crear acción",description:"Este panel se puede utilizar para cambiar un dispositivo cuando cambia el estado de la alarma.",fields:{event:{heading:"Evento",description:"¿Cuándo debe ejecutarse la acción?"},area:{heading:"Área",description:"Área para la que se aplica el evento."},mode:{heading:"Modo",description:"Limita la acción a modos de armado específicos (opcional)"},entity:{heading:"Entidad",description:"Entidad sobre la que realizar la acción."},action:{heading:"Acción",description:"Acción a realizar en la entidad.",no_common_actions:"Las acciones solo se pueden asignar en modo YAML para las entidades seleccionadas."},name:{heading:"Nombre",description:"Descripción de esta acción.",placeholders:{armed:"Establecer {entity} en {state} al armar",disarmed:"Establecer {entity} en {state} al desarmar",triggered:"Establecer {entity} en {state} cuando se dispare",untriggered:"Set {entity} to {state} when triggering stops",arm_failure:"Establecer {entity} en {state} si falla",arming:"Establecer {entity} en {state} cuando se vaya",pending:"Establecer {entity} en {state} cuando llegue"}}}}}}},Aa={common:ka,components:wa,title:$a,panels:za},ja=Object.freeze({__proto__:null,common:ka,components:wa,default:Aa,panels:za,title:$a}),Ta={modes_short:{armed_away:"Eemal",armed_home:"Kodus",armed_night:"Ööseks",armed_custom_bypass:"Valikuline",armed_vacation:"Vacation"},enabled:"Lubatud",disabled:"Keelatud"},Sa={time_picker:{seconds:"sekundid",minutes:"minutid"},editor:{ui_mode:"Kasutajaliides",yaml_mode:"Koodiredaktor",edit_in_yaml:"Edit in YAML"},table:{filter:{label:"Filter items",item:"Filter by {name}",hidden_items:"{number} {number, plural,\n  one {item is}\n  other {items are}\n} hidden"}}},Oa="Alarm panel",xa={general:{title:"Üldsätted",cards:{general:{description:"Need seaded kehtivad kõikides valve olekutes.",fields:{disarm_after_trigger:{heading:"Häire summutamine",description:"Peale häire lõppu võta valvest maha miite ära valvesta uuesti."},ignore_blocking_sensors_after_trigger:{heading:"Ignoreeri blokeerivaid andureid uuesti valve alla panemisel",description:"Naaske valvestatud olekusse ilma kontrollimata andureid, mis võivad endiselt aktiivsed olla."},enable_mqtt:{heading:"Luba MQTT juhtimine",description:"Luba nupustiku juhtimist MQTT abil."},enable_master:{heading:"Luba põhivalvestus",description:"Loob olemi mis haldab kõiki valvestamise alasid korraga."}},actions:{setup_mqtt:"MQTT seadistamine",setup_master:"Põhivalvestuse sätted"}},modes:{title:"Režiimid",description:"Selles vaates seadistatakse valvestamise režiime.",modes:{armed_away:"Täielik valvestamine kui kedagi pole kodus. Kasutusel on kõik andurid.",armed_home:"Valvestatud kodus ei kasuta liikumisandureid kuid väisuksed ja aknad on valve all.",armed_night:"Valvestatud ööseks ei kasuta määratud liikumisandureid, välisperimeeter on valve all.",armed_vacation:"Armed vacation can be used as an extension to the armed away mode in case of absence for longer duration. The delay times and trigger responses can be adapted (as desired) to being distant from home.",armed_custom_bypass:"Valikulise valvestuse puhul saab määrata kasutatavad andurid."},number_sensors_active:"{number} {number, plural,\n  one {andur}\n  other {andurit}\n} aktiiv",fields:{status:{heading:"Status",description:"Controls whether the alarm can be armed in this mode."},exit_delay:{heading:"Ooteaeg valvestamisel",description:"Viivitus enne valvestamise rakendumist."},entry_delay:{heading:"Sisenemise viivitus",description:"Viivitus sisenemisel enne häire rakendumist."},trigger_time:{heading:"Häire kestus",description:"Sireeni jne. aktiveerimise kestus."}}},mqtt:{title:"MQTT sätted",description:"MQTT parameetrite seadistamine.",fields:{state_topic:{heading:"Oleku teema (topic)",description:"Teema milles avaldatakse oleku muutused."},event_topic:{heading:"Event topic",description:"Topic on which alarm events are published"},command_topic:{heading:"Käskude teema (topic)",description:"Teema milles avaldatakse valvestamise käsud."},require_code:{heading:"Nõua PIN koodi",description:"Käskude edastamiseks on vajalik PIN kood."},state_payload:{heading:"Määra olekute toimeandmed",item:"Määra oleku ''{state}'' toimeandmed"},command_payload:{heading:"Määra käskude toimeandmed",item:"Määra käsu ''{command}'' toimeandmed"}}},areas:{title:"Alad",description:"Alasid kasutatakse elamise jagamiseks valvetsoonideks.",no_items:"Valvestamise alad on loomata.",table:{remarks:"Ala teave",summary:"See ala sisaldab {summary_sensors} ja {summary_automations}.",summary_sensors:"{number} {number, plural,\n  one {andur}\n  other {andurit}\n}",summary_automations:"{number} {number, plural,\n  one {automatiseering}\n  other {automatiseeringut}\n}"},actions:{add:"Lisa"}}},dialogs:{create_area:{title:"Uus ala",fields:{copy_from:"Kopeeri sätted allikast:"}},edit_area:{title:"Ala ''{area}'' muutmine",name_warning:"NB! Nime muutmisel muutub ka olemi ID"},remove_area:{title:"Kas kustutada ala?",description:"Kas kustutada see ala? Ala kaasab andurid {sensors} ja automatiseeringud {automations} mis samuti eemaldatakse."},edit_master:{title:"Põhiala seaded"},disable_master:{title:"Kas keelata põhiala?",description:"Kas keelata põhiala? Ala kaasab andurid {sensors} ja automatiseeringud {automations} mis samuti eemaldatakse.."}}},sensors:{title:"Andurid",cards:{sensors:{description:"Kasutusel olevad andurid. Klõpsa olemil, et seadistada.",table:{no_items:"Andureid pole lisatud. Alustuseks lisa mõni andur.",no_area_warning:"Sensor is not assigned to any area.",arm_modes:"Valvestamise olek",always_on:"(alati)"}},add_sensors:{title:"Andurite lisamine",description:"Lisa veel andureid. Mõistlik on panna neile arusaadav nimi (friendly_name).",no_items:"Puuduvad valvestamiseks sobivad Home Assistanti olemid. Lisatavad olemid peavad olema olekuandurid (binary_sensor).",table:{type:"Detected type"},actions:{add_to_alarm:"Lisa valvesüsteemile",filter_supported:"Hide items with unknown type"}},editor:{title:"Andurite sätted",description:"Muuda olemi ''{entity}'' sätteid.",fields:{entity:{heading:"Olem",description:"Selle anduriga seotud olem"},area:{heading:"Ala",description:"Vali ala kus see andur asub."},group:{heading:"Group",description:"Group with other sensors for combined triggering."},device_type:{heading:"Seadme tüüp",description:"Vali anduri tüüp, et automaatselt rakendada sobivad sätted.",choose:{door:{name:"Uks",description:"Uks, värav või muu piire mida kasutatakse sisenemiseks või väljumiseks."},window:{name:"Aken",description:"Aken või uks mida ei kasutata sisenemiseks nagu rõduuks."},motion:{name:"Liikumisandur",description:"Kohaloleku andurid mille rakendumiste vahel on viide."},tamper:{name:"Terviklikkus",description:"Anduri muukimine või klaasipurustusandur jms."},environmental:{name:"Ohu andurid",description:"Suitsu või gaasilekke andur, veeleke jne. (ei ole seotud sissetungimisega)."},other:{name:"Tavaandur"}}},always_on:{heading:"Alati kasutusel",description:"Andur käivitab häire igas valve olekus."},modes:{heading:"Valve olekute valik",description:"Valve olekud kus seda andurit kasutatakse."},arm_on_close:{heading:"Valvesta sulgemisel",description:"Selle anduri rakendumisel valvestatakse kohe ilma viiveta."},use_exit_delay:{heading:"Use exit delay",description:"Sensor is allowed to be active when the exit delay starts."},use_entry_delay:{heading:"Use entry delay",description:"Sensor activation triggers the alarm after the entry delay rather than directly."},entry_delay:{heading:"Entry delay",description:"Override the entry delay (as configured for the arm mode) with a delay specific to the sensor."},delay_on:{heading:"Delay on",description:"Sensor must remain active for this duration before triggering. Resets if sensor deactivates."},allow_open:{heading:"Lahkumisviivitus",description:"See andur ei aktiveeru enne lahkumisviivituse lõppu."},auto_bypass:{heading:"Bypass automatically",description:"Exclude this sensor from the alarm if it is open while arming.",modes:"Modes in which sensor may be bypassed"},trigger_unavailable:{heading:"Andurite saadavus",description:"Käivita häire kui andur muutub kättesaamatuks."}},actions:{toggle_advanced:"Täpsemad sätted",remove:"Eemalda",setup_groups:"Setup groups"},errors:{description:"Palun paranda jägmised vead:",no_area:"Ala pole määratud",no_modes:"Anduri tüüp on määramata, ei tea kuida kasutada",no_auto_bypass_modes:"No modes are selected for the sensor may be automatically bypassed"}}},dialogs:{manage_groups:{title:"Manage sensor groups",description:"In a sensor group multiple sensors must be activated within a time period before the alarm is triggered.",no_items:"No groups yet",actions:{new_group:"New group"}},create_group:{title:"New sensor group",fields:{name:{heading:"Name",description:"Name for sensor group"},timeout:{heading:"Time-out",description:"Time period during which consecutive sensor activations triggers the alarm."},event_count:{heading:"Kogus",description:"Erinevate andurite arv, mis tuleb häire käivitamiseks aktiveerida."},sensors:{heading:"Sensors",description:"Select the sensors which are contained by this group."}},errors:{invalid_name:"Invalid name provided.",insufficient_sensors:"At least 2 sensors need to be selected."}},edit_group:{title:"Edit sensor group ''{name}''"}}},codes:{title:"Koodid",cards:{codes:{description:"Valvestuskoodide muutmine.",fields:{code_arm_required:{heading:"Valvestamine koodiga",description:"Valvestamiseks tuleb sisestada kood"},code_disarm_required:{heading:"Valvest vabastamise kood",description:"Valvest vabastamiseks tulem sisestada kood"},code_mode_change_required:{heading:"Nõua režiimi vahetamiseks koodi",description:"Aktiivse valverežiimi muutmiseks tuleb esitada kehtiv kood."},code_format:{heading:"Koodi vorming",description:"Kasutajaliidese koodi tüübid.",code_format_number:"PIN kood",code_format_text:"Salasõna"}}},user_management:{title:"Kasutajate haldus",description:"Igal kasutajal on oma juhtkood.",no_items:"Kasutajaid pole määratud",actions:{new_user:"Uus kasutaja"}},new_user:{title:"Lisa uus kasutaja",description:"Valvesüsteemi kasutaja lisamine.",fields:{name:{heading:"Nimi",description:"Kasutaja nimi."},code:{heading:"Valvestuskood",description:"Selle kasutaja kood."},confirm_code:{heading:"Koodi kinnitamine",description:"Sisesta sama kood uuesti."},can_arm:{heading:"Tohib valvestada",description:"Koodi sisestamine valvestab."},can_disarm:{heading:"Tohib valvest maha võtta",description:"Koodi sisestamine võtab valvest maha."},is_override_code:{heading:"Alistuskood",description:"Koodi sisestamine käivitab kohese häire"},area_limit:{heading:"Restricted areas",description:"Limit user to control only the selected areas"}},errors:{no_name:"Nimi puudub.",no_code:"Kood peab olema vhemalt 4 tärki.",code_mismatch:"Sisestatud koodid ei klapi."}},edit_user:{title:"Muuda kasutaja sätteid",description:"Muuda kasutaja ''{name}'' sätteid.",fields:{old_code:{heading:"Kehtiv kood",description:"Kehtiv kood, jäta tühjaks kui ei taha muuta."}}}}},actions:{title:"Toimingud",cards:{notifications:{title:"Teavitused",description:"Halda saadetavaid teavitusi",table:{no_items:"Teavitusi pole veel loodud.",no_area_warning:"Action is not assigned to any area."},actions:{new_notification:"Uus teavitus"}},actions:{description:"Arenduses, mõeldud seadmete lülitamiseks.",table:{no_items:"Toiminguid pole veel määratud."},actions:{new_action:"Uus toiming"}},new_notification:{title:"Loo teavitus",description:"Uue teavituse loomine.",trigger:"Condition",action:"Task",options:"Options",fields:{event:{heading:"Sündmus",description:"Mille puhul teavitada",choose:{armed:{name:"Valvestatud",description:"Valvestamine oli edukas"},disarmed:{name:"Valvest maas",description:"Valve mahavõtmine õnnestus"},triggered:{name:"Häire",description:"Valvesüsteem andis häire"},untriggered:{name:"Alarm not longer triggered",description:"The triggered state of the alarm has ended"},arm_failure:{name:"Valvestamine nurjus",description:"Valvestamine ei õnnestunud mõne anduri oleku või vea tõttu"},arming:{name:"Valvestamise eelne viivitus algas",description:"Algas valvestamise eelviide, majast võib lahkuda."},pending:{name:"Sisenemise viide rakendus",description:"Märgati sisenemist, häire rakendub peale viidet."}}},mode:{heading:"Olek",description:"Millises valve olekus teavitada (valikuline)"},title:{heading:"Päis",description:"Teavitussõnumi päis"},message:{heading:"Sisu",description:"Teavitussõnumi tekst",insert_wildcard:"Insert wildcard",placeholders:{armed:"The alarm is set to {{arm_mode}}",disarmed:"The alarm is now OFF",triggered:"The alarm is triggered! Cause: {{open_sensors}}.",untriggered:"The alarm is not longer triggered.",arm_failure:"The alarm could not be armed right now, due to: {{open_sensors}}.",arming:"The alarm will be armed soon, please leave the house.",pending:"The alarm is about to trigger, disarm it quickly!"}},open_sensors_format:{heading:"Format for open_sensors wildcard",description:"Choose which sensor information in inserted in the message",options:{default:"Names and states",short:"Names only"}},arm_mode_format:{heading:"Translation for arm_mode wildcard",description:"Choose in which language the arm mode is inserted in the message"},target:{heading:"Saaja",description:"Seade millele edastada teavitus"},media_player_entity:{heading:"Meediamängija olem",description:"Meediamängijad sõnumi esitamiseks."},name:{heading:"Nimi",description:"Teavituse kirjeldus",placeholders:{armed:"Notify {target} upon arming",disarmed:"Notify {target} upon disarming",triggered:"Notify {target} when triggered",untriggered:"Notify {target} when triggering stops",arm_failure:"Notify {target} on failure",arming:"Notify {target} when leaving",pending:"Notify {target} when arriving"}},delete:{heading:"Delete automation",description:"Permanently remove this automation"}},actions:{test:"Try it"}},new_action:{title:"Loo toiming",description:"Seadme oleku muutmine valve oleku muutmisel.",fields:{event:{heading:"Sündmus",description:"Millisel juhul käivitada toiming"},area:{heading:"Ala",description:"Ala millele sündmus rakendub."},mode:{heading:"Olek",description:"Millises valve olekus toiming käivitada (valikuline)"},entity:{heading:"Olem",description:"Toimingu olem"},action:{heading:"Toiming",description:"Olemi toiming",no_common_actions:"Actions can only be assigned in YAML mode for the selected entities."},name:{heading:"Nimi",description:"Toimingu kirjeldus",placeholders:{armed:"Set {entity} to {state} upon arming",disarmed:"Set {entity} to {state} upon disarming",triggered:"Set {entity} to {state} when triggered",untriggered:"Set {entity} to {state} when triggering stops",arm_failure:"Set {entity} to {state} on failure",arming:"Set {entity} to {state} when leaving",pending:"Set {entity} to {state} when arriving"}}}}}}},Ca={common:Ta,components:Sa,title:Oa,panels:xa},Ea=Object.freeze({__proto__:null,common:Ta,components:Sa,default:Ca,panels:xa,title:Oa}),Ma={modes_short:{armed_away:"Absence",armed_home:"Présence",armed_night:"Nuit",armed_custom_bypass:"Personnalisé",armed_vacation:"Vacances"},enabled:"Actif",disabled:"Inactif"},Na={time_picker:{seconds:"secondes",minutes:"minutes"},editor:{ui_mode:"Afficher l'éditeur visuel",yaml_mode:"Afficher l'éditeur de code",edit_in_yaml:"Editer en YAML"},table:{filter:{label:"Filtrer par items",item:"Filtrer par {name}",hidden_items:"{number} {number, plural,\n  one { item est caché}\n  other { items sont cachés}\n} "},search:{label:"Rechercher",clear:"Effacer la recherche"}}},La="Configuration de l'alarme",Ha={general:{title:"Généraux",cards:{general:{description:"Ce panneau définit les paramètres globaux de l'alarme.",fields:{disarm_after_trigger:{heading:"Désactivation après déclenchement",description:"Lorsque le temps de fonctionnement de la sirène est écoulé, désactive l'alarme au lieu de la réactiver."},ignore_blocking_sensors_after_trigger:{heading:"Ignorer les capteurs de blocage lors du réarmement",description:"Revenez à l'état armé sans vérifier les capteurs qui peuvent encore être actifs."},enable_mqtt:{heading:"Utilisation avec MQTT",description:"Permet au panneau d'alarme d'être contrôlé via MQTT."},enable_master:{heading:"Activation de commande centralisée",description:"Créer une entité pour piloter toutes les zones en même temps."}},actions:{setup_mqtt:"Configuration MQTT",setup_master:"Configuration pricipale"}},modes:{title:"Modes",description:"Ce panneau définit le mode de gestion pour chaque type d'activation.",modes:{armed_away:"Ce mode sera utilisé lorsque toutes les personnes auront quitté la maison. Toutes les portes et fenêtres permettant l'accès à la maison seront surveillées, les détecteurs de mouvement à l'intérieur de la maison seront opérationnels.",armed_home:"Ce mode sera utilisée lorsque des personnes sont dans la maison. Toutes les portes et fenêtres permettant l'accès à la maison seront surveillées (périmétrie), les détecteurs de mouvement à l'intérieur de la maison seront inopérants.",armed_night:"Ce mode sera utilisé lors du réglage de l'alarme avant de s'endormir. Toutes les portes et fenêtres permettant l'accès à la maison seront surveillées, et les capteurs de mouvement sélectionnés (ex : rez de chaussée) dans la maison seront opérationnels.",armed_vacation:"Ce mode peut être utilisé comme une extension du mode armé absent en cas d'absence pour une durée plus longue. Les temps de retard et les réponses de déclenchement peuvent être adaptés (au choix) à l'éloignement du domicile.",armed_custom_bypass:"Ce mode supplémentaire permet de définir votre propre périmètre de sécurité."},number_sensors_active:"{number} {number, plural,\n  one {capteur actif}\n  other {capteurs actifs}\n} ",fields:{status:{heading:"Statut",description:"Active l'alarme dans ce mode."},exit_delay:{heading:"Délai pour sortir",description:"Lors de l'activation, pendant cette période, les capteurs ne déclencheront pas l'alarme."},entry_delay:{heading:"Délai pour entrer",description:"Temps d'attente avant que l'alarme ne se déclenche après détection d'un des capteurs."},trigger_time:{heading:"Temps de fonctionnement avant réarmement",description:"Temps pendant lequel l'alarme restera dans l'état déclenché après intrusion."}}},mqtt:{title:"Configuration MQTT",description:"Ce panneau peut être utilisé pour la configuration de l'interface MQTT.",fields:{state_topic:{heading:"Etat des données",description:"Topic sur lequel les mises à jour d'état sont publiées."},event_topic:{heading:"Evènement de données",description:"Topic sur lequel les évènements d'état sont publiés."},command_topic:{heading:"Commande de données",description:"Topic sur lequel les commandes d'armement / désarmement sont envoyées."},require_code:{heading:"Code requis",description:"Exige que le code soit envoyé avec la commande."},state_payload:{heading:"Configurer une valeur par état",item:"Définir une valeur pour l'état ''{state}''."},command_payload:{heading:"Configurer une valeur par commande",item:"Définir une valeur pour la commande ''{command}''."}}},areas:{title:"Zones",description:"Les zones peuvent être utilisées pour diviser votre système d'alarme en plusieurs secteurs.",no_items:"Il n'y a pas encore de zone définie.",table:{remarks:"Remarque",summary:"Cette zone contient {summary_sensors} et {summary_automations}.",summary_sensors:"{number} {number, plural,\n  one {capteur}\n  other {capteurs}\n}",summary_automations:"{number} {number, plural,\n  one {automatisation}\n  other {automatisations}\n}"},actions:{add:"Ajouter"}},import_alarmo:{title:"Importer depuis Alarmo",description:"Une configuration Alarmo d'origine a été trouvée. L'import copie ses zones, capteurs, codes, automatisations et réglages dans Alarmo Plus. L'entrée Alarmo d'origine est ensuite supprimée pour qu'Alarmo Plus reprenne ses entités (une copie des données importées reste dans .storage/alarmo_plus.import_backup).",action:"Importer depuis Alarmo",confirm:"Importer la configuration d'Alarmo et supprimer l'entrée Alarmo d'origine ? Votre configuration Alarmo Plus actuelle sera remplacée.",done:"Import terminé : {areas} zone(s), {sensors} capteur(s). Redémarrez Home Assistant maintenant, puis désinstallez les fichiers de l'Alarmo d'origine.",failed:"L'import a échoué."},panel_access:{title:"Accès au panneau",description:"Les administrateurs ont toujours accès. Donnez accès au panneau Alarmo à ces autres utilisateurs de Home Assistant :"}},dialogs:{create_area:{title:"Nouvelle zone",fields:{copy_from:"Copier les paramètres"}},edit_area:{title:"Editer la zone ''{area}''",name_warning:"Note : Changer le nom, changera l'entity ID"},remove_area:{title:"Suppression de zone ?",description:"Êtes-vous sur de vouloir supprimer cette zone ? Cette zone contient {sensors} capteur(s) et {automations} automatisation(s), qui seront également supprimés."},edit_master:{title:"Configuration principale"},disable_master:{title:"Désactiver la configuration principale ?",description:"Êtes-vous sur de vouloir supprimer la configuration principale ? Cette zone contient {automations} automatisation(s), qui seront également supprimées."}}},sensors:{title:"Capteurs",tabs:{normal:"Alarme normale",silent:"Alarme silencieuse",add:"Ajouter un capteur"},cards:{sensors:{no_silent_items:"Aucun capteur silencieux. Ajoutez-en depuis l'onglet « Ajouter un capteur ».",description:"Capteurs actuellement configurés. Cliquez sur une entité pour apporter des modifications.",table:{no_items:"Il n'y a pas encore de capteur ajouté à l'alarme. Assurez-vous de les ajouter d'abord.",no_area_warning:"Le capteur n'est affecté à aucune zone.",arm_modes:"Type d'activation",always_on:"(Toujours)",type:"Type",area:"Zone"},health:{title:"État",alert_title:"Capteurs qui demandent votre attention",status:{ok:"OK",watch:"À surveiller",check:"À vérifier",failed:"Ne répond plus"},reasons:{battery_low:"batterie faible",unavailable:"indisponible",entity_missing:"entité introuvable",silent:"silencieux depuis {time}"},usually:"(habituellement toutes les {time})"}},add_sensors:{title:"Ajouter un capteur",description:"Ajoutez plus de capteurs. Assurez-vous que vos capteurs ont un nom personnalisé afin de pouvoir les identifier.",no_items:"Aucune entité HA disponible ne peut être configurée pour l'alarme. Assurez-vous d'inclure les entités de type binary_sensor.",table:{type:"Type de détection"},actions:{silent_option:"Ajouter comme capteur d'alarme silencieuse",add_to_alarm:"Ajouter à l'alarme",filter_supported:"Masquer les éléments de type inconnu"}},editor:{title:"Editer un capteur",description:"Configurer les paramètres du capteur ''{entity}''.",fields:{entity:{heading:"Entité",description:"Entité associée à ce capteur"},area:{heading:"Zone",description:"Sélectionner une zone contenant ce capteur."},group:{heading:"Groupe",description:"Grouper avec d'autres capteurs pour un déclenchement combiné."},device_type:{heading:"Type de détection",description:"Choisissez un type de détection pour appliquer automatiquement les paramètres appropriés.",choose:{door:{name:"Porte",description:"Une porte, un portail ou une autre entrée utilisée pour entrer / sortir de la maison."},window:{name:"Fenêtre",description:"Une fenêtre, ou une porte non utilisée pour entrer dans la maison comme un balcon."},motion:{name:"Mouvement",description:"Capteur de présence ou appareil similaire présentant un délai entre les activations."},tamper:{name:"Effraction",description:"Détection d'arrachage du capteur, capteur de bris de verre, etc."},environmental:{name:"Détecteur Environmental",description:"Détecteur de fumée / gaz, détecteur de fuite, etc. (non lié à la protection anti-effraction)."},other:{name:"Générique"}}},always_on:{heading:"Toujours en service",description:"Le capteur doit toujours déclencher l'alarme."},modes:{heading:"Mode possible",description:"Modes d'alarme dans lesquels ce capteur est actif."},arm_on_close:{heading:"Activer après fermeture",description:"Après la désactivation de ce capteur, le délai de sortie restant sera automatiquement ignoré."},use_exit_delay:{heading:"Utiliser le délai de sortie",description:"Le capteur sera actif à la fin du délai de sortie."},use_entry_delay:{heading:"Utiliser le délai d'entrée",description:"L'activation du capteur déclenche l'alarme après le délai d'entrée plutôt qu'instantanément."},entry_delay:{heading:"Délai pour entrer",description:"Remplacez le délai (tel que défini pour le mode de sécurité) par une valeur spécifique."},delay_on:{heading:"Delay on",description:"Sensor must remain active for this duration before triggering. Resets if sensor deactivates."},allow_open:{heading:"Autoriser l'ouverture lors de l'activation",description:"Permet à ce capteur d'être actif, peu de temps après votre départ afin qu'il ne bloque pas l'armement."},auto_bypass:{heading:"Bypass automatique",description:"Exclut ce capteur de l'alarme s'il est ouvert lors de l'armement.",modes:"Modes dans lesquels le capteur peut être ignoré"},trigger_unavailable:{heading:"Déclenchement lorsqu'il n'est pas disponible",description:"Lorsque l'état du capteur devient `` indisponible '', cela activera l'alarme."},silent:{heading:"Déclenchement silencieux",description:"Quand ce capteur déclenche l'alarme, elle est silencieuse : les actions réglées sur « alarmes normales seulement » ne s'exécutent pas. Utilisez l'option « Alarmes silencieuses » de vos actions pour choisir ce qui se passe."}},actions:{toggle_advanced:"Paramètres avancées",remove:"Supprimer",setup_groups:"Configuration de Groupe"},errors:{description:"Veuillez corriger les erreurs suivantes :",no_area:"Aucune zone n'est sélectionnée",no_modes:"Aucun mode sélectionné pour lequel le capteur doit être actif",no_auto_bypass_modes:"Aucun mode n'est sélectionné car le capteur peut être automatiquement ignoré"}}},dialogs:{manage_groups:{title:"Gérer les groupes de capteurs",description:"Dans un groupe de capteurs, plusieurs capteurs doivent être activés dans un laps de temps avant que l'alarme ne se déclenche.",no_items:"Aucun groupe",actions:{new_group:"Nouveau groupe"}},create_group:{title:"Nouveau groupe de capteurs",fields:{name:{heading:"Nom",description:"Nom du nouveau groupe de capteurs"},timeout:{heading:"Laps de temps",description:"Période de temps pendant laquelle les activations consécutives du capteur déclenchent l'alarme."},event_count:{heading:"nombre d'événements",description:"Nombre de capteurs différents qui doivent être activés pour déclencher l'alarme."},sensors:{heading:"Capteurs",description:"Sélectionnez les capteurs qui sont contenus dans ce groupe."}},errors:{invalid_name:"Nom fourni non valide.",insufficient_sensors:"Au moins 2 capteurs doivent être sélectionnés."}},edit_group:{title:"Editer le groupe de capteurs ''{name}''"}}},codes:{title:"Codes",cards:{codes:{description:"Gestion des paramètres des codes.",fields:{code_arm_required:{heading:"Utiliser un code pour l'activation",description:"Code requis pour l'activation de l'alarme"},code_disarm_required:{heading:"Utiliser un code pour la désactivation",description:"Code requis pour la désactivation de l'alarme"},code_mode_change_required:{heading:"Exiger un code pour changer de mode",description:"Un code valide doit être fourni pour changer le mode d'armement en cours."},code_format:{heading:"Format du code",description:"Définit le type d'entrée pour la carte d'alarme Lovelace.",code_format_number:"Pincode",code_format_text:"Password"},push_actions_without_code:{heading:"Autoriser les boutons de notification sans code",description:"Les boutons d'une notification (désarmer, armer, forcer l'armement...) ne peuvent pas demander de code. Quand un code est exigé, ils sont ignorés sauf si vous activez ceci. Toute personne pouvant appuyer sur un tel bouton depuis un téléphone enregistré, ou déclencher l'évènement correspondant, peut alors armer ou désarmer sans le code."}}},user_management:{title:"Gestion des utilisateurs",description:"Chaque utilisateur a son propre code pour activer / désactiver l'alarme.",no_items:"Il n'y a aucun utilisateur de défini",actions:{new_user:"Nouvel utilisateur"}},new_user:{title:"Créer un nouvel utilisateur",description:"Des utilisateurs peuvent être créés pour donner accès au fonctionnement de l'alarme.",fields:{name:{heading:"Nom",description:"Nom de l'utilisateur."},code:{heading:"Code",description:"Code personnel de l'utilisateur."},confirm_code:{heading:"Confirmation du code",description:"Répèter le code."},can_arm:{heading:"Demande de code pour l'activation",description:"Entrer ce code pour activer l'alarme."},can_disarm:{heading:"Demande de code pour désactivation",description:"Entrer ce code pour désactiver l'alarme."},is_override_code:{heading:"Code de sécurité",description:"La saisie de ce code forcera l'activation l'alarme."},area_limit:{heading:"Zones Restreintes",description:"L'utilisateur ne peut contrôler uniquement les zones sélectionnées."}},errors:{no_name:"Aucun nom saisi.",no_code:"Le code doit contenir 4 caractères/chiffres minimum.",code_mismatch:"Les codes sont différents."}},edit_user:{title:"Editer l'utilisateur",description:"Changer la configuration pour l'utilisateur ''{name}''.",fields:{old_code:{heading:"Code utilisé",description:"Code actuel, laissez vide pour ne rien changer."}}}}},actions:{title:"Actions",cards:{notifications:{title:"Notifications",description:"À l'aide de ce panneau, vous pouvez gérer les notifications à envoyer lors d'un évènement d'alarme.",table:{no_items:"Il n'y a aucune notification de créée.",no_area_warning:"L'action n'est affectée à aucune zone."},actions:{new_notification:"Nouvelle notification"}},actions:{description:"Ce panneau est utilisé pour changer d'état les appareils de votre choix.",table:{no_items:"Il n'y a aucune action de créée."},actions:{new_action:"Nouvelle action"}},new_notification:{title:"Créer une notification",description:"Créer une nouvelle notification.",trigger:"Condition",action:"Action",options:"Options",fields:{event:{heading:"Évènement",description:"Détermine quand la notification doit être envoyée.",choose:{armed:{name:"Alarme activée",description:"L'alarme s'est correctement activée."},disarmed:{name:"Alarme désactivée",description:"L'alarme est désactivée."},triggered:{name:"Alarme déclenchée",description:"L'alarme est déclenchée."},untriggered:{name:"L'alarme n'est plus déclenchée",description:"Le temps de déclenchement de l'alarme est terminé."},arm_failure:{name:"Armement impossible",description:"L'armement est impossible dû à un ou plusieurs capteurs."},arming:{name:"Délai de sortie activé",description:"Le délai de sortie est activé, vous devez quitter la maison."},pending:{name:"Délai d'entrée activé",description:"Le délai d'entrée est activé, sans action de désarmement, l'alarme va se déclencher."},sensor_problem:{name:"Un capteur demande votre attention",description:"Un capteur utilisé par Alarmo a une batterie faible ou ne communique plus."},sensor_ok:{name:"Un capteur est de nouveau en ordre",description:"Un capteur qui demandait votre attention communique de nouveau normalement."}}},mode:{heading:"Mode",description:"Limite la notification à un mode spécifique (optionnel)"},title:{heading:"Titre",description:"Titre du message de la notification",placeholders:{sensor_problem:"Capteur de l'alarme à vérifier",sensor_ok:"Capteur de l'alarme de nouveau en ordre"}},message:{heading:"Message",description:"Contenu du message de la notification",insert_wildcard:"Inserer la wildcard",placeholders:{armed:"L'alarme est réglée sur {{arm_mode}}",disarmed:"L'alarme est maintenant désactivée",triggered:"L'alarme s'est déclenchée ! Cause : {{open_sensors}}.",untriggered:"L'alarme n'est plus déclenchée.",arm_failure:"L'alarme n'a pas pu être armée pour le moment, à cause de : {{open_sensors}}.",arming:"L'alarme sera bientôt armée, veuillez quitter la maison.",pending:"L'alarme est sur le point de se déclencher, désarmez-la rapidement !",sensor_problem:"Capteur à vérifier : {{sensor_name}} ({{sensor_reason}}).",sensor_ok:"{{sensor_name}} est de nouveau en ordre."}},open_sensors_format:{heading:"Format pour les 'open_sensors wildcard'",description:"Choisissez les informations du capteur à insérer dans le message",options:{default:"Noms et états",short:"Noms seulement"}},arm_mode_format:{heading:"Traduction pour 'arm_mode wildcard'",description:"Choisissez dans quelle langue le mode d'armement est inséré dans le message"},target:{heading:"Cible",description:"Appareil recevant le message"},media_player_entity:{heading:"Entité du lecteur multimédia",description:"Lecteurs multimédias pour lire le message."},name:{heading:"Nom",description:"Description de la notification",placeholders:{armed:"Notifie {target} à l'armement",disarmed:"Notifie {target} au désarmement",triggered:"Notifie {target} au déclenchement",untriggered:"Notifie {target} quand le temps de déclenchement est terminé",arm_failure:"Notifie {target} en cas d'échec de l'armement",arming:"Notifie {target} lors du départ de la maison",pending:"Notifie {target} lors du retour à la maison",sensor_problem:"Notifier {target} quand un capteur demande votre attention",sensor_ok:"Notifier {target} quand un capteur est de nouveau en ordre"}},delete:{heading:"Supprimer l'automatisme",description:"Supprimer définitivement cet automatisme"},extra_targets:{heading:"Cibles supplémentaires",description:"Facultatif. Ces cibles reçoivent la même notification, par exemple les téléphones des autres membres de la famille."}},actions:{test:"Essai"},test_prefix:"[TEST]"},new_action:{title:"Créer une action",description:"Ce panneau peut être utilisé pour commuter un appareil lorsque l'état de l'alarme change.",fields:{event:{heading:"Evènement",description:"Détermine quand l'action doit être exécutée."},area:{heading:"Zone",description:"Zone pour laquelle l'évènement s'applique."},mode:{heading:"Mode",description:"Limite l'action à un mode spécifique (optionnel)."},entity:{heading:"Entité",description:"Entité sur laquelle effectuer une action."},action:{heading:"Action",description:"Action à exécuter sur l'entité",no_common_actions:"Les actions ne peuvent être affectées qu'en mode YAML pour les entités sélectionnées."},name:{heading:"Nom",description:"Description de l'action",placeholders:{armed:"Mettre {entity} à {state} lors de l'armement",disarmed:"Mettre {entity} à {state} lors du désarmement",triggered:"Mettre {entity} à {state} lors du déclenchement de l'alarme",untriggered:"Mettre {entity} à {state} quand le temps de déclenchement s'arrête",arm_failure:"Mettre {entity} à {state} en cas d'échec de l'armement",arming:"Mettre {entity} à {state} lors du départ de la maison",pending:"Mettre {entity} à {state} lors du retour à la maison",sensor_problem:"Mettre {entity} sur {state} quand un capteur demande votre attention",sensor_ok:"Mettre {entity} sur {state} quand un capteur est de nouveau en ordre"}}}},filters:{sensors:{heading:"Seulement pour ces capteurs",description:"Facultatif. L'action ne s'exécute que si l'un de ces capteurs est à l'origine de l'évènement. Laissez vide pour tous les capteurs."},silent:{heading:"Alarmes silencieuses",description:"Choisit si l'action s'exécute pour les alarmes normales, silencieuses, ou les deux. Les sirènes doivent être limitées aux alarmes normales.",any:"Normales et silencieuses",normal:"Alarmes normales seulement",silent:"Alarmes silencieuses seulement"}}},table:{event:"Évènement",area:"Zone"}},presence:{title:"Simulation de présence",cards:{simulations:{description:"Rejoue le comportement enregistré de vos lumières, volets et autres appareils quelques jours plus tard, pour que la maison paraisse habitée en votre absence.",no_items:"Aucune simulation de présence pour le moment.",imported:"{number, plural,\n  =0 {Aucune simulation à importer.}\n  one {# simulation importée.}\n  other {# simulations importées.}\n}",fields:{entities:"Entités",status:"Actif",lighting:"Lampes",shutters:"Volets",modes:"Démarrage auto",next:"Prochaine action"},actions:{new_simulation:"Nouvelle simulation",import:"Importer depuis presence_simulation"},manual:"Manuel"},editor:{title_new:"Nouvelle simulation",title_edit:"Modifier la simulation",description:"Une simulation rejoue l'historique des entités choisies. Activez-la avec son interrupteur (ou le service alarmo.presence_start), par exemple depuis une automatisation Alarmo.",fields:{name:{heading:"Nom",description:"Nom de l'interrupteur qui démarre et arrête cette simulation."},entities:{heading:"Entités",description:"Lumières, volets, interrupteurs... à simuler. Les groupes sont remplacés par leurs membres."},labels:{heading:"Étiquettes",description:"Toutes les entités portant l'une de ces étiquettes sont aussi simulées."},delta:{heading:"Jours d'historique",description:"Nombre de jours d'historique dans lesquels piocher (14 ou plus donne plus de variété). Le recorder doit conserver au moins ce nombre de jours."},random:{heading:"Décalage aléatoire (secondes)",description:"Chaque évènement est décalé d'une durée aléatoire jusqu'à cette valeur. 0 désactive."},brightness:{heading:"Luminosité des lumières (%)",description:"Luminosité fixe des lumières. 0 conserve la luminosité enregistrée."},interval:{heading:"Intervalle de vérification (secondes)",description:"Rapidité de prise en compte d'un arrêt. Une petite valeur consomme plus de ressources."},restore_states:{heading:"Restaurer les états",description:"Remet les lampes et autres appareils dans leur état précédent à l'arrêt de la simulation (les volets ont leur propre réglage)."},unavailable_as_off:{heading:"Indisponible = éteint",description:"Nécessaire pour les appareils qui deviennent indisponibles au lieu de s'éteindre."},modes:{heading:"Modes de l'alarme",description:"La simulation démarre seule quand l'alarme passe dans l'un de ces modes, et s'arrête quand elle en sort. Laissez vide pour ne la démarrer que manuellement."},keep_on_entities:{heading:"Lampes qui restent allumées",description:"Lampes qui restent allumées si elles le sont déjà quand il fait nuit (soir/nuit), au lieu d'être éteintes par la simulation."},illuminance_entity:{heading:"Capteur de luminosité",description:"Facultatif. Il fait nuit quand la valeur du capteur est sous le seuil de nuit réglé juste en dessous (dans l'unité du capteur, souvent des lux - à adapter à votre capteur). Sans capteur, il fait nuit quand le soleil est sous l'horizon."},illuminance_threshold:{heading:"Seuil de nuit (lx)",description:"En dessous de cette valeur, il fait nuit. Utilisez l'unité de votre capteur (lux pour la plupart). Utilisé uniquement si un capteur de luminosité est choisi."},variety:{heading:"Varier les jours",description:"Chaque jour de la simulation rejoue une journée enregistrée tirée au hasard dans l'historique, jamais la même deux fois de suite, au lieu de « le même jour de la semaine dernière ». Évite qu'un jeudi ressemble exactement au jeudi précédent, semaine après semaine."},same_day_type:{heading:"Jours de semaine comme jours de semaine",description:"Un jour de semaine rejoue un autre jour de semaine, un jour de week-end rejoue un jour de week-end (mais pas forcément le même jour). Désactivez pour tirer parmi tous les jours."}},errors:{no_name:"Veuillez saisir un nom.",no_entities:"Sélectionnez au moins une entité ou une étiquette."},status:{title:"État",running:"La simulation est en cours.",stopped:"La simulation est arrêtée.",active:"Entités actives",snapshot_ready:"Historique sauvegardé : {number} évènements capturés le {date}.",snapshot_missing:"Aucun historique sauvegardé : le recorder est utilisé.",automatic:"Démarrée par le mode de l'alarme",next:"Prochains évènements",shutters_next:"Prochain mouvement des volets",shutter_open:"ouverture",shutter_close:"fermeture",shutters_heat:"baissés à cause de la chaleur",source_day:"Aujourd'hui rejoue"},actions:{start:"Démarrer",stop:"Arrêter",snapshot:"Sauvegarder l'historique maintenant",help:"Démarrer / Arrêter lance ou coupe la simulation tout de suite, comme l'interrupteur (utile pour tester). Sauvegarder l'historique enregistre localement les derniers jours d'historique, pour que la simulation continue de fonctionner même si le recorder les purge."},sections:{general:{title:"Général",description:"Nom, démarrage automatique avec l'alarme, et fonctionnement de la simulation."},automatic:{title:"Démarrage automatique",description:"Laisse l'alarme démarrer et arrêter la simulation toute seule."},behavior:{title:"Comportement",description:"Façon dont l'historique est rejoué."},night:{title:"Lampes allumées la nuit",description:"Lampes qui restent allumées si elles le sont déjà quand il fait nuit."},shutters:{title:"Volets roulants",description:"Ouvre les volets électriques le matin et les ferme le soir, comme quelqu'un qui habite là, et les baisse quand il fait chaud et très clair."},lighting:{title:"Éclairage et appareils",description:"Les lampes et autres appareils à simuler, leur luminosité, et les lampes qui restent allumées la nuit."},realism:{title:"Réalisme",description:"Comment l'historique enregistré est rejoué pour que ça ne se répète pas."}},shutters:{enabled:{heading:"Simuler les volets",description:"Les volets choisis suivent ce programme pendant la simulation, au lieu de rejouer leur historique."},entities:{heading:"Volets",description:"Les entités cover à ouvrir et fermer."},open:{heading:"Ouverture",description:"Quand les volets s'ouvrent le matin."},close:{heading:"Fermeture",description:"Quand les volets se ferment le soir."},modes:{sunrise:"Autour du lever du soleil",sunset:"Autour du coucher du soleil",time:"À heure fixe"},offset:{heading:"Décalage (minutes)",description:"Minutes après le lever/coucher du soleil (négatif = avant)."},time:{heading:"Heure",description:"Heure de la journée (HH:MM)."},random:{heading:"Décalage aléatoire (minutes)",description:"L'ouverture et la fermeture sont décalées jusqu'à ce nombre de minutes, différemment chaque jour."},stagger:{heading:"Délai entre les volets (secondes)",description:"Les volets bougent l'un après l'autre, à quelques secondes d'écart, dans ce délai."},open_position:{heading:"Position ouverte (%)",description:"100 = entièrement ouvert."},closed_position:{heading:"Position fermée (%)",description:"0 = entièrement fermé."},heat:{heading:"Les baisser quand il fait chaud et clair",description:"En journée, baisse les volets à la position indiquée quand il fait clair et chaud, puis les remonte ensuite (nécessite des volets qui indiquent leur position). Sans capteurs, il s'appuie sur la météo et sur le soleil.",source_info:"La température est toujours nécessaire, pour que les volets ne soient jamais baissés par une journée ensoleillée mais froide : elle vient de votre capteur de température, sinon de l'entité météo. « Clair » vient de votre capteur de luminosité, sinon du soleil (Home Assistant calcule sa hauteur à partir de l'emplacement de votre maison, Paramètres > Général > Carte) et d'une météo ensoleillée ou partiellement nuageuse."},heat_position:{heading:"Position par forte chaleur (%)",description:"Jusqu'où les volets sont baissés au soleil."},lux_entity:{heading:"Capteur de luminosité",description:"Capteur de luminosité extérieure (facultatif)."},lux_threshold:{heading:"Seuil de luminosité",description:"Baisse au-dessus de cette valeur (lux pour la plupart des capteurs, environ 30000 en plein soleil)."},temp_entity:{heading:"Capteur de température",description:"Température extérieure ou de la pièce (facultatif). Si les deux capteurs sont choisis, les deux doivent dépasser leur seuil."},temp_threshold:{heading:"Température cible (°C)",description:"Les volets sont baissés à partir de cette température, mesurée par votre capteur de température ou, sans capteur, par l'entité météo. Augmentez-la s'ils baissent trop tôt, diminuez-la s'ils baissent trop tard."},restore:{heading:"Restaurer les volets à l'arrêt",description:"Remet les volets où ils étaient avant le démarrage de la simulation. Indépendant de « Restaurer les états », qui ne concerne que les lampes et les autres appareils."},weather_entity:{heading:"Météo",description:"Entité météo utilisée quand il n'y a pas de capteur. Vide = la première disponible, en général celle créée pour l'emplacement de votre maison."},sun_elevation_min:{heading:"Hauteur minimale du soleil (°)",description:"Sans capteur de luminosité, le soleil doit être au moins à cette hauteur au-dessus de l'horizon (environ 25° en été vers midi). 0 ignore la hauteur du soleil."},no_source_warning:"La baisse par forte chaleur est activée mais aucune température n'est connue : il n'y a ni capteur de température ni entité météo. Les volets ne seront jamais baissés. Choisissez un capteur de température, ou ajoutez une intégration météo dans Home Assistant.",heat_now:"Mesuré actuellement",bright:"clair",not_bright:"pas assez clair",hot:"chaud",not_hot:"pas assez chaud"},tabs:{status:"État",general:"Général",lighting:"Éclairage",shutters:"Volets",realism:"Réalisme"}}}},health:{title:"Santé",description:"Batterie et communication des appareils derrière vos capteurs Alarmo. Un capteur qui demande votre attention est affiché ici, dans l'onglet Capteurs, dans binary_sensor.alarmo_plus_sensor_problems et peut lancer une action ou une notification (onglet Actions, évènement « Un capteur demande votre attention »).",no_items:"Aucun capteur n'est encore configuré.",summary:{ok:"{number} en ordre",watch:"{number} à surveiller",problem:"{number} demandent votre attention"},columns:{status:"État",battery:"Batterie",last_seen:"Dernier message",heartbeat:"Pulsations (7 jours)"},status:{ok:"En ordre",learning:"Apprentissage",watch:"À surveiller",check:"À vérifier",failed:"Ne répond plus"},reasons:{battery_low:"batterie faible",unavailable:"ne répond plus",entity_missing:"entité introuvable",silent:"silencieux depuis {time}"},usually:"habituellement toutes les {time}",settings:{title:"Réglages",rhythm:{heading:"Apprendre le rythme de communication",description:"Apprend à quelle fréquence chaque appareil parle et signale un appareil silencieux bien plus longtemps que d'habitude, comme l'intégration Pulse. Les appareils qui ne parlent que lors d'évènements sont signalés après 2 jours (à surveiller) et 7 jours (à vérifier)."}},how:{title:"Comment ça marche",intro:"Alarmo écoute seulement, il ne demande jamais rien à un appareil (aucune consommation de batterie ni de radio). L'état est le pire de :",battery:"Batterie : 20 % ou moins = à surveiller, 10 % ou moins = à vérifier (ou l'indicateur « batterie faible » de l'appareil).",unavailable:"Communication : indisponible depuis 20 minutes = à vérifier, depuis 2 heures = ne répond plus.",rhythm:"Rythme (si activé) : silencieux depuis 2,5 fois l'intervalle habituel (au moins 45 min) = à surveiller, 4 fois (2 h) = à vérifier, 8 fois (6 h) = ne répond plus. Il faut environ 7 messages pour connaître le rythme.",pulse:"Si l'intégration Pulse est installée, son avis sur l'appareil est aussi utilisé.",report:"Pour être prévenu, créez une action ou une notification dans l'onglet Actions avec l'évènement « Un capteur demande votre attention ». Les variables {{sensor_name}}, {{sensor_reason}} et {{problem_sensors}} sont disponibles."},heading:"Santé des capteurs",heartbeat_label:"Messages de l'appareil sur les 7 derniers jours : une barre par tranche de 2 heures, rouge = rien reçu, gris = non suivi",notifications:{title:"Notifications",description:"Choisissez quand être prévenu d'un capteur qui demande de l'attention : tout de suite, dans un résumé quotidien ou jamais, pour chaque type de problème. Les messages vont sur vos téléphones (application Companion) sauf si vous choisissez d'autres destinataires. Un capteur qui ne répond plus apparaît aussi dans Paramètres > Réparations de Home Assistant.",phone:"Téléphone (application Companion)",targets:{heading:"Destinataires",description:"Laissez vide pour prévenir tous les téléphones ayant l'application Companion. Les autres services de notification reçoivent seulement le titre et le texte."},levels:{now:"Tout de suite",daily:"Dans le résumé quotidien",off:"Jamais"},kinds:{failed:{heading:"Capteur qui ne répond plus",description:"Indisponible depuis 2 heures, ou silencieux bien plus longtemps que d'habitude."},check:{heading:"Capteur à vérifier",description:"Indisponible depuis 20 minutes, ou silencieux depuis longtemps."},battery:{heading:"Batterie faible",description:"La batterie est à 10 % ou moins, ou l'appareil indique qu'elle est faible."}},summary_time:{heading:"Heure du résumé quotidien",description:"Un seul message avec tous les problèmes qui attendent le résumé. Rien n'est envoyé s'il n'y a rien à signaler."},quiet:{heading:"Heures calmes",description:"Les messages sont retenus pendant ces heures puis envoyés ensuite (seulement le dernier par capteur). Les alertes critiques ne sont pas retenues.",to:"à"},recovered:{heading:"Prévenir quand ça refonctionne",description:"Envoyer un message quand un capteur dont vous avez été prévenu est revenu à la normale."},critical:{heading:"Alerte critique",description:"Un capteur qui ne répond plus est envoyé en alerte critique sur les téléphones (ignore le mode silencieux et les heures calmes)."},repairs:{heading:"Afficher dans Réparations",description:"Un capteur qui ne répond plus apparaît dans Paramètres > Réparations de Home Assistant et disparaît tout seul quand il communique à nouveau."},weekly:{heading:"Bilan hebdomadaire",description:"Une fois par semaine, à l'heure du résumé : combien de capteurs sont en ordre et lesquels ne le sont pas."},weekly_day:{heading:"Jour du bilan hebdomadaire"},days:{0:"Lundi",1:"Mardi",2:"Mercredi",3:"Jeudi",4:"Vendredi",5:"Samedi",6:"Dimanche"},send_test:"Envoyer une notification de test",send_summary:"Envoyer le résumé maintenant",simulate:"Simuler un problème de capteur",simulate_help:"Crée un faux problème « capteur qui ne répond plus » : vous recevez la notification sur les destinataires choisis et une réparation apparaît dans Paramètres > Réparations de Home Assistant, qui disparaît toute seule après 2 minutes."},tabs:{status:"Capteurs",notifications:"Notifications",settings:"Réglages",how:"Fonctionnement"}},indicators:{description:"Des lampes de couleur qui montrent l'état de l'alarme : quand il change (armée, désarmée, délai de sortie, déclenchée...), les lampes prennent la couleur du nouvel état pendant quelques secondes, puis reviennent exactement comme avant (allumées ou éteintes, luminosité et couleur).",enabled:{heading:"Utiliser les voyants",description:"Active ou désactive toute la fonction."},lights:{heading:"Lampes et prises",description:"Les lampes ou prises qui montrent l'état. Vous pouvez en choisir plusieurs : les lampes couleur prennent la couleur, les lampes sans couleur et les prises clignotent. Ensuite chacune revient exactement à son état d'avant (allumée ou éteinte, luminosité et couleur)."},duration:{heading:"Durée (secondes)",description:"Combien de temps la couleur est affichée avant que les lampes reviennent à leur état précédent."},brightness:{heading:"Luminosité (%)",description:"Luminosité des lampes pendant que la couleur est affichée."},test:"Tester",states:{title:"Couleur de chaque état",description:"Choisissez une couleur pour les états que vous voulez voir, et désactivez les autres. Les lampes qui ne savent pas faire de couleur clignotent à la place, autant de fois qu'indiqué (0 = elles restent simplement allumées). Le bouton Tester l'affiche tout de suite.",names:{disarmed:"Désarmée",armed_home:"Armée (présence)",armed_away:"Armée (absence)",armed_night:"Armée (nuit)",armed_custom_bypass:"Armée (personnalisé)",armed_vacation:"Armée (vacances)",arming:"Délai de sortie (armement)",pending:"Délai d'entrée",triggered:"Alarme déclenchée"}},title:"Voyants",heading:"Voyants lumineux",disabled_warning:"Les voyants sont désactivés : ils ne réagissent pas à l'alarme. Les boutons Tester ci-dessous fonctionnent quand même. Activez « Utiliser les voyants » pour qu'ils s'en servent.",last_change:{title:"Dernier changement d'état vu",none:"Aucun changement d'état de l'alarme vu depuis le démarrage de Home Assistant.",results:{shown:"lampes allumées",disabled:"ignoré, les voyants sont désactivés",state_disabled:"ignoré, cet état est désactivé",no_lights:"ignoré, aucune lampe disponible",other_origin:"ignoré, l'alarme ne venait pas de l'un des modes choisis"}},blink_interval:{heading:"Vitesse de clignotement (secondes)",description:"Pour les lampes sans couleur : durée d'allumage puis d'extinction à chaque clignotement."},blinks:"Clignot.",only_from:{heading:"Désarmée : seulement après ces modes",description:"Affiche la couleur « Désarmée » seulement si l'alarme était dans l'un de ces modes juste avant (même si elle s'est déclenchée entre-temps). Vide = après n'importe quel mode. Par exemple choisissez « Absence » pour ne voir les voyants que quand vous rentrez."}},notifications:{title:"Notifications"}},qa={common:Ma,components:Na,title:La,panels:Ha},Da=Object.freeze({__proto__:null,common:Ma,components:Na,default:qa,panels:Ha,title:La}),Pa={modes_short:{armed_away:"Teljes élesítés",armed_home:"Otthoni élesítés",armed_night:"Éjszakai élesítés",armed_custom_bypass:"Egyedi élesítés",armed_vacation:"Nyaralás mód"},enabled:"Engedélyezve",disabled:"Letiltva"},Ba={time_picker:{seconds:"másodperc",minutes:"perc"},editor:{ui_mode:"UI mód",yaml_mode:"YAML mód",edit_in_yaml:"Szerkesztés YAML-ben"},table:{filter:{label:"Elemek szűrése",item:"Szűrés: {name}",hidden_items:"{number} {number, plural,\n  one {item is}\n  other {items are}\n} rejtve"}}},Va="Riasztópanel",Ra={general:{title:"Általános",cards:{general:{description:"Ez a panel a riasztó néhány globális beállítását tartalmazza.",fields:{disarm_after_trigger:{heading:"Hatástalanítás riasztás után",description:"A riasztási idő lejárta után a rendszer hatástalanítódik ahelyett, hogy visszatérne élesített állapotba."},ignore_blocking_sensors_after_trigger:{heading:"Újraélesítéskor figyelmen kívül hagyja a blokkoló érzékelőket",description:"Térjen vissza élesített állapotba anélkül, hogy ellenőrizné az esetleg még aktív érzékelőket."},enable_mqtt:{heading:"MQTT engedélyezése",description:"Engedélyezi a riasztópanel MQTT-n keresztüli vezérlését."},enable_master:{heading:"Főriasztó engedélyezése",description:"Létrehoz egy entitást az összes zóna egyidejű vezérléséhez."}},actions:{setup_mqtt:"MQTT Beállítások",setup_master:"Főriasztó beállítások"}},modes:{title:"Módok",description:"Ez a panel használható a riasztó élesítési módjainak beállítására.",modes:{armed_away:"A 'Teljes élesítés' akkor használatos, amikor mindenki elhagyta az otthont. Minden ajtó és ablak, valamint a belső mozgásérzékelők is aktívak lesznek.",armed_home:"Az 'Otthoni élesítés' (más néven 'maradás mód') akkor használatos, amikor valaki otthon tartózkodik. Az ajtók és ablakok védettek, de a belső mozgásérzékelők nem aktívak.",armed_night:"Az 'Éjszakai élesítés' alvás előtt ajánlott. Védi a külső nyílászárókat, valamint kiválasztott (pl. földszinti) mozgásérzékelőket.",armed_vacation:"A 'Nyaralás mód' a teljes élesítés kiterjesztése hosszabb távollét esetére. A késleltetési idők és a riasztási válaszok ehhez igazíthatók.",armed_custom_bypass:"Egy extra mód, amelyben saját védelmi zónák határozhatók meg (például kivételek, kizárt érzékelők)."},number_sensors_active:"{number} {number, plural,\n  one {sensor}\n  other {sensors}\n} active",fields:{status:{heading:"Állapot",description:"Szabályozza, hogy a riasztó élesíthető-e ebben a módban."},exit_delay:{heading:"Kilépési késleltetés",description:"A riasztó élesítése után ennyi ideig nem vált ki riasztást az érzékelő, lehetőséget adva az elhagyásra."},entry_delay:{heading:"Belépési késleltetés",description:"Az az idő, ami alatt a rendszer még nem riaszt, miután egy érzékelő aktiválódik (pl. bejárat használatakor)."},trigger_time:{heading:"Riasztási idő",description:"Az az időtartam, ameddig a riasztás aktív marad, miután kiváltódott."}}},mqtt:{title:"MQTT beállítások",description:"Ez a panel az MQTT interfész konfigurálására szolgál.",fields:{state_topic:{heading:"Állapot topic",description:"Az a témakör, amelyre az állapotfrissítések kerülnek publikálásra."},event_topic:{heading:"Esemény topic",description:"Az a témakör, amelyre a riasztási események kerülnek publikálásra."},command_topic:{heading:"Parancs topic",description:"Az a témakör, amelyen keresztül az Alarmo az élesítési/hatástalanítási parancsokat fogadja."},require_code:{heading:"Kód megkövetelése",description:"A parancs elküldésekor kötelező a kód megadása."},state_payload:{heading:"Állapotonkénti payload beállítása",item:"Payload definiálása a(z) ''{state}'' állapothoz"},command_payload:{heading:"Parancsonkénti payload beállítása",item:"Payload definiálása a(z) ''{command}'' parancshoz"}}},areas:{title:"Zónák",description:"A zónák segítségével a riasztórendszer több, külön vezérelhető részre bontható.",no_items:"Még nincs definiálva egyetlen zóna sem.",table:{remarks:"Megjegyzések",summary:"Ez a zóna {summary_sensors} és {summary_automations} elemet tartalmaz.",summary_sensors:"{number} {number, plural,\n  one {sensor}\n  other {sensors}\n}",summary_automations:"{number} {number, plural,\n  one {automation}\n  other {automations}\n}"},actions:{add:"Hozzáadás"}}},dialogs:{create_area:{title:"Új zóna",fields:{copy_from:"Beállítások másolása innen"}},edit_area:{title:"Zóna szerkesztése: ''{area}''",name_warning:"Figyelem: a név megváltoztatása az entitás azonosítót is megváltoztatja."},remove_area:{title:"Zóna törlése?",description:"Biztosan törölni szeretnéd ezt a zónát? Ez a zóna {sensors} érzékelőt és {automations} automatizálást tartalmaz, amelyek szintén törölve lesznek."},edit_master:{title:"Főriasztó konfiguráció"},disable_master:{title:"Főriasztó letiltása?",description:"Biztosan le szeretnéd tiltani a főriasztót? Ez a zóna {automations} automatizálást tartalmaz, amelyek szintén törlésre kerülnek ezzel a művelettel."}}},sensors:{title:"Érzékelők",cards:{sensors:{description:"Jelenleg konfigurált érzékelők. Kattints egy elemre a szerkesztéshez.",table:{no_items:"Nincsenek megjeleníthető érzékelők.",no_area_warning:"Az érzékelő nincs hozzárendelve egyetlen zónához sem.",arm_modes:"Élesítési módok",always_on:"(Mindig aktív)"}},add_sensors:{title:"Érzékelők hozzáadása",description:"További érzékelők hozzáadása. Ügyelj arra, hogy az érzékelők neve jól azonosítható legyen.",no_items:"Nincs elérhető Home Assistant entitás, amely konfigurálható lenne a riasztóhoz. Győződj meg róla, hogy `binary_sensor` típusú entitások szerepelnek a rendszerben.",table:{type:"Észlelt típus"},actions:{add_to_alarm:"Hozzáadás a riasztóhoz",filter_supported:"Ismeretlen típusú elemek elrejtése"}},editor:{title:"Érzékelő szerkesztése",description:"A(z) ''{entity}'' érzékelő beállításainak konfigurálása.",fields:{entity:{heading:"Entitás",description:"Az érzékelőhöz tartozó entitás."},area:{heading:"Zóna",description:"Válaszd ki, melyik zónához tartozzon az érzékelő."},group:{heading:"Csoport",description:"Csoportosítsd más érzékelőkkel közös riasztási logikához."},device_type:{heading:"Eszköztípus",description:"Válassz eszköztípust az automatikus beállításokhoz.",choose:{door:{name:"Ajtó",description:"Bejárati ajtó, kapu vagy más nyílászáró, amelyen keresztül ki vagy be lehet jutni."},window:{name:"Ablak",description:"Ablak vagy olyan ajtó, amely nem szolgál fő bejáratként (pl. erkélyajtó)."},motion:{name:"Mozgásérzékelő",description:"Mozgás- vagy jelenlétérzékelő, amely aktiválás között késleltetéssel működik."},tamper:{name:"Szabotázsérzékelő",description:"Fedéllevétel-, üvegtörés- vagy más szabotázst jelző szenzor."},environmental:{name:"Környezeti érzékelő",description:"Füst-, gáz-, vízszivárgás-érzékelő (nem betörésvédelmi célra)."},other:{name:"Egyéb"}}},always_on:{heading:"Mindig aktív",description:"Az érzékelő minden esetben riasztást vált ki, függetlenül az élesítési módtól."},modes:{heading:"Aktív módok",description:"Azok az élesítési módok, amelyekben ez az érzékelő működésben van."},arm_on_close:{heading:"Élesítés zárás után",description:"Az érzékelő inaktiválódása (pl. ajtó becsukása) után a hátralévő kilépési késleltetés automatikusan átugrásra kerül."},use_exit_delay:{heading:"Kilépési késleltetés használata",description:"Az érzékelő akkor is aktív lehet, amikor a kilépési késleltetés elindul."},use_entry_delay:{heading:"Belépési késleltetés használata",description:"Az érzékelő aktiválása nem azonnali riasztást indít, hanem csak a belépési késleltetés lejárta után."},entry_delay:{heading:"Belépési késleltetés",description:"Cserélje le a késleltetést (a biztonsági módhoz beállított érték szerint) egy adott értékre."},delay_on:{heading:"Delay on",description:"Sensor must remain active for this duration before triggering. Resets if sensor deactivates."},allow_open:{heading:"Nyitott állapot engedélyezése induláskor",description:"Az érzékelő nyitott állapota élesítéskor figyelmen kívül marad – a későbbi aktiválása viszont riasztást vált ki."},auto_bypass:{heading:"Automatikus kizárás",description:"Ha az érzékelő nyitva van élesítéskor, automatikusan kizárásra kerül a riasztásból.",modes:"Módok, amelyekben az érzékelő kizárható"},trigger_unavailable:{heading:"Riasztás elérhetetlenség esetén",description:"Ha az érzékelő állapota 'nem elérhetővé' válik, az riasztást vált ki."}},actions:{toggle_advanced:"Speciális beállítások",remove:"Eltávolítás",setup_groups:"Csoportok beállítása"},errors:{description:"Kérlek javítsd az alábbi hibákat:",no_area:"Nincs kiválasztva zóna",no_modes:"Nincs beállítva élesítési mód, amelyben az érzékelő aktív lenne",no_auto_bypass_modes:"Nincs megadva, hogy mely módokban lehet az érzékelő automatikusan kizárva"}}},dialogs:{manage_groups:{title:"Érzékelőcsoportok kezelése",description:"Egy érzékelőcsoportban több érzékelő aktiválódásának kell bekövetkeznie egy meghatározott időn belül a riasztás kiváltásához.",no_items:"Még nincs létrehozott csoport.",actions:{new_group:"Új csoport létrehozása"}},create_group:{title:"Új érzékelőcsoport",fields:{name:{heading:"Név",description:"Az érzékelőcsoport megnevezése."},timeout:{heading:"Időkorlát",description:"Az az időintervallum (másodpercben), amelyen belül több érzékelőnek kell aktiválódnia a riasztás kiváltásához."},event_count:{heading:"Aktiválások száma",description:"Hány különböző érzékelő aktiválódása szükséges a riasztás elindításához."},sensors:{heading:"Érzékelők",description:"Válaszd ki azokat az érzékelőket, amelyek ehhez a csoporthoz tartoznak."}},errors:{invalid_name:"Érvénytelen csoportnév.",insufficient_sensors:"Legalább 2 érzékelőt ki kell választani a csoport létrehozásához."}},edit_group:{title:"Érzékelőcsoport szerkesztése: ''{name}''"}}},codes:{title:"Kódok",cards:{codes:{description:"A kódhasználat beállításai.",fields:{code_arm_required:{heading:"Kód megadása kötelező élesítéshez",description:"A riasztó élesítéséhez érvényes kód megadása szükséges."},code_disarm_required:{heading:"Kód megadása kötelező hatástalanításhoz",description:"A riasztó hatástalanításához érvényes kód megadása szükséges."},code_mode_change_required:{heading:"Kód szükséges módváltáshoz",description:"Az aktív élesítési mód módosításához érvényes kód megadása szükséges."},code_format:{heading:"Kód formátuma",description:"A Lovelace riasztókártyán használt bevitel típusa.",code_format_number:"Pin-kód",code_format_text:"Jelszó"}}},user_management:{title:"Felhasználók kezelése",description:"Minden felhasználó saját kóddal rendelkezik a riasztó élesítéséhez és hatástalanításához.",no_items:"Még nincs létrehozott felhasználó",actions:{new_user:"Új felhasználó"}},new_user:{title:"Új felhasználó létrehozása",description:"Hozz létre felhasználókat a riasztórendszer eléréséhez és vezérléséhez.",fields:{name:{heading:"Név",description:"A felhasználó neve."},code:{heading:"Kód",description:"A felhasználóhoz tartozó kód."},confirm_code:{heading:"Kód megerősítése",description:"A kód ismételt megadása a megerősítéshez."},can_arm:{heading:"Élesítés engedélyezése ezzel a kóddal",description:"Entering this code activates the alarm"},can_disarm:{heading:"Hatástalanítás engedélyezése ezzel a kóddal",description:"A kód beírásával a riasztó hatástalanítható"},is_override_code:{heading:"Kényszerített élesítési kód",description:"Ezzel a kóddal akkor is élesíthető a rendszer, ha nyitott érzékelők vannak (kényszerített élesítés)"},area_limit:{heading:"Zónakorlátozás",description:"A felhasználó csak a kiválasztott zónákhoz férhet hozzá."}},errors:{no_name:"Nincs megadva név.",no_code:"A kódnak legalább 4 karakter hosszúnak kell lennie.",code_mismatch:"A megadott kódok nem egyeznek."}},edit_user:{title:"Felhasználó szerkesztése",description:"A(z) ''{name}'' felhasználó beállításainak módosítása.",fields:{old_code:{heading:"Jelenlegi kód",description:"A jelenleg érvényes kód. Hagyd üresen, ha nem szeretnéd módosítani."}}}}},actions:{title:"Műveletek",cards:{notifications:{title:"Értesítések",description:"Ebben a panelben beállíthatod, hogy milyen riasztási eseményeknél küldjön a rendszer értesítést.",table:{no_items:"Még nincs létrehozva értesítés.",no_area_warning:"Ez a művelet nincs zónához rendelve."},actions:{new_notification:"Új értesítés"}},actions:{description:"Ez a panel lehetőséget ad eszközök (pl. lámpák, szirénák) vezérlésére a riasztórendszer állapotának változásakor.",table:{no_items:"Még nincs létrehozott művelet."},actions:{new_action:"Új művelet"}},new_notification:{title:"Értesítés beállítása",description:"Értesítés küldése a riasztó élesítése, hatástalanítása, riasztás aktiválása stb. esetén.",trigger:"Feltétel",action:"Művelet",options:"Lehetőségek",fields:{event:{heading:"Esemény",description:"Mely eseménykor küldjön a rendszer értesítést",choose:{armed:{name:"Riasztó élesítve",description:"A riasztó élesítve lett"},disarmed:{name:"Riasztó hatástalanítva",description:"A riasztó hatástalanítva lett"},triggered:{name:"A riasztó megszólalt",description:"A rendszer behatolást jelez"},untriggered:{name:"Riasztás megszűnt",description:"A riasztási állapot véget ért"},arm_failure:{name:"Élesítés sikertelen",description:"A riasztó nem tudott élesedni, mert egy vagy több érzékelő nyitva maradt"},arming:{name:"Kilépési késleltetés elindult",description:"A kilépési időzítő elindult, ideje elhagyni az otthont."},pending:{name:"Belépési késleltetés elindult",description:"A belépési időzítő elindult, hamarosan bekapcsol a riasztás."}}},mode:{heading:"Mód",description:"Korlátozza a műveletet meghatározott élesítési módokra (opcionális)"},title:{heading:"Cím",description:"Az értesítési üzenet címe"},message:{heading:"Üzenet",description:"Az értesítési üzenet szövege",insert_wildcard:"Változó beillesztése",placeholders:{armed:"A riasztó beállítva: {{arm_mode}} módba.",disarmed:"A riasztó kikapcsolt.",triggered:"Riasztáa! Ok: {{open_sensors}}.",untriggered:"A riasztási állapot megszűnt.",arm_failure:"A riasztó nem tudott élesedni. Ok: {{open_sensors}}.",arming:"A riasztó hamarosan élesítésre kerül, kérjük hagyd el az épületet.",pending:"A riasztás hamarosan aktiválódik, hatástalanítsd gyorsan!"}},open_sensors_format:{heading:"Az open_sensors változó formátuma",description:"Válaszd ki, milyen érzékelő-információ jelenjen meg az üzenetben",options:{default:"Nevek és állapotok",short:"Csak nevek"}},arm_mode_format:{heading:"arm_mode változó nyelve",description:"Válaszd ki, milyen nyelven jelenjen meg az élesítési mód az üzenetben"},target:{heading:"Cél",description:"Az eszköz, amelyre az értesítés érkezik"},media_player_entity:{heading:"Médialejátszó entitás",description:"Az a médialejátszó, amelyen az üzenet lejátszásra kerül"},name:{heading:"Név",description:"Leírás ehhez az értesítéshez",placeholders:{armed:"{target} értesítése élesítéskor",disarmed:"{target} értesítése hatástalanításkor",triggered:"{target} értesítése riasztás esetén",untriggered:"{target} értesítése amikor megszűnik a riasztás",arm_failure:"{target} értesítése élesítési hiba esetén",arming:"{target} értesítése kilépéskor",pending:"{target} értesítése érkezéskor"}},delete:{heading:"Automatizálás törlése",description:"Ez az automatizálás véglegesen törlésre kerül"}},actions:{test:"Próba"}},new_action:{title:"Művelet konfigurálása",description:"Világítás vagy eszköz (pl. sziréna) vezérlése a riasztó élesítése, hatástalanítása, vagy riasztás során.",fields:{event:{heading:"Esemény",description:"Melyik eseménykor hajtódjon végre a művelet"},area:{heading:"Zóna",description:"Az a zóna, amelyre az esemény és a művelet vonatkozik."},mode:{heading:"Mód",description:"Korlátozza a műveletet meghatározott élesítési módokra (opcionális)"},entity:{heading:"Entitás",description:"Az a Home Assistant entitás, amelyen a művelet végrehajtásra kerül"},action:{heading:"Név",description:"Leírás ehhez a művelethez",no_common_actions:"A kiválasztott entitásokhoz csak YAML módban rendelhetők műveletek."},name:{heading:"Név",description:"Leírás ehhez a művelethez",placeholders:{armed:"{entity} beállítása {state} állapotra élesítéskor",disarmed:"{entity} beállítása {state} állapotra hatástalanításkor",triggered:"{entity} beállítása {state} állapotra riasztás esetén",untriggered:"{entity} beállítása {state} állapotra riasztás megszűnésekor",arm_failure:"{entity} beállítása {state} állapotra élesítési hiba esetén",arming:"{entity} beállítása {state} állapotra távozáskor",pending:"{entity} beállítása {state} állapotra érkezéskor"}}}}}}},Ia={common:Pa,components:Ba,title:Va,panels:Ra},Ua=Object.freeze({__proto__:null,common:Pa,components:Ba,default:Ia,panels:Ra,title:Va}),Ga={modes_short:{armed_away:"Fuori casa",armed_home:"In casa",armed_night:"Notte",armed_custom_bypass:"Personalizzato",armed_vacation:"Vacanza"},enabled:"Abilitato",disabled:"Disabilitato"},Fa={time_picker:{seconds:"secondi",minutes:"minuti"},editor:{ui_mode:"Passa a UI",yaml_mode:"Passa a YAML",edit_in_yaml:"Modifica in YAML"},table:{filter:{label:"Filtra elementi",item:"Filtra per {name}",hidden_items:"{number} {number, plural,\n  one {item is}\n  other {items are}\n} hidden"}}},Ka="Pannello Allarme",Za={general:{title:"Generale",cards:{general:{description:"Questo pannello definisce alcune impostazioni da applicare alle modalità di allarme.",fields:{disarm_after_trigger:{heading:"Disattiva allarme dopo l'attivazione",description:"Dopo che il tempo di attivazione è scaduto, disattivare l'allarme invece di tornare allo stato inserito."},ignore_blocking_sensors_after_trigger:{heading:"Ignora i sensori di blocco durante il riarmo",description:"Ritornare allo stato armato senza controllare i sensori che potrebbero essere ancora attivi."},enable_mqtt:{heading:"Abilita MQTT",description:"Permetti al pannello allarme di essere controllato attraverso MQTT."},enable_master:{heading:"Abilita Allarme Master",description:"Crea una entità per controllare tutte le aree simultaneamente."}},actions:{setup_mqtt:"Configurazione MQTT",setup_master:"Configurazione Master"}},modes:{title:"Modalità",description:"Questo pannello può essere usato per impostare le modalità dell'allarme.",modes:{armed_away:"Modalità 'fuori casa': da utilizzare quando tutte le persone lasciano la casa. Tutti i sensori di porte e finestre che consentono l'accesso alla casa saranno attivi, così come i sensori di movimento all'interno della casa.",armed_home:"Modalità 'in casa': da utilizzare quando si attiva l'allarme mentre le persone sono in casa. Tutti i sensori di porte e finestre che consentono l'accesso alla casa saranno attivi, ma non i sensori di movimento all'interno della casa.",armed_night:"Modalità 'notte': da utilizzare quando si imposta la sveglia prima di andare a dormire. Tutti i sensori di porte e finestre che consentono l'accesso alla casa saranno attivi e sensori di movimento selezionati (ad esempio al piano di sotto) nella casa.",armed_vacation:"Modalità 'vacanza': da utlizzare come estensione della modalità 'fuori casa' in caso di assenza prolungata. I ritardi e i tempi di attivazione possono essere adattati per essere distanti da casa.",armed_custom_bypass:"Modalità 'personalizzato': da utilizzare per definire una modalità di allarme specifica per le esigenze dell'utilizzatore."},number_sensors_active:"{number} {number, plural,\n  one {sensor}\n  other {sensors}\n} active",fields:{status:{heading:"Stato",description:"Definisce quando l'allarme può essere armato in questa modalità."},exit_delay:{heading:"Tempo di preattivazione",description:"Quando si attiva l'allarme, entro questo periodo di tempo i sensori non attiveranno ancora l'allarme."},entry_delay:{heading:"Ritardo di attivazione",description:"Tempo di ritardo fino allo scatto dell'allarme dopo l'attivazione di uno dei sensori."},trigger_time:{heading:"Tempo di attivazione",description:"Tempo durante il quale suonerà la sirena."}}},mqtt:{title:"Configurazione MQTT",description:"Questo pannello può essere usato per le impostazioni MQTT.",fields:{state_topic:{heading:"Topic di stato",description:"Topic su cui vengono pubblicati gli aggiornamenti di stato"},event_topic:{heading:"Event topic",description:"opic su cui vengono pubblicati gli eventi"},command_topic:{heading:"Topic di comando",description:"Topic su cui vengono inviati i comandi di inserimento / disinserimento."},require_code:{heading:"Richiedi Codice",description:"Richiedi il codice da inviare con il comando."},state_payload:{heading:"Configura payload per stato",item:"Definisci un payload per lo stato ''{state}''"},command_payload:{heading:"Configura payload per comando",item:"Definisci un payload per il comando ''{command}''"}}},areas:{title:"Aree",description:"Le aree possono essere utilizzate per dividere il tuo allarme in più sezioni.",no_items:"Non ci sono ancora aree definite.",table:{remarks:"Commenti",summary:"Questa area contiene {summary_sensors} e {summary_automations}.",summary_sensors:"{number} {number, plural,\n  one {sensor}\n  other {sensors}\n}",summary_automations:"{number} {number, plural,\n  one {automation}\n  other {automations}\n}"},actions:{add:"Aggiungi"}}},dialogs:{create_area:{title:"Nuova area",fields:{copy_from:"Copia impostazioni da"}},edit_area:{title:"Modifica Area ''{area}''",name_warning:"Nota: cambiare il nome modificherà l'entity ID"},remove_area:{title:"Rimuovi Area?",description:"Sei sicuro che vuoi rimuovere questa area? Questa area contiene {sensors} sensori e {automations} automazioni, che verranno anch'esse rimossi."},edit_master:{title:"Configura Master"},disable_master:{title:"Disabilita Master?",description:"Sei sicuro che vuoi rimuovere l'allarme master? Questa area contiene {automations} automazioni, che verranno eliminate con questa azione."}}},sensors:{title:"Sensori",cards:{sensors:{description:"Sensori attualmente configurati. Clicca sull'entità per modificare.",table:{no_items:"Non ci sono ancora sensori aggiunti a questo allarme. Assicurati di aggiungerli prima.",no_area_warning:"Sensore non assegnato a nessuna area.",arm_modes:"Modalità di attivazione",always_on:"(Sempre)"}},add_sensors:{title:"Aggiungi Sensori",description:"Aggiungi più sensori. Assicurati che i sensori abbiano un friendly_name (nome amichevole), in modo da identificarli più facilmente.",no_items:"Non ci sono entità disponibili che possono essere configurate con l'allarme. Assicurati di includere entità del tipo binary_sensor (sensore binario).",table:{type:"Tipologia Innesco"},actions:{add_to_alarm:"Aggiungi all'allarme",filter_supported:"Nascondi elementi con tipologia sconosciuta"}},editor:{title:"Modifica Sensore",description:"Configura le impostazioni del sensore ''{entity}''.",fields:{entity:{heading:"Entità",description:"Entità associata a questo sensore"},area:{heading:"Area",description:"Seleziona una area che contiene questo sensore."},group:{heading:"Gruppo",description:"Raggruppa con altri sensori per inneschi combinati."},device_type:{heading:"Tipologia Dispositivo",description:"Scegli la tipologia del dispositivo per applicare le impostazioni appropriate.",choose:{door:{name:"Porta",description:"Una porta, cancello o altro ingresso che è usato per entrare/lasciare casa."},window:{name:"Finestra",description:"Una finestra, o una porta-finestra non usata per accedere alla casa."},motion:{name:"Movimento",description:"Sensore di presenza o simile che ha un ritardo tra le attivazioni."},tamper:{name:"Vibrazione",description:"Rilaveamento di vibrazione, rottura vetri, ecc."},environmental:{name:"Ambientale",description:"Rilevatori fumo/gas, ecc. (non correlati alla protezione intrusi)."},other:{name:"Generico"}}},always_on:{heading:"Sempre attivo",description:"Il sensore attiverà sempre l'allarme."},modes:{heading:"Modalità attive",description:"Modalità di allarme in cui il sensore risulta collegato."},arm_on_close:{heading:"Attiva dopo chisura",description:"Dopo la disattivazione di questo sensore il ritardo rimanente verrà automaticamente ignorato."},use_exit_delay:{heading:"Usa ritardo d'uscita",description:"Sensore che può rimanre attivo mentre il ritardo di uscita è in corso."},use_entry_delay:{heading:"Usa ritardo in ingresso",description:"Sensore che innesca l'allarme dopo il ritardo in ingresso anzichè direttamente."},entry_delay:{heading:"Ritardo di ingresso",description:"Sostituire il ritardo (impostato per la modalità di sicurezza) con un valore specifico."},delay_on:{heading:"Delay on",description:"Sensor must remain active for this duration before triggering. Resets if sensor deactivates."},allow_open:{heading:"Permetti apertura",description:"Consentire a questo sensore di rimanere attivo poco dopo essere usciti."},auto_bypass:{heading:"Esclusione automatica",description:"Escludi questo sensore dall'allarme se è aperto durante l'attivazione.",modes:"Modalità in cui il sensore può essere escluso"},trigger_unavailable:{heading:"Fai scattare l'allarme quando non disponibile",description:"L'allarme scatterà quando lo stato del sensore diverrà 'non disponibile'."}},actions:{toggle_advanced:"Impostazione avanzate",remove:"Rimuovi",setup_groups:"Configurazione gruppi"},errors:{description:"Per favore correggi i seguenti errori:",no_area:"Nessuna area è selezionata",no_modes:"Nessuna modalità è selezionata per la quale il sensore dovrebbe essere attivo",no_auto_bypass_modes:"Nessuna modalità è selezionata per il sensore che può essere automaticamente escluso"}}},dialogs:{manage_groups:{title:"Gestisci gruppi sensori",description:"In un gruppo sensori più sensori devono essere attivi in un intevallo di tempo prima che l'allarme sia innescato.",no_items:"Nessun gruppo",actions:{new_group:"Nuovo gruppo"}},create_group:{title:"Nuovo gruppo sensori",fields:{name:{heading:"Nome",description:"Nome del gruppo sensori"},timeout:{heading:"Time-out",description:"Periodo di tempo durante il quale l'attivazione consecutiva innesca l'allarme."},event_count:{heading:"Numero",description:"Quantità di sensori diversi che devono essere attivati per attivare l'allarme."},sensors:{heading:"Sensori",description:"Seleziona i sensori che fanno parte di questo gruppo."}},errors:{invalid_name:"Nome non valido.",insufficient_sensors:"Almeno 2 sensori devono essere selezionati."}},edit_group:{title:"Modifica gruppo sensori ''{name}''"}}},codes:{title:"Codici",cards:{codes:{description:"Modifica le impostazioni dei codici.",fields:{code_arm_required:{heading:"Usa codice d'attivazione",description:"Richiedi un codice per attivare l'allarme"},code_disarm_required:{heading:"Usa codice di disattivazione",description:"Richiedi un codice per disattivare l'allarme"},code_mode_change_required:{heading:"Richiede il codice per cambiare modalità",description:"È necessario fornire un codice valido per modificare la modalità di inserimento attiva."},code_format:{heading:"Formato del codice",description:"Imposta il tipo di codice da digitare nella card di Lovelace.",code_format_number:"Codice numerico",code_format_text:"Password"}}},user_management:{title:"Gestione utente",description:"Ogni utente ha il suo codice per attivare/disattivare l'allarme.",no_items:"Non è stato ancora creato nessun utente.",actions:{new_user:"Nuovo utente"}},new_user:{title:"Crea nuovo utente",description:"Gli utenti potranno operare con l'allarme.",fields:{name:{heading:"Nome",description:"Nome dell'utente."},code:{heading:"Codice operativo",description:"Codice che utilizzerà quest'utente."},confirm_code:{heading:"Ripeti codice operativo",description:"Ripeti il codice operativo scelto."},can_arm:{heading:"Utilizza codice per attivare l'allarme",description:"Utilizza codice per attivare l'allarme"},can_disarm:{heading:"Utilizza codice per disattivare l'allarme",description:"Utilizza codice per disattivare l'allarme"},is_override_code:{heading:"E' un codice di forzatura",description:"Inserendo questo codice forzerai lo stato di attivazione dell'allarme"},area_limit:{heading:"Aree riservate areas",description:"Limita l'utente a controllare solo le aree selezionate"}},errors:{no_name:"Non hai inserito il nome.",no_code:"Il codice deve avere almeno 4 numeri o caratteri.",code_mismatch:"Il codice scelto non combacia, verifica il codice inserito."}},edit_user:{title:"Modifica Utente",description:"Cambia impostazioni per l'utente ''{name}''.",fields:{old_code:{heading:"Modifica Codice",description:"Codice attuale, lascia vuoto per non modificare."}}}}},actions:{title:"Azioni",cards:{notifications:{title:"Notifiche",description:"Con questo pannello puoi gestire le notifiche da inviare quanto accade un determinato evento",table:{no_items:"Non è stata ancora creata nessuna notifica.",no_area_warning:"Azione non assegnata a nessuna."},actions:{new_notification:"Nuova notifica"}},actions:{description:"Questo pannello può essere usato per cambiare lo stato di una o più entità.",table:{no_items:"Non è stata ancora creata nessuna azione."},actions:{new_action:"Nuova azione"}},new_notification:{title:"Crea notifica",description:"Crea una nuova notifica.",trigger:"Condizione",action:"Azione",options:"Opzioni",fields:{event:{heading:"Evento",description:"Quando questa notifica deve essere inviata",choose:{armed:{name:"Allarme attivato",description:"L'allarme è attivo"},disarmed:{name:"Allarme disattivato",description:"L'allarme è disattivato"},triggered:{name:"Allarme innescato",description:"L'allarme è innescato"},untriggered:{name:"Allarme non innescato",description:"L'allarme non è più innescato"},arm_failure:{name:"Impossibile attivare",description:"L'attivazione dell'allarme non è riuscita a casa di uno o più sensori aperti"},arming:{name:"Ritardo d'uscita partito",description:"Ritardo d'uscita partito, preparati a lasciare la casa."},pending:{name:"Ritardo in ingresso partito",description:"Ritardo in ingresso partito, l'allarme verrà innescato a breve."}}},mode:{heading:"Modalità",description:"Limita ad una specifica modalità di allarme (opzionale)"},title:{heading:"Titolo",description:"Titolo per il messaggio di notifica"},message:{heading:"Messaggio",description:"Contenuto del messaggio di notifica",insert_wildcard:"Inserisci wildcard",placeholders:{armed:"L'allarme è impostato in {{arm_mode}}",disarmed:"L'allarme è disattivatoF",triggered:"L'allarme è stato innescato! Causa: {{open_sensors}}.",untriggered:"The alarm is not longer triggered.",arm_failure:"L'allarme non può essere attivato adesso. Causa: {{open_sensors}}.",arming:"L'allarme verrà attivato a breve, per favore lascia la casa.",pending:"L'allarme sta per essere innescato, disattivalo velocemente!"}},open_sensors_format:{heading:"Formato per la wildcard open_sensors",description:"Scegli quale informazione è inserita nel messaggio",options:{default:"Nomi e stati",short:"Nomi soltanto"}},arm_mode_format:{heading:"Traduzione per le wildcard per arm_mode",description:"Scegli la lingua in cui è scritto il messaggio"},target:{heading:"Destinatario",description:"Dispositivo a cui inviare il messaggio di notifica"},media_player_entity:{heading:"Entità lettore multimediale",description:"Lettori multimediali per riprodurre il messaggio."},name:{heading:"Nome",description:"Descrizione della notifica",placeholders:{armed:"Notifica {target} in attivazione",disarmed:"Notifica {target} in disattivazione",triggered:"Notifica {target} quando innescato",untriggered:"Notifica {target} quando l'innesco termina",arm_failure:"Notifica {target} quando impossibile attivare",arming:"Notifica {target} in uscita",pending:"Notifica {target} in ingresso"}},delete:{heading:"Elimina automazione",description:"Elimina l'automazione permanentemente"}},actions:{test:"Prova"}},new_action:{title:"Crea azione",description:"Questo pannello può essere usato per cambiare lo stato di un entità quando lo stato dell'allarme cambia.",fields:{event:{heading:"Evento",description:"Quando questa azione deve essere eseguita"},area:{heading:"Area",description:"Area nella quale l'evento avviene."},mode:{heading:"Modalità",description:"Limita ad una specifica modalità di allarme (opzionale)"},entity:{heading:"Entità",description:"Entità su cui eseguire l'azione"},action:{heading:"Azione",description:"Azione che deve eseguire l'entità",no_common_actions:"Le azioni possono essere definite solo in YAML mode per le entità selezionate."},name:{heading:"Nome",description:"Descrizione dell'azione",placeholders:{armed:"Imposta {entity} su {state} in attivazione",disarmed:"Imposta {entity} su {state} in disattivazione",triggered:"Imposta {entity} su {state} in innesco",untriggered:"Imposta {entity} su {state} quando l'innesco termina",arm_failure:"Imposta {entity} su {state} quando è impossibile attivare",arming:"Imposta {entity} su {state} in uscita",pending:"Imposta {entity} su {state} in entrata"}}}}}}},Wa={common:Ga,components:Fa,title:Ka,panels:Za},Qa=Object.freeze({__proto__:null,common:Ga,components:Fa,default:Wa,panels:Za,title:Ka}),Ya={modes_short:{armed_away:"Afwezig",armed_home:"Thuis",armed_night:"Nacht",armed_custom_bypass:"Aangepast",armed_vacation:"Vakantie"},enabled:"Actief",disabled:"Inactief"},Xa={time_picker:{seconds:"seconden",minutes:"minuten"},editor:{ui_mode:"Naar UI",yaml_mode:"Naar YAML",edit_in_yaml:"In YAML bewerken"},table:{filter:{label:"Items filteren",item:"Filter op {name}",hidden_items:"{number} {number, plural,\n  one {item is}\n  other {items zijn}\n} verborgen"}}},Ja="Alarmpaneel",et={general:{title:"Algemeen",cards:{general:{description:"Dit paneel definieert enkele instellingen die van toepassing zijn op alle inschakelmodi.",fields:{disarm_after_trigger:{heading:"Uitschakelen na activatie",description:"Nadat de triggertijd is verstreken, schakelt u het alarm uit in plaats van terug te keren naar de ingeschakelde toestand."},ignore_blocking_sensors_after_trigger:{heading:"Negeer blokkerende sensoren bij het opnieuw inschakelen",description:"Alarm wordt teruggezet naar ingeschakelde status zonder te controleren of er nog sensoren actief zijn."},enable_mqtt:{heading:"MQTT inschakelen",description:"Toestaan het alarmpaneel via MQTT aan te sturen."},enable_master:{heading:"Master alarm inschakelen",description:"Creëert een entiteit om alle gebieden tegelijkertijd te besturen."}},actions:{setup_mqtt:"MQTT Configuratie",setup_master:"Master configuratie"}},modes:{title:"Beveiligingsmodi",description:"Dit paneel kan worden gebruikt om de beveiligingsmodi van het alarm in te stellen.",modes:{armed_away:"De afwezigheidsmodus wordt gebruikt als alle mensen het huis hebben verlaten. Alle deuren en ramen die toegang geven tot het huis worden bewaakt, evenals bewegingssensoren in het huis.",armed_home:"De thuismodus wordt gebruikt bij het instellen van het alarm terwijl er mensen in huis zijn. Alle deuren en ramen die toegang geven tot het huis worden bewaakt, maar bewegingssensoren in het huis worden niet gebruikt.",armed_night:"De nachtmodus wordt gebruikt bij het instellen van het alarm voordat u gaat slapen. Alle deuren en ramen die toegang geven tot het huis worden bewaakt, en geselecteerde bewegingssensoren (beneden) in het huis.",armed_vacation:"De vakantiemodus dient voor afwezigheid voor langere duur. Er kunnen desgewenst andere vertragingstijden en acties worden ingesteld die beter passen bij de situatie.",armed_custom_bypass:"Een extra modus om uw eigen beveiligingsperimeter te definiëren."},number_sensors_active:"{number} {number, plural,\n  one {sensor}\n  other {sensoren}\n} ingesteld",fields:{status:{heading:"Status",description:"Stel in of het alarm op deze modus kan worden ingesteld."},exit_delay:{heading:"Vertrek vertraging",description:"Bij het inschakelen van het alarm zullen de sensoren binnen deze tijdsperiode het alarm nog niet activeren."},entry_delay:{heading:"Binnenkomst vertraging",description:"Vertragingstijd totdat het alarm afgaat nadat een van de sensoren is geactiveerd."},trigger_time:{heading:"Activatie tijd",description:"Tijd waarin het alarm in de geactiveerde toestand blijft na activatie."}}},mqtt:{title:"MQTT configuratie",description:"Dit paneel kan worden gebruikt voor configuratie van de MQTT-interface.",fields:{state_topic:{heading:"Toestand topic",description:"Topic waarop statusupdates worden gepubliceerd"},event_topic:{heading:"Gebeurtenis topic",description:"Topic waarop gebeurtenissen worden gepubliceerd"},command_topic:{heading:"Commando topic",description:"Topic waarop commando's voor in- / uitschakelen worden verzonden."},require_code:{heading:"Vereis code",description:"Vereis dat de code wordt verzonden met de opdracht."},state_payload:{heading:"Configureer de payload per toestand",item:"Definieer een payload voor toestand ''{state}''"},command_payload:{heading:"Configureer een payload per commando",item:"Definieer een payload voor commando ''{command}''"}}},areas:{title:"Gebieden",description:"Gebieden kunnen worden gebruikt om uw alarmsysteem in meerdere compartimenten op te delen.",no_items:"Er zijn nog geen gebieden gedefinieerd.",table:{remarks:"Opmerkingen",summary:"Dit gebied bevat {summary_sensors} en {summary_automations}.",summary_sensors:"{number} {number, plural,\n  one {sensor}\n  other {sensoren}\n}",summary_automations:"{number} {number, plural,\n  one {automatisering}\n  other {automatiseringen}\n}"},actions:{add:"Toevoegen"}}},dialogs:{create_area:{title:"Nieuw gebied",fields:{copy_from:"Kopieer instellingen van"}},edit_area:{title:"Bewerken van gebied ''{area}''",name_warning:"Opmerking: als u de naam wijzigt, wordt de entiteits-ID gewijzigd"},remove_area:{title:"Gebied verwijderen?",description:"Weet u zeker dat u dit gebied wilt verwijderen? Dit gebied bevat {sensors} sensoren en {automations} automatiseringen, die ook zullen worden verwijderd."},edit_master:{title:"Master configuratie"},disable_master:{title:"Master uitschakelen?",description:"Weet u zeker dat u het master alarm wilt verwijderen? Dit gebied bevat {automations} automatiseringen, die met deze actie worden verwijderd."}}},sensors:{title:"Sensoren",cards:{sensors:{description:"Momenteel geconfigureerde sensoren. Klik op een entiteit om wijzigingen aan te brengen.",table:{no_items:"Er zijn nog geen sensoren aan het alarm toegevoegd. Zorg ervoor dat u ze eerst toevoegt.",no_area_warning:"Sensor is niet aan een gebied toegewezen.",arm_modes:"Inschakelmodi",always_on:"(Altijd)"}},add_sensors:{title:"Voeg sensoren toe",description:"Voeg meer sensoren toe. Zorg ervoor dat uw sensoren een duidelijke naam hebben, zodat u ze kunt identificeren.",no_items:"Er zijn geen beschikbare HA-entiteiten die voor het alarm kunnen worden geconfigureerd. Zorg ervoor dat u entiteiten van het type binary_sensor opneemt.",table:{type:"Gedetecteerd type"},actions:{add_to_alarm:"Voeg aan alarm toe",filter_supported:"Verberg items met onbekend type"}},editor:{title:"Wijzig Sensor",description:"Configureren van de sensorinstellingen van ''{entity}''.",fields:{entity:{heading:"Entiteit",description:"Entiteit die verwant is aan deze sensor"},area:{heading:"Gebied",description:"Selecteer een gebied dat deze sensor bevat."},group:{heading:"Groep",description:"Groepeer met andere sensors voor gecombineerde triggers."},device_type:{heading:"Apparaat Type",description:"Kies een apparaattype om automatisch de juiste instellingen toe te passen.",choose:{door:{name:"Deur",description:"Een deur, poort of andere ingang die wordt gebruikt voor het betreden/verlaten van de woning."},window:{name:"Raam",description:"Een raam of een deur die niet wordt gebruikt om het huis binnen te komen, zoals een balkon."},motion:{name:"Beweging",description:"Aanwezigheidssensor of soortgelijk apparaat met een vertraging tussen activeringen."},tamper:{name:"Sabotage",description:"Detector van verwijdering van sensorkap, glasbreuksensor, enz."},environmental:{name:"Klimaat",description:"Rook/gassensor, lekkage detector, etc. (niet gerelateerd aan inbraakbeveiliging)."},other:{name:"Algemeen"}}},always_on:{heading:"Altijd aan",description:"Een sensor moet altijd het alarm activeren."},modes:{heading:"Ingeschakelde modi",description:"Alarmmodi waarin deze sensor actief is."},arm_on_close:{heading:"Inschakelen na sluiten",description:"Na deactivering van deze sensor wordt de resterende vertrek vertraging automatisch overgeslagen."},use_exit_delay:{heading:"Gebruik vertrek vertraging",description:"De sensor mag actief zijn wanneer de vertrekperiode wordt gestart."},use_entry_delay:{heading:"Gebruik binnenkomst vertraging",description:"Als de sensor actief wordt, activeert deze het alarm pas na de vertragingstijd voor binnenkomst."},entry_delay:{heading:"Binnenkomst vertraging",description:"Vervang de vertraging (zoals ingesteld voor de beveiligingsmodus) door een specifieke waarde."},delay_on:{heading:"Filtertijd",description:"Minimale tijdsduur dat de sensor actief moet zijn om het alarm te activeren."},allow_open:{heading:"Actieve toestand toestaan bij inschakelen",description:"Initiële toestand bij inschakelen van het alarm wordt genegeerd."},auto_bypass:{heading:"Automatisch omzeilen",description:"Elimineer de sensor als deze actief is tijdens het inschakelen van het alarm.",modes:"Modi waarin de sensor automatisch omzeild mag worden"},trigger_unavailable:{heading:"Activeren indien niet beschikbaar",description:"Wanneer de sensorstatus 'niet beschikbaar' wordt, wordt de sensor geactiveerd."}},actions:{toggle_advanced:"Geavanceerde instellingen",remove:"Verwijder",setup_groups:"Configureer groepen"},errors:{description:"Corrigeer de volgende fouten:",no_area:"Er is geen gebied geselecteerd",no_modes:"Er zijn geen modi geselecteerd waarvoor de sensor actief zou moeten zijn",no_auto_bypass_modes:"Er zijn geen modi geselecteerd waarin de sensor automatisch omzeild mag worden"}}},dialogs:{manage_groups:{title:"Beheer sensorgroepen",description:"In een sensorgroep moeten twee of meer sensoren worden geactiveerd binnen een tijdsperiode voordat het alarm wordt geactiveerd.",no_items:"Nog geen groepen ingesteld.",actions:{new_group:"Nieuwe groep"}},create_group:{title:"Nieuwe sensorgroep",fields:{name:{heading:"Naam",description:"Naam voor sensorgroep."},timeout:{heading:"Time-out",description:"Tijdsperiode waarin meerdere sensoren moeten worden geactiveerd om het alarm te activeren."},event_count:{heading:"Aantal",description:"Aantal verschillende sensoren dat moet worden geactiveerd om het alarm te activeren."},sensors:{heading:"Sensoren",description:"Selecteer de sensoren die deel moeten uitmaken van deze groep."}},errors:{invalid_name:"Verkeerde naam opgegeven.",insufficient_sensors:"Tenminste 2 sensoren moeten worden geselecteerd."}},edit_group:{title:"Bewerk sensorgroep ''{name}''"}}},codes:{title:"Codes",cards:{codes:{description:"Wijzig de instellingen voor de code.",fields:{code_arm_required:{heading:"Vereis code voor inschakelen",description:"Een correcte code moet worden ingevoerd om het alarm te kunnen inschakelen."},code_disarm_required:{heading:"Vereis code voor uitschakelen",description:"Een correcte code moet worden ingevoerd om het alarm te kunnen uitschakelen."},code_mode_change_required:{heading:"Vereis code voor mode omschakeling",description:"Een correcte code moet worden ingevoerd om de actieve beveiligingsmodus te veranderen."},code_format:{heading:"Code opmaak",description:"Stelt het invoertype in voor de Lovelace alarmkaart.",code_format_number:"Pincode",code_format_text:"Wachtwoord"}}},user_management:{title:"Gebruikersbeheer",description:"Elke gebruiker heeft zijn eigen code om het alarm in/uit te schakelen.",no_items:"Er zijn nog geen gebruikers",actions:{new_user:"Nieuwe gebruiker"}},new_user:{title:"Maak een nieuwe gebruiker aan",description:"Gebruikers kunnen worden aangemaakt om toegang te verlenen tot het bedienen van het alarm.",fields:{name:{heading:"Naam",description:"Naam van de gebruiker."},code:{heading:"Code",description:"Code voor deze gebruiker."},confirm_code:{heading:"Bevestig de code",description:"Herhaal de code."},can_arm:{heading:"Code toestaan voor inschakeling",description:"Door deze code in te voeren, wordt het alarm geactiveerd"},can_disarm:{heading:"Code toestaan voor uitschakelen",description:"Door deze code in te voeren, wordt het alarm gedeactiveerd"},is_override_code:{heading:"Is een forceer code",description:"Als u deze code invoert, wordt het alarm geforceerd geactiveerd"},area_limit:{heading:"Beperk gebieden",description:"Beperk de gebruiker tot controle over alleen de gelesecteerde gebieden"}},errors:{no_name:"Geen naam opgegeven.",no_code:"Code moet minimaal 4 tekens/cijfers bevatten.",code_mismatch:"De codes komen niet overeen."}},edit_user:{title:"Wijzig Gebruiker",description:"Wijzig de configuratie voor gebruiker ''{name}''.",fields:{old_code:{heading:"Huidige code",description:"Huidige code, laat leeg om ongewijzigd te laten."}}}}},actions:{title:"Acties",cards:{notifications:{title:"Notificaties",description:"Met dit paneel kunt u meldingen beheren die moeten worden verzonden tijdens een bepaalde alarmgebeurtenis",table:{no_items:"Er zijn nog geen notificaties aangemaakt.",no_area_warning:"Actie is niet toegewezen aan een gebied."},actions:{new_notification:"Nieuwe notificatie"}},actions:{description:"Dit paneel kan worden gebruikt om een apparaat te schakelen wanneer de status van het alarm veranderd.",table:{no_items:"Er zijn nog geen acties gemaakt."},actions:{new_action:"Nieuwe actie"}},new_notification:{title:"Notificatie instellen",description:"Ontvang een notificatie wanneer het alarm wordt in- of uitgeschakeld, wordt geactiveerd etc.",trigger:"Conditie",action:"Taak",options:"Opties",fields:{event:{heading:"Gebeurtenis",description:"Wanneer moet de notificatie worden verzonden",choose:{armed:{name:"Alarm is ingeschakeld",description:"Het alarm is succesvol ingeschakeld"},disarmed:{name:"Alarm is uitgeschakeld",description:"Het alarm is uitgeschakeld"},triggered:{name:"Alarm is afgegaan",description:"Het alarm gaat af"},untriggered:{name:"Gestopt na afgaan",description:"Het alarm gaat niet meer af"},arm_failure:{name:"Kan niet inschakelen",description:"Het inschakelen van het alarm is mislukt vanwege een of meerdere blokkerende sensoren"},arming:{name:"Vertrek",description:"Vertrekvertraging ingegaan, tijd om het huis te verlaten."},pending:{name:"Binnenkomst",description:"Binnenkomstvertraging ingegaan, het alarm dient te worden uitgeschakeld."}}},mode:{heading:"Modi",description:"Beperk de actie tot specifieke inschakel modi."},title:{heading:"Titel",description:"Titel voor de notificatie"},message:{heading:"Bericht",description:"Tekst voor de notificatie",insert_wildcard:"Wildcard invoegen",placeholders:{armed:"Het alarm is ingeschakeld op {{arm_mode}}",disarmed:"Het alarm is nu uit",triggered:"Het alarm is geactiveerd! Oorzaak: {{open_sensors}}.",untriggered:"The alarm gaat niet langer af.",arm_failure:"Het alarm kon niet worden ingeschakeld. Oorzaak: {{open_sensors}}.",arming:"Het alarm wordt ingeschakeld, verlaat het huis.",pending:"Het alarm moet nu worden uitgeschakeld, anders wordt deze geactiveerd."}},open_sensors_format:{heading:"Opmaak voor open_sensors wildcard",description:"Kies welke sensor informatie wordt weergegeven in het bericht",options:{default:"Naam en status",short:"Alleen naam"}},arm_mode_format:{heading:"Vertaling voor arm_mode wildcard",description:"Kies in welke taal de inschakelmodus wordt weergegeven in het bericht"},target:{heading:"Doel",description:"Apparaat om het push-bericht naar te sturen"},media_player_entity:{heading:"Mediaspeler entiteit",description:"Mediaspeler om het bericht af te spelen."},name:{heading:"Naam",description:"Beschrijving voor deze notificatie",placeholders:{armed:"Stuur notificatie naar {target} bij inschakelen",disarmed:"Stuur notificatie naar {target} bij uitschakelen",triggered:"Stuur notificatie naar {target} bij alarm",untriggered:"Stuur notificatie naar {target} als het alarm stopt met afgaan",arm_failure:"Stuur notificatie naar {target} bij fout",arming:"Stuur notificatie naar {target} bij vertrek",pending:"Stuur notificatie naar {target} bij binnenkomst"}},delete:{heading:"Automatisering verwijderen",description:"Verwijder deze automatisering permanent"}},actions:{test:"Testen"}},new_action:{title:"Actie instellen",description:"Schakel verlichting of apparaatuur (bijv. sirene) wanneer het alarm wordt in- of uitgeschakeld of wordt geactiveerd etc.",fields:{event:{heading:"Gebeurtenis",description:"Wanneer moet de actie worden uitgevoerd"},area:{heading:"Gebied",description:"Het gebied waarop de gebeurtenis van toepassing is."},mode:{heading:"Mode",description:"Beperk de actie tot specifieke inschakel modi (optioneel)"},entity:{heading:"Entiteit",description:"Entiteit om actie op uit te voeren"},action:{heading:"Actie",description:"Actie die op de entiteit moet worden uitgevoerd",no_common_actions:"Acties kunnen alleen worden toegewezen in de YAML modus voor de geselecteerde entiteiten."},name:{heading:"Naam",description:"Beschrijving voor deze actie",placeholders:{armed:"Schakel {entity} naar {state} bij inschakelen",disarmed:"Schakel {entity} naar {state} bij uitschakelen",triggered:"Schakel {entity} naar {state} bij alarm",untriggered:"Set {entity} to {state} when triggering stops",arm_failure:"Schakel {entity} naar {state} bij fout",arming:"Schakel {entity} naar {state} bij vertrek",pending:"Schakel {entity} naar {state} bij binnenkomst"}}}}}}},at={common:Ya,components:Xa,title:Ja,panels:et},tt=Object.freeze({__proto__:null,common:Ya,components:Xa,default:at,panels:et,title:Ja}),it={modes_short:{armed_away:"Preč",armed_home:"Doma",armed_night:"Noc",armed_custom_bypass:"Vlastné",armed_vacation:"Dovolenka"},enabled:"Aktivovaný",disabled:"Deaktivovaný"},st={time_picker:{seconds:"sekundy",minutes:"minúty"},editor:{ui_mode:"Do UI",yaml_mode:"Do YAML",edit_in_yaml:"Upraviť v YAML"},table:{filter:{label:"Filtrovať položky",item:"Filter podľa {name}",hidden_items:"{number} {number, plural,\n  jeden {item is}\n  other {items are}\n} skriť"}}},nt="Alarový panel",rt={general:{title:"Hlavný",cards:{general:{description:"Tento panel definuje niektoré globálne nastavenia pre alarm.",fields:{disarm_after_trigger:{heading:"Deaktivujte po spustení",description:"Po uplynutí času spustenia alarm namiesto návratu do stráženého stavu deaktivujte."},ignore_blocking_sensors_after_trigger:{heading:"Ignorovať blokujúce senzory počas opätovného zapínania stráženia",description:"Návrat do zapnutého stavu bez kontroly senzorov, ktoré môžu byť stále aktívne."},enable_mqtt:{heading:"Povoliť MQTT",description:"Umožnite, aby bol panel alarmu ovládaný cez MQTT."},enable_master:{heading:"Povoliť hlavný alarm",description:"Vytvorí entitu na kontrolu všetkých oblastí súčasne."}},actions:{setup_mqtt:"MQTT Konfigurácia",setup_master:"Hlavná konfigurácia"}},modes:{title:"Režimy",description:"Tento panel možno použiť na nastavenie režimov stráženia alarmu.",modes:{armed_away:"Aktivovaný preč sa použije, keď všetci ľudia opustia dom. Všetky dvere a okná umožňujúce vstup do domu budú strážené, ako aj pohybové senzory vo vnútri domu.",armed_home:"Aktivovaný doma (známy aj ako zabezpečený pobyt) sa použije pri nastavovaní alarmu, keď sú ľudia v dome. Strážené budú všetky dvere a okná umožňujúce vstup do domu, nie však pohybové senzory vo vnútri domu.",armed_night:"Aktivovaný noc sa použije pri nastavovaní alarmu pred spaním. Všetky dvere a okná umožňujúce vstup do domu budú strážené a vybrané pohybové senzory (na prízemí) v dome.",armed_vacation:"Aktivovaný dovolenku možno použiť ako rozšírenie režimu stráženia v prípade dlhšej neprítomnosti. Časy oneskorenia a odozvy spúšťača je možné prispôsobiť podľa potreby.",armed_custom_bypass:"Extra režim na definovanie vlastného bezpečnostného obvodu."},number_sensors_active:"{number} {number, plural,\n  jeden {sensor}\n  other {sensors}\n} aktívny",fields:{status:{heading:"Stav",description:"Ovláda, či je možné v tomto režime zapnúť alarm."},exit_delay:{heading:"Oneskorenie odchodu",description:"Pri aktivácii alarmu v tomto časovom období senzory ešte nespustia alarm."},entry_delay:{heading:"Oneskorenie pri vstupe",description:"Čas oneskorenia, kým sa spustí alarm po aktivácii jedného zo senzorov."},trigger_time:{heading:"Spúšťací čas",description:"Čas, počas ktorého zostane alarm po aktivácii v spustenom stave."}}},mqtt:{title:"MQTT konfigurácia",description:"Tento panel je možné použiť na konfiguráciu rozhrania MQTT.",fields:{state_topic:{heading:"Stav topic",description:"Topic o ktorom zverejňuje aktualizácia stavu"},event_topic:{heading:"Udalosť topic",description:"Topicna na ktorý sa zverejňujú poplachové udalosti"},command_topic:{heading:"Príkazový topic",description:"Topic na ktorý Alarmo počúva príkazy na zapnutie/vypnutie."},require_code:{heading:"Vyžadovať kód",description:"Vyžadovať kódu ktorý sa má odoslať s príkazom."},state_payload:{heading:"Konfiguračný payload pre stav",item:"Definuje payload pre stav ''{state}''"},command_payload:{heading:"Konfiguračný payload pre príkaz",item:"Definuje payload pre príkaz ''{command}''"}}},areas:{title:"Oblasti",description:"Oblasti môžu byť použité na rozdelenie vášho poplašného systému do viacerých oddelení.",no_items:"Zatiaľ nie sú definované žiadne oblasti.",table:{remarks:"Poznámky",summary:"Táto oblasť obsahuje {summary_sensors} a {summary_automations}.",summary_sensors:"{number} {number, plural,\n  jeden {sensor}\n  other {sensors}\n}",summary_automations:"{number} {number, plural,\n  jeden {automation}\n  other {automations}\n}"},actions:{add:"Pridať"}}},dialogs:{create_area:{title:"Nová oblasť",fields:{copy_from:"Kopírovať nastavenia z"}},edit_area:{title:"Úprava oblasti ''{area}''",name_warning:"Poznámka: Zmena názvu zmení ID entity"},remove_area:{title:"Odstrániť oblasť?",description:"Naozaj chcete odstrániť túto oblasť? Táto oblasť obsahuje {sensors} senzory a {automations} automatizácie, ktoré budú tiež odstránené."},edit_master:{title:"Hlavná konfigurácia"},disable_master:{title:"Zakázať hlavnú?",description:"Naozaj chcete odstrániť hlavný alarm? Táto oblasť obsahuje {automations} automatizácie, ktoré budú touto akciou odstránené."}}},sensors:{title:"Senzory",cards:{sensors:{description:"Aktuálne nakonfigurované senzory. Kliknutím na položku vykonáte zmeny.",table:{no_items:"Nie sú tu žiadne senzory na zobrazenie.",no_area_warning:"Senzor nie je priradený k žiadnej oblasti.",arm_modes:"Režim alarmu",always_on:"(Vždy zapnutý)"}},add_sensors:{title:"pridať senzor",description:"Pridajte ďalšie senzory. Uistite sa, že vaše senzory majú vhodný názov, aby ste ich mohli identifikovať.",no_items:"Neexistujú žiadne dostupné entity HA, ktoré je možné nakonfigurovať pre alarm. Nezabudnite zahrnúť entity typu binárny_senzor.",table:{type:"Zistený typ"},actions:{add_to_alarm:"Pridať k alarmu",filter_supported:"Skryť položky s neznámym typom"}},editor:{title:"Upraviť senzor",description:"Konfigurácia nastavení senzorov ''{entity}''.",fields:{entity:{heading:"Entita",description:"Entita spojená s týmto senzorom"},area:{heading:"Oblasť",description:"Vyberte oblasť, ktorá obsahuje tento senzor."},group:{heading:"Skupina",description:"Zoskupenie s ďalšími snímačmi pre kombinované spúšťanie."},device_type:{heading:"Typ zariadenia",description:"Vyberte typ zariadenia, aby sa automaticky použili príslušné nastavenia.",choose:{door:{name:"Dvere",description:"Dvere, brána alebo iný vchod, ktorý sa používa na vstup/výstup z domu."},window:{name:"Okno",description:"Okno alebo dvere, ktoré sa nepoužívajú na vstup do domu, ako je balkón."},motion:{name:"Senzor pohybu",description:"Snímač prítomnosti alebo podobné zariadenie s oneskorením medzi aktiváciami."},tamper:{name:"Tamper",description:"Detektor odstránenia krytu snímača, snímač rozbitia skla atď."},environmental:{name:"Environmentálne",description:"Snímač dymu/plynu, detektor úniku atď. (nesúvisí s ochranou proti vlámaniu)."},other:{name:"Generic"}}},always_on:{heading:"Vždy zapnutý",description:"Senzor by mal vždy spustiť alarm."},modes:{heading:"Povolené režimy",description:"Alarmové režimy, v ktorých je tento snímač aktívny."},arm_on_close:{heading:"Zabezpečiť po zatvorní",description:"Po deaktivácii tohto senzora sa zostávajúce odchodové oneskorenie automaticky preskočí."},use_exit_delay:{heading:"Použite odchodové oneskoreniey",description:"Snímač môže byť aktívny, keď sa spustí odchodové oneskorenie."},use_entry_delay:{heading:"Použite oneskorenie vstupu",description:"Aktivácia senzora spustí alarm po vstupnom oneskorení, nie priamo."},entry_delay:{heading:"Vstupné oneskorenie",description:"Nahraďte oneskorenie (nastavené pre bezpečnostný režim) konkrétnou hodnotou."},delay_on:{heading:"Delay on",description:"Sensor must remain active for this duration before triggering. Resets if sensor deactivates."},allow_open:{heading:"Po aktivácii povoliť otvorené",description:"Ak je senzor aktívny aj po odchodovom oneskorení, nespôsobí to zlyhanie stráženia."},auto_bypass:{heading:"Obísť automaticky",description:"Vylúčte tento senzor z alarmu, ak je otvorený počas zapnutia stráženia.",modes:"Režimy, v ktorých môže byť senzor obídený"},trigger_unavailable:{heading:"Spustiť, keď nie je k dispozícii",description:"Keď sa stav senzora stane „nedostupným“, senzor sa aktivuje."}},actions:{toggle_advanced:"Pokročilé nastavenia",remove:"Odstrániť",setup_groups:"Nastavte skupiny"},errors:{description:"Opravte nasledujúce chyby:",no_area:"Nie je vybratá žiadna oblasť",no_modes:"Nie sú zvolené žiadne režimy, pre ktoré by mal byť snímač aktívny",no_auto_bypass_modes:"Nie sú zvolené žiadne režimy, aby sa senzor mohol automaticky obísť"}}},dialogs:{manage_groups:{title:"Spravujte skupiny senzorov",description:"V skupine senzorov musí byť aktivovaných viacero senzorov v časovom úseku pred spustením alarmu.",no_items:"Zatiaľ žiadne skupiny",actions:{new_group:"Nová skupina"}},create_group:{title:"Nová skupina senzorov",fields:{name:{heading:"Názov",description:"Názov skupiny senzorov"},timeout:{heading:"Čas vypršal",description:"Časové obdobie, počas ktorého po sebe idúce aktivácie senzora spustia alarm."},event_count:{heading:"Číslo",description:"Množstvo rôznych senzorov, ktoré je potrebné aktivovať na spustenie alarmu."},sensors:{heading:"Senzory",description:"Vyberte snímače, ktoré sú obsiahnuté v tejto skupine."}},errors:{invalid_name:"Zadané neplatné meno.",insufficient_sensors:"Je potrebné vybrať aspoň 2 senzory."}},edit_group:{title:"Upravte skupinu senzorov ''{name}''"}}},codes:{title:"Kódy",cards:{codes:{description:"Zmeňte nastavenia kódu.",fields:{code_arm_required:{heading:"Použite kód zabezpečenia",description:"Vyžaduje sa kód na aktiváciu alarmu"},code_disarm_required:{heading:"Použite deaktivačný kód",description:"Vyžaduje sa kód na vypnutie alarmu"},code_mode_change_required:{heading:"Vyžadovať kód pre režim prepínania",description:"Ak chcete zmeniť aktívny režim stráženia, musíte zadať platný kód."},code_format:{heading:"Formát kódu",description:"Nastaví typ vstupu pre kartu alarmu Lovelace.",code_format_number:"PIN",code_format_text:"Heslo"}}},user_management:{title:"Správa užívateľov",description:"Každý užívateľ má svoj vlastný kód na zapnutie/vypnutie alarmu.",no_items:"Zatiaľ nie sú žiadni používatelia",actions:{new_user:"Nový užívateľ"}},new_user:{title:"Vytvoriť nového používateľa",description:"Je možné vytvoriť používateľov na poskytovanie prístupu k ovládaniu alarmu.",fields:{name:{heading:"Meno",description:"Meno používateľa."},code:{heading:"Kód",description:"Kód pre tohto používateľa."},confirm_code:{heading:"Potvrďte kód",description:"Opakujte kód."},can_arm:{heading:"Povoliť kód na zapnutie stráženia",description:"Zadaním tohto kódu sa aktivuje alarm"},can_disarm:{heading:"Povoliť kód na vypnutie stráženia",description:"Zadaním tohto kódu sa alarm deaktivuje"},is_override_code:{heading:"Povinný kód",description:"Zadaním tohto kódu aktivujete alarm"},area_limit:{heading:"Zakázané oblasti",description:"Obmedzte používateľa na ovládanie iba vybraných oblastí"}},errors:{no_name:"Nebolo zadané žiadne meno.",no_code:"Kód by mal mať minimálne 4 znaky/čísla.",code_mismatch:"Kódy sa nezhodujú."}},edit_user:{title:"Upraviť používateľa",description:"Zmena konfigurácie pre používateľa ''{name}''.",fields:{old_code:{heading:"Aktuálny kód",description:"Aktuálny kód, ponechajte pole prázdne, ak chcete ponechať nezmenené."}}}}},actions:{title:"Akcie",cards:{notifications:{title:"Upozornenia",description:"Pomocou tohto panela môžete spravovať upozornenia, ktoré sa majú odoslať, keď nastane určitá poplachová udalosť.",table:{no_items:"Zatiaľ nie sú vytvorené žiadne upozornenia.",no_area_warning:"Akcia nie je priradená žiadnej oblasti."},actions:{new_notification:"Nová notifikácia"}},actions:{description:"Tento panel je možné použiť na prepnutie zariadenia pri zmene stavu alarmu.",table:{no_items:"Zatiaľ nie sú vytvorené žiadne akcie."},actions:{new_action:"Nová akcia"}},new_notification:{title:"Konfigurácia upozornenia",description:"Dostávať upozornenie pri zapnutí/vypnutí alarmu, aktivácii atď.",trigger:"Podmienka",action:"Úloha",options:"Možnosti",fields:{event:{heading:"Udalosť",description:"Kedy treba poslať oznámenie",choose:{armed:{name:"Alarm je aktivovaný",description:"Alarm je úspešne aktivovaný"},disarmed:{name:"Alarm je deaktivovaný",description:"Alarm je deaktivovaný"},triggered:{name:"Alarm je spustený",description:"Alarm sa spustí"},untriggered:{name:"Alarm už nie je spustený",description:"Spustený stav poplachu skončil"},arm_failure:{name:"Nepodarilo sa zapnúť",description:"Zapnutie alarmu zlyhalo kvôli jednému alebo viacerým otvoreným senzorom"},arming:{name:"Oneskorenie odchodu začalo",description:"Spustilo sa oneskorenie odchodu, pripravený opustiť dom."},pending:{name:"Začalo sa oneskorenie vstupu",description:"Vstupné oneskorenie začalo, alarm sa spustí čoskoro."}}},mode:{heading:"Režim",description:"Obmedzte akciu na konkrétne režimy spustenia (voliteľné)"},title:{heading:"Názov",description:"Názov správy s upozornením"},message:{heading:"Správa",description:"Obsah správy s upozornením",insert_wildcard:"Vložte zástupný znak",placeholders:{armed:"Alarm je nastavený na {{arm_mode}}",disarmed:"Alarm je teraz VYPNUTÝ",triggered:"Spustil sa alarm! dôvod: {{open_sensors}}.",untriggered:"Alarm už nie je spustený.",arm_failure:"Alarm teraz nebolo možné aktivovať z nasledujúcich dôvodov: {{open_sensors}}.",arming:"Alarm bude čoskoro aktivovaný, prosím opustite dom.",pending:"Alarm sa spustí, rýchlo ho deaktivujte!"}},open_sensors_format:{heading:"Formát pre zástupný znak open_sensors",description:"Vyberte, ktoré informácie o senzore sa vložia do správy",options:{default:"Meno a stav",short:"Iba mená"}},arm_mode_format:{heading:"Preklad pre zástupný znak režimu alarmu",description:"Vyberte, v akom jazyku sa do správy vloží režim stráženia"},target:{heading:"Cieľ",description:"Zariadenie, do ktorého sa má odoslať upozornenie"},media_player_entity:{heading:"Entita prehrávača médií",description:"Prehrávače médií na prehrávanie správy."},name:{heading:"Názov",description:"Popis tohto upozornenia",placeholders:{armed:"Upozorniť {target} pri aktivácii",disarmed:"Upozorniť {target} pri deaktivácii",triggered:"Upozorniť {target} pri spustení",untriggered:"Upozorniť {target}, keď sa spúšťanie zastaví",arm_failure:"Upozorniť {target} na zlyhanie",arming:"Upozorniť {target} pri odchode",pending:"Upozorniť {target} pri príchode"}},delete:{heading:"Odstrániť automatizáciu",description:"Natrvalo odstráňte túto automatizáciu"}},actions:{test:"Skús to"}},new_action:{title:"Konfigurovať akciu",description:"Zapnite svetlá alebo zariadenia (napríklad sirény) pri zapínaní/vypínaní stráženia, pri aktivácii atď.",fields:{event:{heading:"Udalosť",description:"Kedy sa má akcia vykonať"},area:{heading:"Oblasť",description:"Oblasť, pre ktorú sa udalosť vzťahuje."},mode:{heading:"Režim",description:"Obmedzte akciu na konkrétne režimy stráženia (voliteľné)"},entity:{heading:"Entity",description:"Entita, na ktorej sa má vykonať akcia"},action:{heading:"Akcia",description:"Akcia, ktorá sa má vykonať na entite",no_common_actions:"Akcie môžu byť priradené iba v režime YAML pre vybrané entity."},name:{heading:"Názov",description:"Popis tejto akcie",placeholders:{armed:"Nastavte {entity} na {state} pri aktivácii",disarmed:"Nastavte {entity} na {state} pri deaktivácii",triggered:"Nastavte {entity} na {state} pri spustení",untriggered:"Nastavte {entity} na {state}, keď sa spúšťanie zastaví",arm_failure:"Nastavte {entity} na {state} pri zlyhani",arming:"Nastavte {entity} na {state} pri odchode",pending:"Nastavte {entity} na {state} pri príchode"}}}}}}},ot={common:it,components:st,title:nt,panels:rt},dt=Object.freeze({__proto__:null,common:it,components:st,default:ot,panels:rt,title:nt}),lt={modes_short:{armed_away:"Borta",armed_home:"Hemma",armed_night:"Natt",armed_custom_bypass:"Anpassad",armed_vacation:"Semester"},enabled:"Aktiverat",disabled:"Inaktiverat"},ct={time_picker:{seconds:"sekunder",minutes:"minuter"},editor:{ui_mode:"Till UI",yaml_mode:"Till YAML",edit_in_yaml:"Redigera i YAML"},table:{filter:{label:"Filtrera sensorer",item:"Filtrera med {name}",hidden_items:"{number} {number, plural,\n  en {item is}\n  other {items are}\n} dolda"}}},ht="Alarm panel",mt={general:{title:"Generellt",cards:{general:{description:"Denna panel definierar några globala inställningar för larmet.",fields:{disarm_after_trigger:{heading:"Larma av efter utlös",description:"Efter utlös tiden har gått ut, larma av larmet istället för att återgå till larmat läge."},ignore_blocking_sensors_after_trigger:{heading:"Ignorera blockeringssensorer vid återaktivering",description:"Återgå till tillkopplat läge utan att kontrollera om det finns sensorer som fortfarande kan vara aktiva."},enable_mqtt:{heading:"Aktivera MQTT",description:"Tillåt alarm panelen att kontrolleras via MQTT."},enable_master:{heading:"Aktivera alarm master",description:"Skapar en entity för att kontrollera alla områden samtidigt."}},actions:{setup_mqtt:"MQTT konfiguration",setup_master:"Master konfiguration"}},modes:{title:"Lägen",description:"Denna panel kan användas för att konfigurera larmets olika larmlägen.",modes:{armed_away:"Larmat borta används när alla personer lämnat huset. Alla dörrar och fönster som tillåter tillgång till huset kommer att larmas, det samma gäller rörelsesensorer inne i huset.",armed_home:"Larmat hemma används när det finns personer kvar i huset. Alla dörrar och fönster som tillåter tillgång till huset kommer att larmas, dock inga rörelsesensorer inne i huset.",armed_night:"Larmat natt används när du aktiverar larmen innan du lägger dig. Alla dörrar och fönster som tillåter tillgång till huset kommer att larmas, det samma gäller utvalda rörelsesensorer inne i huset.",armed_vacation:"Larmat semester kan användas som en förlängning av läget för larmat borta vid längre frånvaro. Fördröjningstiderna och utlössvaren kan anpassas (efter önskemål) för att vara borta längre tid från hemmet.",armed_custom_bypass:"Ett extra läge för för att definiera sin egen säkerhetsperimeter."},number_sensors_active:"{number} {number, plural,\n  en {sensor}\n  other {sensorer}\n} aktiv",fields:{status:{heading:"Status",description:"Styr om larmet kan aktiveras i detta läge."},exit_delay:{heading:"Lämna fördröjning",description:"Efter att du har aktiverat larmet kommer dina sensorer inte utlösa ditt larm inom denna tid."},entry_delay:{heading:"Ankomst fördröjning",description:"Fördröjning i tid tills att ditt larm triggas efter att en av dina sensorer har aktiverats."},trigger_time:{heading:"Utlös tid",description:"Tid som ditt larm kommer vara i utlöst läge efter att ett larm har utlösts."}}},mqtt:{title:"MQTT konfiguration",description:"Denna panel kan användas för att anpassa konfigurationen av MQTT.",fields:{state_topic:{heading:"Status topic",description:"Topic på vilket status uppdateringar publiceras till."},event_topic:{heading:"Event topic",description:"Topic på vilket alarm events publiceras till."},command_topic:{heading:"Kommando topic",description:"Topic på vilket Alarmo lyssnar på för larma/larma av kommandon."},require_code:{heading:"Kräv kod",description:"Kräv att koden ska skickas med kommandot."},state_payload:{heading:"Konfigurera payload per state",item:"Definiera en payload för state ''{state}''"},command_payload:{heading:"Konfigurera payload per kommando",item:"Definiera en payload för kommando ''{command}''"}}},areas:{title:"Områden",description:"Områden kan användas för att dela upp ditt larm till flera områden.",no_items:"Det är inga områden definierade än.",table:{remarks:"Anmärkningar",summary:"Detta område innehåller {summary_sensors} och {summary_automations}.",summary_sensors:"{number} {number, plural,\n  en {sensor}\n  other {sensorer}\n}",summary_automations:"{number} {number, plural,\n  en {automation}\n  other {automationer}\n}"},actions:{add:"Lägg till"}}},dialogs:{create_area:{title:"Nytt område",fields:{copy_from:"Kopiera inställningarna från"}},edit_area:{title:"Redigera område ''{area}''",name_warning:"OBS: Ändrar du namn kommer entitetens ID att ändras"},remove_area:{title:"Ta bort område?",description:"Är du säker att du vill ta bort detta område? Detta område innehåller {sensors} sensorer och {automations} automationer, som också kommer att tas bort."},edit_master:{title:"Master konfiguration"},disable_master:{title:"Inaktivera master?",description:"Är du säker att du vill ta bort master alarm? Detta område innehåller {automations} automationer, som kommer att tas bort med detta val."}}},sensors:{title:"Sensorer",cards:{sensors:{description:"Nuvarande konfigurerade sensorer. Klicka på ett entity för att göra förändringar.",table:{no_items:"Det finns inga sensorer att visa här.",no_area_warning:"Sensor är inte tilldelat till något område.",arm_modes:"Larmläge",always_on:"(Alltid)"}},add_sensors:{title:"Lägg till sensorer",description:"Lägg till mer sensorer. Säkerställ att dina sensorer har ett friendly_name, så du kan identifiera dem.",no_items:"Det finns inga tillgängliga HA entities som kan konfigureras för larmet. Säkerställ att inkludera entiteter av typen binary_sensor.",table:{type:"Detekteringstyp"},actions:{add_to_alarm:"Addera till larmet",filter_supported:"Dölj sensorer av typen unknown"}},editor:{title:"Justera Sensor",description:"Justera inställningarna för sensor ''{entity}''.",fields:{entity:{heading:"Entitet",description:"Entitet associerad med denna sensor"},area:{heading:"Område",description:"Välj ett område som innehåller denna sensor."},group:{heading:"Grupp",description:"Gruppera med andra sensorer för kombinerad trigger."},device_type:{heading:"Enhetstyp",description:"Välj en enhetstyp att automatiskt applicera rekommenderade inställningar på.",choose:{door:{name:"Dörr",description:"En dörr, grind eller annan entre som används för att gå in/lämna hemmet."},window:{name:"Fönster",description:"Ett fönster eller en dörr som inte används för att gå in/lämna huset, t.ex. en balkongdörr."},motion:{name:"Rörelse",description:"Närvarosensor eller liknande som har fördröjning mellan sina aktiveringar."},tamper:{name:"Manipulering",description:"Detektor av sensorskydd, glaskross sensor etc."},environmental:{name:"Miljö",description:"Rök/gas sensor eller läckage sensor etc. (Inte relaterat till inbrottsskydd)."},other:{name:"Generell"}}},always_on:{heading:"Larma alltid",description:"Sensorn ska alltid utlösa larmet."},modes:{heading:"Aktiverat läge",description:"Larmläge när sensorn ska vara aktiv."},arm_on_close:{heading:"Larma efter stängning",description:"Resterande lämna fördröjning skippas automatiskt när denna sensor inaktiveras."},use_exit_delay:{heading:"Använd lämna fördröjning",description:"Sensorn är tillåten att vara aktiv när lämna fördröjningen startar."},use_entry_delay:{heading:"Använd ankomst fördröjning",description:"Sensor aktivering utlöser larmet efter ankomst fördröjningen istället för direkt."},entry_delay:{heading:"Ankomst fördröjning",description:"Ersätt fördröjningen (som inställd för säkerhetsläget) med ett specifikt värde."},delay_on:{heading:"Delay on",description:"Sensor must remain active for this duration before triggering. Resets if sensor deactivates."},allow_open:{heading:"Tillåt öppnad efter larmning.",description:"Om sensorn fortfarande är aktiv efter lämna fördröjningen kommer det inte misslyckas att larma."},auto_bypass:{heading:"Exkludera automatiskt",description:"Exkludera denna sensor från larmet om den är öppen vid pålarmning.",modes:"Lägen där sensor kan bli exkluderad"},trigger_unavailable:{heading:"Trigga vid otillgänglig",description:"Detta kommer aktiveras när sensorns status blir 'unavailable'."}},actions:{toggle_advanced:"Avancerade inställningar",remove:"Ta bort",setup_groups:"Hantera grupper"},errors:{description:"Var vänlig att justera följande fel:",no_area:"Inget område är vald",no_modes:"Inga lägen är valda när sensorn ska vara aktiv",no_auto_bypass_modes:"Inga lägen är valda när sensorn eventuellt automatiskt ska förbikopplas"}}},dialogs:{manage_groups:{title:"Hantera sensor grupper",description:"I en sensor grupp måste flera sensorer bli aktiverade inom en tidsperiod för att larmet ska triggas.",no_items:"Inga grupper ännu",actions:{new_group:"Ny grupp"}},create_group:{title:"Ny sensor grupp",fields:{name:{heading:"Namn",description:"Namn för sensor gruppen"},timeout:{heading:"Time-out",description:"Tidsperiod för de sammankopplade sensorernas aktivitet ska utlösa larmet."},event_count:{heading:"Siffra",description:"Mängd olika sensorer som behöver aktiveras för att utlösa larmet."},sensors:{heading:"Sensorer",description:"Välj sensorer som tillhöra gruppen."}},errors:{invalid_name:"Ogiltigt namn specificerat.",insufficient_sensors:"Minst två sensorer behöver väljas."}},edit_group:{title:"Justera sensor grupp ''{name}''"}}},codes:{title:"Koder",cards:{codes:{description:"Ändra inställningar för kod.",fields:{code_arm_required:{heading:"Använd pålarmningskod",description:"Kräv en kod för att aktivera larmet"},code_disarm_required:{heading:"Använd avlarmningskod",description:"Kräv en kod för att inaktivera larmet"},code_mode_change_required:{heading:"Kräv kod för att byta läge",description:"En giltig kod måste tillhandahållas för att ändra aktiveringsläget."},code_format:{heading:"Kodformat",description:"Ändra inmatningstyp för Lovelace alarm kortet.",code_format_number:"Pinkod",code_format_text:"Lösenord"}}},user_management:{title:"Användarhantering",description:"Varje användare har sin egen kod för aktivera/inaktivera larmet.",no_items:"Det finns inga användare än",actions:{new_user:"Ny användare"}},new_user:{title:"Skapa en ny användare",description:"Användare kan skapas för att ge tillgång att styra larmet.",fields:{name:{heading:"Namn",description:"Namn på användaren"},code:{heading:"Kod",description:"Koden för användaren."},confirm_code:{heading:"Repetera koden",description:"Repetera koden."},can_arm:{heading:"Tillåt kod för pålarmning",description:"Denna kod aktiverar larmet"},can_disarm:{heading:"Tillåt kod för avlarmning",description:"Denna kod inaktiverar larmet"},is_override_code:{heading:"Tvingande kod",description:"Denna kod tvingar aktivering av larmet"},area_limit:{heading:"Begränsade områden",description:"Begränsa användare att hantera utvalda områden"}},errors:{no_name:"Inget namn angivet.",no_code:"Koden ska vara minst 4 tecken eller siffror.",code_mismatch:"Koderna matchar inte."}},edit_user:{title:"Justera användare",description:"Ändra inställningar för användare ''{name}''.",fields:{old_code:{heading:"Nuvarande kod",description:"Nuvarande kod, lämna tomt för att inte ändra."}}}}},actions:{title:"Åtgärder",cards:{notifications:{title:"Notifikationer",description:"Du använder denna panel för att hantera notifikationer som ska skickas vid utvalda larmevents.",table:{no_items:"Det är inga notifikationer skapade än.",no_area_warning:"Åtgärd är inte tilldelad till något område."},actions:{new_notification:"Ny notifikation"}},actions:{description:"I denna panel kan du trigga olika beteende på enheter baserat på olika events från ditt larm.",table:{no_items:"Det finns inga åtgärder skapade ännu."},actions:{new_action:"Ny åtgärd"}},new_notification:{title:"Konfigurera notifikationer",description:"Ta emot en notifikation när ditt larm aktivera/inaktiveras eller om en sensor aktiveras eller liknande.",trigger:"Villkor",action:"Åtgärd",options:"Inställningar",fields:{event:{heading:"Event",description:"När ska notifikationen skickas",choose:{armed:{name:"Larmet är aktiverat",description:"Larmet aktiveras framgångsrikt"},disarmed:{name:"Larmet är inaktiverat",description:"Larmet är inaktiverat"},triggered:{name:"Larmet har utlösts",description:"Larmet har utlösts"},untriggered:{name:"Larmet inte längre utlöst",description:"Larmet inte längre utlöst"},arm_failure:{name:"Misslyckas att aktivera larm",description:"Larmet misslyckas att aktiveras på grund av någon sensor"},arming:{name:"Lämna fördröjning startas",description:"Lämna fördröjning startas, redo att lämna huset."},pending:{name:"Ankomst fördröjning startas",description:"Ankomst fördröjning startas, larmet kommer triggas snart."}}},mode:{heading:"Läge",description:"Begränsa åtgärd till specifikt larmläge (valfritt)"},title:{heading:"Titel",description:"Titel för notifikationsmeddelandet"},message:{heading:"Meddelande",description:"Innehåll av notifikationsmeddelandet",insert_wildcard:"Lägg in wildcard",placeholders:{armed:"Larmet har bytt status till {{arm_mode}}",disarmed:"Larmet är nu AVSTÄNGT",triggered:"Larmet har utlösts! Anledning: {{open_sensors}}.",untriggered:"Larmet inte längre utlöst.",arm_failure:"Larmet kunde inte aktiveras nu, detta på grund av: {{open_sensors}}.",arming:"Larmet kommer aktiveras snart, lämna huset.",pending:"Larmet kommer snart utlösas, inaktivera larmet snarast!"}},open_sensors_format:{heading:"Format för open_sensors wildcard",description:"Välj vilken sensorinformation som ska infogas i meddelandet",options:{default:"Namn och tillstånd",short:"Endast namn"}},arm_mode_format:{heading:"Översättning för larmläge wildcard",description:"Välj vilket språk som larmläge ska infogas i meddelandet"},target:{heading:"Mål",description:"Enhet att skicka push-meddelandet till"},media_player_entity:{heading:"Mediasoitinkohde",description:"Mediasoittimet viestin toistamiseen."},name:{heading:"Namn",description:"Beskrivning av notifikationen",placeholders:{armed:"Notifiera {target} vid aktivering av larm",disarmed:"Notifiera {target} vid inaktivering av larm",triggered:"Notifiera {target} vid utlöst larm",untriggered:"Notifiera {target} när larm inte längre utlöst",arm_failure:"Notifiera {target} vid fel av larm",arming:"Notifiera {target} vid utpassering",pending:"Notifiera {target} vid ankomst"}},delete:{heading:"Ta bort automation",description:"Ta bort automation permanent"}},actions:{test:"Testa"}},new_action:{title:"Konfigurera action",description:"Aktivera lampor eller andra enheter som sirener eller högtalare vid aktivering/inaktivering av larmet, triggning av larmet osv.",fields:{event:{heading:"Event",description:"När ska denna action aktiveras"},area:{heading:"Område",description:"Område som detta event ska appliceras på."},mode:{heading:"Läge",description:"Begränsa åtgärd till specifika larmlägen (frivilligt)"},entity:{heading:"Entitet",description:"Entitet att utföra åtgärd på"},action:{heading:"Åtgärd",description:"Åtgärd att utföra på entitet",no_common_actions:"Åtgärder kan enbart bli applicerade i YAML läge för utvalda entiteter."},name:{heading:"Namn",description:"Beskrivning av denna åtgärd",placeholders:{armed:"Sätt {entity} till {state} vid aktivering av larmet",disarmed:"Sätt {entity} till {state} vid inaktivering av larmet",triggered:"Sätt {entity} till {state} när larmet utlöses",untriggered:"Sätt {entity} till {state} när larmet inte längre utlöst",arm_failure:"Sätt {entity} till {state} vid fel av larmet",arming:"Sätt {entity} till {state} vid utpassering",pending:"Sätt {entity} till {state} vid ankomst"}}}}}}},ut={common:lt,components:ct,title:ht,panels:mt},pt=Object.freeze({__proto__:null,common:lt,components:ct,default:ut,panels:mt,title:ht}),gt={modes_short:{armed_away:"Đi vắng",armed_home:"Ở nhà",armed_night:"Ban đêm",armed_custom_bypass:"Tùy chỉnh",armed_vacation:"Đi nghỉ"},enabled:"Đang bật",disabled:"Đang tắt"},vt={time_picker:{seconds:"giây",minutes:"phút"},editor:{ui_mode:"Chế độ giao diện",yaml_mode:"Chế độ YAML",edit_in_yaml:"Soạn bằng YAML"},table:{filter:{label:"Lọc mục",item:"Lọc theo {name}",hidden_items:"{number} {number, plural,\n  one {mục}\n  other {mục}\n} bị ẩn"}}},_t="Bảng điều khiển báo động",bt={general:{title:"Tổng quan",cards:{general:{description:"Bảng điều khiển này đặt một số thiết lập toàn cục cho hệ thống báo động.",fields:{disarm_after_trigger:{heading:"Tắt bảo vệ sau khi báo động",description:"Sau khi đã hết thời gian kích hoạt báo động, tắt bảo vệ thay vì trở lại trạng thái bảo vệ trước đó."},ignore_blocking_sensors_after_trigger:{heading:"Bỏ qua các cảm biến chặn khi kích hoạt lại",description:"Trở lại trạng thái bật chế độ cảnh báo mà không cần kiểm tra các cảm biến có thể vẫn đang hoạt động."},enable_mqtt:{heading:"Bật MQTT",description:"Cho phép quản lý bảng điều khiển báo động qua MQTT."},enable_master:{heading:"Bật báo động tổng",description:"Tạo một thực thể để quản lý đồng thời mọi khu vực."}},actions:{setup_mqtt:"Cấu hình MQTT",setup_master:"Cấu hình báo động tổng"}},modes:{title:"Chế độ",description:"Bảng điều khiển này dùng để cài đặt các chế độ bảo vệ của hệ thống.",modes:{armed_away:"Bảo vệ khi đi vắng được dùng khi mọi người đã rời khỏi nhà. Tất cả cửa lớn và cửa sổ dẫn vào nhà, cũng như các cảm biến chuyển động trong nhà, sẽ được theo dõi.",armed_home:"Bảo vệ khi ở nhà được dùng để thiết lập báo động khi có người ở nhà. Tất cả cửa lớn và cửa sổ dẫn vào nhà, nhưng không theo dõi cảm biến chuyển động trong nhà, sẽ được theo dõi.",armed_night:"Bảo vệ vào ban đêm được dùng để thiết lập báo động trước khi đi ngủ. Tất cả cửa lớn và cửa sổ dẫn vào nhà, và một số cảm biến chuyển động (tầng dưới) trong nhà, sẽ được theo dõi.",armed_vacation:"Bảo vệ khi đi nghỉ có thể được coi là mở rộng của chế độ bảo vệ khi đi vắng khi bạn vắng nhà trong thời gian dài. Thời gian đếm giờ và phản ứng khi có kích hoạt sẽ được thay đổi (nếu muốn) khi ở xa nhà.",armed_custom_bypass:"Chế độ bổ sung để xác định phạm vi an ninh riêng của bạn."},number_sensors_active:"{number} {number, plural,\n  one {cảm biến}\n  other {cảm biến}\n} đang hoạt động",fields:{status:{heading:"Tình trạng",description:"Quyết định xem hệ thống có bảo vệ trong chế độ này không."},exit_delay:{heading:"Đếm giờ đi ra",description:"Khi đang bật bảo vệ, trong khoảng thời gian này các cảm biến sẽ chưa kích hoạt báo động."},entry_delay:{heading:"Đếm giờ đi vào",description:"Thời gian đếm lùi từ khi cảm biến bị kích hoạt cho đến khi báo động."},trigger_time:{heading:"Thời gian kích hoạt báo động",description:"Thời gian duy trì trạng thái báo động sau khi bị kích hoạt."}}},mqtt:{title:"Cấu hình MQTT",description:"Bảng điều khiển này dùng để cấu hình giao diện MQTT.",fields:{state_topic:{heading:"Chủ đề trạng thái",description:"Chủ đề đăng tải cập nhật trạng thái"},event_topic:{heading:"Chủ đề sự kiện",description:"Chủ đề đăng tải sự kiện báo động"},command_topic:{heading:"Chủ đề câu lệnh",description:"Chủ đề để Alarmo lắng nghe lệnh bật/tắt bảo vệ."},require_code:{heading:"Yêu cầu mã",description:"Yêu cầu phải gửi mã cùng với câu lệnh."},state_payload:{heading:"Cấu hình phụ tải trong mỗi trạng thái",item:"Định nghĩa phụ tải cho trạng thái ''{state}''"},command_payload:{heading:"Cấu hình phụ tải trong mỗi câu lệnh",item:"Định nghĩa phụ tải cho câu lệnh ''{command}''"}}},areas:{title:"Khu vực",description:"Khu vực có thể dùng để chia hệ thống báo động làm nhiều phần.",no_items:"Hiện chưa xác định khu vực.",table:{remarks:"Lưu ý",summary:"Khu vực này có {summary_sensors} và {summary_automations}.",summary_sensors:"{number} {number, plural,\n  one {cảm biến}\n  other {cảm biến}\n}",summary_automations:"{number} {number, plural,\n  one {tự động hóa}\n  other {tự động hóa}\n}"},actions:{add:"Thêm"}}},dialogs:{create_area:{title:"Khu vực mới",fields:{copy_from:"Chép thiết lập từ"}},edit_area:{title:"Sửa khu vực ''{area}''",name_warning:"Ghi chú: đổi tên sẽ làm đổi mã thực thể"},remove_area:{title:"Xóa khu vực?",description:"Bạn có chắc chắn muốn xóa khu vực này? Khu vực này có {sensors} cảm biến và {automations} tự động hóa, sẽ đều bị xóa theo."},edit_master:{title:"Cấu hình báo động tổng"},disable_master:{title:"Tắt báo động tổng?",description:"Bạn có chắc chắn muốn xóa báo động tổng không? Khu vực này có {sensors} cảm biến và {automations} tự động hóa, sẽ đều bị xóa theo."}}},sensors:{title:"Cảm biến",cards:{sensors:{description:"Cảm biến đã được cấu hình. Nhấn vào mục để thay đổi.",table:{no_items:"Không có cảm biến nào.",no_area_warning:"Chưa gán cảm biến vào bất kỳ khu vực nào.",arm_modes:"Chế độ bảo vệ",always_on:"(Luôn luôn)"}},add_sensors:{title:"Thêm cảm biến",description:"Bổ sung cảm biến. Hãy đảm bảo cảm biến của bạn có tên phù hợp để dễ nhận ra.",no_items:"Không có thực thể HA sẵn có nào có thể cấu hình cho hệ thống báo động. Hãy đảm bảo đưa vào thực thể thuộc kiểu binary_sensor.",table:{type:"Kiểu được phát hiện"},actions:{add_to_alarm:"Thêm vào hệ thống",filter_supported:"Ẩn mục không rõ kiểu"}},editor:{title:"Sửa cảm biến",description:"Cấu hình thiết lập cảm biến ''{entity}''.",fields:{entity:{heading:"Thực thể",description:"Thực thể được liên kết với cảm biến này"},area:{heading:"Khu vực",description:"Chọn một khu vực để đưa cảm biến này vào."},group:{heading:"Nhóm",description:"Gom chung với các cảm biến khác để kích hoạt chung."},device_type:{heading:"Kiểu thiết bị",description:"Chọn một kiểu thiết bị để tự động áp dụng thiết lập phù hợp.",choose:{door:{name:"Cửa lớn",description:"Cửa ra vào, cổng hoặc nơi khác dùng để ra vào nhà."},window:{name:"Cửa sổ",description:"Cửa sổ, hoặc cửa lớn nhưng không dùng để ra vào nhà, như ban công chẳng hạn."},motion:{name:"Chuyển động",description:"Cảm biến hiện diện hoặc thiết bị tương tự có thời gian nghỉ giữa các lần kích hoạt."},tamper:{name:"Phá hoại",description:"Bộ phát hiện mở nắp cảm biến, cảm biến vỡ kính, v.v."},environmental:{name:"Môi trường",description:"Cảm biến khói/khí đốt, phát hiện rò rỉ, v.v. (không liên quan đến chống trộm)."},other:{name:"Chung chung"}}},always_on:{heading:"Luôn bật",description:"Cảm biến luôn kích hoạt báo động."},modes:{heading:"Chế độ được bật",description:"Các chế độ báo động có kích hoạt cảm biến này."},arm_on_close:{heading:"Bảo vệ sau khi đóng",description:"Sau khi tắt kích hoạt cảm biến này, đếm giờ đi ra sẽ được tự động bỏ qua."},use_exit_delay:{heading:"Dùng đếm giờ đi ra",description:"Cảm biến được phép hoạt động khi bắt đầu đếm giờ đi ra."},use_entry_delay:{heading:"Dùng đếm giờ đi vào",description:"Kích hoạt cảm biến sẽ kích hoạt báo động sau khi đã hết thời gian đếm giờ đi vào, chứ không kích hoạt ngay."},entry_delay:{heading:"Đếm giờ đi vào",description:"Ghi đè độ trễ nhập cảnh (được cấu hình cho chế độ kích hoạt) bằng độ trễ cụ thể cho cảm biến."},delay_on:{heading:"Delay on",description:"Sensor must remain active for this duration before triggering. Resets if sensor deactivates."},allow_open:{heading:"Cho phép mở lúc đầu",description:"Trạng thái mở lúc bật bảo vệ sẽ được bỏ qua (những lần kích hoạt cảm biến sau đó sẽ kích hoạt báo động)."},auto_bypass:{heading:"Tự động bỏ qua",description:"Bỏ qua cảm biến này không kích hoạt báo động nếu nó đang mở khi bắt đầu bảo vệ.",modes:"Các chế độ mà cảm biến này có thể được bỏ qua"},trigger_unavailable:{heading:"Báo động khi không khả dụng",description:"Khi trạng thái của cảm biến trở thành 'không khả dụng', nó sẽ kích hoạt cảm biến."}},actions:{toggle_advanced:"Thiết lập nâng cao",remove:"Xóa",setup_groups:"Cài đặt nhóm"},errors:{description:"Vui lòng sửa các lỗi sau:",no_area:"Chưa chọn khu vực",no_modes:"Chưa chọn chế độ để bật cảm biến",no_auto_bypass_modes:"Chưa chọn chế độ để cảm biến được tự động bỏ qua"}}},dialogs:{manage_groups:{title:"Quản lý nhóm cảm biến",description:"Trong một nhóm cảm biến, các cảm biến này phải được kích hoạt trong cùng khoảng thời gian thì mới kích hoạt báo động.",no_items:"Chưa có nhóm",actions:{new_group:"Nhóm mới"}},create_group:{title:"Nhóm cảm biến mới",fields:{name:{heading:"Tên",description:"Tên của nhóm cảm biến"},timeout:{heading:"Thời hạn",description:"Khoảng thời gian các cảm biến phải lần lượt được kích hoạt thì mới kích hoạt báo động."},event_count:{heading:"Số lượng",description:"Số lượng cảm biến khác nhau cần được kích hoạt để kích hoạt báo động."},sensors:{heading:"Cảm biến",description:"Chọn cảm biến để đưa vào nhóm này."}},errors:{invalid_name:"Đã cung cấp tên không hợp lệ.",insufficient_sensors:"Phải chọn ít nhất 2 cảm biến."}},edit_group:{title:"Sửa nhóm cảm biến ''{name}''"}}},codes:{title:"Mã",cards:{codes:{description:"Thay đổi thiết lập mã.",fields:{code_arm_required:{heading:"Yêu cầu nhập mã để bật",description:"Phải nhập mã đúng để bật hệ thống báo động."},code_disarm_required:{heading:"Yêu cầu nhập mã để tắt",description:"Phải nhập mã đúng để tắt hệ thống báo động."},code_mode_change_required:{heading:"Yêu cầu nhập mã để chuyển chế độ",description:"Phải nhập mã đúng để thay đổi chế độ bảo vệ đang hoạt động."},code_format:{heading:"Định dạng mã",description:"Thiết lập kiểu nhập liệu cho thẻ bảo vệ Lovelace.",code_format_number:"Mã số",code_format_text:"Mật khẩu"}}},user_management:{title:"Quản lý người dùng",description:"Mỗi người dùng sẽ có một mã riêng để bật/tắt hệ thống báo động.",no_items:"Chưa có người dùng nào",actions:{new_user:"Người dùng mới"}},new_user:{title:"Tạo người dùng mới",description:"Người dùng phải được tạo để cấp quyền vận hành hệ thống báo động.",fields:{name:{heading:"Tên",description:"Tên người dùng."},code:{heading:"Mã",description:"Mã dành cho người dùng này."},confirm_code:{heading:"Xác nhận mã",description:"Lặp lại mã."},can_arm:{heading:"Cho phép nhập mã để bật",description:"Nhập mã này để bật bảo vệ"},can_disarm:{heading:"Cho phép nhập mã để tắt",description:"Nhập mã này để tắt bảo vệ"},is_override_code:{heading:"Có phải mã vượt quyền không",description:"Nhập mã này sẽ buộc hệ thống phải bật bảo vệ ngay"},area_limit:{heading:"Khu vực giới hạn",description:"Giới hạn chỉ cho phép người dùng điều khiển các khu vực cụ thể"}},errors:{no_name:"Chưa cung cấp tên.",no_code:"Mã cần có ít nhất 4 ký tự/ký số.",code_mismatch:"Mã không trùng khớp."}},edit_user:{title:"Sửa người dùng",description:"Thay đổi cấu hình cho người dùng ''{name}''.",fields:{old_code:{heading:"Mã hiện tại",description:"Mã hiện tại, để trống khi không thay đổi."}}}}},actions:{title:"Hành động",cards:{notifications:{title:"Thông báo",description:"Khi dùng bảng điều khiển này, bạn có thể quản lý thông báo gửi đi khi có một sự kiện báo động xảy ra.",table:{no_items:"Chưa tạo thông báo nào.",no_area_warning:"Chưa gán hành động vào khu vực nào cả."},actions:{new_notification:"Thông báo mới"}},actions:{description:"Bảng điều khiển này có thể dùng để bật tắt thiết bị khi trạng thái báo động thay đổi.",table:{no_items:"Chưa tạo hành động nào."},actions:{new_action:"Hành động mới"}},new_notification:{title:"Cấu hình thông báo",description:"Nhận thông báo khi bật/tắt hệ thống báo động, khi bị kích hoạt, v.v.",trigger:"Điều kiện",action:"Nhiệm vụ",options:"Tùy chọn",fields:{event:{heading:"Sự kiện",description:"Khi nào thì gửi thông báo",choose:{armed:{name:"Hệ thống báo động được bật",description:"Hệ thống báo động đã được bật thành công"},disarmed:{name:"Hệ thống báo động được tắt",description:"Hệ thống báo động đã được tắt"},triggered:{name:"Hệ thống báo động bị kích hoạt",description:"Hệ thống báo động bị kích hoạt"},untriggered:{name:"Hệ thống báo động không còn bị kích hoạt",description:"Trạng thái kích hoạt của hệ thống đã kết thúc"},arm_failure:{name:"Bật bảo vệ thất bại",description:"Bật hệ thống báo động thất bại do một hay nhiều cảm biến đang mở"},arming:{name:"Bắt đầu đếm giờ đi ra",description:"Bắt đầu đếm giờ đi ra, hãy sẵn sàng rời khỏi nhà."},pending:{name:"Bắt đầu đếm giờ đi vào",description:"Bắt đầu đếm giờ đi vào, báo động sẽ sớm bị kích hoạt."}}},mode:{heading:"Chế độ",description:"Giới hạn hành động chỉ trong một số chế độ bảo vệ (tùy chọn)"},title:{heading:"Tiêu đề",description:"Tiêu đề của tin nhắn thông báo"},message:{heading:"Thông báo",description:"Nội dung tin nhắn thông báo",insert_wildcard:"Nhập mẫu",placeholders:{armed:"Hệ thống báo động chuyển sang {{arm_mode}}",disarmed:"Hệ thống báo động giờ đã TẮT",triggered:"Hệ thống báo động bị kích hoạt! {{open_sensors}}.",untriggered:"Hệ thống báo động không còn bị kích hoạt.",arm_failure:"Hệ thống báo động không bật bảo vệ được, lý do: {{open_sensors}}.",arming:"Hệ thống báo động sẽ sớm được bật, vui lòng rời khởi nhà.",pending:"Hệ thống báo động sắp bị kích hoạt, hãy tắt nó nhanh!"}},open_sensors_format:{heading:"Định dạng cho mẫu open_sensors",description:"Chọn thông tin cảm biến nào để chèn vào thông báo",options:{default:"Tên và trạng thái",short:"Chỉ tên"}},arm_mode_format:{heading:"Bản dịch cho mẫu arm_mode",description:"Chọn ngôn ngữ chế độ bảo vệ sẽ chèn vào thông báo"},target:{heading:"Mục tiêu",description:"Thiết bị để gửi thông báo tới"},media_player_entity:{heading:"Media Player Entity",description:"Trình phát đa phương tiện để phát tin nhắn trên"},name:{heading:"Tên",description:"Miêu tả của thông báo này",placeholders:{armed:"Thông báo đến {target} khi bật bảo vệ",disarmed:"Thông báo đến {target} khi tắt bảo vệ",triggered:"Thông báo đến {target} khi kích hoạt báo động",untriggered:"Thông báo đến {target} khi dừng báo động",arm_failure:"Thông báo đến {target} khi thất bại",arming:"Thông báo đến {target} khi đi ra",pending:"Thông báo đến {target} khi đi vào"}},delete:{heading:"Xóa tự động hóa",description:"Xóa vĩnh viễn tự động hóa này"}},actions:{test:"Chạy thử"}},new_action:{title:"Cấu hình hành động",description:"Bật đèn hoặc thiết bị (như chuông báo động) khi bật/tắt hệ thống báo động, khi bị kích hoạt, v.v.",fields:{event:{heading:"Sự kiện",description:"Khi nào nên thực hiện hành động"},area:{heading:"Khu vực",description:"Khu vực áp dụng sự kiện."},mode:{heading:"Chế độ",description:"Giới hạn hành động chỉ cho những chế độ bảo vệ cụ thể (tùy chọn)"},entity:{heading:"Thực thể",description:"Thực thể bị hành động tác động"},action:{heading:"Hành động",description:"Hành động tác động lên thực thể",no_common_actions:"Hành động chỉ có thể được gán trong chế độ YAML đối với thực thể đã chọn."},name:{heading:"Tên",description:"Miêu tả hành động này",placeholders:{armed:"Đặt {entity} thành {state} khi bật bảo vệ",disarmed:"Đặt {entity} thành {state} khi tắt bảo vệ",triggered:"Đặt {entity} thành {state} khi kích hoạt báo động",untriggered:"Đặt {entity} thành {state} khi dừng báo động",arm_failure:"Đặt {entity} thành {state} khi thất bại",arming:"Đặt {entity} thành {state} khi đi ra",pending:"Đặt {entity} thành {state} khi đi vào"}}}}}}},ft={common:gt,components:vt,title:_t,panels:bt},yt=Object.freeze({__proto__:null,common:gt,components:vt,default:ft,panels:bt,title:_t}),kt={modes_short:{armed_away:"离家警戒",armed_home:"在家警戒",armed_night:"夜间警戒",armed_custom_bypass:"自定义警戒",armed_vacation:"度假警戒"},enabled:"已启用",disabled:"已禁用"},wt={time_picker:{seconds:"秒",minutes:"分",infinite:"无限",none:"无"},editor:{ui_mode:"UI模式",yaml_mode:"YAML模式",edit_in_yaml:"在YAML中编辑"},table:{filter:{label:"过滤项目",item:"通过{name}过滤",hidden_items:"{number} {number, plural,\n  one {项目}\n  other {项目}\n} 已隐藏"}}},$t="警戒面板",zt={general:{title:"通用",cards:{general:{description:"该面板定义了警戒的一些全局设置。",fields:{disarm_after_trigger:{heading:"触发后解除警戒",description:"触发超时后解除警报，而不是返回到警戒状态。"},ignore_blocking_sensors_after_trigger:{heading:"重新布防期间忽略阻挡传感器",description:"返回到武装状态，而不检查可能仍处于活动状态的传感器。"},enable_mqtt:{heading:"启用MQTT",description:"允许通过MQTT控制警戒面板。"},enable_master:{heading:"启用警戒主控",description:"创建一个实体，用于同时控制所有区域。"}},actions:{setup_mqtt:"MQTT配置",setup_master:"主控配置"}},modes:{title:"模式",description:"该面板可用于设置报警器的警戒模式。",modes:{armed_away:"当所有的人离开房子时，将使用离家警戒。所有接入房屋的门窗传感器都将被监听状态，包括有动作传感器。",armed_home:"当有人在家时，设置警戒时将使用在家警戒（也称为停留警戒）。所有接入房屋的门窗传感器都将被监听状态，但房屋的动作传感器不受监听。",armed_night:"在睡觉前设置警报时，将使用夜间警报。所有接入房屋的门窗传感器都将被监听状态，并且指定的动作传感器（例如：楼梯）也将被监听。",armed_vacation:"度假警戒可以作为离家警戒模式的拓展，以应对长时间的离家情况。延迟时间和触发反应可以根据离家的时间按需调整。",armed_custom_bypass:"一个额外的模式，用于定义你自己的警戒模式。"},number_sensors_active:"{number} {number, plural,\n  one {传感器}\n  other {传感器}\n} 激活",fields:{status:{heading:"状态",description:"控制警报器是否可以在此模式下警戒。"},exit_delay:{heading:"离开延迟",description:"当开启警戒时，在这个时间段内，传感器还不会触发警报。"},entry_delay:{heading:"进入延迟",description:"在其中一个传感器被触发后，直到触发警报的延迟时间。"},trigger_time:{heading:"触发时间",description:"警戒在激活后保持在触发状态的时间。"}}},mqtt:{title:"MQTT配置",description:"该面板可用于配置MQTT接口。",fields:{state_topic:{heading:"状态主题（Topic）",description:"更新状态发布的主题"},event_topic:{heading:"事件主题（Topic）",description:"警戒事件发布的主题"},command_topic:{heading:"指令主题（Topic）",description:"Alarmo 监听警戒或者解除警戒的主题"},require_code:{heading:"需要密码",description:"需要密码和指令一起发送"},state_payload:{heading:"配置每个状态的有效载荷",item:"定义状态的有效载荷 ''{state}''"},command_payload:{heading:"配置每个指令的有效载荷",item:"定义指令的有效载荷 ''{command}''"}}},areas:{title:"区域",description:"区域可用于将您的报警系统划分为多个区间。",no_items:"目前还没有定义任何区域。",table:{remarks:"备注",summary:"当前区域包含 {summary_sensors} 和 {summary_automations}.",summary_sensors:"{number} {number, plural,\n  one {传感器}\n  other {传感器}\n}",summary_automations:"{number} {number, plural,\n  one {自动化}\n  other {自动化}\n}"},actions:{add:"添加"}}},dialogs:{create_area:{title:"新区域",fields:{copy_from:"复制设置，从"}},edit_area:{title:"编辑区域 ''{area}''",name_warning:"注意：改变名称将改变实体ID。"},remove_area:{title:"删除区域?",description:"你确定要删除区域吗? 当前区域包含 {sensors} 传感器和 {automations} 自动化, 也会一起删除。"},edit_master:{title:"主控配置"},disable_master:{title:"禁用主控?",description:"你确定你要删除警报器主控吗? 当前区域包含 {automations} 自动化, 也会一起删除。"}}},sensors:{title:"传感器",cards:{sensors:{description:"目前配置的传感器。点击一个项目来进行修改。",table:{no_items:"这里没有要显示的传感器。",no_area_warning:"传感器没有被分配到任何区域。",arm_modes:"警戒模式",always_on:"(一直开启)"}},add_sensors:{title:"添加传感器",description:"添加更多的传感器。确保你的传感器有一个合适的名字，这样你就可以识别它们。",no_items:"没有可用的HA实体可以被配置为报警器。请确保包含 binary_sensor 类型的实体。",table:{type:"检测到的类型"},actions:{add_to_alarm:"添加到报警器",filter_supported:"隐藏未知类型的项目"}},editor:{title:"编辑传感器",description:"配置传感器 ''{entity}'' 的设置。",fields:{entity:{heading:"实体",description:"与该传感器关联的实体"},area:{heading:"区域",description:"选择一个包含该传感器的区域。"},group:{heading:"群组",description:"与其他传感器分组进行联合触发。"},device_type:{heading:"设备类型",description:"选择一个设备类型来自动应用适当的设置。",choose:{door:{name:"门",description:"用于进入/离开房屋的门或其他入口。"},window:{name:"窗",description:"窗户或不用于进入房屋的门，如阳台。"},motion:{name:"动作",description:"存在传感器或类似装置，在激活之间有一个延迟。"},tamper:{name:"篡改",description:"移除传感器盖的探测器，玻璃破碎传感器等。"},environmental:{name:"环境",description:"烟雾/气体传感器、泄漏探测器等（与防盗不相关）。"},other:{name:"通用"}}},always_on:{heading:"总是开启",description:"传感器应始终触发警报。"},modes:{heading:"启用的模式",description:"该传感器处于活动状态的警戒模式。"},arm_on_close:{heading:"关闭后警戒",description:"该传感器停用后，剩余的离开延迟将被自动跳过。"},use_exit_delay:{heading:"使用离开延迟",description:"当离开延迟开始时，传感器被允许处于活动状态。"},use_entry_delay:{heading:"使用进入延迟",description:"传感器的激活会在进入延迟后触发警报，而不是直接触发。"},entry_delay:{heading:"进入延迟",description:"使用特定于传感器的延迟覆盖进入延迟（如为布防模式配置的）。"},delay_on:{heading:"Delay on",description:"Sensor must remain active for this duration before triggering. Resets if sensor deactivates."},allow_open:{heading:"允许在警戒后打开",description:"在警戒时，传感器的初始状态将被忽略。"},auto_bypass:{heading:"自动旁路",description:"如果该传感器在警戒时被触发，则将其排除在报警之外。",modes:"可绕过传感器的模式"},trigger_unavailable:{heading:"不可用时触发",description:'当传感器状态变成"不可用"时，将激活传感器。'}},actions:{toggle_advanced:"高级设定",remove:"删除",setup_groups:"配置群组"},errors:{description:"请修正以下错误：",no_area:"没有选择任何区域",no_modes:"没有选择传感器应处于活动状态的模式",no_auto_bypass_modes:"没有选择任何模式的传感器可能会被自动绕过。"}}},dialogs:{manage_groups:{title:"管理传感器群组",description:"在一个传感器群组中，多个传感器必须在一个时间段内被触发，才能触发警报。",no_items:"无群组",actions:{new_group:"新群组"}},create_group:{title:"新传感器群组",fields:{name:{heading:"名称",description:"传感器群组的名称"},timeout:{heading:"超时",description:"连续的传感器激活触发报警的时间段。"},event_count:{heading:"数字",description:"需要激活才能触发警报的不同传感器的数量。"},sensors:{heading:"传感器",description:"选择该群组所包含的传感器。"}},errors:{invalid_name:"提供的名称无效。",insufficient_sensors:"至少需要选择2个传感器。"}},edit_group:{title:"编辑传感器群组''{name}''"}}},codes:{title:"密码",cards:{codes:{description:"更改密码的设置。",fields:{code_arm_required:{heading:"使用警戒密码",description:"需要密码才能启用警报器"},code_disarm_required:{heading:"使用解除警戒密码",description:"需要密码才能解除警报器"},code_mode_change_required:{heading:"切换模式需要代码",description:"必须提供有效的代码才能更改处于活动状态的手臂模式。"},code_format:{heading:"密码格式",description:"设置 Lovelace Alarm Card 的输入类型。",code_format_number:"PIN码",code_format_text:"密码"}}},user_management:{title:"用户管理",description:"每个用户都有自己的密码来启用/解除警报。",no_items:"无用户",actions:{new_user:"新用户"}},new_user:{title:"创建新用户",description:"可以创建用户以提供操作警报器的权限。",fields:{name:{heading:"名称",description:"该用户的名称。"},code:{heading:"密码",description:"该用户的密码"},confirm_code:{heading:"确认密码",description:"重复输入密码。"},can_arm:{heading:"允许密码用于警戒",description:"输入此密码可激活警戒"},can_disarm:{heading:"允许密码用于解除警戒",description:"输入此密码可解除警戒"},is_override_code:{heading:"是覆盖密码",description:"输入此密码将强制激活警戒。"},area_limit:{heading:"限制区域",description:"限制用户只控制选定的区域"}},errors:{no_name:"没有提供名称。",no_code:"密码应至少有4个字符/数字。",code_mismatch:"密码不匹配。"}},edit_user:{title:"编辑用户",description:"为用户 ''{name}'' 变更配置。",fields:{old_code:{heading:"当前密码",description:"当前密码，留空表示保持不变。"}}}}},actions:{title:"动作",cards:{notifications:{title:"提醒",description:"使用此面板，你可以管理当某个报警事件发生时要发送的通知。",table:{no_items:"目前还没有创建任何通知。",no_area_warning:"动作没有被分配到任何领域。"},actions:{new_notification:"新通知"}},actions:{description:"当报警状态改变时，这个面板可以用来切换设备。",table:{no_items:"目前还没有创建任何动作。"},actions:{new_action:"新动作"}},new_notification:{title:"配置通知",description:"在启动/解除警报时、激活时等收到通知。",trigger:"条件",action:"任务",options:"选项",fields:{event:{heading:"事件",description:"应在何时发送通知",choose:{armed:{name:"警报器已警戒",description:"警报器已成功警戒"},disarmed:{name:"警报器已解除警戒",description:"警报器已解除警戒"},triggered:{name:"警报器已触发",description:"警报器已触发"},untriggered:{name:"警报器不再被触发",description:"警报器的触发状态已经结束"},arm_failure:{name:"警戒失败",description:"由于一个或多个传感器打开，警报器的警戒失败。"},arming:{name:"离开延迟开始",description:"离开延迟开始，准备离开房屋。"},pending:{name:"进入延迟开始",description:"进入延迟开始，警报将很快触发。"}}},mode:{heading:"模式",description:"将动作限制在特定的警戒模式（可选）。"},title:{heading:"标题",description:"通知信息的标题"},message:{heading:"信息",description:"通知信息的内容",insert_wildcard:"插入通配符",placeholders:{armed:"报警器被设置为 {{arm_mode}}",disarmed:"警报器现在是关闭的。",triggered:"警报被触发了! 因为：{{open_sensors}}.",untriggered:"警报器不再被触发。",arm_failure:"警报器现在无法启动，因为： {{open_sensors}}.",arming:"警报器很快就会警戒，请离开房屋。",pending:"警报器即将触发，请迅速解除警报!"}},open_sensors_format:{heading:"open_sensors通配符的格式",description:"选择在信息中插入哪些传感器信息",options:{default:"名称和状态",short:"仅名称"}},arm_mode_format:{heading:"警戒模式通配符的翻译",description:"选择在信息中插入警戒模式的语言"},target:{heading:"目标",description:"要发送通知的设备"},media_player_entity:{heading:"媒体播放器实体",description:"用于播放消息的媒体播放器。"},name:{heading:"名称",description:"该通知的描述",placeholders:{armed:"警戒时通知 {target}",disarmed:"解除警戒时通知 {target}",triggered:"触发警报时通知 {target}",untriggered:"警报解除时通知 {target}",arm_failure:"警戒失败时通知 {target}",arming:"警戒延迟开始时通知 {target}",pending:"警报即将触发时通知 {target}"}},delete:{heading:"删除自动化",description:"永久性地删除这个自动化"}},actions:{test:"测试"}},new_action:{title:"配置动作",description:"在启动/解除警报时，在激活时，切换灯光或设备（如警笛）。",fields:{event:{heading:"事件",description:"什么时候应该执行该动作"},area:{heading:"区域",description:"事件适用的区域。"},mode:{heading:"模式",description:"将动作限制在特定的警戒模式（可选）。"},entity:{heading:"实体",description:"要执行动作的实体"},action:{heading:"动作",description:"对实体执行的动作",no_common_actions:"动作只能在YAML模式下为选定的实体分配。"},name:{heading:"名称",description:"该动作的描述",placeholders:{armed:"警戒时将 {entity} 设置为 {state}。",disarmed:"解除警戒时将 {entity} 设置为 {state}。",triggered:"触发警报时将 {entity} 设置为 {state}。",untriggered:"警报解除时将 {entity} 设置为 {state}。",arm_failure:"警戒失败时将 {entity} 设置为 {state}。",arming:"警戒延迟开始时将 {entity} 设置为 {state}。",pending:"警报即将触发时将 {entity} 设置为 {state}。"}}}}}}},At={common:kt,components:wt,title:$t,panels:zt},jt=Object.freeze({__proto__:null,common:kt,components:wt,default:At,panels:zt,title:$t}),Tt={modes_short:{armed_away:"離家警戒",armed_home:"在家警戒",armed_night:"夜間警戒",armed_custom_bypass:"自定義警戒",armed_vacation:"度假警戒"},enabled:"已啟用",disabled:"已禁用"},St={time_picker:{seconds:"秒",minutes:"分"},editor:{ui_mode:"UI模式",yaml_mode:"YAML模式",edit_in_yaml:"在YAML中編輯"},table:{filter:{label:"過濾項目",item:"通過{name}過濾",hidden_items:"{number} {number, plural,\n  one {項目}\n  other {項目}\n} 已隱藏"}}},Ot="警戒面板",xt={general:{title:"通用",cards:{general:{description:"該面板定義了警戒的一些全局設置。",fields:{disarm_after_trigger:{heading:"觸發後解除警戒",description:"觸發超時後解除警報，而不是返回到警戒狀態。"},ignore_blocking_sensors_after_trigger:{heading:"重新布防期間忽略阻擋感應器",description:"返回武裝狀態，而不檢查可能仍處於活動狀態的感測器。"},enable_mqtt:{heading:"啟用MQTT",description:"允許通過MQTT控制警戒面板。"},enable_master:{heading:"啟用警戒主控",description:"創建一個實體，用於同時控制所有區域。"}},actions:{setup_mqtt:"MQTT配置",setup_master:"主控配置"}},modes:{title:"模式",description:"該面板可用於設置報警器的警戒模式。",modes:{armed_away:"當所有的人離開房子時，將使用離家警戒。所有接入房屋的門窗傳感器都將被監聽狀態，包括有動作傳感器。",armed_home:"當有人在家時，設置警戒時將使用在家警戒（也稱為停留警戒）。所有接入房屋的門窗傳感器都將被監聽狀態，但房屋的動作傳感器不受監聽。",armed_night:"在睡覺前設置警報時，將使用夜間警報。所有接入房屋的門窗傳感器都將被監聽狀態，並且指定的動作傳感器（例如：樓梯）也將被監聽。",armed_vacation:"度假警戒可以作為離家警戒模式的拓展，以應對長時間的離家情況。延遲時間和觸發反應可以根據離家的時間按需調整。",armed_custom_bypass:"一個額外的模式，用於定義你自己的警戒模式。"},number_sensors_active:"{number} {number, plural,\n  one {傳感器}\n  other {傳感器}\n} 激活",fields:{status:{heading:"狀態",description:"控制警報器是否可以在此模式下警戒。"},exit_delay:{heading:"離開延遲",description:"當開啟警戒時，在這個時間段內，傳感器還不會觸發警報。"},entry_delay:{heading:"進入延遲",description:"在其中一個傳感器被觸發後，直到觸發警報的延遲時間。"},trigger_time:{heading:"觸發時間",description:"警戒在激活後保持在觸發狀態的時間。"}}},mqtt:{title:"MQTT配置",description:"該面板可用於配置MQTT接口。",fields:{state_topic:{heading:"狀態主題（Topic）",description:"更新狀態發布的主題"},event_topic:{heading:"事件主題（Topic）",description:"警戒事件發布的主題"},command_topic:{heading:"指令主題（Topic）",description:"Alarmo 監聽警戒或者解除警戒的主題"},require_code:{heading:"需要密碼",description:"需要密碼和指令一起發送"},state_payload:{heading:"配置每個狀態的有效載荷",item:"定義狀態的有效載荷 ''{state}''"},command_payload:{heading:"配置每個指令的有效載荷",item:"定義指令的有效載荷 ''{command}''"}}},areas:{title:"區域",description:"區域可用於將您的報警系統劃分為多個區間。",no_items:"目前還沒有定義任何區域。",table:{remarks:"備註",summary:"當前區域包含 {summary_sensors} 和 {summary_automations}.",summary_sensors:"{number} {number, plural,\n  one {傳感器}\n  other {傳感器}\n}",summary_automations:"{number} {number, plural,\n  one {自動化}\n  other {自動化}\n}"},actions:{add:"添加"}}},dialogs:{create_area:{title:"新區域",fields:{copy_from:"覆制設置，從"}},edit_area:{title:"編輯區域 ''{area}''",name_warning:"註意：改變名稱將改變實體ID。"},remove_area:{title:"刪除區域?",description:"你確定要刪除區域嗎? 當前區域包含 {sensors} 傳感器和 {automations} 自動化, 也會一起刪除。"},edit_master:{title:"主控配置"},disable_master:{title:"禁用主控?",description:"你確定你要刪除警報器主控嗎? 當前區域包含 {automations} 自動化, 也會一起刪除。"}}},sensors:{title:"傳感器",cards:{sensors:{description:"目前配置的傳感器。點擊一個項目來進行修改。",table:{no_items:"這裏沒有要顯示的傳感器。",no_area_warning:"傳感器沒有被分配到任何區域。",arm_modes:"警戒模式",always_on:"(一直開啟)"}},add_sensors:{title:"添加傳感器",description:"添加更多的傳感器。確保你的傳感器有一個合適的名字，這樣你就可以識別它們。",no_items:"沒有可用的HA實體可以被配置為報警器。請確保包含 binary_sensor 類型的實體。",table:{type:"檢測到的類型"},actions:{add_to_alarm:"添加到報警器",filter_supported:"隱藏未知類型的項目"}},editor:{title:"編輯傳感器",description:"配置傳感器 ''{entity}'' 的設置。",fields:{entity:{heading:"實體",description:"與該感測器關聯的實體"},area:{heading:"區域",description:"選擇一個包含該傳感器的區域。"},group:{heading:"群組",description:"與其他傳感器分組進行聯合觸發。"},device_type:{heading:"設備類型",description:"選擇一個設備類型來自動應用適當的設置。",choose:{door:{name:"門",description:"用於進入/離開房屋的門或其他入口。"},window:{name:"窗",description:"窗戶或不用於進入房屋的門，如陽台。"},motion:{name:"動作",description:"存在傳感器或類似裝置，在激活之間有一個延遲。"},tamper:{name:"篡改",description:"移除傳感器蓋的探測器，玻璃破碎傳感器等。"},environmental:{name:"環境",description:"煙霧/氣體傳感器、泄漏探測器等（與防盜不相關）。"},other:{name:"通用"}}},always_on:{heading:"總是開啟",description:"傳感器應始終觸發警報。"},modes:{heading:"啟用的模式",description:"該傳感器處於活動狀態的警戒模式。"},arm_on_close:{heading:"關閉後警戒",description:"該傳感器停用後，剩余的離開延遲將被自動跳過。"},use_exit_delay:{heading:"使用離開延遲",description:"當離開延遲開始時，傳感器被允許處於活動狀態。"},use_entry_delay:{heading:"使用進入延遲",description:"傳感器的激活會在進入延遲後觸發警報，而不是直接觸發。"},entry_delay:{heading:"進入延遲",description:"使用特定於感測器的延遲覆蓋進入延遲（如為布防模式配置的）。"},delay_on:{heading:"Delay on",description:"Sensor must remain active for this duration before triggering. Resets if sensor deactivates."},allow_open:{heading:"允許在警戒後打開",description:"在警戒時，傳感器的初始狀態將被忽略。"},auto_bypass:{heading:"自動旁路",description:"如果該傳感器在警戒時被觸發，則將其排除在報警之外。",modes:"可繞過傳感器的模式"},trigger_unavailable:{heading:"不可用時觸發",description:'當傳感器狀態變成"不可用"時，將激活傳感器。'}},actions:{toggle_advanced:"高級設定",remove:"刪除",setup_groups:"配置群組"},errors:{description:"請修正以下錯誤：",no_area:"沒有選擇任何區域",no_modes:"沒有選擇傳感器應處於活動狀態的模式",no_auto_bypass_modes:"沒有選擇任何模式的傳感器可能會被自動繞過。"}}},dialogs:{manage_groups:{title:"管理傳感器群組",description:"在一個傳感器群組中，多個傳感器必須在一個時間段內被觸發，才能觸發警報。",no_items:"無群組",actions:{new_group:"新群組"}},create_group:{title:"新傳感器群組",fields:{name:{heading:"名稱",description:"傳感器群組的名稱"},timeout:{heading:"超時",description:"連續的傳感器激活觸發報警的時間段。"},event_count:{heading:"數位",description:"需要啟動才能觸發警報的不同感測器的數量。"},sensors:{heading:"傳感器",description:"選擇該群組所包含的傳感器。"}},errors:{invalid_name:"提供的名稱無效。",insufficient_sensors:"至少需要選擇2個傳感器。"}},edit_group:{title:"編輯傳感器群組''{name}''"}}},codes:{title:"密碼",cards:{codes:{description:"更改密碼的設置。",fields:{code_arm_required:{heading:"使用警戒密碼",description:"需要密碼才能啟用警報器"},code_disarm_required:{heading:"使用解除警戒密碼",description:"需要密碼才能解除警報器"},code_mode_change_required:{heading:"切換模式需要代碼",description:"必須提供有效的代碼才能更改處於活動狀態的手臂模式。"},code_format:{heading:"密碼格式",description:"設置 Lovelace Alarm Card 的輸入類型。",code_format_number:"PIN碼",code_format_text:"密碼"}}},user_management:{title:"用戶管理",description:"每個用戶都有自己的密碼來啟用/解除警報。",no_items:"無用戶",actions:{new_user:"新用戶"}},new_user:{title:"創建新用戶",description:"可以創建用戶以提供操作警報器的權限。",fields:{name:{heading:"名稱",description:"該用戶的名稱。"},code:{heading:"密碼",description:"該用戶的密碼"},confirm_code:{heading:"確認密碼",description:"重覆輸入密碼。"},can_arm:{heading:"允許密碼用於警戒",description:"輸入此密碼可激活警戒"},can_disarm:{heading:"允許密碼用於解除警戒",description:"輸入此密碼可解除警戒"},is_override_code:{heading:"是覆蓋密碼",description:"輸入此密碼將強制激活警戒。"},area_limit:{heading:"限制區域",description:"限制用戶只控制選定的區域"}},errors:{no_name:"沒有提供名稱。",no_code:"密碼應至少有4個字符/數字。",code_mismatch:"密碼不匹配。"}},edit_user:{title:"編輯用戶",description:"為用戶 ''{name}'' 變更配置。",fields:{old_code:{heading:"當前密碼",description:"當前密碼，留空表示保持不變。"}}}}},actions:{title:"動作",cards:{notifications:{title:"提醒",description:"使用此面板，你可以管理當某個報警事件發生時要發送的通知。",table:{no_items:"目前還沒有創建任何通知。",no_area_warning:"動作沒有被分配到任何領域。"},actions:{new_notification:"新通知"}},actions:{description:"當報警狀態改變時，這個面板可以用來切換設備。",table:{no_items:"目前還沒有創建任何動作。"},actions:{new_action:"新動作"}},new_notification:{title:"配置通知",description:"在啟動/解除警報時、激活時等收到通知。",trigger:"條件",action:"任務",options:"選項",fields:{event:{heading:"事件",description:"應在何時發送通知",choose:{armed:{name:"警報器已警戒",description:"警報器已成功警戒"},disarmed:{name:"警報器已解除警戒",description:"警報器已解除警戒"},triggered:{name:"警報器已觸發",description:"警報器已觸發"},untriggered:{name:"警報器不再被觸發",description:"警報器的觸發狀態已經結束"},arm_failure:{name:"警戒失敗",description:"由於一個或多個傳感器打開，警報器的警戒失敗。"},arming:{name:"離開延遲開始",description:"離開延遲開始，準備離開房屋。"},pending:{name:"進入延遲開始",description:"進入延遲開始，警報將很快觸發。"}}},mode:{heading:"模式",description:"將動作限制在特定的警戒模式（可選）。"},title:{heading:"標題",description:"通知信息的標題"},message:{heading:"信息",description:"通知信息的內容",insert_wildcard:"插入通配符",placeholders:{armed:"報警器被設置為 {{arm_mode}}",disarmed:"警報器現在是關閉的。",triggered:"警報被觸發了! 因為：{{open_sensors}}.",untriggered:"警報器不再被觸發。",arm_failure:"警報器現在無法啟動，因為： {{open_sensors}}.",arming:"警報器很快就會警戒，請離開房屋。",pending:"警報器即將觸發，請迅速解除警報!"}},open_sensors_format:{heading:"open_sensors通配符的格式",description:"選擇在信息中插入哪些傳感器信息",options:{default:"名稱和狀態",short:"僅名稱"}},arm_mode_format:{heading:"警戒模式通配符的翻譯",description:"選擇在信息中插入警戒模式的語言"},target:{heading:"目標",description:"要發送通知的設備"},media_player_entity:{heading:"媒體播放器實體",description:"用於播放訊息的媒體播放器。"},name:{heading:"名稱",description:"該通知的描述",placeholders:{armed:"警戒時通知 {target}",disarmed:"解除警戒時通知 {target}",triggered:"觸發警報時通知 {target}",untriggered:"警報解除時通知 {target}",arm_failure:"警戒失敗時通知 {target}",arming:"警戒延遲開始時通知 {target}",pending:"警報即將觸發時通知 {target}"}},delete:{heading:"刪除自動化",description:"永久性地刪除這個自動化"}},actions:{test:"測試"}},new_action:{title:"配置動作",description:"在啟動/解除警報時，在激活時，切換燈光或設備（如警笛）。",fields:{event:{heading:"事件",description:"什麽時候應該執行該動作"},area:{heading:"區域",description:"事件適用的區域。"},mode:{heading:"模式",description:"將動作限制在特定的警戒模式（可選）。"},entity:{heading:"實體",description:"要執行動作的實體"},action:{heading:"動作",description:"對實體執行的動作",no_common_actions:"動作只能在YAML模式下為選定的實體分配。"},name:{heading:"名稱",description:"該動作的描述",placeholders:{armed:"警戒時將 {entity} 設置為 {state}。",disarmed:"解除警戒時將 {entity} 設置為 {state}。",triggered:"觸發警報時將 {entity} 設置為 {state}。",untriggered:"警報解除時將 {entity} 設置為 {state}。",arm_failure:"警戒失敗時將 {entity} 設置為 {state}。",arming:"警戒延遲開始時將 {entity} 設置為 {state}。",pending:"警報即將觸發時將 {entity} 設置為 {state}。"}}}}}}},Ct={common:Tt,components:St,title:Ot,panels:xt},Et=Object.freeze({__proto__:null,common:Tt,components:St,default:Ct,panels:xt,title:Ot}),Mt={modes_short:{armed_away:"Полная охрана",armed_home:"Охрана дома",armed_night:"Охрана ночью",armed_custom_bypass:"Своя",armed_vacation:"Охрана отпуск"},enabled:"Включено",disabled:"Выключено"},Nt={time_picker:{seconds:"секунды",minutes:"минуты"},editor:{ui_mode:"В пользовательский интерфейс",yaml_mode:"В YAML",edit_in_yaml:"Редактировать в YAML"},table:{filter:{label:"Фильтр элементов",item:"Фильтровать по {name}",hidden_items:"{number} {number, plural,\n  one {item is}\n  other {items are}\n} скрыты"}}},Lt="Панель сигнализации",Ht={general:{title:"Общие",cards:{general:{description:"Эта панель содержит общие настройки для сигнализации.",fields:{disarm_after_trigger:{heading:"Снять с охраны после срабатывания",description:"По истечении времени срабатывания отключит сигнализацию вместо возврата в состояние охраны."},ignore_blocking_sensors_after_trigger:{heading:"Игнорировать блокирующие датчики при повторной постановке на охрану",description:"Возврат в состояние готовности без проверки датчиков, которые могут быть еще активны."},enable_mqtt:{heading:"Включить MQTT",description:"Разрешить управление панелью сигнализации через MQTT."},enable_master:{heading:"Включить мастер сигнализации",description:"Создает объект для одновременного управления всеми областями."}},actions:{setup_mqtt:"Конфигурация MQTT",setup_master:"Мастер конфигурации"}},modes:{title:"Режимы",description:"Эту панель можно использовать для настройки режимов включения сигнализации.",modes:{armed_away:"Полная охрана будет использоваться, когда все люди покинут дом. Все двери и окна, позволяющие получить доступ в дом, будут охраняться, так же как и датчики движения внутри дома.",armed_home:"Охрана дома будет использоваться при установке сигнализации, пока люди находятся в доме. Все двери и окна, позволяющие получить доступ в дом, будут охраняться, но не датчики движения внутри дома.",armed_night:"Охрана ночью будет использоваться при установке сигнализации перед сном. Все двери и окна, позволяющие получить доступ в дом, будут охраняться, а в доме будут установлены датчики движения (внизу).",armed_vacation:"Охрана отпуск может использоваться в качестве дополнения к режиму Охрана не дома в случае более длительного отсутствия. Время задержки и срабатывания триггера могут быть адаптированы (по желанию) к удаленности от дома.",armed_custom_bypass:"Дополнительный режим для определения вашего собственного периметра безопасности."},number_sensors_active:"{number} {number, plural,\n  one {sensor}\n other {sensors}\n} активны",fields:{status:{heading:"Статус",description:"Определяет, может ли сигнализация быть включена в этом режиме."},exit_delay:{heading:"Время для выхода",description:"При включении сигнализации в течение этого периода времени датчики еще не активируют сигнал тревоги."},entry_delay:{heading:"Время для входа",description:"Время задержки до срабатывания сигнализации после активации одного из датчиков."},trigger_time:{heading:"Время срабатывания",description:"Время, в течение которого сигнализация будет оставаться в срабатывающем состоянии после активации."}}},mqtt:{title:"Конфигурация MQTT",description:"Эта панель может быть использована для настройки интерфейса MQTT.",fields:{state_topic:{heading:"Состояние темы",description:"Тема, по которой публикуются обновления состояния"},event_topic:{heading:"Тема мероприятия",description:"Тема, по которой публикуются тревожные события"},command_topic:{heading:"Команда темы",description:"Тема, которую Аламо прослушивает для команд включения / выключения."},require_code:{heading:"Требовать код",description:"Требовать отправки кода вместе с командой."},state_payload:{heading:"Настройка полезной нагрузки для каждого состояния",item:"Определите полезную нагрузку для состояния ''{state}''"},command_payload:{heading:"Настройка полезной нагрузки для каждой команды",item:"Определите полезную нагрузку для команды ''{command}''"}}},areas:{title:"Зоны",description:"Зоны можно использовать для разделения вашей системы сигнализации на несколько отсеков.",no_items:"Пока еще не определены зоны.",table:{remarks:"Замечания",summary:"Эта зона содержит {summary_sensors} и {summary_automations}.",summary_sensors:"{number} {number, plural,\n  one {sensor}\n  other {sensors}\n}",summary_automations:"{number} {number, plural,\n  one {automation}\n  other {automations}\n}"},actions:{add:"Добавить"}}},dialogs:{create_area:{title:"Новая зона",fields:{copy_from:"Копировать настройки из"}},edit_area:{title:"Редактирование зоны ''{area}''",name_warning:"Примечание: изменение имени приведет к изменению идентификатора объекта"},remove_area:{title:"Удалить зону?",description:"Вы уверены, что хотите удалить эту зону? Эта зона содержит {sensors} датчики и {automations} автоматизации, которые также будут удалены."},edit_master:{title:"Мастер конфигурации"},disable_master:{title:"Отключить мастер?",description:"Вы уверены, что хотите удалить мастер сигнализации? Эта область содержит {automations} автоматизации, которые будут удалены с помощью этого действия."}}},sensors:{title:"Датчики",cards:{sensors:{description:"Настроенные в данный момент датчики. Нажмите на элемент, чтобы внести изменения.",table:{no_items:"Здесь нет датчиков, которые будут отображаться.",no_area_warning:"Датчик не привязан ни к какой зоне.",arm_modes:"Режимы охраны",always_on:"(Always)"}},add_sensors:{title:"Добавить датчики",description:"Добавьте больше датчиков. Убедитесь, что у ваших датчиков есть подходящее название, чтобы вы могли их идентифицировать.",no_items:"Нет доступных объектов HA, которые можно было бы настроить для сигнализации. Обязательно включите объекты типа binary_sensor.",table:{type:"Тип обнаружения"},actions:{add_to_alarm:"Добавить в сигнализацию",filter_supported:"Скрыть элементы с неизвестным типом"}},editor:{title:"Редактировать датчик",description:"Настройка параметров датчика ''{entity}''.",fields:{entity:{heading:"Объект",description:"Объект, связанный с этим датчиком"},area:{heading:"Зона",description:"Выберите зону, содержащую этот датчик."},group:{heading:"Группа",description:"Объедините с другими датчиками для комбинированного срабатывания."},device_type:{heading:"Тип устройства",description:"Выберите тип устройства, чтобы автоматически применить соответствующие настройки.",choose:{door:{name:"Дверь",description:"Дверь, ворота или другой вход, который используется для входа / выхода из дома."},window:{name:"Окно",description:"Окно или дверь, не используемые для входа в дом, такие как балкон."},motion:{name:"Движение",description:"Датчик присутствия или аналогичное устройство, имеющее задержку между активациями."},tamper:{name:"Тампер",description:"Датчик снятия крышки датчика, датчик разбитого стекла и т.д."},environmental:{name:"Экологический",description:"Датчик дыма / газа, течеискатель и т.д. (не связано с защитой от взлома)."},other:{name:"Общий"}}},always_on:{heading:"Всегда включен",description:"Датчик всегда должен подавать сигнал тревоги."},modes:{heading:"Включенные режимы",description:"Режимы сигнализации, в которых активен этот датчик."},arm_on_close:{heading:"Рычаг после закрытия",description:"После деактивации этого датчика оставшаяся задержка выхода будет автоматически пропущена."},use_exit_delay:{heading:"Используйте задержку для выхода",description:"Датчику разрешается быть активным, когда начинается задержка выхода."},use_entry_delay:{heading:"Используйте задержку для входа",description:"Активация датчика запускает сигнал тревоги после задержки входа, а не непосредственно."},entry_delay:{heading:"Задержка входа",description:"Переопределите задержку на вход (настроенную для режима охраны) на задержку, специфичную для датчика."},delay_on:{heading:"Delay on",description:"Sensor must remain active for this duration before triggering. Resets if sensor deactivates."},allow_open:{heading:"Разрешить открытие после постановки на охрану",description:"Начальное состояние датчика игнорируется при постановке на охрану."},auto_bypass:{heading:"Автоматический исключение",description:"Исключите этот датчик из системы сигнализации, если он открыт во время постановки на охрану.",modes:"Режимы, в которых датчик может быть исключен"},trigger_unavailable:{heading:"Срабатывает, когда недоступен",description:"Когда состояние датчика становится недоступным, это активирует датчик."}},actions:{toggle_advanced:"Дополнительные настройки",remove:"Удалить",setup_groups:"Настройки групп"},errors:{description:"Пожалуйста, исправьте следующие ошибки:",no_area:"Зона не выбрана",no_modes:"Не выбраны режимы, для которых датчик должен быть активен",no_auto_bypass_modes:"Никакие режимы не выбраны для датчика, который может быть автоматически исключен"}}},dialogs:{manage_groups:{title:"Управление группами датчиков",description:"В группе датчиков несколько датчиков должны быть активированы в течение определенного периода времени до срабатывания сигнализации.",no_items:"Групп пока нет",actions:{new_group:"Новая группа"}},create_group:{title:"Новая группа датчиков",fields:{name:{heading:"Название",description:"Название для группы датчиков"},timeout:{heading:"Тайм-аут",description:"Период времени, в течение которого последовательные срабатывания датчика вызывают сигнал тревоги."},event_count:{heading:"Число",description:"Количество различных датчиков, которые необходимо активировать для срабатывания сигнализации."},sensors:{heading:"Датчики",description:"Выберите датчики, входящие в эту группу."}},errors:{invalid_name:"Неверное название.",insufficient_sensors:"Необходимо выбрать по крайней мере 2 датчика."}},edit_group:{title:"Редактировать группу датчиков ''{name}''"}}},codes:{title:"Коды",cards:{codes:{description:"Измените настройки для кода.",fields:{code_arm_required:{heading:"Используйте код включения сигнализации",description:"Требуется код для включения сигнализации"},code_disarm_required:{heading:"Используйте код снятия с охраны",description:"Требуется код для снятия сигнализации с охраны"},code_mode_change_required:{heading:"Требовать код для переключения режима",description:"Для изменения активного режима охраны необходимо предоставить действительный код."},code_format:{heading:"Формат кода",description:"Задает тип ввода для карты сигнализации Lovelace.",code_format_number:"Пинкод",code_format_text:"Пароль"}}},user_management:{title:"Управление пользователями",description:"У каждого пользователя есть свой собственный код для включения / выключения сигнализации.",no_items:"Пользователей пока нет",actions:{new_user:"Hовый пользователь"}},new_user:{title:"Создать нового пользователя",description:"Пользователи могут быть созданы для предоставления доступа к управлению сигнализацией.",fields:{name:{heading:"Имя",description:"Имя пользователя."},code:{heading:"Код",description:"Код для этого пользователя."},confirm_code:{heading:"Подтвердите код",description:"Повторите код."},can_arm:{heading:"Разрешить код для постановки на охрану",description:"Ввод этого кода активирует сигнализацию"},can_disarm:{heading:"Разрешающить код для снятия с охраны",description:"Ввод этого кода отключает сигнализацию"},is_override_code:{heading:"Является переопределяющим кодом",description:"Ввод этого кода приведет к включению сигнализации в действие"},area_limit:{heading:"Запретные зоны",description:"Ограничить пользователя контролем только над выбранными зонами"}},errors:{no_name:"Имя не указано.",no_code:"Код должен содержать минимум 4 символа/ цифры.",code_mismatch:"Коды не совпадают."}},edit_user:{title:"Редактировать пользователя",description:"Изменить конфигурацию для пользователя ''{name}''.",fields:{old_code:{heading:"Текущий код",description:"Текущий код, оставьте пустым, чтобы оставить без изменений."}}}}},actions:{title:"Действия",cards:{notifications:{title:"Уведомления",description:"Используя эту панель, вы можете управлять уведомлениями, которые будут отправляться при возникновении определенного тревожного события.",table:{no_items:"Уведомления еще не созданы.",no_area_warning:"Действие не назначено ни для какой зоны."},actions:{new_notification:"Hовое уведомление"}},actions:{description:"Эта панель может использоваться для переключения устройства при изменении состояния тревоги.",table:{no_items:"Еще не создано никаких действий."},actions:{new_action:"Hoвое действие"}},new_notification:{title:"Настройка уведомления",description:"Получать уведомление при постановке на охрану / снятии с охраны сигнализации, при активации и т.д.",trigger:"Состояние",action:"Задача",options:"Опции",fields:{event:{heading:"Событие",description:"Когда должно быть отправлено уведомление",choose:{armed:{name:"Сигнализация включена",description:"Сигнализация успешно включена"},disarmed:{name:"Сигнализация отключена",description:"Сигнализация отключена"},triggered:{name:"Срабатывает сигнализация",description:"Срабатывает сигнализация"},untriggered:{name:"Тревога больше не срабатывает",description:"Состояние срабатывания сигнализации завершилось"},arm_failure:{name:"Включение сигнализации не удалось",description:"Включение сигнализации не удалось из-за одного или нескольких открытых датчиков"},arming:{name:"Началась задержка для выхода",description:"Началась задержка для выхода, выйдите из дома."},pending:{name:"Началась задержка для входа",description:"Началась задержка для входа, скоро сработает сигнализация."}}},mode:{heading:"Режим",description:"Ограничьте действие определенными режимами  (необязательно)"},title:{heading:"Заголовок",description:"Заголовок для сообщения с уведомлением"},message:{heading:"Сообщение",description:"Содержание сообщения-уведомления",insert_wildcard:"Вставить подстановочный знак",placeholders:{armed:"Сигнализация включена на {{arm_mode}}",disarmed:"Сигнализация включена",triggered:"Сработала сигнализация! Причина: {{open_sensors}}.",untriggered:"Сигнал тревоги больше не срабатывает.",arm_failure:"Сигнализация не могла быть включена прямо сейчас из-за: {{open_sensors}}.",arming:"Сигнализация скоро включится, пожалуйста, покиньте дом.",pending:"Сигнализация вот-вот сработает, быстро отключите ее!"}},open_sensors_format:{heading:"Формат для подстановочного знака open_sensors",description:"Выберите, информация о каком датчике будет вставлена в сообщение",options:{default:"Названия и состояния",short:"Только имена"}},arm_mode_format:{heading:"Перевод для подстановочного знака arm_mode",description:"Выберите, на каком языке режим arm будет вставлен в сообщение"},target:{heading:"Цель",description:"Устройство для отправки уведомления на"},media_player_entity:{heading:"Объект медиаплеера",description:"Медиаплееры для воспроизведения сообщения."},name:{heading:"название",description:"Описание для этого уведомления",placeholders:{armed:"Уведомлять {target} при постановке на охрану",disarmed:"Уведомлять {target} после снятия с охраны",triggered:"Уведомлять {target} при срабатывании",untriggered:"Уведомлять {target} когда срабатывание прекращается",arm_failure:"Уведомлять {target} при неудаче",arming:"Уведомлять {target} при выходе",pending:"Уведомлять {target} при входе"}},delete:{heading:"Удалить автоматизацию",description:"Навсегда удалите эту автоматизацию"}},actions:{test:"Попробовать это"}},new_action:{title:"Настройки Действия",description:"Включайте освещение или устройства (например, сирены) при постановке на охрану/снятии с охраны сигнализации, при активации и т.д.",fields:{event:{heading:"Событие",description:"Когда должно быть выполнено действие"},area:{heading:"Зона",description:"Зона, для которой применяется событие."},mode:{heading:"Режим",description:"Ограничьте действие определенными режимами arm (необязательно)"},entity:{heading:"Объект",description:"Объект для выполнения действия над"},action:{heading:"Действие",description:"Действие, которое необходимо выполнить над объектом",no_common_actions:"Действия могут быть назначены только в режиме YAML для выбранных объектов."},name:{heading:"Название",description:"Описание для этого действия",placeholders:{armed:"Установите  {entity} в {state} при постановке на охрану",disarmed:"Установите  {entity} в {state} после снятия с охраны",triggered:"Установите  {entity} в {state} при срабатывании",untriggered:"Установите  {entity} в {state} когда срабатывание прекращается",arm_failure:"Установите  {entity} в {state} при неудаче",arming:"Установите  {entity} в {state} при выходе",pending:"Установите  {entity} в {state} при входе"}}}}}}},qt={common:Mt,components:Nt,title:Lt,panels:Ht},Dt=Object.freeze({__proto__:null,common:Mt,components:Nt,default:qt,panels:Ht,title:Lt}),Pt={modes_short:{armed_away:"Uzakta",armed_home:"Ev",armed_night:"Gece",armed_custom_bypass:"Özel",armed_vacation:"Tatil"},enabled:"Aktif",disabled:"Deaktif"},Bt={time_picker:{seconds:"saniye",minutes:"dakika"},editor:{ui_mode:"Kullanıcı Arayüzüne",yaml_mode:"YAML'e",edit_in_yaml:"YAML olarak düzenleme"},table:{filter:{label:"Öğeleri filtrele",item:"{name}'e göre filtrele",hidden_items:"{number} {number, plural,\n  one {bir madde}\n  other {iki madde}\n} gizli"}}},Vt="Alarm paneli",Rt={general:{title:"Genel",cards:{general:{description:"Bu panel alarm için bazı genel ayarları tanımlar.",fields:{disarm_after_trigger:{heading:"Tetiklemeden sonra devre dışı bırakma",description:"Tetikleme süresi zaman aşımına uğradıktan sonra, etkin duruma dönmek yerine alarmı devre dışı bırakın."},ignore_blocking_sensors_after_trigger:{heading:"Yeniden silahlandırırken bloke eden sensörleri yok sayın",description:"Hala aktif olabilecek sensörleri kontrol etmeden silahlı duruma geri dönün."},enable_mqtt:{heading:"MQTT'yi Etkinleştir",description:"Alarm panelinin MQTT aracılığıyla kontrol edilmesine izin verin."},enable_master:{heading:"Alarm yöneticisini etkinleştir",description:"Tüm alanları aynı anda kontrol etmek için bir varlık oluşturur."}},actions:{setup_mqtt:"MQTT Yapılandırması",setup_master:"Ana Yapılandırma"}},modes:{title:"Modlar",description:"Bu panel alarmın modlarını ayarlamak için kullanılabilir.",modes:{armed_away:"Tüm insanlar evi terk ettiğinde uzakta modu kullanılacaktır. Eve erişim sağlayan tüm kapı ve pencerelerin yanı sıra evin içindeki hareket sensörleri de korunacaktır.",armed_home:"Evdeyken aktif(evde iken alarm devrede olarak da bilinir), insanlar evdeyken ve alarm aktifken kullanılacaktır. Eve erişim sağlayan tüm kapı ve pencereler korunacak, ancak evin içindeki hareket sensörleri korunmayacaktır.",armed_night:"Uyumadan önce alarm kurulurken gece aktif modu kullanılacaktır. Eve erişim sağlayan tüm kapı ve pencereler ve evdeki seçilmiş hareket sensörleri (mesela alt kat) korunacak.",armed_vacation:"Aktif tatil, daha uzun süreli uzakta kalma durumunda aktif uzakta modunun bir eki olarak kullanılabilir. Gecikme süreleri ve tetikleme tepkileri (istenildiği gibi) evden uzakta olmaya göre uyarlanabilir.",armed_custom_bypass:"Kendi güvenlik çevrenizi tanımlamak için ekstra bir mod."},number_sensors_active:"{number} {number, plural,\n  one {sensör}\n  other {sensörler}\n} aktif",fields:{status:{heading:"Durum",description:"Alarmın bu modda devreye alınıp alınamayacağını kontrol eder."},exit_delay:{heading:"Çıkış gecikmesi",description:"Alarmı kurarken geçen bu süre içinde sensörler henüz alarmı tetiklemeyecektir."},entry_delay:{heading:"Giriş gecikmesi",description:"Sensörlerden biri etkinleştirildikten sonra alarmın tetiklenmesine kadar geçen gecikme süresi."},trigger_time:{heading:"Tetikleme süresi",description:"Etkinleştirmeden sonra alarmın tetiklenmiş durumda kalacağı süre."}}},mqtt:{title:"MQTT yapılandırması",description:"Bu panel MQTT arayüzünün yapılandırılması için kullanılabilir.",fields:{state_topic:{heading:"Durum konusu",description:"Durum güncellemelerinin yayınlandığı konu"},event_topic:{heading:"Etkinlik konusu",description:"Alarm olaylarının yayınlandığı konu başlığı"},command_topic:{heading:"Komut konusu",description:"Alarmo'nun devreye alma/devreden çıkarma komutları için dinlediği konu."},require_code:{heading:"Kod gerektir",description:"Komutla birlikte gönderilecek kodu gerektirir."},state_payload:{heading:"Durum başına veri yükü yapılandırma",item:"''{state}'' durumu için bir veri yükü tanımlayın"},command_payload:{heading:"Komut başına veri yükü yapılandırma",item:"''{command}'' komutu için bir veri yükü tanımlayın"}}},areas:{title:"Alanlar",description:"Alanlar, alarm sisteminizi birden fazla bölüme ayırmak için kullanılabilir.",no_items:"Henüz tanımlanmış bir alan bulunmamaktadır.",table:{remarks:"Özet",summary:"Bu alan {summary_sensors} ve {summary_automations} öğelerini içerir.",summary_sensors:"{number} {number, plural,\n  one {sensör}\n  other {sensörler}\n}",summary_automations:"{number} {number, plural,\n  one {otomasyon}\n  other {otomasyonlar}\n}"},actions:{add:"Ekle"}}},dialogs:{create_area:{title:"Yeni alan",fields:{copy_from:"Ayarları şuradan kopyala"}},edit_area:{title:"Alanı düzenle ''{area}''",name_warning:"Not: adın değiştirilmesi varlık kimliğini(entity ID) de değiştirecektir"},remove_area:{title:"Alan kaldırılsın mı?",description:"Bu alanı kaldırmak istediğinizden emin misiniz? Bu alan {sensors} sensörlerini ve {automations} otomasyonlarını içerir, bunlar da kaldırılacaktır."},edit_master:{title:"Ana yapılandırma"},disable_master:{title:"Ana yapılandırma'yı devre dışı bırakalım mı?",description:"Alarm yöneticisini kaldırmak istediğinizden emin misiniz? Bu alan, bu eylemle kaldırılacak olan {otomasyonlar} otomasyonlarını içerir."}}},sensors:{title:"Sensörler",cards:{sensors:{description:"Şu anda yapılandırılmış sensörler. Değişiklik yapmak için bir öğeye tıklayın.",table:{no_items:"Görüntülenecek herhangi bir sensör yok.",no_area_warning:"Sensör herhangi bir alana atanmamıştır.",arm_modes:"Alarm Modları",always_on:"(Her zaman)"}},add_sensors:{title:"Sensör Ekleme",description:"Daha fazla sensör ekleyin. Sensörlerinizin uygun bir ada sahip olduğundan emin olun, böylece onları tanımlayabilirsiniz.",no_items:"Alarm için yapılandırılabilecek mevcut herhangi HA varlığı yok. binary_sensor türündeki varlıkları eklediğinizden emin olun.",table:{type:"Tespit edilen tip"},actions:{add_to_alarm:"Alarma ekle",filter_supported:"Türü bilinmeyen öğeleri gizle"}},editor:{title:"Sensörü Düzenle",description:"''{entity}'' sensör ayarlarının yapılandırılması.",fields:{entity:{heading:"Varlık",description:"Bu sensörle ilişkili varlık"},area:{heading:"Alan",description:"Bu sensörü içeren bir alan seçin."},group:{heading:"Grup",description:"Kombine tetikleme için diğer sensörlerle gruplayın."},device_type:{heading:"Cihaz Tipi",description:"Uygun ayarları otomatik olarak uygulamak için bir cihaz türü seçin.",choose:{door:{name:"Kapı",description:"Eve giriş/çıkış için kullanılan bir kapı, geçit veya başka bir giriş."},window:{name:"Pencere",description:"Bir pencere veya balkon gibi eve girmek için kullanılmayan bir kapı."},motion:{name:"Hareket",description:"Aktivasyonlar arasında geri sayımı olan varlık sensörü veya benzer bir cihaz."},tamper:{name:"Titreşim",description:"Sensör kapağının çıkarılma müşiri, cam kırılma sensörü vb."},environmental:{name:"Çevresel",description:"Duman/gaz sensörü, sızıntı detektörü, vb. (hırsıza karşı korumayla ilgili değildir)."},other:{name:"Genel"}}},always_on:{heading:"Her zaman açık",description:"Sensör her zaman alarmı tetiklemelidir."},modes:{heading:"Etkin modlar",description:"Bu sensörün aktif olduğu alarm modları."},arm_on_close:{heading:"Kapattıktan sonra aktif et",description:"Bu sensörün devre dışı bırakılmasından sonra, kalan evden ayrılma geri sayımı otomatik olarak atlanacaktır."},use_exit_delay:{heading:"Evden çıkış ertelemesini kullanın",description:"Evden ayrılma geri sayımı başladığında sensörün aktif olmasına izin verilir."},use_entry_delay:{heading:"Eve giriş ertelemesini kullanın",description:"Sensör aktivasyonu alarmı doğrudan değil giriş geri sayımından sonra tetikler."},entry_delay:{heading:"Giriş gecikmesi",description:"Giriş gecikmesini (kol modu için yapılandırıldığı gibi) sensöre özgü bir gecikmeyle geçersiz kılın."},delay_on:{heading:"Delay on",description:"Sensor must remain active for this duration before triggering. Resets if sensor deactivates."},allow_open:{heading:"Başlangıçta açık olmasına izin verin",description:"Devreye alma sırasında açık durum göz ardı edilir (sonraki sensör aktivasyonu alarmı tetikleyecektir)."},auto_bypass:{heading:"Otomatik olarak bypass",description:"Devreye alma sırasında açıksa bu sensörü alarmın etkileşiminden hariç tutun.",modes:"Sensörün bypass edilebileceği modlar"},trigger_unavailable:{heading:"Kullanılamadığında tetikle",description:"Sensör durumu 'kullanılamaz' olduğunda, bu sensörü etkinleştirecektir."}},actions:{toggle_advanced:"Gelişmiş ayarlar",remove:"Kaldır",setup_groups:"Grupları ayarlayın"},errors:{description:"Lütfen aşağıdaki hataları düzeltin:",no_area:"Hiçbir alan seçilmedi",no_modes:"Sensörün aktif olması gereken hiçbir mod seçilmedi",no_auto_bypass_modes:"Sensör için hiçbir mod seçilmezse, otomatik olarak bypass edilebilir"}}},dialogs:{manage_groups:{title:"Sensör gruplarını yönet",description:"Bir sensör grubunda, alarm tetiklenmeden önce birden fazla sensörün belirli bir süre içinde etkinleştirilmesi gerekir.",no_items:"Henüz grup yok",actions:{new_group:"Yeni grup"}},create_group:{title:"Yeni sensör grubu",fields:{name:{heading:"İsim",description:"Sensör grubu için ad"},timeout:{heading:"Zaman aşımı",description:"Ardışık sensör aktivasyonlarının alarmı tetiklediği süre."},event_count:{heading:"Sayı",description:"Alarmı tetiklemek için etkinleştirilmesi gereken farklı sensörlerin miktarı."},sensors:{heading:"Sensörler",description:"Bu grubun içerdiği sensörleri seçin."}},errors:{invalid_name:"Geçersiz ad sağlandı.",insufficient_sensors:"En az 2 sensörün seçilmesi gerekir."}},edit_group:{title:"Sensör ''{name}'' grubunu düzenleyin"}}},codes:{title:"Kodlar",cards:{codes:{description:"Kod için ayarları değiştirin.",fields:{code_arm_required:{heading:"Etkinleştirmek için kod gerektir",description:"Alarmı aktifleştirmek için geçerli bir kod sunulmalıdır."},code_disarm_required:{heading:"Devre dışı bırakmak için kod gereksin",description:"Alarmı devre dışı bırakmak için geçerli bir kod sağlanmalıdır."},code_mode_change_required:{heading:"Anahtarlama modu için kod gerektir",description:"Aktif modu değiştirmek için geçerli bir kod sağlanmalıdır."},code_format:{heading:"Kod formatı",description:"Lovelace alarm kartı için giriş türünü ayarlar.",code_format_number:"Pin kodu",code_format_text:"Şifre"}}},user_management:{title:"Kullanıcı yönetimi",description:"Her kullanıcının alarmı kurmak/devre dışı bırakmak için kendi kodu vardır.",no_items:"Henüz kullanıcı yok",actions:{new_user:"Yeni kullanıcı"}},new_user:{title:"Yeni kullanıcı oluştur",description:"Alarmın çalıştırılmasına erişim sağlamak için kullanıcılar oluşturulabilir.",fields:{name:{heading:"İsim",description:"Kullanıcının adı."},code:{heading:"Kod",description:"Bu kullanıcı için kod."},confirm_code:{heading:"Kodu onayla",description:"Kodu tekrarlayın."},can_arm:{heading:"Etkinleştirmek için koda izin ver",description:"Bu kodun girilmesi alarmı etkinleştirir"},can_disarm:{heading:"Etkisizleştirmek için koda izin ver",description:"Bu kod girilince alarm devre dışı kalır"},is_override_code:{heading:"Geçersiz kılma kodu",description:"Bu kodun girilmesi alarmı zor kullanarak aktif tutacaktır."},area_limit:{heading:"Kısıtlı alanlar",description:"Kullanıcıyı yalnızca seçilen alanları kontrol etmekle sınırlandırın"}},errors:{no_name:"İsim verilmemiş.",no_code:"Kod en az 4 karakter/rakam içermelidir.",code_mismatch:"Kodlar uyuşmuyor."}},edit_user:{title:"Kullanıcıyı Düzenle",description:"''{name}'' kullanıcısı için yapılandırmayı değiştirin.",fields:{old_code:{heading:"Şu anki kod",description:"Geçerli kodu değiştirmek istemiyorsanız boş bırakın."}}}}},actions:{title:"Eylemler",cards:{notifications:{title:"Bildirimler",description:"Bu paneli kullanarak, belirli bir alarm olayı gerçekleştiğinde gönderilecek bildirimleri yönetebilirsiniz.",table:{no_items:"Henüz oluşturulmuş bir bildirim yok.",no_area_warning:"Eylem herhangi bir alana atanmamıştır."},actions:{new_notification:"Yeni bildirim"}},actions:{description:"Bu panel, alarm durumu değiştiğinde bir cihazı değiştirmek için kullanılabilir.",table:{no_items:"Henüz oluşturulmuş bir eylem yok."},actions:{new_action:"Yeni eylem"}},new_notification:{title:"Bildirimi yapılandırın",description:"Alarmı kurarken/devre dışı bırakırken, aktivasyonda bırakırken vb. durumlarda bir bildirim alın.",trigger:"Durum",action:"Görev",options:"Seçenekler",fields:{event:{heading:"Etkinlik",description:"Bildirim ne zaman gönderilmeli?",choose:{armed:{name:"Alarm devrede",description:"Alarm başarıyla devreye alındı"},disarmed:{name:"Alarm devre dışı bırakıldı",description:"Alarm devre dışı bırakıldı"},triggered:{name:"Alarm tetiklendi",description:"Alarm tetiklenir"},untriggered:{name:"Alarm artık tetiklenmiyor",description:"Alarmın tetiklenme durumu sona erdi"},arm_failure:{name:"Etkinleştirilemedi",description:"Bir veya daha fazla açık sensör nedeniyle alarmın devreye alınması başarısızlıkla sonuçlandı"},arming:{name:"Çıkış gecikmesi başladı",description:"Çıkış geri sayımı başladı, evden çıkmaya hazır."},pending:{name:"Giriş gecikmesi başladı",description:"Giriş geri sayımı başladı, alarm yakında tetiklenecek."}}},mode:{heading:"Mod",description:"Eylemi belirli modlarla sınırlayın (isteğe bağlı)"},title:{heading:"Başlık",description:"Bildirim mesajı için başlık"},message:{heading:"Mesaj",description:"Bildirim mesajının içeriği",insert_wildcard:"Joker karakter ekle",placeholders:{armed:"Alarm {{arm_mode}} olarak ayarlanmıştır",disarmed:"Alarm şimdi KAPALI",triggered:"Alarm tetiklendi! Nedeni: {{open_sensors}}.",untriggered:"Alarm artık tetiklenmez.",arm_failure:"Alarm şu anda etkinleştirilemedi, çünkü: {{open_sensors}}.",arming:"Alarm birazdan devreye girecek, lütfen evi terk edin.",pending:"Alarm tetiklenmek üzere, hızlıca etkisiz hale getirin!"}},open_sensors_format:{heading:"open_sensors joker karakteri için biçim",description:"Mesaja hangi sensör bilgilerinin ekleneceğini seçin",options:{default:"İsimler ve durumlar",short:"Sadece isimler"}},arm_mode_format:{heading:"arm_mode joker karakteri için çeviri",description:"Alarm modunun mesaja hangi dilde ekleneceğini seçin"},target:{heading:"Hedef",description:"Bildirimin gönderileceği cihaz"},media_player_entity:{heading:"Medya oynatıcı varlığı",description:"Mesajı oynatmak için medya oynatıcı"},name:{heading:"İsim",description:"Bu bildirim için açıklama",placeholders:{armed:"Etkinleştirildiğinde {target} bilgilendir",disarmed:"Etkisizleştirildiğinde {target} bildir",triggered:"Tetiklendiğinde {target}'e bildir",untriggered:"Tetikleme durduğunda {hedef}'e bildir",arm_failure:"Başarısızlık durumunda {target}'e bildir",arming:"Ayrılırken {target}'e bildir",pending:"Geldiğinde {target}'e bildir"}},delete:{heading:"Otomasyonu sil",description:"Bu otomasyonu kalıcı olarak kaldırın"}},actions:{test:"Dene"}},new_action:{title:"Eylemi yapılandırın",description:"Alarmı devreye sokarken/devreden çıkarırken, etkinleştirme sırasında vb. ışıkları veya cihazları (sirenler gibi) yönetin.",fields:{event:{heading:"Etkinlik",description:"Eylem ne zaman gerçekleştirilmelidir"},area:{heading:"Alan",description:"Olayın geçerli olduğu alarm alanı."},mode:{heading:"Mod",description:"Eylemi belirli modlarla sınırlayın (isteğe bağlı)"},entity:{heading:"Varlık",description:"Üzerinde eylem gerçekleştirilecek varlık"},action:{heading:"Eylem",description:"Varlık üzerinde gerçekleştirilecek eylem",no_common_actions:"Eylemler seçilen varlıklar için yalnızca YAML modunda atanabilir."},name:{heading:"İsim",description:"Bu eylem için açıklama",placeholders:{armed:"Etkinleştirildiğinde {entity} öğesini {state} olarak ayarla",disarmed:"Etkisizleştirmenin ardından {entity} öğesini {state} olarak ayarlayın",triggered:"Tetiklendiğinde {entity} öğesini {state} olarak ayarla",untriggered:"Tetikleme durduğunda, {entity} öğesini {state} olarak ayarlayın",arm_failure:"Başarısızlık durumunda {entity} öğesini {state} olarak ayarla",arming:"Ayrılırken {entity} öğesini {state} olarak ayarlayın",pending:"Vardığımda {entity} öğesini {state} olarak ayarla"}}}}}}},It={common:Pt,components:Bt,title:Vt,panels:Rt},Ut=Object.freeze({__proto__:null,common:Pt,components:Bt,default:It,panels:Rt,title:Vt}),Gt={modes_short:{armed_away:"Poza domem",armed_home:"W domu",armed_night:"Noc",armed_custom_bypass:"Custom",armed_vacation:"Wakacje"},enabled:"Włączone",disabled:"Wyłączone"},Ft={time_picker:{seconds:"sekundy",minutes:"minuty"},editor:{ui_mode:"Tryb UI",yaml_mode:"Tryb YAML",edit_in_yaml:"Edytuj w YAML"},table:{filter:{label:"Filtruj elementy",item:"Filtruj po {name}",hidden_items:"{number} {number, plural,\n  one { element jest}\n  other { elementy są}\n} ukryte"}}},Kt="Panel alarmu",Zt={general:{title:"Główne",cards:{general:{description:"Ten panel definiuje globalne ustawienia alarmu.",fields:{disarm_after_trigger:{heading:"Rozbrojenie po wywołaniu alarmu",description:"Po upływie zdefiniowanego czasu od wywołania alarmu zostanie on rozbrojony."},enable_mqtt:{heading:"Włącz MQTT",description:"Pozwala na sterowanie panelem alarmu za pomocą protokołu MQTT."},enable_master:{heading:"Włącz master alarm",description:"Tworzy encję do sterowania wszystkimi obszarami jednocześnie."}},actions:{setup_mqtt:"Konfiguracja MQTT",setup_master:"Konfiguracja master"}},modes:{title:"Tryby",description:"Ten panel służy do konfiguracji trybów uzbrojenia alarmu.",modes:{armed_away:"Tryb  'Poza domem' może być użyty, gdy wszyscy opuszczają dom. Wszystkie czujniki drzwi i okien oraz detektory ruchu wewnątrz domu będą aktywne.",armed_home:"Tryb 'W domu' może być użyty, gdy mieszkańcy są w domu. Wszystkie czujniki drzwi i okien będą aktywne, poza detektorami ruchu wewnątrz domu.",armed_night:"Tryb 'Noc' może być użyty, gdy domownicy idą spać. Wszystkie czujniki drzwi i okien będą aktywne, a wybrane detektory ruchu (np. na dole) będą aktywne.",armed_vacation:"Tryb 'Wakacje' może być użyty w przypadku dłuższej nieobecności w domu. Czasy opóźnienia i reakcje na wyzwolenie czujnikow i detektorów mogą być dowolnie definiowane, aby nie wszczynać fałszywego alarmu",armed_custom_bypass:"Dodatkowa opcja do definiowania własnego trybu działania alarmu."},number_sensors_active:"{number} {number, plural,\n  one {czujnik}\n  other {czujniki}\n} aktywne",fields:{status:{heading:"Stan",description:"Sprawdza, czy alarm może być uzbrojony w tym trybie."},exit_delay:{heading:"Opóźnienie uzbrojenia alarmu",description:"Alarm zostanie uzbrojony po ustawionym czasie, aby wszyscy mogli opuścić dom nie wywołując alarmu."},entry_delay:{heading:"Opóźnienie wywołania alarmu",description:"Zdefiniowany czas, aby domownicy mogli wejść do domu i rozbroić alarm."},trigger_time:{heading:"Czas działania alarmu",description:"Długość czasu aktywności alarmu po jego wyzwoleniu."}}},mqtt:{title:"Konfiguracja MQTT",description:"Ten panel służy do konfiguracji interfejsu MQTT.",fields:{state_topic:{heading:"Temat aktualizacji",description:"Temat, na którym publikowane są aktualizacje stanu alarmu"},event_topic:{heading:"Temat zdarzeń",description:"Temat, na którym publikowane są zdarzenia alarmowe"},command_topic:{heading:"Temat poleceń",description:"Temat, na którym są nasłuchiwane polecenia uzbrojenia/rozbrojenia alarmu."},require_code:{heading:"Wymagaj kodu",description:"Wymagaj przesłania kodu wraz z poleceniem."},state_payload:{heading:"Konfiguruj pakiet danych dla każdego stanu",item:"Zdefiniuj pakiet danych dla stanu ''{state}''"},command_payload:{heading:"Konfiguruj pakiet danych dla każdego polecenia",item:"Zdefiniuj pakiet danych dla polecenia ''{command}''"}}},areas:{title:"Strefy",description:"Strefy służą do podziału domu na kilka części, każda z nich działa niezależnie od siebie.",no_items:"Nie zdefiniowano jeszcze żadnych stref.",table:{remarks:"Uwagi",summary:"Ten obszar zawiera {summary_sensors} oraz {summary_automations}.",summary_sensors:"{number} {number, plural,\n  one {czujnik}\n  other {czujniki}\n}",summary_automations:"{number} {number, plural,\n  one {automatyzacja}\n  other {automatyzacje}\n}"},actions:{add:"Dodaj"}}},dialogs:{create_area:{title:"Nowa strefa",fields:{copy_from:"Skopiuj ustawienia z"}},edit_area:{title:"Edytowanie strefy ''{area}''",name_warning:"Uwaga: zmiana nazwy strefy spowoduje zmianę nazwy encji"},remove_area:{title:"Usunąć strefę?",description:"Czy na pewno chcesz usunąć tą strefę? Ta strefa zawiera {sensors} czujników i {automations} automatyzacji, które również zostaną usunięte."},edit_master:{title:"Konfiguracja nadrzędna"},disable_master:{title:"Wyłączyć konfigurację nadrzędną?",description:"Czy na pewno chcesz usunąć alarm nadrzędny? Ten obszar zawiera {automations} automatyzacje, które zostaną usunięte wraz z tą akcją."}}},sensors:{title:"Czujniki",cards:{sensors:{description:"Obecnie skonfigurowane czujniki. Kliknij, aby wprowadzić zmiany.",table:{no_items:"Brak czujników do wyświetlenia.",no_area_warning:"Czujnik nie jest przypisany do żadnej strefy.",arm_modes:"Tryby uzbrojenia",always_on:"(Zawsze)"}},add_sensors:{title:"Dodaj czujniki",description:"Dodaj więcej czujników. Upewnij się, że Twoje czujniki mają odpowiednią nazwę, aby można je było rozpoznać.",no_items:"Nie ma dostępnych encji HA, które można skonfigurować dla alarmu. Upewnij się, że uwzględniasz encje typu binary_sensor.",table:{type:"Wykryty rodzaj"},actions:{add_to_alarm:"Dodaj do alarmu",filter_supported:"Ukryj nieznane elementy"}},editor:{title:"Edytuj czujnik",description:"Konfigurowanie ustawień czujnika ''{entity}''.",fields:{entity:{heading:"Encja",description:"Encja powiązana z tym czujnikiem"},area:{heading:"Obszar",description:"Wybierz obszar, który zawiera ten czujnik."},group:{heading:"Grupa",description:"Grupuj z innymi czujnikami, aby używać ich łącznie."},device_type:{heading:"Typ urządzenia",description:"Wybierz typ urządzenia, odpowiednie ustawienia będą dobrane automatycznie.",choose:{door:{name:"Drzwi",description:"Drzwi, brama itp., którędy wchodzi się do domu."},window:{name:"Okno",description:"Okno lub drzwi nieużywane do wchodzenia do domu, takie jak balkon."},motion:{name:"Ruch",description:"Czujnik obecności lub podobne urządzenie mające opóźnienie między aktywacjami."},tamper:{name:"Sabotaż",description:"Detektor usunięcia pokrywy czujnika, czujnik stłuczenia szkła itp."},environmental:{name:"Środowisko",description:"Czujnik dymu/gazu, zalania itp. (nie związany z ochroną przed włamaniem)."},other:{name:"Ogólny"}}},always_on:{heading:"Zawsze włączony",description:"Czujnik powinien zawsze wywołać alarm."},modes:{heading:"Włączone tryby",description:"Tryby alarmu, w których ten czujnik jest aktywny."},arm_on_close:{heading:"Uzbrojenie po zamknięciu",description:"Po wykryciu zamknięcia, alarm się uzbroi."},use_exit_delay:{heading:"Użyj opóźnienia wyjścia",description:"Czujnik może być aktywny, w trakcie uzbrajania alarmu."},use_entry_delay:{heading:"Użyj opóźnienia wejścia",description:"Aktywacja czujnika wywoła alarm dopiero po uzbrojeniu się alarmu."},entry_delay:{heading:"Opóźnienie wejścia",description:"Zastąp opóźnienie (ustawione dla trybu bezpieczeństwa) konkretną wartością."},delay_on:{heading:"Delay on",description:"Sensor must remain active for this duration before triggering. Resets if sensor deactivates."},allow_open:{heading:"Pozwól na otwarcie",description:"Stan otwarty czujnika podczas uzbrajania jest ignorowany (kolejna aktywacja czujnika wyzwoli alarm)."},auto_bypass:{heading:"Automatyczne pomijanie",description:"Wyklucz ten czujnik z alarmu, jeśli jest otwarty podczas uzbrajania.",modes:"Tryby, w których czujnik może być pominięty"},trigger_unavailable:{heading:"Wyzwalaj, gdy niedostępny",description:"Gdy stan czujnika staje się 'niedostępny', czujnik jest wyzwalany."}},actions:{toggle_advanced:"Zaawansowane",remove:"Usuń",setup_groups:"Konfiguruj grupy"},errors:{description:"Proszę poprawić następujące błędy:",no_area:"Nie wybrano obszaru",no_modes:"Nie wybrano trybów, w których czujnik powinien być aktywny",no_auto_bypass_modes:"Nie wybrano trybów, w których czujnik może być automatycznie pominięty"}}},dialogs:{manage_groups:{title:"Zarządzaj grupami czujników",description:"W grupie czujników kilka czujników musi zostać aktywowanych w określonym czasie, aby alarm został uruchomiony.",no_items:"Brak grup",actions:{new_group:"Nowa grupa"}},create_group:{title:"Nowa grupa czujników",fields:{name:{heading:"Nazwa",description:"Nazwa grupy czujników"},timeout:{heading:"Limit czasu",description:"Okres czasu, w którym kolejne aktywacje czujników uruchamiają alarm."},event_count:{heading:"Liczba",description:"Liczba różnych czujników, które muszą zostać aktywowane, aby uruchomić alarm."},sensors:{heading:"Czujniki",description:"Wybierz czujniki, które są zawarte w tej grupie."}},errors:{invalid_name:"Podano nieprawidłową nazwę.",insufficient_sensors:"Należy wybrać przynajmniej 2 czujniki."}},edit_group:{title:"Edytuj grupę czujników ''{name}''"}}},codes:{title:"Kody",cards:{codes:{description:"Zmień ustawienia kodu.",fields:{code_arm_required:{heading:"Wymagaj kodu do uzbrojenia",description:"Aby uzbroić alarm, należy podać prawidłowy kod."},code_disarm_required:{heading:"Wymagaj kodu do rozbrojenia",description:"Aby rozbroić alarm, należy podać prawidłowy kod."},code_mode_change_required:{heading:"Wymagaj kodu do zmiany trybu",description:"Aby zmienić aktywny tryb uzbrojenia, należy podać prawidłowy kod."},code_format:{heading:"Format kodu",description:"Ustawia sposób wprowadzania kodu/hasła dla karty alarmu Lovelace.",code_format_number:"Kod PIN",code_format_text:"Hasło"}}},user_management:{title:"Zarządzanie użytkownikami",description:"Każdy użytkownik ma własny kod do uzbrojenia/rozbrojenia alarmu.",no_items:"Nie ma jeszcze użytkowników",actions:{new_user:"Nowy użytkownik"}},new_user:{title:"Utwórz nowego użytkownika",description:"Użytkownicy, którzy mają dostęp do obsługi alarmu.",fields:{name:{heading:"Nazwa",description:"Nazwa użytkownika."},code:{heading:"Kod",description:"Kod użytkownika."},confirm_code:{heading:"Potwierdź kod",description:"Powtórz kod."},can_arm:{heading:"Zezwól na kod do uzbrojenia",description:"Wprowadzenie tego kodu uzbroi alarm"},can_disarm:{heading:"Zezwól na kod do rozbrojenia",description:"Wprowadzenie tego kodu rozbroi alarm"},is_override_code:{heading:"Jest kodem nadrzędnym",description:"Wprowadzenie tego kodu uzbroi alarm siłowo"},area_limit:{heading:"Ograniczone obszary",description:"Ogranicz użytkownika do kontrolowania tylko wybranych obszarów"}},errors:{no_name:"Nie podano nazwy.",no_code:"Kod powinien mieć co najmniej 4 znaki/liczby.",code_mismatch:"Kody nie pasują do siebie."}},edit_user:{title:"Edytuj użytkownika",description:"Zmień konfigurację dla użytkownika ''{name}''.",fields:{old_code:{heading:"Obecny kod",description:"Obecny kod, pozostaw pusty, aby go nie zmieniać."}}}}},actions:{title:"Akcje",cards:{notifications:{title:"Powiadomienia",description:"Za pomocą tego panelu możesz zarządzać wysyłanymi powiadomieniami.",table:{no_items:"Nie utworzono jeszcze żadnych powiadomień.",no_area_warning:"Akcja nie jest przypisana do żadnego obszaru."},actions:{new_notification:"Nowe powiadomienie"}},actions:{description:"Ten panel może być użyty do przełączania urządzenia, gdy zmienia się stan alarmu.",table:{no_items:"Nie utworzono jeszcze żadnych akcji."},actions:{new_action:"Nowa akcja"}},new_notification:{title:"Konfiguruj powiadomienie",description:"Otrzymuj powiadomienie podczas uzbrajania/rozbrajania alarmu, aktywacji itp.",trigger:"Warunek",action:"Zadanie",options:"Opcje",fields:{event:{heading:"Zdarzenie",description:"Zdecyduj, kiedy powiadomienie powinno być wysłane",choose:{armed:{name:"Alarm jest uzbrojony",description:"Alarm został uzbrojony"},disarmed:{name:"Alarm jest rozbrojony",description:"Alarm został rozbrojony"},triggered:{name:"Wywołano alarm",description:"Alarm został wywołany"},untriggered:{name:"Zakończono alarm",description:"Alarm został zakończony"},arm_failure:{name:"Nie udało się uzbroić alarmu",description:"Uzbrojenie alarmu nie powiodło się z powodu co najmniej jednego otwartego czujnika"},arming:{name:"Rozpoczęto opóźnienie wyjścia",description:"Rozpoczęto opóźnienie wyjścia, wyjdź z domu."},pending:{name:"Rozpoczęto opóźnienie wejścia",description:"Rozpoczęto opóźnienie wejścia, alarm wkrótce będzie wywołany."}}},mode:{heading:"Tryb",description:"Ogranicz akcję do określonych trybów uzbrojenia (opcjonalnie)"},title:{heading:"Tytuł",description:"Tytuł powiadomienia"},message:{heading:"Wiadomość",description:"Treść powiadomienia",insert_wildcard:"Wstaw wildcard",placeholders:{armed:"Alarm jest ustawiony w trybie {{arm_mode}}",disarmed:"Alarm jest teraz wyłączony.",triggered:"Alarm został wyzwolony! Przyczyna: {{open_sensors}}.",untriggered:"Alarm nie jest już wyzwolony.",arm_failure:"Alarm nie mógł zostać uzbrojony w tej chwili z powodu: {{open_sensors}}.",arming:"Alarm wkrótce zostanie uzbrojony, wyjdż z domu.",pending:"Alarm wkrótce zostanie wywołany, rozbrój go!"}},open_sensors_format:{heading:"Format wildcard dla open_sensors",description:"Wybierz, które informacje o czujnikach są dodawane do wiadomości",options:{default:"Nazwy i stany",short:"Tylko nazwy"}},arm_mode_format:{heading:"Język dla wildcard arm_mode",description:"Wybierz, w jakim języku tryb uzbrojenia jest wstawiany do wiadomości"},target:{heading:"Urządzenie",description:"Urządzenie, do którego wysyłane będzie powiadomienie"},media_player_entity:{heading:"Encja odtwarzacza multimedialnego",description:"Wybierz głosnik, na którym będą odtwarzane wiadomości"},name:{heading:"Nazwa",description:"Opis dla tego powiadomienia",placeholders:{armed:"Powiadom {target} o uzbrojeniu",disarmed:"Powiadom {target} o rozbrojeniu",triggered:"Powiadom {target} o wywołaniu alarmu",untriggered:"Powiadom {target} o zakończeniu alarmu",arm_failure:"Powiadom {target} o niepowodzeniu",arming:"Powiadom {target} o opuszczeniu domu",pending:"Powiadom {target} o przybyciu do domu"}},delete:{heading:"Usuń automatyzację",description:"Trwale usuń tę automatyzację"}},actions:{test:"Wypróbuj"}},new_action:{title:"Konfiguruj akcję",description:"Przełącz światła lub urządzenia (takie jak syreny) podczas uzbrajania/rozbrajania alarmu, aktywacji itp.",fields:{event:{heading:"Zdarzenie",description:"Kiedy akcja powinna być wykonana"},area:{heading:"Strefa",description:"Strefa alarmu, dla którego zdarzenie ma zastosowanie."},mode:{heading:"Tryb",description:"Ogranicz akcję do określonych trybów uzbrojenia (opcjonalnie)"},entity:{heading:"Encja",description:"Encja, na której ma być wykonana akcja"},action:{heading:"Akcja",description:"Akcja do wykonania na encji",no_common_actions:"Akcje mogą być przypisane tylko w trybie YAML dla wybranych encji."},name:{heading:"Nazwa",description:"Opis dla tej akcji",placeholders:{armed:"Ustaw {entity} na {state} podczas uzbrajania alarmu",disarmed:"Ustaw {entity} na {state} podczas rozbrajania alarmu",triggered:"Ustaw {entity} na {state} gdy wywołano alarm",untriggered:"Ustaw {entity} na {state} gdy rozbroisz alarm",arm_failure:"Ustaw {entity} na {state} nie uda się rozbroić alarmu",arming:"Ustaw {entity} na {state} gdy opuszczasz dom",pending:"Ustaw {entity} na {state} gdy wchodzisz do domu"}}}}}}},Wt={common:Gt,components:Ft,title:Kt,panels:Zt},Qt=Object.freeze({__proto__:null,common:Gt,components:Ft,default:Wt,panels:Zt,title:Kt}),Yt={modes_short:{armed_away:"Ausente",armed_home:"Em casa",armed_night:"Noturno",armed_custom_bypass:"Personalizado",armed_vacation:"Férias"},enabled:"Ativado",disabled:"Desativado"},Xt={time_picker:{seconds:"segundos",minutes:"minutos"},editor:{ui_mode:"Para UI",yaml_mode:"Para YAML",edit_in_yaml:"Editar em YAML"},table:{filter:{label:"Filtrar itens",item:"Filtrar por {name}",hidden_items:"{number} {number, plural,\n  one {item está}\n  other {itens estão}\n} oculto"}}},Jt="Painel de alarme",ei={general:{title:"Geral",cards:{general:{description:"Este painel define algumas configurações globais para o alarme.",fields:{disarm_after_trigger:{heading:"Desarmar após o disparo",description:"Desarmar o alarme automaticamente em vez de retornar ao estado armado."},ignore_blocking_sensors_after_trigger:{heading:"Ignorar sensores de bloqueio ao rearmar",description:"Retornar ao estado armado sem verificar se há sensores que ainda podem estar ativos."},enable_mqtt:{heading:"Ativar MQTT",description:"Permitir que o painel de alarme seja controlado via MQTT."},enable_master:{heading:"Ativar alarme mestre",description:"Cria uma entidade para controlar todas as áreas simultaneamente."}},actions:{setup_mqtt:"Configuração MQTT",setup_master:"Configuração mestre"}},modes:{title:"Modos",description:"Este painel pode ser usado para configurar os modos de armamento do alarme.",modes:{armed_away:"Armado ausente será usado quando todas as pessoas saírem de casa. Todas as portas e janelas que permitem acesso à casa serão monitorizadas, assim como os sensores de movimento dentro da casa.",armed_home:"Armado em casa (também conhecido como estadia armada) será usado ao ativar o alarme enquanto há pessoas em casa. Todas as portas e janelas que permitem acesso à casa serão monitorizadas, mas não os sensores de movimento dentro da casa.",armed_night:"Armado noturno será usado ao configurar o alarme antes de dormir. Todas as portas e janelas que permitem acesso à casa serão monitorizadas, além de sensores de movimento selecionados dentro da casa.",armed_vacation:"Armado férias pode ser usado como extensão do modo armado ausente em caso de ausência prolongada. Os tempos de atraso e as respostas ao disparo podem ser adaptados conforme desejado.",armed_custom_bypass:"Um modo extra para definir o seu próprio perímetro de segurança."},number_sensors_active:"{number} {number, plural,\n  one {sensor}\n  other {sensores}\n} ativo",fields:{status:{heading:"Estado",description:"Controla se o alarme pode ser armado neste modo."},exit_delay:{heading:"Atraso de saída",description:"Ao armar o alarme, dentro deste período os sensores ainda não dispararão o alarme."},entry_delay:{heading:"Atraso de entrada",description:"Tempo de atraso até que o alarme seja disparado após um dos sensores ser ativado."},trigger_time:{heading:"Tempo de disparo",description:"Tempo durante o qual o alarme permanecerá no estado disparado após a ativação."}}},mqtt:{title:"Configuração MQTT",description:"Este painel pode ser usado para configurar a interface MQTT.",fields:{state_topic:{heading:"Tópico de estado",description:"Tópico no qual as atualizações de estado são publicadas."},event_topic:{heading:"Tópico de evento",description:"Tópico no qual os eventos de alarme são publicados."},command_topic:{heading:"Tópico de comando",description:"Tópico que o Alarmo monitoriza para comandos de armar/desarmar."},require_code:{heading:"Exigir código",description:"Exige que o código seja enviado junto com o comando."},state_payload:{heading:"Configurar payload por estado",item:"Definir um payload para o estado ''{state}''"},command_payload:{heading:"Configurar payload por comando",item:"Definir um payload para o comando ''{command}''"}}},areas:{title:"Áreas",description:"As áreas podem ser usadas para dividir o sistema de alarme em múltiplos compartimentos.",no_items:"Não há áreas definidas ainda.",table:{remarks:"Observações",summary:"Esta área contém {summary_sensors} e {summary_automations}.",summary_sensors:"{number} {number, plural,\n  one {sensor}\n  other {sensores}\n}",summary_automations:"{number} {number, plural,\n  one {automação}\n  other {automações}\n}"},actions:{add:"Adicionar"}}},dialogs:{create_area:{title:"Nova área",fields:{copy_from:"Copiar configurações de"}},edit_area:{title:"Editando área ''{area}''",name_warning:"Nota: alterar o nome irá alterar o ID da entidade."},remove_area:{title:"Remover área?",description:"Tem a certeza que pretende remover esta área? Esta área contém {sensors} sensores e {automations} automações, que também serão removidos."},edit_master:{title:"Configuração mestre"},disable_master:{title:"Desativar mestre?",description:"Tem a certeza que pretende remover o alarme mestre? Esta área contém {automations} automações, que serão removidas com esta ação."}}},sensors:{title:"Sensores",cards:{sensors:{description:"Sensores configurados atualmente. Clique num item para fazer alterações.",table:{no_items:"Não há sensores para exibir aqui.",no_area_warning:"O sensor não está atribuído a nenhuma área.",arm_modes:"Modos de armamento",always_on:"(Sempre)"}},add_sensors:{title:"Adicionar sensores",description:"Adicione mais sensores. Certifique-se de que os seus sensores tenham um nome adequado para que possa identificá-los.",no_items:"Não há entidades do HA disponíveis para configurar no alarme. Certifique-se de incluir entidades do tipo binary_sensor.",table:{type:"Tipo detectado"},actions:{add_to_alarm:"Adicionar ao alarme",filter_supported:"Ocultar itens com tipo desconhecido"}},editor:{title:"Editar sensor",description:"Configurando os ajustes do sensor ''{entity}''.",fields:{entity:{heading:"Entidade",description:"Entidade associada a este sensor."},area:{heading:"Área",description:"Selecione uma área que contenha este sensor."},group:{heading:"Grupo",description:"Agrupar com outros sensores para disparo combinado."},device_type:{heading:"Tipo de dispositivo",description:"Escolha um tipo de dispositivo para aplicar automaticamente as configurações adequadas.",choose:{door:{name:"Porta",description:"Uma porta, portão ou outra entrada usada para entrar/sair de casa."},window:{name:"Janela",description:"Uma janela ou porta não usada para entrar em casa, como uma varanda."},motion:{name:"Movimento",description:"Sensor de presença ou dispositivo similar com atraso entre ativações."},tamper:{name:"Adulteração",description:"Detector de remoção da tampa do sensor, sensor de quebra de vidro, etc."},environmental:{name:"Ambiental",description:"Sensor de fumo/gás, detector de fuga, etc. (não relacionado à proteção contra invasão)."},other:{name:"Genérico"}}},always_on:{heading:"Sempre ativo",description:"O sensor deve sempre disparar o alarme."},modes:{heading:"Modos ativados",description:"Modos de alarme nos quais este sensor está ativo."},arm_on_close:{heading:"Armar ao fechar",description:"Após a desativação deste sensor, o atraso de saída restante será ignorado automaticamente."},use_exit_delay:{heading:"Usar atraso de saída",description:"O sensor pode estar ativo quando o atraso de saída começar."},use_entry_delay:{heading:"Usar atraso de entrada",description:"A ativação do sensor dispara o alarme após o atraso de entrada, e não imediatamente."},entry_delay:{heading:"Atraso de entrada",description:"Substituir o atraso de entrada (configurado para o modo de armamento) por um atraso específico para o sensor."},delay_on:{heading:"Atraso de ativação",description:"O sensor deve permanecer ativo por esta duração antes de disparar. Reinicia se o sensor desativar."},allow_open:{heading:"Permitir aberto inicialmente",description:"O estado aberto durante o armamento é ignorado (ativação subsequente do sensor disparará o alarme)."},auto_bypass:{heading:"Ignorar automaticamente",description:"Excluir este sensor do alarme se estiver aberto durante o armamento.",modes:"Modos nos quais o sensor pode ser ignorado"},trigger_unavailable:{heading:"Disparar quando indisponível",description:"Quando o estado do sensor se torna 'indisponível', isso ativará o sensor."}},actions:{toggle_advanced:"Configurações avançadas",remove:"Remover",setup_groups:"Configurar grupos"},errors:{description:"Por favor, corrija os seguintes erros:",no_area:"Nenhuma área selecionada",no_modes:"Nenhum modo selecionado para o qual o sensor deve estar ativo",no_auto_bypass_modes:"Nenhum modo selecionado para o qual o sensor pode ser ignorado automaticamente"}}},dialogs:{manage_groups:{title:"Gerir grupos de sensores",description:"Num grupo de sensores, múltiplos sensores devem ser ativados dentro de um período de tempo antes que o alarme seja disparado.",no_items:"Nenhum grupo ainda",actions:{new_group:"Novo grupo"}},create_group:{title:"Novo grupo de sensores",fields:{name:{heading:"Nome",description:"Nome para o grupo de sensores."},timeout:{heading:"Tempo limite",description:"Período de tempo durante o qual ativações consecutivas de sensores disparam o alarme."},event_count:{heading:"Contagem",description:"Quantidade de sensores diferentes que precisam ser ativados para disparar o alarme."},sensors:{heading:"Sensores",description:"Selecione os sensores que fazem parte deste grupo."}},errors:{invalid_name:"Nome fornecido inválido.",insufficient_sensors:"Pelo menos 2 sensores precisam ser selecionados."}},edit_group:{title:"Editar grupo de sensores ''{name}''"}}},codes:{title:"Códigos",cards:{codes:{description:"Alterar as configurações do código.",fields:{code_arm_required:{heading:"Exigir código para armar",description:"Um código válido deve ser fornecido para armar o alarme."},code_disarm_required:{heading:"Exigir código para desarmar",description:"Um código válido deve ser fornecido para desarmar o alarme."},code_mode_change_required:{heading:"Exigir código para trocar de modo",description:"Um código válido deve ser fornecido para alterar o modo de armamento ativo."},code_format:{heading:"Formato do código",description:"Define o tipo de entrada para o card de alarme do Lovelace.",code_format_number:"PIN",code_format_text:"Senha"}}},user_management:{title:"Gestão de utilizadores",description:"Cada utilizador tem o seu próprio código para armar/desarmar o alarme.",no_items:"Não há utilizadores ainda",actions:{new_user:"Novo utilizador"}},new_user:{title:"Criar novo utilizador",description:"Utilizadores podem ser criados para fornecer acesso à operação do alarme.",fields:{name:{heading:"Nome",description:"Nome do utilizador."},code:{heading:"Código",description:"Código para este utilizador."},confirm_code:{heading:"Confirmar código",description:"Repita o código."},can_arm:{heading:"Permitir código para armar",description:"Inserir este código ativa o alarme."},can_disarm:{heading:"Permitir código para desarmar",description:"Inserir este código desativa o alarme."},is_override_code:{heading:"É código de substituição",description:"Inserir este código irá forçar o armamento do alarme."},area_limit:{heading:"Áreas restritas",description:"Limitar o utilizador a controlar apenas as áreas selecionadas."}},errors:{no_name:"Nenhum nome fornecido.",no_code:"O código deve ter no mínimo 4 caracteres/números.",code_mismatch:"Os códigos não coincidem."}},edit_user:{title:"Editar utilizador",description:"Alterar configurações do utilizador ''{name}''.",fields:{old_code:{heading:"Código atual",description:"Código atual, deixe em branco para não alterar."}}}}},actions:{title:"Ações",cards:{notifications:{title:"Notificações",description:"Neste painel pode gerir notificações a serem enviadas quando um determinado evento de alarme ocorrer.",table:{no_items:"Não há notificações criadas ainda.",no_area_warning:"A ação não está atribuída a nenhuma área."},actions:{new_notification:"Nova notificação"}},actions:{description:"Este painel pode ser usado para acionar um dispositivo quando o estado do alarme mudar.",table:{no_items:"Não há ações criadas ainda."},actions:{new_action:"Nova ação"}},new_notification:{title:"Configurar notificação",description:"Receba uma notificação ao armar/desarmar o alarme, na ativação, etc.",trigger:"Condição",action:"Tarefa",options:"Opções",fields:{event:{heading:"Evento",description:"Quando a notificação deve ser enviada.",choose:{armed:{name:"Alarme está armado",description:"O alarme foi armado com sucesso."},disarmed:{name:"Alarme está desarmado",description:"O alarme está desarmado."},triggered:{name:"Alarme foi disparado",description:"O alarme foi disparado."},untriggered:{name:"Alarme não está mais disparado",description:"O estado de disparo do alarme terminou."},arm_failure:{name:"Falha ao armar",description:"O armamento do alarme falhou devido a um ou mais sensores abertos."},arming:{name:"Atraso de saída iniciado",description:"Atraso de saída iniciado, pronto para sair de casa."},pending:{name:"Atraso de entrada iniciado",description:"Atraso de entrada iniciado, o alarme será disparado em breve."}}},mode:{heading:"Modo",description:"Limitar a ação a modos de armamento específicos (opcional)."},title:{heading:"Título",description:"Título da mensagem de notificação."},message:{heading:"Mensagem",description:"Conteúdo da mensagem de notificação.",insert_wildcard:"Inserir marcador",placeholders:{armed:"O alarme está configurado para {{arm_mode}}",disarmed:"O alarme está DESLIGADO",triggered:"O alarme foi disparado! Causa: {{open_sensors}}.",untriggered:"O alarme não está mais disparado.",arm_failure:"O alarme não pôde ser armado agora, devido a: {{open_sensors}}.",arming:"O alarme será armado em breve, por favor saia de casa.",pending:"O alarme está prestes a disparar, desarme rapidamente!"}},open_sensors_format:{heading:"Formato para o marcador open_sensors",description:"Escolha quais informações do sensor são inseridas na mensagem.",options:{default:"Nomes e estados",short:"Apenas nomes"}},arm_mode_format:{heading:"Tradução para o marcador arm_mode",description:"Escolha em qual idioma o modo de armamento é inserido na mensagem."},target:{heading:"Destino",description:"Dispositivo para enviar a notificação."},media_player_entity:{heading:"Entidade de media player",description:"Media player para reproduzir a mensagem."},name:{heading:"Nome",description:"Descrição para esta notificação.",placeholders:{armed:"Notificar {target} ao armar",disarmed:"Notificar {target} ao desarmar",triggered:"Notificar {target} quando disparado",untriggered:"Notificar {target} quando o disparo parar",arm_failure:"Notificar {target} em caso de falha",arming:"Notificar {target} ao sair",pending:"Notificar {target} ao chegar"}},delete:{heading:"Eliminar automação",description:"Remover permanentemente esta automação."}},actions:{test:"Testar"}},new_action:{title:"Configurar ação",description:"Acionar luzes ou dispositivos (como sirenes) ao armar/desarmar o alarme, na ativação, etc.",fields:{event:{heading:"Evento",description:"Quando a ação deve ser executada."},area:{heading:"Área",description:"Área do alarme para a qual o evento se aplica."},mode:{heading:"Modo",description:"Limitar a ação a modos de armamento específicos (opcional)."},entity:{heading:"Entidade",description:"Entidade na qual realizar a ação."},action:{heading:"Ação",description:"Ação a realizar na entidade.",no_common_actions:"As ações só podem ser atribuídas em modo YAML para as entidades selecionadas."},name:{heading:"Nome",description:"Descrição para esta ação.",placeholders:{armed:"Definir {entity} para {state} ao armar",disarmed:"Definir {entity} para {state} ao desarmar",triggered:"Definir {entity} para {state} quando disparado",untriggered:"Definir {entity} para {state} quando o disparo parar",arm_failure:"Definir {entity} para {state} em caso de falha",arming:"Definir {entity} para {state} ao sair",pending:"Definir {entity} para {state} ao chegar"}}}}}}},ai={common:Yt,components:Xt,title:Jt,panels:ei},ti=Object.freeze({__proto__:null,common:Yt,components:Xt,default:ai,panels:ei,title:Jt}),ii={modes_short:{armed_away:"Ausente",armed_home:"Em casa",armed_night:"Noturno",armed_custom_bypass:"Personalizado",armed_vacation:"Férias"},enabled:"Ativado",disabled:"Desativado"},si={time_picker:{seconds:"segundos",minutes:"minutos"},editor:{ui_mode:"Para UI",yaml_mode:"Para YAML",edit_in_yaml:"Editar em YAML"},table:{filter:{label:"Filtrar itens",item:"Filtrar por {name}",hidden_items:"{number} {number, plural,\n  one {item está}\n  other {itens estão}\n} oculto"}}},ni="Painel de alarme",ri={general:{title:"Geral",cards:{general:{description:"Este painel define algumas configurações globais para o alarme.",fields:{disarm_after_trigger:{heading:"Desarmar após o disparo",description:"Desarmar o alarme automaticamente em vez de retornar ao estado armado."},ignore_blocking_sensors_after_trigger:{heading:"Ignorar sensores de bloqueio ao rearmar",description:"Retornar ao estado armado sem verificar se há sensores que ainda podem estar ativos."},enable_mqtt:{heading:"Ativar MQTT",description:"Permitir que o painel de alarme seja controlado via MQTT."},enable_master:{heading:"Ativar alarme mestre",description:"Cria uma entidade para controlar todas as áreas simultaneamente."}},actions:{setup_mqtt:"Configuração MQTT",setup_master:"Configuração mestre"}},modes:{title:"Modos",description:"Este painel pode ser usado para configurar os modos de armamento do alarme.",modes:{armed_away:"Armado ausente será usado quando todas as pessoas saírem de casa. Todas as portas e janelas que permitem acesso à casa serão monitoradas, assim como os sensores de movimento dentro da casa.",armed_home:"Armado em casa (também conhecido como estadia armada) será usado ao ativar o alarme enquanto há pessoas em casa. Todas as portas e janelas que permitem acesso à casa serão monitoradas, mas não os sensores de movimento dentro da casa.",armed_night:"Armado noturno será usado ao configurar o alarme antes de dormir. Todas as portas e janelas que permitem acesso à casa serão monitoradas, além de sensores de movimento selecionados dentro da casa.",armed_vacation:"Armado férias pode ser usado como extensão do modo armado ausente em caso de ausência prolongada. Os tempos de atraso e as respostas ao disparo podem ser adaptados conforme desejado.",armed_custom_bypass:"Um modo extra para definir seu próprio perímetro de segurança."},number_sensors_active:"{number} {number, plural,\n  one {sensor}\n  other {sensores}\n} ativo",fields:{status:{heading:"Estado",description:"Controla se o alarme pode ser armado neste modo."},exit_delay:{heading:"Atraso de saída",description:"Ao armar o alarme, dentro deste período os sensores ainda não dispararão o alarme."},entry_delay:{heading:"Atraso de entrada",description:"Tempo de atraso até que o alarme seja disparado após um dos sensores ser ativado."},trigger_time:{heading:"Tempo de disparo",description:"Tempo durante o qual o alarme permanecerá no estado disparado após a ativação."}}},mqtt:{title:"Configuração MQTT",description:"Este painel pode ser usado para configurar a interface MQTT.",fields:{state_topic:{heading:"Tópico de estado",description:"Tópico no qual as atualizações de estado são publicadas."},event_topic:{heading:"Tópico de evento",description:"Tópico no qual os eventos de alarme são publicados."},command_topic:{heading:"Tópico de comando",description:"Tópico que o Alarmo monitora para comandos de armar/desarmar."},require_code:{heading:"Exigir código",description:"Exige que o código seja enviado junto com o comando."},state_payload:{heading:"Configurar payload por estado",item:"Definir um payload para o estado ''{state}''"},command_payload:{heading:"Configurar payload por comando",item:"Definir um payload para o comando ''{command}''"}}},areas:{title:"Áreas",description:"As áreas podem ser usadas para dividir o sistema de alarme em múltiplos compartimentos.",no_items:"Não há áreas definidas ainda.",table:{remarks:"Observações",summary:"Esta área contém {summary_sensors} e {summary_automations}.",summary_sensors:"{number} {number, plural,\n  one {sensor}\n  other {sensores}\n}",summary_automations:"{number} {number, plural,\n  one {automação}\n  other {automações}\n}"},actions:{add:"Adicionar"}}},dialogs:{create_area:{title:"Nova área",fields:{copy_from:"Copiar configurações de"}},edit_area:{title:"Editando área ''{area}''",name_warning:"Nota: alterar o nome irá alterar o ID da entidade."},remove_area:{title:"Remover área?",description:"Tem certeza que deseja remover esta área? Esta área contém {sensors} sensores e {automations} automações, que também serão removidos."},edit_master:{title:"Configuração mestre"},disable_master:{title:"Desativar mestre?",description:"Tem certeza que deseja remover o alarme mestre? Esta área contém {automations} automações, que serão removidas com esta ação."}}},sensors:{title:"Sensores",cards:{sensors:{description:"Sensores configurados atualmente. Clique em um item para fazer alterações.",table:{no_items:"Não há sensores para exibir aqui.",no_area_warning:"O sensor não está atribuído a nenhuma área.",arm_modes:"Modos de armamento",always_on:"(Sempre)"}},add_sensors:{title:"Adicionar sensores",description:"Adicione mais sensores. Certifique-se de que seus sensores tenham um nome adequado para que você possa identificá-los.",no_items:"Não há entidades do HA disponíveis para configurar no alarme. Certifique-se de incluir entidades do tipo binary_sensor.",table:{type:"Tipo detectado"},actions:{add_to_alarm:"Adicionar ao alarme",filter_supported:"Ocultar itens com tipo desconhecido"}},editor:{title:"Editar sensor",description:"Configurando os ajustes do sensor ''{entity}''.",fields:{entity:{heading:"Entidade",description:"Entidade associada a este sensor."},area:{heading:"Área",description:"Selecione uma área que contenha este sensor."},group:{heading:"Grupo",description:"Agrupar com outros sensores para disparo combinado."},device_type:{heading:"Tipo de dispositivo",description:"Escolha um tipo de dispositivo para aplicar automaticamente as configurações adequadas.",choose:{door:{name:"Porta",description:"Uma porta, portão ou outra entrada usada para entrar/sair de casa."},window:{name:"Janela",description:"Uma janela ou porta não usada para entrar em casa, como uma varanda."},motion:{name:"Movimento",description:"Sensor de presença ou dispositivo similar com atraso entre ativações."},tamper:{name:"Adulteração",description:"Detector de remoção da tampa do sensor, sensor de quebra de vidro, etc."},environmental:{name:"Ambiental",description:"Sensor de fumaça/gás, detector de vazamento, etc. (não relacionado à proteção contra invasão)."},other:{name:"Genérico"}}},always_on:{heading:"Sempre ativo",description:"O sensor deve sempre disparar o alarme."},modes:{heading:"Modos ativados",description:"Modos de alarme nos quais este sensor está ativo."},arm_on_close:{heading:"Armar ao fechar",description:"Após a desativação deste sensor, o atraso de saída restante será ignorado automaticamente."},use_exit_delay:{heading:"Usar atraso de saída",description:"O sensor pode estar ativo quando o atraso de saída começar."},use_entry_delay:{heading:"Usar atraso de entrada",description:"A ativação do sensor dispara o alarme após o atraso de entrada, e não imediatamente."},entry_delay:{heading:"Atraso de entrada",description:"Substituir o atraso de entrada (configurado para o modo de armamento) por um atraso específico para o sensor."},delay_on:{heading:"Atraso de ativação",description:"O sensor deve permanecer ativo por esta duração antes de disparar. Reinicia se o sensor desativar."},allow_open:{heading:"Permitir aberto inicialmente",description:"O estado aberto durante o armamento é ignorado (ativação subsequente do sensor disparará o alarme)."},auto_bypass:{heading:"Ignorar automaticamente",description:"Excluir este sensor do alarme se estiver aberto durante o armamento.",modes:"Modos nos quais o sensor pode ser ignorado"},trigger_unavailable:{heading:"Disparar quando indisponível",description:"Quando o estado do sensor se torna 'indisponível', isso ativará o sensor."}},actions:{toggle_advanced:"Configurações avançadas",remove:"Remover",setup_groups:"Configurar grupos"},errors:{description:"Por favor, corrija os seguintes erros:",no_area:"Nenhuma área selecionada",no_modes:"Nenhum modo selecionado para o qual o sensor deve estar ativo",no_auto_bypass_modes:"Nenhum modo selecionado para o qual o sensor pode ser ignorado automaticamente"}}},dialogs:{manage_groups:{title:"Gerenciar grupos de sensores",description:"Em um grupo de sensores, múltiplos sensores devem ser ativados dentro de um período de tempo antes que o alarme seja disparado.",no_items:"Nenhum grupo ainda",actions:{new_group:"Novo grupo"}},create_group:{title:"Novo grupo de sensores",fields:{name:{heading:"Nome",description:"Nome para o grupo de sensores."},timeout:{heading:"Tempo limite",description:"Período de tempo durante o qual ativações consecutivas de sensores disparam o alarme."},event_count:{heading:"Contagem",description:"Quantidade de sensores diferentes que precisam ser ativados para disparar o alarme."},sensors:{heading:"Sensores",description:"Selecione os sensores que fazem parte deste grupo."}},errors:{invalid_name:"Nome fornecido inválido.",insufficient_sensors:"Pelo menos 2 sensores precisam ser selecionados."}},edit_group:{title:"Editar grupo de sensores ''{name}''"}}},codes:{title:"Códigos",cards:{codes:{description:"Alterar as configurações do código.",fields:{code_arm_required:{heading:"Exigir código para armar",description:"Um código válido deve ser fornecido para armar o alarme."},code_disarm_required:{heading:"Exigir código para desarmar",description:"Um código válido deve ser fornecido para desarmar o alarme."},code_mode_change_required:{heading:"Exigir código para trocar de modo",description:"Um código válido deve ser fornecido para alterar o modo de armamento ativo."},code_format:{heading:"Formato do código",description:"Define o tipo de entrada para o card de alarme do Lovelace.",code_format_number:"PIN",code_format_text:"Senha"}}},user_management:{title:"Gerenciamento de usuários",description:"Cada usuário tem seu próprio código para armar/desarmar o alarme.",no_items:"Não há usuários ainda",actions:{new_user:"Novo usuário"}},new_user:{title:"Criar novo usuário",description:"Usuários podem ser criados para fornecer acesso à operação do alarme.",fields:{name:{heading:"Nome",description:"Nome do usuário."},code:{heading:"Código",description:"Código para este usuário."},confirm_code:{heading:"Confirmar código",description:"Repita o código."},can_arm:{heading:"Permitir código para armar",description:"Inserir este código ativa o alarme."},can_disarm:{heading:"Permitir código para desarmar",description:"Inserir este código desativa o alarme."},is_override_code:{heading:"É código de substituição",description:"Inserir este código irá forçar o armamento do alarme."},area_limit:{heading:"Áreas restritas",description:"Limitar o usuário a controlar apenas as áreas selecionadas."}},errors:{no_name:"Nenhum nome fornecido.",no_code:"O código deve ter no mínimo 4 caracteres/números.",code_mismatch:"Os códigos não coincidem."}},edit_user:{title:"Editar usuário",description:"Alterar configurações do usuário ''{name}''.",fields:{old_code:{heading:"Código atual",description:"Código atual, deixe em branco para não alterar."}}}}},actions:{title:"Ações",cards:{notifications:{title:"Notificações",description:"Neste painel você pode gerenciar notificações a serem enviadas quando um determinado evento de alarme ocorrer.",table:{no_items:"Não há notificações criadas ainda.",no_area_warning:"A ação não está atribuída a nenhuma área."},actions:{new_notification:"Nova notificação"}},actions:{description:"Este painel pode ser usado para acionar um dispositivo quando o estado do alarme mudar.",table:{no_items:"Não há ações criadas ainda."},actions:{new_action:"Nova ação"}},new_notification:{title:"Configurar notificação",description:"Receba uma notificação ao armar/desarmar o alarme, na ativação, etc.",trigger:"Condição",action:"Tarefa",options:"Opções",fields:{event:{heading:"Evento",description:"Quando a notificação deve ser enviada.",choose:{armed:{name:"Alarme está armado",description:"O alarme foi armado com sucesso."},disarmed:{name:"Alarme está desarmado",description:"O alarme está desarmado."},triggered:{name:"Alarme foi disparado",description:"O alarme foi disparado."},untriggered:{name:"Alarme não está mais disparado",description:"O estado de disparo do alarme terminou."},arm_failure:{name:"Falha ao armar",description:"O armamento do alarme falhou devido a um ou mais sensores abertos."},arming:{name:"Atraso de saída iniciado",description:"Atraso de saída iniciado, pronto para sair de casa."},pending:{name:"Atraso de entrada iniciado",description:"Atraso de entrada iniciado, o alarme será disparado em breve."}}},mode:{heading:"Modo",description:"Limitar a ação a modos de armamento específicos (opcional)."},title:{heading:"Título",description:"Título da mensagem de notificação."},message:{heading:"Mensagem",description:"Conteúdo da mensagem de notificação.",insert_wildcard:"Inserir curinga",placeholders:{armed:"O alarme está configurado para {{arm_mode}}",disarmed:"O alarme está DESLIGADO",triggered:"O alarme foi disparado! Causa: {{open_sensors}}.",untriggered:"O alarme não está mais disparado.",arm_failure:"O alarme não pôde ser armado agora, devido a: {{open_sensors}}.",arming:"O alarme será armado em breve, por favor saia de casa.",pending:"O alarme está prestes a disparar, desarme rapidamente!"}},open_sensors_format:{heading:"Formato para o curinga open_sensors",description:"Escolha quais informações do sensor são inseridas na mensagem.",options:{default:"Nomes e estados",short:"Apenas nomes"}},arm_mode_format:{heading:"Tradução para o curinga arm_mode",description:"Escolha em qual idioma o modo de armamento é inserido na mensagem."},target:{heading:"Destino",description:"Dispositivo para enviar a notificação."},media_player_entity:{heading:"Entidade de media player",description:"Media player para reproduzir a mensagem."},name:{heading:"Nome",description:"Descrição para esta notificação.",placeholders:{armed:"Notificar {target} ao armar",disarmed:"Notificar {target} ao desarmar",triggered:"Notificar {target} quando disparado",untriggered:"Notificar {target} quando o disparo parar",arm_failure:"Notificar {target} em caso de falha",arming:"Notificar {target} ao sair",pending:"Notificar {target} ao chegar"}},delete:{heading:"Excluir automação",description:"Remover permanentemente esta automação."}},actions:{test:"Testar"}},new_action:{title:"Configurar ação",description:"Acionar luzes ou dispositivos (como sirenes) ao armar/desarmar o alarme, na ativação, etc.",fields:{event:{heading:"Evento",description:"Quando a ação deve ser executada."},area:{heading:"Área",description:"Área do alarme para a qual o evento se aplica."},mode:{heading:"Modo",description:"Limitar a ação a modos de armamento específicos (opcional)."},entity:{heading:"Entidade",description:"Entidade na qual realizar a ação."},action:{heading:"Ação",description:"Ação a realizar na entidade.",no_common_actions:"As ações só podem ser atribuídas em modo YAML para as entidades selecionadas."},name:{heading:"Nome",description:"Descrição para esta ação.",placeholders:{armed:"Definir {entity} para {state} ao armar",disarmed:"Definir {entity} para {state} ao desarmar",triggered:"Definir {entity} para {state} quando disparado",untriggered:"Definir {entity} para {state} quando o disparo parar",arm_failure:"Definir {entity} para {state} em caso de falha",arming:"Definir {entity} para {state} ao sair",pending:"Definir {entity} para {state} ao chegar"}}}}}}},oi={common:ii,components:si,title:ni,panels:ri},di=Object.freeze({__proto__:null,common:ii,components:si,default:oi,panels:ri,title:ni});function li(e,a){var t=a&&a.cache?a.cache:fi,i=a&&a.serializer?a.serializer:_i;return(a&&a.strategy?a.strategy:ui)(e,{cache:t,serializer:i});}function ci(e,a,t,i){var s,n=null==(s=i)||"number"==typeof s||"boolean"==typeof s?i:t(i),r=a.get(n);return void 0===r&&(r=e.call(this,i),a.set(n,r)),r;}function hi(e,a,t){var i=Array.prototype.slice.call(arguments,3),s=t(i),n=a.get(s);return void 0===n&&(n=e.apply(this,i),a.set(s,n)),n;}function mi(e,a,t,i,s){return t.bind(a,e,i,s);}function ui(e,a){return mi(e,this,1===e.length?ci:hi,a.cache.create(),a.serializer);}var pi,gi,vi,_i=function(){return JSON.stringify(arguments);},bi=function(){function e(){this.cache=Object.create(null);}return e.prototype.get=function(e){return this.cache[e];},e.prototype.set=function(e,a){this.cache[e]=a;},e;}(),fi={create:function(){return new bi();}},yi={variadic:function(e,a){return mi(e,this,hi,a.cache.create(),a.serializer);}};function ki(e){return e.type===gi.literal;}function wi(e){return e.type===gi.argument;}function $i(e){return e.type===gi.number;}function zi(e){return e.type===gi.date;}function Ai(e){return e.type===gi.time;}function ji(e){return e.type===gi.select;}function Ti(e){return e.type===gi.plural;}function Si(e){return e.type===gi.pound;}function Oi(e){return e.type===gi.tag;}function xi(e){return!(!e||"object"!=typeof e||e.type!==vi.number);}function Ci(e){return!(!e||"object"!=typeof e||e.type!==vi.dateTime);}!function(e){e[e.EXPECT_ARGUMENT_CLOSING_BRACE=1]="EXPECT_ARGUMENT_CLOSING_BRACE",e[e.EMPTY_ARGUMENT=2]="EMPTY_ARGUMENT",e[e.MALFORMED_ARGUMENT=3]="MALFORMED_ARGUMENT",e[e.EXPECT_ARGUMENT_TYPE=4]="EXPECT_ARGUMENT_TYPE",e[e.INVALID_ARGUMENT_TYPE=5]="INVALID_ARGUMENT_TYPE",e[e.EXPECT_ARGUMENT_STYLE=6]="EXPECT_ARGUMENT_STYLE",e[e.INVALID_NUMBER_SKELETON=7]="INVALID_NUMBER_SKELETON",e[e.INVALID_DATE_TIME_SKELETON=8]="INVALID_DATE_TIME_SKELETON",e[e.EXPECT_NUMBER_SKELETON=9]="EXPECT_NUMBER_SKELETON",e[e.EXPECT_DATE_TIME_SKELETON=10]="EXPECT_DATE_TIME_SKELETON",e[e.UNCLOSED_QUOTE_IN_ARGUMENT_STYLE=11]="UNCLOSED_QUOTE_IN_ARGUMENT_STYLE",e[e.EXPECT_SELECT_ARGUMENT_OPTIONS=12]="EXPECT_SELECT_ARGUMENT_OPTIONS",e[e.EXPECT_PLURAL_ARGUMENT_OFFSET_VALUE=13]="EXPECT_PLURAL_ARGUMENT_OFFSET_VALUE",e[e.INVALID_PLURAL_ARGUMENT_OFFSET_VALUE=14]="INVALID_PLURAL_ARGUMENT_OFFSET_VALUE",e[e.EXPECT_SELECT_ARGUMENT_SELECTOR=15]="EXPECT_SELECT_ARGUMENT_SELECTOR",e[e.EXPECT_PLURAL_ARGUMENT_SELECTOR=16]="EXPECT_PLURAL_ARGUMENT_SELECTOR",e[e.EXPECT_SELECT_ARGUMENT_SELECTOR_FRAGMENT=17]="EXPECT_SELECT_ARGUMENT_SELECTOR_FRAGMENT",e[e.EXPECT_PLURAL_ARGUMENT_SELECTOR_FRAGMENT=18]="EXPECT_PLURAL_ARGUMENT_SELECTOR_FRAGMENT",e[e.INVALID_PLURAL_ARGUMENT_SELECTOR=19]="INVALID_PLURAL_ARGUMENT_SELECTOR",e[e.DUPLICATE_PLURAL_ARGUMENT_SELECTOR=20]="DUPLICATE_PLURAL_ARGUMENT_SELECTOR",e[e.DUPLICATE_SELECT_ARGUMENT_SELECTOR=21]="DUPLICATE_SELECT_ARGUMENT_SELECTOR",e[e.MISSING_OTHER_CLAUSE=22]="MISSING_OTHER_CLAUSE",e[e.INVALID_TAG=23]="INVALID_TAG",e[e.INVALID_TAG_NAME=25]="INVALID_TAG_NAME",e[e.UNMATCHED_CLOSING_TAG=26]="UNMATCHED_CLOSING_TAG",e[e.UNCLOSED_TAG=27]="UNCLOSED_TAG";}(pi||(pi={})),function(e){e[e.literal=0]="literal",e[e.argument=1]="argument",e[e.number=2]="number",e[e.date=3]="date",e[e.time=4]="time",e[e.select=5]="select",e[e.plural=6]="plural",e[e.pound=7]="pound",e[e.tag=8]="tag";}(gi||(gi={})),function(e){e[e.number=0]="number",e[e.dateTime=1]="dateTime";}(vi||(vi={}));var Ei=/[ \xA0\u1680\u2000-\u200A\u202F\u205F\u3000]/,Mi=/(?:[Eec]{1,6}|G{1,5}|[Qq]{1,5}|(?:[yYur]+|U{1,5})|[ML]{1,5}|d{1,2}|D{1,3}|F{1}|[abB]{1,5}|[hkHK]{1,2}|w{1,2}|W{1}|m{1,2}|s{1,2}|[zZOvVxX]{1,4})(?=([^']*'[^']*')*[^']*$)/g;function Ni(e){var a={};return e.replace(Mi,function(e){var t=e.length;switch(e[0]){case"G":a.era=4===t?"long":5===t?"narrow":"short";break;case"y":a.year=2===t?"2-digit":"numeric";break;case"Y":case"u":case"U":case"r":throw new RangeError("`Y/u/U/r` (year) patterns are not supported, use `y` instead");case"q":case"Q":throw new RangeError("`q/Q` (quarter) patterns are not supported");case"M":case"L":a.month=["numeric","2-digit","short","long","narrow"][t-1];break;case"w":case"W":throw new RangeError("`w/W` (week) patterns are not supported");case"d":a.day=["numeric","2-digit"][t-1];break;case"D":case"F":case"g":throw new RangeError("`D/F/g` (day) patterns are not supported, use `d` instead");case"E":a.weekday=4===t?"long":5===t?"narrow":"short";break;case"e":if(t<4)throw new RangeError("`e..eee` (weekday) patterns are not supported");a.weekday=["short","long","narrow","short"][t-4];break;case"c":if(t<4)throw new RangeError("`c..ccc` (weekday) patterns are not supported");a.weekday=["short","long","narrow","short"][t-4];break;case"a":a.hour12=!0;break;case"b":case"B":throw new RangeError("`b/B` (period) patterns are not supported, use `a` instead");case"h":a.hourCycle="h12",a.hour=["numeric","2-digit"][t-1];break;case"H":a.hourCycle="h23",a.hour=["numeric","2-digit"][t-1];break;case"K":a.hourCycle="h11",a.hour=["numeric","2-digit"][t-1];break;case"k":a.hourCycle="h24",a.hour=["numeric","2-digit"][t-1];break;case"j":case"J":case"C":throw new RangeError("`j/J/C` (hour) patterns are not supported, use `h/H/K/k` instead");case"m":a.minute=["numeric","2-digit"][t-1];break;case"s":a.second=["numeric","2-digit"][t-1];break;case"S":case"A":throw new RangeError("`S/A` (second) patterns are not supported, use `s` instead");case"z":a.timeZoneName=t<4?"short":"long";break;case"Z":case"O":case"v":case"V":case"X":case"x":throw new RangeError("`Z/O/v/V/X/x` (timeZone) patterns are not supported, use `z` instead");}return"";}),a;}var Li=/[\t-\r \x85\u200E\u200F\u2028\u2029]/i;function Hi(e){return e.replace(/^(.*?)-/,"");}var qi=/^\.(?:(0+)(\*)?|(#+)|(0+)(#+))$/g,Di=/^(@+)?(\+|#+)?[rs]?$/g,Pi=/(\*)(0+)|(#+)(0+)|(0+)/g,Bi=/^(0+)$/;function Vi(e){var a={};return"r"===e[e.length-1]?a.roundingPriority="morePrecision":"s"===e[e.length-1]&&(a.roundingPriority="lessPrecision"),e.replace(Di,function(e,t,i){return"string"!=typeof i?(a.minimumSignificantDigits=t.length,a.maximumSignificantDigits=t.length):"+"===i?a.minimumSignificantDigits=t.length:"#"===t[0]?a.maximumSignificantDigits=t.length:(a.minimumSignificantDigits=t.length,a.maximumSignificantDigits=t.length+("string"==typeof i?i.length:0)),"";}),a;}function Ri(e){switch(e){case"sign-auto":return{signDisplay:"auto"};case"sign-accounting":case"()":return{currencySign:"accounting"};case"sign-always":case"+!":return{signDisplay:"always"};case"sign-accounting-always":case"()!":return{signDisplay:"always",currencySign:"accounting"};case"sign-except-zero":case"+?":return{signDisplay:"exceptZero"};case"sign-accounting-except-zero":case"()?":return{signDisplay:"exceptZero",currencySign:"accounting"};case"sign-never":case"+_":return{signDisplay:"never"};}}function Ii(e){var a;if("E"===e[0]&&"E"===e[1]?(a={notation:"engineering"},e=e.slice(2)):"E"===e[0]&&(a={notation:"scientific"},e=e.slice(1)),a){var t=e.slice(0,2);if("+!"===t?(a.signDisplay="always",e=e.slice(2)):"+?"===t&&(a.signDisplay="exceptZero",e=e.slice(2)),!Bi.test(e))throw new Error("Malformed concise eng/scientific notation");a.minimumIntegerDigits=e.length;}return a;}function Ui(e){var a=Ri(e);return a||{};}function Gi(e){for(var a={},i=0,s=e;i<s.length;i++){var n=s[i];switch(n.stem){case"percent":case"%":a.style="percent";continue;case"%x100":a.style="percent",a.scale=100;continue;case"currency":a.style="currency",a.currency=n.options[0];continue;case"group-off":case",_":a.useGrouping=!1;continue;case"precision-integer":case".":a.maximumFractionDigits=0;continue;case"measure-unit":case"unit":a.style="unit",a.unit=Hi(n.options[0]);continue;case"compact-short":case"K":a.notation="compact",a.compactDisplay="short";continue;case"compact-long":case"KK":a.notation="compact",a.compactDisplay="long";continue;case"scientific":a=t(t(t({},a),{notation:"scientific"}),n.options.reduce(function(e,a){return t(t({},e),Ui(a));},{}));continue;case"engineering":a=t(t(t({},a),{notation:"engineering"}),n.options.reduce(function(e,a){return t(t({},e),Ui(a));},{}));continue;case"notation-simple":a.notation="standard";continue;case"unit-width-narrow":a.currencyDisplay="narrowSymbol",a.unitDisplay="narrow";continue;case"unit-width-short":a.currencyDisplay="code",a.unitDisplay="short";continue;case"unit-width-full-name":a.currencyDisplay="name",a.unitDisplay="long";continue;case"unit-width-iso-code":a.currencyDisplay="symbol";continue;case"scale":a.scale=parseFloat(n.options[0]);continue;case"rounding-mode-floor":a.roundingMode="floor";continue;case"rounding-mode-ceiling":a.roundingMode="ceil";continue;case"rounding-mode-down":a.roundingMode="trunc";continue;case"rounding-mode-up":a.roundingMode="expand";continue;case"rounding-mode-half-even":a.roundingMode="halfEven";continue;case"rounding-mode-half-down":a.roundingMode="halfTrunc";continue;case"rounding-mode-half-up":a.roundingMode="halfExpand";continue;case"integer-width":if(n.options.length>1)throw new RangeError("integer-width stems only accept a single optional option");n.options[0].replace(Pi,function(e,t,i,s,n,r){if(t)a.minimumIntegerDigits=i.length;else{if(s&&n)throw new Error("We currently do not support maximum integer digits");if(r)throw new Error("We currently do not support exact integer digits");}return"";});continue;}if(Bi.test(n.stem))a.minimumIntegerDigits=n.stem.length;else if(qi.test(n.stem)){if(n.options.length>1)throw new RangeError("Fraction-precision stems only accept a single optional option");n.stem.replace(qi,function(e,t,i,s,n,r){return"*"===i?a.minimumFractionDigits=t.length:s&&"#"===s[0]?a.maximumFractionDigits=s.length:n&&r?(a.minimumFractionDigits=n.length,a.maximumFractionDigits=n.length+r.length):(a.minimumFractionDigits=t.length,a.maximumFractionDigits=t.length),"";});var r=n.options[0];"w"===r?a=t(t({},a),{trailingZeroDisplay:"stripIfInteger"}):r&&(a=t(t({},a),Vi(r)));}else if(Di.test(n.stem))a=t(t({},a),Vi(n.stem));else{var o=Ri(n.stem);o&&(a=t(t({},a),o));var d=Ii(n.stem);d&&(a=t(t({},a),d));}}return a;}var Fi,Ki={"001":["H","h"],419:["h","H","hB","hb"],AC:["H","h","hb","hB"],AD:["H","hB"],AE:["h","hB","hb","H"],AF:["H","hb","hB","h"],AG:["h","hb","H","hB"],AI:["H","h","hb","hB"],AL:["h","H","hB"],AM:["H","hB"],AO:["H","hB"],AR:["h","H","hB","hb"],AS:["h","H"],AT:["H","hB"],AU:["h","hb","H","hB"],AW:["H","hB"],AX:["H"],AZ:["H","hB","h"],BA:["H","hB","h"],BB:["h","hb","H","hB"],BD:["h","hB","H"],BE:["H","hB"],BF:["H","hB"],BG:["H","hB","h"],BH:["h","hB","hb","H"],BI:["H","h"],BJ:["H","hB"],BL:["H","hB"],BM:["h","hb","H","hB"],BN:["hb","hB","h","H"],BO:["h","H","hB","hb"],BQ:["H"],BR:["H","hB"],BS:["h","hb","H","hB"],BT:["h","H"],BW:["H","h","hb","hB"],BY:["H","h"],BZ:["H","h","hb","hB"],CA:["h","hb","H","hB"],CC:["H","h","hb","hB"],CD:["hB","H"],CF:["H","h","hB"],CG:["H","hB"],CH:["H","hB","h"],CI:["H","hB"],CK:["H","h","hb","hB"],CL:["h","H","hB","hb"],CM:["H","h","hB"],CN:["H","hB","hb","h"],CO:["h","H","hB","hb"],CP:["H"],CR:["h","H","hB","hb"],CU:["h","H","hB","hb"],CV:["H","hB"],CW:["H","hB"],CX:["H","h","hb","hB"],CY:["h","H","hb","hB"],CZ:["H"],DE:["H","hB"],DG:["H","h","hb","hB"],DJ:["h","H"],DK:["H"],DM:["h","hb","H","hB"],DO:["h","H","hB","hb"],DZ:["h","hB","hb","H"],EA:["H","h","hB","hb"],EC:["h","H","hB","hb"],EE:["H","hB"],EG:["h","hB","hb","H"],EH:["h","hB","hb","H"],ER:["h","H"],ES:["H","hB","h","hb"],ET:["hB","hb","h","H"],FI:["H"],FJ:["h","hb","H","hB"],FK:["H","h","hb","hB"],FM:["h","hb","H","hB"],FO:["H","h"],FR:["H","hB"],GA:["H","hB"],GB:["H","h","hb","hB"],GD:["h","hb","H","hB"],GE:["H","hB","h"],GF:["H","hB"],GG:["H","h","hb","hB"],GH:["h","H"],GI:["H","h","hb","hB"],GL:["H","h"],GM:["h","hb","H","hB"],GN:["H","hB"],GP:["H","hB"],GQ:["H","hB","h","hb"],GR:["h","H","hb","hB"],GT:["h","H","hB","hb"],GU:["h","hb","H","hB"],GW:["H","hB"],GY:["h","hb","H","hB"],HK:["h","hB","hb","H"],HN:["h","H","hB","hb"],HR:["H","hB"],HU:["H","h"],IC:["H","h","hB","hb"],ID:["H"],IE:["H","h","hb","hB"],IL:["H","hB"],IM:["H","h","hb","hB"],IN:["h","H"],IO:["H","h","hb","hB"],IQ:["h","hB","hb","H"],IR:["hB","H"],IS:["H"],IT:["H","hB"],JE:["H","h","hb","hB"],JM:["h","hb","H","hB"],JO:["h","hB","hb","H"],JP:["H","K","h"],KE:["hB","hb","H","h"],KG:["H","h","hB","hb"],KH:["hB","h","H","hb"],KI:["h","hb","H","hB"],KM:["H","h","hB","hb"],KN:["h","hb","H","hB"],KP:["h","H","hB","hb"],KR:["h","H","hB","hb"],KW:["h","hB","hb","H"],KY:["h","hb","H","hB"],KZ:["H","hB"],LA:["H","hb","hB","h"],LB:["h","hB","hb","H"],LC:["h","hb","H","hB"],LI:["H","hB","h"],LK:["H","h","hB","hb"],LR:["h","hb","H","hB"],LS:["h","H"],LT:["H","h","hb","hB"],LU:["H","h","hB"],LV:["H","hB","hb","h"],LY:["h","hB","hb","H"],MA:["H","h","hB","hb"],MC:["H","hB"],MD:["H","hB"],ME:["H","hB","h"],MF:["H","hB"],MG:["H","h"],MH:["h","hb","H","hB"],MK:["H","h","hb","hB"],ML:["H"],MM:["hB","hb","H","h"],MN:["H","h","hb","hB"],MO:["h","hB","hb","H"],MP:["h","hb","H","hB"],MQ:["H","hB"],MR:["h","hB","hb","H"],MS:["H","h","hb","hB"],MT:["H","h"],MU:["H","h"],MV:["H","h"],MW:["h","hb","H","hB"],MX:["h","H","hB","hb"],MY:["hb","hB","h","H"],MZ:["H","hB"],NA:["h","H","hB","hb"],NC:["H","hB"],NE:["H"],NF:["H","h","hb","hB"],NG:["H","h","hb","hB"],NI:["h","H","hB","hb"],NL:["H","hB"],NO:["H","h"],NP:["H","h","hB"],NR:["H","h","hb","hB"],NU:["H","h","hb","hB"],NZ:["h","hb","H","hB"],OM:["h","hB","hb","H"],PA:["h","H","hB","hb"],PE:["h","H","hB","hb"],PF:["H","h","hB"],PG:["h","H"],PH:["h","hB","hb","H"],PK:["h","hB","H"],PL:["H","h"],PM:["H","hB"],PN:["H","h","hb","hB"],PR:["h","H","hB","hb"],PS:["h","hB","hb","H"],PT:["H","hB"],PW:["h","H"],PY:["h","H","hB","hb"],QA:["h","hB","hb","H"],RE:["H","hB"],RO:["H","hB"],RS:["H","hB","h"],RU:["H"],RW:["H","h"],SA:["h","hB","hb","H"],SB:["h","hb","H","hB"],SC:["H","h","hB"],SD:["h","hB","hb","H"],SE:["H"],SG:["h","hb","H","hB"],SH:["H","h","hb","hB"],SI:["H","hB"],SJ:["H"],SK:["H"],SL:["h","hb","H","hB"],SM:["H","h","hB"],SN:["H","h","hB"],SO:["h","H"],SR:["H","hB"],SS:["h","hb","H","hB"],ST:["H","hB"],SV:["h","H","hB","hb"],SX:["H","h","hb","hB"],SY:["h","hB","hb","H"],SZ:["h","hb","H","hB"],TA:["H","h","hb","hB"],TC:["h","hb","H","hB"],TD:["h","H","hB"],TF:["H","h","hB"],TG:["H","hB"],TH:["H","h"],TJ:["H","h"],TL:["H","hB","hb","h"],TM:["H","h"],TN:["h","hB","hb","H"],TO:["h","H"],TR:["H","hB"],TT:["h","hb","H","hB"],TW:["hB","hb","h","H"],TZ:["hB","hb","H","h"],UA:["H","hB","h"],UG:["hB","hb","H","h"],UM:["h","hb","H","hB"],US:["h","hb","H","hB"],UY:["h","H","hB","hb"],UZ:["H","hB","h"],VA:["H","h","hB"],VC:["h","hb","H","hB"],VE:["h","H","hB","hb"],VG:["h","hb","H","hB"],VI:["h","hb","H","hB"],VN:["H","h"],VU:["h","H"],WF:["H","hB"],WS:["h","H"],XK:["H","hB","h"],YE:["h","hB","hb","H"],YT:["H","hB"],ZA:["H","h","hb","hB"],ZM:["h","hb","H","hB"],ZW:["H","h"],"af-ZA":["H","h","hB","hb"],"ar-001":["h","hB","hb","H"],"ca-ES":["H","h","hB"],"en-001":["h","hb","H","hB"],"en-HK":["h","hb","H","hB"],"en-IL":["H","h","hb","hB"],"en-MY":["h","hb","H","hB"],"es-BR":["H","h","hB","hb"],"es-ES":["H","h","hB","hb"],"es-GQ":["H","h","hB","hb"],"fr-CA":["H","h","hB"],"gl-ES":["H","h","hB"],"gu-IN":["hB","hb","h","H"],"hi-IN":["hB","h","H"],"it-CH":["H","h","hB"],"it-IT":["H","h","hB"],"kn-IN":["hB","h","H"],"ml-IN":["hB","h","H"],"mr-IN":["hB","hb","h","H"],"pa-IN":["hB","hb","h","H"],"ta-IN":["hB","h","hb","H"],"te-IN":["hB","h","H"],"zu-ZA":["H","hB","hb","h"]};function Zi(e){var a=e.hourCycle;if(void 0===a&&e.hourCycles&&e.hourCycles.length&&(a=e.hourCycles[0]),a)switch(a){case"h24":return"k";case"h23":return"H";case"h12":return"h";case"h11":return"K";default:throw new Error("Invalid hourCycle");}var t,i=e.language;return"root"!==i&&(t=e.maximize().region),(Ki[t||""]||Ki[i||""]||Ki["".concat(i,"-001")]||Ki["001"])[0];}var Wi=new RegExp("^".concat(Ei.source,"*")),Qi=new RegExp("".concat(Ei.source,"*$"));function Yi(e,a){return{start:e,end:a};}var Xi=!!String.prototype.startsWith&&"_a".startsWith("a",1),Ji=!!String.fromCodePoint,es=!!Object.fromEntries,as=!!String.prototype.codePointAt,ts=!!String.prototype.trimStart,is=!!String.prototype.trimEnd,ss=!!Number.isSafeInteger?Number.isSafeInteger:function(e){return"number"==typeof e&&isFinite(e)&&Math.floor(e)===e&&Math.abs(e)<=9007199254740991;},ns=!0;try{ns="a"===(null===(Fi=us("([^\\p{White_Space}\\p{Pattern_Syntax}]*)","yu").exec("a"))||void 0===Fi?void 0:Fi[0]);}catch(R){ns=!1;}var rs,os=Xi?function(e,a,t){return e.startsWith(a,t);}:function(e,a,t){return e.slice(t,t+a.length)===a;},ds=Ji?String.fromCodePoint:function(){for(var e=[],a=0;a<arguments.length;a++)e[a]=arguments[a];for(var t,i="",s=e.length,n=0;s>n;){if((t=e[n++])>1114111)throw RangeError(t+" is not a valid code point");i+=t<65536?String.fromCharCode(t):String.fromCharCode(55296+((t-=65536)>>10),t%1024+56320);}return i;},ls=es?Object.fromEntries:function(e){for(var a={},t=0,i=e;t<i.length;t++){var s=i[t],n=s[0],r=s[1];a[n]=r;}return a;},cs=as?function(e,a){return e.codePointAt(a);}:function(e,a){var t=e.length;if(!(a<0||a>=t)){var i,s=e.charCodeAt(a);return s<55296||s>56319||a+1===t||(i=e.charCodeAt(a+1))<56320||i>57343?s:i-56320+(s-55296<<10)+65536;}},hs=ts?function(e){return e.trimStart();}:function(e){return e.replace(Wi,"");},ms=is?function(e){return e.trimEnd();}:function(e){return e.replace(Qi,"");};function us(e,a){return new RegExp(e,a);}if(ns){var ps=us("([^\\p{White_Space}\\p{Pattern_Syntax}]*)","yu");rs=function(e,a){var t;return ps.lastIndex=a,null!==(t=ps.exec(e)[1])&&void 0!==t?t:"";};}else rs=function(e,a){for(var t=[];;){var i=cs(e,a);if(void 0===i||fs(i)||ys(i))break;t.push(i),a+=i>=65536?2:1;}return ds.apply(void 0,t);};var gs,vs=function(){function e(e,a){void 0===a&&(a={}),this.message=e,this.position={offset:0,line:1,column:1},this.ignoreTag=!!a.ignoreTag,this.locale=a.locale,this.requiresOtherClause=!!a.requiresOtherClause,this.shouldParseSkeletons=!!a.shouldParseSkeletons;}return e.prototype.parse=function(){if(0!==this.offset())throw Error("parser can only be used once");return this.parseMessage(0,"",!1);},e.prototype.parseMessage=function(e,a,t){for(var i=[];!this.isEOF();){var s=this.char();if(123===s){if((n=this.parseArgument(e,t)).err)return n;i.push(n.val);}else{if(125===s&&e>0)break;if(35!==s||"plural"!==a&&"selectordinal"!==a){if(60===s&&!this.ignoreTag&&47===this.peek()){if(t)break;return this.error(pi.UNMATCHED_CLOSING_TAG,Yi(this.clonePosition(),this.clonePosition()));}if(60===s&&!this.ignoreTag&&_s(this.peek()||0)){if((n=this.parseTag(e,a)).err)return n;i.push(n.val);}else{var n;if((n=this.parseLiteral(e,a)).err)return n;i.push(n.val);}}else{var r=this.clonePosition();this.bump(),i.push({type:gi.pound,location:Yi(r,this.clonePosition())});}}}return{val:i,err:null};},e.prototype.parseTag=function(e,a){var t=this.clonePosition();this.bump();var i=this.parseTagName();if(this.bumpSpace(),this.bumpIf("/>"))return{val:{type:gi.literal,value:"<".concat(i,"/>"),location:Yi(t,this.clonePosition())},err:null};if(this.bumpIf(">")){var s=this.parseMessage(e+1,a,!0);if(s.err)return s;var n=s.val,r=this.clonePosition();if(this.bumpIf("</")){if(this.isEOF()||!_s(this.char()))return this.error(pi.INVALID_TAG,Yi(r,this.clonePosition()));var o=this.clonePosition();return i!==this.parseTagName()?this.error(pi.UNMATCHED_CLOSING_TAG,Yi(o,this.clonePosition())):(this.bumpSpace(),this.bumpIf(">")?{val:{type:gi.tag,value:i,children:n,location:Yi(t,this.clonePosition())},err:null}:this.error(pi.INVALID_TAG,Yi(r,this.clonePosition())));}return this.error(pi.UNCLOSED_TAG,Yi(t,this.clonePosition()));}return this.error(pi.INVALID_TAG,Yi(t,this.clonePosition()));},e.prototype.parseTagName=function(){var e=this.offset();for(this.bump();!this.isEOF()&&bs(this.char());)this.bump();return this.message.slice(e,this.offset());},e.prototype.parseLiteral=function(e,a){for(var t=this.clonePosition(),i="";;){var s=this.tryParseQuote(a);if(s)i+=s;else{var n=this.tryParseUnquoted(e,a);if(n)i+=n;else{var r=this.tryParseLeftAngleBracket();if(!r)break;i+=r;}}}var o=Yi(t,this.clonePosition());return{val:{type:gi.literal,value:i,location:o},err:null};},e.prototype.tryParseLeftAngleBracket=function(){return this.isEOF()||60!==this.char()||!this.ignoreTag&&(_s(e=this.peek()||0)||47===e)?null:(this.bump(),"<");var e;},e.prototype.tryParseQuote=function(e){if(this.isEOF()||39!==this.char())return null;switch(this.peek()){case 39:return this.bump(),this.bump(),"'";case 123:case 60:case 62:case 125:break;case 35:if("plural"===e||"selectordinal"===e)break;return null;default:return null;}this.bump();var a=[this.char()];for(this.bump();!this.isEOF();){var t=this.char();if(39===t){if(39!==this.peek()){this.bump();break;}a.push(39),this.bump();}else a.push(t);this.bump();}return ds.apply(void 0,a);},e.prototype.tryParseUnquoted=function(e,a){if(this.isEOF())return null;var t=this.char();return 60===t||123===t||35===t&&("plural"===a||"selectordinal"===a)||125===t&&e>0?null:(this.bump(),ds(t));},e.prototype.parseArgument=function(e,a){var t=this.clonePosition();if(this.bump(),this.bumpSpace(),this.isEOF())return this.error(pi.EXPECT_ARGUMENT_CLOSING_BRACE,Yi(t,this.clonePosition()));if(125===this.char())return this.bump(),this.error(pi.EMPTY_ARGUMENT,Yi(t,this.clonePosition()));var i=this.parseIdentifierIfPossible().value;if(!i)return this.error(pi.MALFORMED_ARGUMENT,Yi(t,this.clonePosition()));if(this.bumpSpace(),this.isEOF())return this.error(pi.EXPECT_ARGUMENT_CLOSING_BRACE,Yi(t,this.clonePosition()));switch(this.char()){case 125:return this.bump(),{val:{type:gi.argument,value:i,location:Yi(t,this.clonePosition())},err:null};case 44:return this.bump(),this.bumpSpace(),this.isEOF()?this.error(pi.EXPECT_ARGUMENT_CLOSING_BRACE,Yi(t,this.clonePosition())):this.parseArgumentOptions(e,a,i,t);default:return this.error(pi.MALFORMED_ARGUMENT,Yi(t,this.clonePosition()));}},e.prototype.parseIdentifierIfPossible=function(){var e=this.clonePosition(),a=this.offset(),t=rs(this.message,a),i=a+t.length;return this.bumpTo(i),{value:t,location:Yi(e,this.clonePosition())};},e.prototype.parseArgumentOptions=function(e,a,i,s){var n,r=this.clonePosition(),o=this.parseIdentifierIfPossible().value,d=this.clonePosition();switch(o){case"":return this.error(pi.EXPECT_ARGUMENT_TYPE,Yi(r,d));case"number":case"date":case"time":this.bumpSpace();var l=null;if(this.bumpIf(",")){this.bumpSpace();var c=this.clonePosition();if((b=this.parseSimpleArgStyleIfPossible()).err)return b;if(0===(p=ms(b.val)).length)return this.error(pi.EXPECT_ARGUMENT_STYLE,Yi(this.clonePosition(),this.clonePosition()));l={style:p,styleLocation:Yi(c,this.clonePosition())};}if((f=this.tryParseArgumentClose(s)).err)return f;var h=Yi(s,this.clonePosition());if(l&&os(null==l?void 0:l.style,"::",0)){var m=hs(l.style.slice(2));if("number"===o)return(b=this.parseNumberSkeletonFromString(m,l.styleLocation)).err?b:{val:{type:gi.number,value:i,location:h,style:b.val},err:null};if(0===m.length)return this.error(pi.EXPECT_DATE_TIME_SKELETON,h);var u=m;this.locale&&(u=function(e,a){for(var t="",i=0;i<e.length;i++){var s=e.charAt(i);if("j"===s){for(var n=0;i+1<e.length&&e.charAt(i+1)===s;)n++,i++;var r=1+(1&n),o=n<2?1:3+(n>>1),d=Zi(a);for("H"!=d&&"k"!=d||(o=0);o-->0;)t+="a";for(;r-->0;)t=d+t;}else t+="J"===s?"H":s;}return t;}(m,this.locale));var p={type:vi.dateTime,pattern:u,location:l.styleLocation,parsedOptions:this.shouldParseSkeletons?Ni(u):{}};return{val:{type:"date"===o?gi.date:gi.time,value:i,location:h,style:p},err:null};}return{val:{type:"number"===o?gi.number:"date"===o?gi.date:gi.time,value:i,location:h,style:null!==(n=null==l?void 0:l.style)&&void 0!==n?n:null},err:null};case"plural":case"selectordinal":case"select":var g=this.clonePosition();if(this.bumpSpace(),!this.bumpIf(","))return this.error(pi.EXPECT_SELECT_ARGUMENT_OPTIONS,Yi(g,t({},g)));this.bumpSpace();var v=this.parseIdentifierIfPossible(),_=0;if("select"!==o&&"offset"===v.value){if(!this.bumpIf(":"))return this.error(pi.EXPECT_PLURAL_ARGUMENT_OFFSET_VALUE,Yi(this.clonePosition(),this.clonePosition()));var b;if(this.bumpSpace(),(b=this.tryParseDecimalInteger(pi.EXPECT_PLURAL_ARGUMENT_OFFSET_VALUE,pi.INVALID_PLURAL_ARGUMENT_OFFSET_VALUE)).err)return b;this.bumpSpace(),v=this.parseIdentifierIfPossible(),_=b.val;}var f,y=this.tryParsePluralOrSelectOptions(e,o,a,v);if(y.err)return y;if((f=this.tryParseArgumentClose(s)).err)return f;var k=Yi(s,this.clonePosition());return"select"===o?{val:{type:gi.select,value:i,options:ls(y.val),location:k},err:null}:{val:{type:gi.plural,value:i,options:ls(y.val),offset:_,pluralType:"plural"===o?"cardinal":"ordinal",location:k},err:null};default:return this.error(pi.INVALID_ARGUMENT_TYPE,Yi(r,d));}},e.prototype.tryParseArgumentClose=function(e){return this.isEOF()||125!==this.char()?this.error(pi.EXPECT_ARGUMENT_CLOSING_BRACE,Yi(e,this.clonePosition())):(this.bump(),{val:!0,err:null});},e.prototype.parseSimpleArgStyleIfPossible=function(){for(var e=0,a=this.clonePosition();!this.isEOF();){switch(this.char()){case 39:this.bump();var t=this.clonePosition();if(!this.bumpUntil("'"))return this.error(pi.UNCLOSED_QUOTE_IN_ARGUMENT_STYLE,Yi(t,this.clonePosition()));this.bump();break;case 123:e+=1,this.bump();break;case 125:if(!(e>0))return{val:this.message.slice(a.offset,this.offset()),err:null};e-=1;break;default:this.bump();}}return{val:this.message.slice(a.offset,this.offset()),err:null};},e.prototype.parseNumberSkeletonFromString=function(e,a){var t=[];try{t=function(e){if(0===e.length)throw new Error("Number skeleton cannot be empty");for(var a=e.split(Li).filter(function(e){return e.length>0;}),t=[],i=0,s=a;i<s.length;i++){var n=s[i].split("/");if(0===n.length)throw new Error("Invalid number skeleton");for(var r=n[0],o=n.slice(1),d=0,l=o;d<l.length;d++)if(0===l[d].length)throw new Error("Invalid number skeleton");t.push({stem:r,options:o});}return t;}(e);}catch(e){return this.error(pi.INVALID_NUMBER_SKELETON,a);}return{val:{type:vi.number,tokens:t,location:a,parsedOptions:this.shouldParseSkeletons?Gi(t):{}},err:null};},e.prototype.tryParsePluralOrSelectOptions=function(e,a,t,i){for(var s,n=!1,r=[],o=new Set(),d=i.value,l=i.location;;){if(0===d.length){var c=this.clonePosition();if("select"===a||!this.bumpIf("="))break;var h=this.tryParseDecimalInteger(pi.EXPECT_PLURAL_ARGUMENT_SELECTOR,pi.INVALID_PLURAL_ARGUMENT_SELECTOR);if(h.err)return h;l=Yi(c,this.clonePosition()),d=this.message.slice(c.offset,this.offset());}if(o.has(d))return this.error("select"===a?pi.DUPLICATE_SELECT_ARGUMENT_SELECTOR:pi.DUPLICATE_PLURAL_ARGUMENT_SELECTOR,l);"other"===d&&(n=!0),this.bumpSpace();var m=this.clonePosition();if(!this.bumpIf("{"))return this.error("select"===a?pi.EXPECT_SELECT_ARGUMENT_SELECTOR_FRAGMENT:pi.EXPECT_PLURAL_ARGUMENT_SELECTOR_FRAGMENT,Yi(this.clonePosition(),this.clonePosition()));var u=this.parseMessage(e+1,a,t);if(u.err)return u;var p=this.tryParseArgumentClose(m);if(p.err)return p;r.push([d,{value:u.val,location:Yi(m,this.clonePosition())}]),o.add(d),this.bumpSpace(),d=(s=this.parseIdentifierIfPossible()).value,l=s.location;}return 0===r.length?this.error("select"===a?pi.EXPECT_SELECT_ARGUMENT_SELECTOR:pi.EXPECT_PLURAL_ARGUMENT_SELECTOR,Yi(this.clonePosition(),this.clonePosition())):this.requiresOtherClause&&!n?this.error(pi.MISSING_OTHER_CLAUSE,Yi(this.clonePosition(),this.clonePosition())):{val:r,err:null};},e.prototype.tryParseDecimalInteger=function(e,a){var t=1,i=this.clonePosition();this.bumpIf("+")||this.bumpIf("-")&&(t=-1);for(var s=!1,n=0;!this.isEOF();){var r=this.char();if(!(r>=48&&r<=57))break;s=!0,n=10*n+(r-48),this.bump();}var o=Yi(i,this.clonePosition());return s?ss(n*=t)?{val:n,err:null}:this.error(a,o):this.error(e,o);},e.prototype.offset=function(){return this.position.offset;},e.prototype.isEOF=function(){return this.offset()===this.message.length;},e.prototype.clonePosition=function(){return{offset:this.position.offset,line:this.position.line,column:this.position.column};},e.prototype.char=function(){var e=this.position.offset;if(e>=this.message.length)throw Error("out of bound");var a=cs(this.message,e);if(void 0===a)throw Error("Offset ".concat(e," is at invalid UTF-16 code unit boundary"));return a;},e.prototype.error=function(e,a){return{val:null,err:{kind:e,message:this.message,location:a}};},e.prototype.bump=function(){if(!this.isEOF()){var e=this.char();10===e?(this.position.line+=1,this.position.column=1,this.position.offset+=1):(this.position.column+=1,this.position.offset+=e<65536?1:2);}},e.prototype.bumpIf=function(e){if(os(this.message,e,this.offset())){for(var a=0;a<e.length;a++)this.bump();return!0;}return!1;},e.prototype.bumpUntil=function(e){var a=this.offset(),t=this.message.indexOf(e,a);return t>=0?(this.bumpTo(t),!0):(this.bumpTo(this.message.length),!1);},e.prototype.bumpTo=function(e){if(this.offset()>e)throw Error("targetOffset ".concat(e," must be greater than or equal to the current offset ").concat(this.offset()));for(e=Math.min(e,this.message.length);;){var a=this.offset();if(a===e)break;if(a>e)throw Error("targetOffset ".concat(e," is at invalid UTF-16 code unit boundary"));if(this.bump(),this.isEOF())break;}},e.prototype.bumpSpace=function(){for(;!this.isEOF()&&fs(this.char());)this.bump();},e.prototype.peek=function(){if(this.isEOF())return null;var e=this.char(),a=this.offset(),t=this.message.charCodeAt(a+(e>=65536?2:1));return null!=t?t:null;},e;}();function _s(e){return e>=97&&e<=122||e>=65&&e<=90;}function bs(e){return 45===e||46===e||e>=48&&e<=57||95===e||e>=97&&e<=122||e>=65&&e<=90||183==e||e>=192&&e<=214||e>=216&&e<=246||e>=248&&e<=893||e>=895&&e<=8191||e>=8204&&e<=8205||e>=8255&&e<=8256||e>=8304&&e<=8591||e>=11264&&e<=12271||e>=12289&&e<=55295||e>=63744&&e<=64975||e>=65008&&e<=65533||e>=65536&&e<=983039;}function fs(e){return e>=9&&e<=13||32===e||133===e||e>=8206&&e<=8207||8232===e||8233===e;}function ys(e){return e>=33&&e<=35||36===e||e>=37&&e<=39||40===e||41===e||42===e||43===e||44===e||45===e||e>=46&&e<=47||e>=58&&e<=59||e>=60&&e<=62||e>=63&&e<=64||91===e||92===e||93===e||94===e||96===e||123===e||124===e||125===e||126===e||161===e||e>=162&&e<=165||166===e||167===e||169===e||171===e||172===e||174===e||176===e||177===e||182===e||187===e||191===e||215===e||247===e||e>=8208&&e<=8213||e>=8214&&e<=8215||8216===e||8217===e||8218===e||e>=8219&&e<=8220||8221===e||8222===e||8223===e||e>=8224&&e<=8231||e>=8240&&e<=8248||8249===e||8250===e||e>=8251&&e<=8254||e>=8257&&e<=8259||8260===e||8261===e||8262===e||e>=8263&&e<=8273||8274===e||8275===e||e>=8277&&e<=8286||e>=8592&&e<=8596||e>=8597&&e<=8601||e>=8602&&e<=8603||e>=8604&&e<=8607||8608===e||e>=8609&&e<=8610||8611===e||e>=8612&&e<=8613||8614===e||e>=8615&&e<=8621||8622===e||e>=8623&&e<=8653||e>=8654&&e<=8655||e>=8656&&e<=8657||8658===e||8659===e||8660===e||e>=8661&&e<=8691||e>=8692&&e<=8959||e>=8960&&e<=8967||8968===e||8969===e||8970===e||8971===e||e>=8972&&e<=8991||e>=8992&&e<=8993||e>=8994&&e<=9e3||9001===e||9002===e||e>=9003&&e<=9083||9084===e||e>=9085&&e<=9114||e>=9115&&e<=9139||e>=9140&&e<=9179||e>=9180&&e<=9185||e>=9186&&e<=9254||e>=9255&&e<=9279||e>=9280&&e<=9290||e>=9291&&e<=9311||e>=9472&&e<=9654||9655===e||e>=9656&&e<=9664||9665===e||e>=9666&&e<=9719||e>=9720&&e<=9727||e>=9728&&e<=9838||9839===e||e>=9840&&e<=10087||10088===e||10089===e||10090===e||10091===e||10092===e||10093===e||10094===e||10095===e||10096===e||10097===e||10098===e||10099===e||10100===e||10101===e||e>=10132&&e<=10175||e>=10176&&e<=10180||10181===e||10182===e||e>=10183&&e<=10213||10214===e||10215===e||10216===e||10217===e||10218===e||10219===e||10220===e||10221===e||10222===e||10223===e||e>=10224&&e<=10239||e>=10240&&e<=10495||e>=10496&&e<=10626||10627===e||10628===e||10629===e||10630===e||10631===e||10632===e||10633===e||10634===e||10635===e||10636===e||10637===e||10638===e||10639===e||10640===e||10641===e||10642===e||10643===e||10644===e||10645===e||10646===e||10647===e||10648===e||e>=10649&&e<=10711||10712===e||10713===e||10714===e||10715===e||e>=10716&&e<=10747||10748===e||10749===e||e>=10750&&e<=11007||e>=11008&&e<=11055||e>=11056&&e<=11076||e>=11077&&e<=11078||e>=11079&&e<=11084||e>=11085&&e<=11123||e>=11124&&e<=11125||e>=11126&&e<=11157||11158===e||e>=11159&&e<=11263||e>=11776&&e<=11777||11778===e||11779===e||11780===e||11781===e||e>=11782&&e<=11784||11785===e||11786===e||11787===e||11788===e||11789===e||e>=11790&&e<=11798||11799===e||e>=11800&&e<=11801||11802===e||11803===e||11804===e||11805===e||e>=11806&&e<=11807||11808===e||11809===e||11810===e||11811===e||11812===e||11813===e||11814===e||11815===e||11816===e||11817===e||e>=11818&&e<=11822||11823===e||e>=11824&&e<=11833||e>=11834&&e<=11835||e>=11836&&e<=11839||11840===e||11841===e||11842===e||e>=11843&&e<=11855||e>=11856&&e<=11857||11858===e||e>=11859&&e<=11903||e>=12289&&e<=12291||12296===e||12297===e||12298===e||12299===e||12300===e||12301===e||12302===e||12303===e||12304===e||12305===e||e>=12306&&e<=12307||12308===e||12309===e||12310===e||12311===e||12312===e||12313===e||12314===e||12315===e||12316===e||12317===e||e>=12318&&e<=12319||12320===e||12336===e||64830===e||64831===e||e>=65093&&e<=65094;}function ks(e){e.forEach(function(e){if(delete e.location,ji(e)||Ti(e))for(var a in e.options)delete e.options[a].location,ks(e.options[a].value);else $i(e)&&xi(e.style)||(zi(e)||Ai(e))&&Ci(e.style)?delete e.style.location:Oi(e)&&ks(e.children);});}function ws(e,a){void 0===a&&(a={}),a=t({shouldParseSkeletons:!0,requiresOtherClause:!0},a);var i=new vs(e,a).parse();if(i.err){var s=SyntaxError(pi[i.err.kind]);throw s.location=i.err.location,s.originalMessage=i.err.message,s;}return(null==a?void 0:a.captureLocation)||ks(i.val),i.val;}!function(e){e.MISSING_VALUE="MISSING_VALUE",e.INVALID_VALUE="INVALID_VALUE",e.MISSING_INTL_API="MISSING_INTL_API";}(gs||(gs={}));var $s,zs=function(e){function t(a,t,i){var s=e.call(this,a)||this;return s.code=t,s.originalMessage=i,s;}return a(t,e),t.prototype.toString=function(){return"[formatjs Error: ".concat(this.code,"] ").concat(this.message);},t;}(Error),As=function(e){function t(a,t,i,s){return e.call(this,'Invalid values for "'.concat(a,'": "').concat(t,'". Options are "').concat(Object.keys(i).join('", "'),'"'),gs.INVALID_VALUE,s)||this;}return a(t,e),t;}(zs),js=function(e){function t(a,t,i){return e.call(this,'Value for "'.concat(a,'" must be of type ').concat(t),gs.INVALID_VALUE,i)||this;}return a(t,e),t;}(zs),Ts=function(e){function t(a,t){return e.call(this,'The intl string context variable "'.concat(a,'" was not provided to the string "').concat(t,'"'),gs.MISSING_VALUE,t)||this;}return a(t,e),t;}(zs);function Ss(e){return"function"==typeof e;}function Os(e,a,t,i,s,n,r){if(1===e.length&&ki(e[0]))return[{type:$s.literal,value:e[0].value}];for(var o=[],d=0,l=e;d<l.length;d++){var c=l[d];if(ki(c))o.push({type:$s.literal,value:c.value});else if(Si(c))"number"==typeof n&&o.push({type:$s.literal,value:t.getNumberFormat(a).format(n)});else{var h=c.value;if(!s||!(h in s))throw new Ts(h,r);var m=s[h];if(wi(c))m&&"string"!=typeof m&&"number"!=typeof m||(m="string"==typeof m||"number"==typeof m?String(m):""),o.push({type:"string"==typeof m?$s.literal:$s.object,value:m});else if(zi(c)){var u="string"==typeof c.style?i.date[c.style]:Ci(c.style)?c.style.parsedOptions:void 0;o.push({type:$s.literal,value:t.getDateTimeFormat(a,u).format(m)});}else if(Ai(c)){u="string"==typeof c.style?i.time[c.style]:Ci(c.style)?c.style.parsedOptions:i.time.medium;o.push({type:$s.literal,value:t.getDateTimeFormat(a,u).format(m)});}else if($i(c)){(u="string"==typeof c.style?i.number[c.style]:xi(c.style)?c.style.parsedOptions:void 0)&&u.scale&&(m*=u.scale||1),o.push({type:$s.literal,value:t.getNumberFormat(a,u).format(m)});}else{if(Oi(c)){var p=c.children,g=c.value,v=s[g];if(!Ss(v))throw new js(g,"function",r);var _=v(Os(p,a,t,i,s,n).map(function(e){return e.value;}));Array.isArray(_)||(_=[_]),o.push.apply(o,_.map(function(e){return{type:"string"==typeof e?$s.literal:$s.object,value:e};}));}if(ji(c)){if(!(b=c.options[m]||c.options.other))throw new As(c.value,m,Object.keys(c.options),r);o.push.apply(o,Os(b.value,a,t,i,s));}else if(Ti(c)){var b;if(!(b=c.options["=".concat(m)])){if(!Intl.PluralRules)throw new zs('Intl.PluralRules is not available in this environment.\nTry polyfilling it using "@formatjs/intl-pluralrules"\n',gs.MISSING_INTL_API,r);var f=t.getPluralRules(a,{type:c.pluralType}).select(m-(c.offset||0));b=c.options[f]||c.options.other;}if(!b)throw new As(c.value,m,Object.keys(c.options),r);o.push.apply(o,Os(b.value,a,t,i,s,m-(c.offset||0)));}else;}}}return function(e){return e.length<2?e:e.reduce(function(e,a){var t=e[e.length-1];return t&&t.type===$s.literal&&a.type===$s.literal?t.value+=a.value:e.push(a),e;},[]);}(o);}function xs(e,a){return a?Object.keys(e).reduce(function(i,s){var n,r;return i[s]=(n=e[s],(r=a[s])?t(t(t({},n||{}),r||{}),Object.keys(n).reduce(function(e,a){return e[a]=t(t({},n[a]),r[a]||{}),e;},{})):n),i;},t({},e)):e;}function Cs(e){return{create:function(){return{get:function(a){return e[a];},set:function(a,t){e[a]=t;}};}};}!function(e){e[e.literal=0]="literal",e[e.object=1]="object";}($s||($s={}));var Es=function(){function e(a,s,r,o){void 0===s&&(s=e.defaultLocale);var d,l=this;if(this.formatterCache={number:{},dateTime:{},pluralRules:{}},this.format=function(e){var a=l.formatToParts(e);if(1===a.length)return a[0].value;var t=a.reduce(function(e,a){return e.length&&a.type===$s.literal&&"string"==typeof e[e.length-1]?e[e.length-1]+=a.value:e.push(a.value),e;},[]);return t.length<=1?t[0]||"":t;},this.formatToParts=function(e){return Os(l.ast,l.locales,l.formatters,l.formats,e,void 0,l.message);},this.resolvedOptions=function(){var e;return{locale:(null===(e=l.resolvedLocale)||void 0===e?void 0:e.toString())||Intl.NumberFormat.supportedLocalesOf(l.locales)[0]};},this.getAst=function(){return l.ast;},this.locales=s,this.resolvedLocale=e.resolveLocale(s),"string"==typeof a){if(this.message=a,!e.__parse)throw new TypeError("IntlMessageFormat.__parse must be set to process `message` of type `string`");var c=o||{};c.formatters;var h=i(c,["formatters"]);this.ast=e.__parse(a,t(t({},h),{locale:this.resolvedLocale}));}else this.ast=a;if(!Array.isArray(this.ast))throw new TypeError("A message must be provided as a String or AST.");this.formats=xs(e.formats,r),this.formatters=o&&o.formatters||(void 0===(d=this.formatterCache)&&(d={number:{},dateTime:{},pluralRules:{}}),{getNumberFormat:li(function(){for(var e,a=[],t=0;t<arguments.length;t++)a[t]=arguments[t];return new((e=Intl.NumberFormat).bind.apply(e,n([void 0],a,!1)))();},{cache:Cs(d.number),strategy:yi.variadic}),getDateTimeFormat:li(function(){for(var e,a=[],t=0;t<arguments.length;t++)a[t]=arguments[t];return new((e=Intl.DateTimeFormat).bind.apply(e,n([void 0],a,!1)))();},{cache:Cs(d.dateTime),strategy:yi.variadic}),getPluralRules:li(function(){for(var e,a=[],t=0;t<arguments.length;t++)a[t]=arguments[t];return new((e=Intl.PluralRules).bind.apply(e,n([void 0],a,!1)))();},{cache:Cs(d.pluralRules),strategy:yi.variadic})});}return Object.defineProperty(e,"defaultLocale",{get:function(){return e.memoizedDefaultLocale||(e.memoizedDefaultLocale=new Intl.NumberFormat().resolvedOptions().locale),e.memoizedDefaultLocale;},enumerable:!1,configurable:!0}),e.memoizedDefaultLocale=null,e.resolveLocale=function(e){if(void 0!==Intl.Locale){var a=Intl.NumberFormat.supportedLocalesOf(e);return a.length>0?new Intl.Locale(a[0]):new Intl.Locale("string"==typeof e?e:e[0]);}},e.__parse=ws,e.formats={number:{integer:{maximumFractionDigits:0},currency:{style:"currency"},percent:{style:"percent"}},date:{short:{month:"numeric",day:"numeric",year:"2-digit"},medium:{month:"short",day:"numeric",year:"numeric"},long:{month:"long",day:"numeric",year:"numeric"},full:{weekday:"long",month:"long",day:"numeric",year:"numeric"}},time:{short:{hour:"numeric",minute:"numeric"},medium:{hour:"numeric",minute:"numeric",second:"numeric"},long:{hour:"numeric",minute:"numeric",second:"numeric",timeZoneName:"short"},full:{hour:"numeric",minute:"numeric",second:"numeric",timeZoneName:"short"}}},e;}(),Ms={af:Ue,ca:Qe,cs:ta,da:da,de:pa,en:ya,et:Ea,es:ja,fr:Da,hu:Ua,it:Qa,nl:tt,sk:dt,sv:pt,tr:Ut,vi:yt,"zh-Hans":jt,"zh-Hant":Et,ru:Dt,pl:Qt,pt:ti,"pt-BR":di};function Ns(e,a,...t){const i=a.replace(/['"]+/g,"");var s;try{s=e.split(".").reduce((e,a)=>e[a],Ms[i]);}catch(a){s=e.split(".").reduce((e,a)=>e[a],Ms.en);}if(void 0===s&&(s=e.split(".").reduce((e,a)=>e[a],Ms.en)),!t.length)return s;const n={};for(let e=0;e<t.length;e+=2){let a=t[e];a=a.replace(/^{([^}]+)?}$/,"$1"),n[a]=t[e+1];}try{return new Es(s,a).format(n);}catch(e){return"Translation "+e;}}var Ls="M13,13H11V7H13M13,17H11V15H13M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z",Hs="M16.67,4H15V2H9V4H7.33A1.33,1.33 0 0,0 6,5.33V20.67C6,21.4 6.6,22 7.33,22H16.67A1.33,1.33 0 0,0 18,20.67V5.33C18,4.6 17.4,4 16.67,4Z",qs="M12 2C6.5 2 2 6.5 2 12S6.5 22 12 22 22 17.5 22 12 17.5 2 12 2M10 17L5 12L6.41 10.59L10 14.17L17.59 6.58L19 8L10 17Z",Ds="M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z",Ps="M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z",Bs="M17,19H7V5H17M17,3H7A2,2 0 0,0 5,5V19A2,2 0 0,0 7,21H17A2,2 0 0,0 19,19V5C19,3.89 18.1,3 17,3Z",Vs="M16,11H18V13H16V11M12,3H19C20.11,3 21,3.89 21,5V19H22V21H2V19H10V5C10,3.89 10.89,3 12,3M12,5V19H19V5H12Z",Rs="M12,3C10.89,3 10,3.89 10,5H3V19H2V21H22V19H21V5C21,3.89 20.11,3 19,3H12M12,5H19V19H12V5M5,11H7V13H5V11Z",Is="M17.66 11.2C17.43 10.9 17.15 10.64 16.89 10.38C16.22 9.78 15.46 9.35 14.82 8.72C13.33 7.26 13 4.85 13.95 3C13 3.23 12.17 3.75 11.46 4.32C8.87 6.4 7.85 10.07 9.07 13.22C9.11 13.32 9.15 13.42 9.15 13.55C9.15 13.77 9 13.97 8.8 14.05C8.57 14.15 8.33 14.09 8.14 13.93C8.08 13.88 8.04 13.83 8 13.76C6.87 12.33 6.69 10.28 7.45 8.64C5.78 10 4.87 12.3 5 14.47C5.06 14.97 5.12 15.47 5.29 15.97C5.43 16.57 5.7 17.17 6 17.7C7.08 19.43 8.95 20.67 10.96 20.92C13.1 21.19 15.39 20.8 17.03 19.32C18.86 17.66 19.5 15 18.56 12.72L18.43 12.46C18.22 12 17.66 11.2 17.66 11.2M14.5 17.5C14.22 17.74 13.76 18 13.4 18.1C12.28 18.5 11.16 17.94 10.5 17.28C11.69 17 12.4 16.12 12.61 15.23C12.78 14.43 12.46 13.77 12.33 13C12.21 12.26 12.23 11.63 12.5 10.94C12.69 11.32 12.89 11.7 13.13 12C13.9 13 15.11 13.44 15.37 14.8C15.41 14.94 15.43 15.08 15.43 15.23C15.46 16.05 15.1 16.95 14.5 17.5H14.5Z",Us="M10,20V14H14V20H19V12H22L12,3L2,12H5V20H10Z",Gs="M12 5.69L17 10.19V18H15V12H9V18H7V10.19L12 5.69M12 3L2 12H5V20H11V14H13V20H19V12H22",Fs="M12,17A2,2 0 0,0 14,15C14,13.89 13.1,13 12,13A2,2 0 0,0 10,15A2,2 0 0,0 12,17M18,8A2,2 0 0,1 20,10V20A2,2 0 0,1 18,22H6A2,2 0 0,1 4,20V10C4,8.89 4.9,8 6,8H7V6A5,5 0 0,1 12,1A5,5 0 0,1 17,6V8H18M12,3A3,3 0 0,0 9,6V8H15V6A3,3 0 0,0 12,3Z",Ks="M18,8A2,2 0 0,1 20,10V20A2,2 0 0,1 18,22H6C4.89,22 4,21.1 4,20V10A2,2 0 0,1 6,8H15V6A3,3 0 0,0 12,3A3,3 0 0,0 9,6H7A5,5 0 0,1 12,1A5,5 0 0,1 17,6V8H18M12,17A2,2 0 0,0 14,15A2,2 0 0,0 12,13A2,2 0 0,0 10,15A2,2 0 0,0 12,17Z",Zs="M16,7V3H14V7H10V3H8V7H8C7,7 6,8 6,9V14.5L9.5,18V21H14.5V18L18,14.5V9C18,8 17,7 16,7Z",Ws="M20.84 22.73L15.31 17.2L14.5 18V21H9.5V18L6 14.5V9C6 8.7 6.1 8.41 6.25 8.14L1.11 3L2.39 1.73L22.11 21.46L20.84 22.73M18 14.5V9C18 8 17 7 16 7V3H14V7H10.2L17.85 14.65L18 14.5M10 3H8V4.8L10 6.8V3Z",Qs="M15 13V5A3 3 0 0 0 9 5V13A5 5 0 1 0 15 13M12 4A1 1 0 0 1 13 5V8H11V5A1 1 0 0 1 12 4Z",Ys="M16,19H8V5H16M16.5,3H7.5A1.5,1.5 0 0,0 6,4.5V19.5A1.5,1.5 0 0,0 7.5,21H16.5A1.5,1.5 0 0,0 18,19.5V4.5A1.5,1.5 0 0,0 16.5,3M19,17H21V7H19M22,9V15H24V9M3,17H5V7H3M0,15H2V9H0V15Z",Xs="M6,11H10V9H14V11H18V4H6V11M18,13H6V20H18V13M6,2H18A2,2 0 0,1 20,4V20A2,2 0 0,1 18,22H6A2,2 0 0,1 4,20V4A2,2 0 0,1 6,2Z",Js="M6,8H10V6H14V8H18V4H6V8M18,10H6V15H18V10M6,20H18V17H6V20M6,2H18A2,2 0 0,1 20,4V20A2,2 0 0,1 18,22H6A2,2 0 0,1 4,20V4A2,2 0 0,1 6,2Z";const en={ArmedAway:Fs,ArmedHome:Us,ArmedNight:"M2 12A10 10 0 0 0 15 21.54A10 10 0 0 1 15 2.46A10 10 0 0 0 2 12Z",ArmedCustom:"M12,1L3,5V11C3,16.55 6.84,21.74 12,23C17.16,21.74 21,16.55 21,11V5L12,1Z",ArmedVacation:"M20.56 3.91C21.15 4.5 21.15 5.45 20.56 6.03L16.67 9.92L18.79 19.11L17.38 20.53L13.5 13.1L9.6 17L9.96 19.47L8.89 20.53L7.13 17.35L3.94 15.58L5 14.5L7.5 14.87L11.37 11L3.94 7.09L5.36 5.68L14.55 7.8L18.44 3.91C19 3.33 20 3.33 20.56 3.91Z"};var an,tn,sn;!function(e){e.STATE_ALARM_DISARMED="disarmed",e.STATE_ALARM_ARMED_HOME="armed_home",e.STATE_ALARM_ARMED_AWAY="armed_away",e.STATE_ALARM_ARMED_NIGHT="armed_night",e.STATE_ALARM_ARMED_CUSTOM_BYPASS="armed_custom_bypass",e.STATE_ALARM_ARMED_VACATION="armed_vacation",e.STATE_ALARM_PENDING="pending",e.STATE_ALARM_ARMING="arming",e.STATE_ALARM_TRIGGERED="triggered";}(an||(an={})),function(e){e.COMMAND_ALARM_DISARM="disarm",e.COMMAND_ALARM_ARM_HOME="arm_home",e.COMMAND_ALARM_ARM_AWAY="arm_away",e.COMMAND_ALARM_ARM_NIGHT="arm_night",e.COMMAND_ALARM_ARM_CUSTOM_BYPASS="arm_custom_bypass",e.COMMAND_ALARM_ARM_VACATION="arm_vacation";}(tn||(tn={})),function(e){e.Door="door",e.Window="window",e.Motion="motion",e.Tamper="tamper",e.Environmental="environmental",e.Other="other";}(sn||(sn={}));const nn={Door:Vs,Window:Xs,Motion:"M11.4 8.2H15V10H13.2L11.4 8.2M19.67 1H18.33C18.33 3.58 20.42 5.67 23 5.67V4.33C21.16 4.33 19.67 2.84 19.67 1M21 1C21 2.11 21.9 3 23 3V1H21M17 1H15.67C15.67 5.05 18.95 8.33 23 8.33V7C19.69 7 17 4.31 17 1M10 3.8C11 3.8 11.8 3 11.8 2S11 .2 10 .2 8.2 1 8.2 2 9 3.8 10 3.8M2.39 1.73L1.11 3L3.46 5.35L2 5.8V11H3.8V7.33L5.05 6.94L5.68 7.57L2 22H3.8L6.67 13.89L9 17V22H10.8V15.59L8.31 11.05L8.5 10.37L20.84 22.73L22.11 21.46L2.39 1.73M9.38 4.87C9.08 4.37 8.54 4.03 7.92 4.03C7.75 4.03 7.58 4.06 7.42 4.11L7.34 4.14L11.35 8.15L9.38 4.87Z",Tamper:Bs,Environmental:Is,Other:qs},rn={Door:Rs,Window:Js,Motion:"M10,0.2C9,0.2 8.2,1 8.2,2C8.2,3 9,3.8 10,3.8C11,3.8 11.8,3 11.8,2C11.8,1 11,0.2 10,0.2M15.67,1A7.33,7.33 0 0,0 23,8.33V7A6,6 0 0,1 17,1H15.67M18.33,1C18.33,3.58 20.42,5.67 23,5.67V4.33C21.16,4.33 19.67,2.84 19.67,1H18.33M21,1A2,2 0 0,0 23,3V1H21M7.92,4.03C7.75,4.03 7.58,4.06 7.42,4.11L2,5.8V11H3.8V7.33L5.91,6.67L2,22H3.8L6.67,13.89L9,17V22H10.8V15.59L8.31,11.05L9.04,8.18L10.12,10H15V8.2H11.38L9.38,4.87C9.08,4.37 8.54,4.03 7.92,4.03Z",Tamper:Ys,Environmental:"M15.66 11.2C15.43 10.9 15.15 10.64 14.89 10.38C14.22 9.78 13.46 9.35 12.82 8.72C11.33 7.26 11 4.85 11.95 3C11 3.23 10.17 3.75 9.46 4.32C6.87 6.4 5.85 10.07 7.07 13.22C7.11 13.32 7.15 13.42 7.15 13.55C7.15 13.77 7 13.97 6.8 14.05C6.57 14.15 6.33 14.09 6.14 13.93C6.08 13.88 6.04 13.83 6 13.76C4.87 12.33 4.69 10.28 5.45 8.64C3.78 10 2.87 12.3 3 14.47C3.06 14.97 3.12 15.47 3.29 15.97C3.43 16.57 3.7 17.17 4 17.7C5.08 19.43 6.95 20.67 8.96 20.92C11.1 21.19 13.39 20.8 15.03 19.32C16.86 17.66 17.5 15 16.56 12.72L16.43 12.46C16.22 12 15.66 11.2 15.66 11.2M12.5 17.5C12.22 17.74 11.76 18 11.4 18.1C10.28 18.5 9.16 17.94 8.5 17.28C9.69 17 10.4 16.12 10.61 15.23C10.78 14.43 10.46 13.77 10.33 13C10.21 12.26 10.23 11.63 10.5 10.94C10.69 11.32 10.89 11.7 11.13 12C11.9 13 13.11 13.44 13.37 14.8C13.41 14.94 13.43 15.08 13.43 15.23C13.46 16.05 13.1 16.95 12.5 17.5H12.5M21 13H19V7H21V13M21 17H19V15H21V17Z",Other:Ls};var on,dn,ln;!function(e){e.Notification="notification",e.Action="action";}(on||(on={})),function(e){e.ArmedAway="armed_away",e.ArmedHome="armed_home",e.ArmedNight="armed_night",e.ArmedVacation="armed_vacation",e.ArmedCustom="armed_custom_bypass";}(dn||(dn={})),function(e){e.Armed="armed",e.Disarmed="disarmed",e.Triggered="triggered",e.Untriggered="untriggered",e.ArmFailure="arm_failure",e.SensorProblem="sensor_problem",e.SensorOk="sensor_ok",e.Arming="arming",e.Pending="pending";}(ln||(ln={}));const cn=(e,a,t,i)=>{i=i||{},t=null==t?{}:t;const s=new Event(a,{bubbles:void 0===i.bubbles||i.bubbles,cancelable:Boolean(i.cancelable),composed:void 0===i.composed||i.composed});return s.detail=t,e.dispatchEvent(s),s;};function hn(e){return(e=e.replace("_"," ")).charAt(0).toUpperCase()+e.slice(1);}function mn(e){return e?e.attributes&&e.attributes.friendly_name?e.attributes.friendly_name:String(e.entity_id.split(".").pop()):"(unrecognized entity)";}function un(e){let a=[];return e.forEach(e=>{a.find(a=>"object"==typeof e?function(...e){return e.every(a=>JSON.stringify(a)===JSON.stringify(e[0]));}(a,e):a===e)||a.push(e);}),a;}function pn(e,a){return e.filter(e=>e!==a);}function gn(e,a){return e?Object.entries(e).filter(([e])=>a.includes(e)).reduce((e,[a,t])=>Object.assign(e,{[a]:t}),{}):{};}const vn=(e,...a)=>{const t={};let i;for(i in e)a.includes(i)||(t[i]=e[i]);return t;};function _n(e){return null!=e;}function bn(e,a){if(null===e||null===a)return e===a;const t=Object.keys(e),i=Object.keys(a);if(t.length!==i.length)return!1;for(const i of t)if("object"==typeof e[i]&&"object"==typeof a[i]){if(!bn(e[i],a[i]))return!1;}else if(e[i]!==a[i])return!1;return!0;}function fn(e,a){const t=e instanceof HTMLElement?e:e.target;cn(t,"show-dialog",{dialogTag:"error-dialog",dialogImport:()=>Promise.resolve().then(function(){return hr;}),dialogParams:{error:a}});}function yn(e,a){fn(a,W`
    <b>Something went wrong!</b>
    <br />
    ${e.body.message?W`
          ${e.body.message}
          <br />
          <br />
        `:""}
    ${e.error}
    <br />
    <br />
    Please
    <a href="https://github.com/nielsfaber/alarmo/issues">report</a>
    the bug.
  `);}const kn=(e,a)=>{var t,i,s,n,r;if(!e)return!1;switch(e){case an.STATE_ALARM_ARMED_AWAY:return null===(t=a[dn.ArmedAway])||void 0===t?void 0:t.enabled;case an.STATE_ALARM_ARMED_HOME:return null===(i=a[dn.ArmedHome])||void 0===i?void 0:i.enabled;case an.STATE_ALARM_ARMED_NIGHT:return null===(s=a[dn.ArmedNight])||void 0===s?void 0:s.enabled;case an.STATE_ALARM_ARMED_CUSTOM_BYPASS:return null===(n=a[dn.ArmedCustom])||void 0===n?void 0:n.enabled;case an.STATE_ALARM_ARMED_VACATION:return null===(r=a[dn.ArmedVacation])||void 0===r?void 0:r.enabled;default:return!0;}};function wn(e,a){return Object.entries(a).forEach(([a,t])=>{e=a in e&&"object"==typeof e[a]&&null!==e[a]?Object.assign(Object.assign({},e),{[a]:wn(e[a],t)}):Object.assign(Object.assign({},e),{[a]:t});}),e;}function $n(e,a){const t=e=>"object"==typeof e?t(e.name):e.trim().toLowerCase();return t(e)<t(a)?-1:1;}const zn=(e,a,t=!1)=>{t?history.replaceState(null,"",a):history.pushState(null,"",a),cn(window,"location-changed",{replace:t});};function An(e){return e.substr(0,e.indexOf("."));}function jn(e){return e.substr(e.indexOf(".")+1);}function Tn(e,a){const t={alert:"mdi:alert",automation:"mdi:playlist-play",calendar:"mdi:calendar",camera:"mdi:video",climate:"mdi:thermostat",configurator:"mdi:settings",conversation:"mdi:text-to-speech",device_tracker:"mdi:account",fan:"mdi:fan",group:"mdi:google-circles-communities",history_graph:"mdi:chart-line",homeassistant:"mdi:home-assistant",homekit:"mdi:home-automation",image_processing:"mdi:image-filter-frames",input_boolean:"mdi:drawing",input_datetime:"mdi:calendar-clock",input_number:"mdi:ray-vertex",input_select:"mdi:format-list-bulleted",input_text:"mdi:textbox",light:"mdi:lightbulb",mailbox:"mdi:mailbox",notify:"mdi:comment-alert",person:"mdi:account",plant:"mdi:flower",proximity:"mdi:apple-safari",remote:"mdi:remote",scene:"mdi:google-pages",script:"mdi:file-document",sensor:"mdi:eye",simple_alarm:"mdi:bell",sun:"mdi:white-balance-sunny",switch:"mdi:flash",timer:"mdi:timer",updater:"mdi:cloud-upload",vacuum:"mdi:robot-vacuum",water_heater:"mdi:thermometer",weblink:"mdi:open-in-new"};if(e in t)return t[e];switch(e){case"alarm_control_panel":switch(a){case"armed_home":return"mdi:bell-plus";case"armed_night":return"mdi:bell-sleep";case"disarmed":return"mdi:bell-outline";case"triggered":return"mdi:bell-ring";default:return"mdi:bell";}case"binary_sensor":return a&&"off"===a?"mdi:radiobox-blank":"mdi:checkbox-marked-circle";case"cover":return"closed"===a?"mdi:window-closed":"mdi:window-open";case"lock":return a&&"unlocked"===a?"mdi:lock-open":"mdi:lock";case"media_player":return a&&"off"!==a&&"idle"!==a?"mdi:cast-connected":"mdi:cast";case"zwave":switch(a){case"dead":return"mdi:emoticon-dead";case"sleeping":return"mdi:sleep";case"initializing":return"mdi:timer-sand";default:return"mdi:z-wave";}default:return"mdi:bookmark";}}const Sn=h`
  ha-card {
    display: flex;
    flex-direction: column;
    margin: 5px;
    max-width: calc(100vw - 10px);
  }

  .card-header {
    display: flex;
    justify-content: space-between;
  }
  .card-header .name {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  div.warning {
    color: var(--error-color);
    margin-top: 20px;
  }

  div.checkbox-row {
    min-height: 40px;
    display: flex;
    align-items: center;
  }

  div.checkbox-row ha-switch {
    margin-right: 20px;
  }

  div.checkbox-row.right ha-switch {
    margin-left: 20px;
    position: absolute;
    right: 0px;
  }

  div.entity-row {
    display: flex;
    align-items: center;
    flex-direction: row;
    margin: 10px 0px;
  }
  div.entity-row .info {
    margin-left: 16px;
    flex: 1 0 60px;
  }
  div.entity-row .info,
  div.entity-row .info > * {
    color: var(--primary-text-color);
    transition: color 0.2s ease-in-out;
  }
  div.entity-row .secondary {
    display: block;
    color: var(--secondary-text-color);
    transition: color 0.2s ease-in-out;
  }
  div.entity-row state-badge {
    flex: 0 0 40px;
  }

  ha-dialog div.wrapper {
    margin-bottom: -20px;
  }

  ha-input {
    min-width: 220px;
  }

  a,
  a:visited {
    color: var(--primary-color);
  }
  mwc-tab {
    --mdc-tab-color-default: var(--secondary-text-color);
    --mdc-tab-text-label-color-default: var(--secondary-text-color);
  }
  mwc-tab ha-icon {
    --mdc-icon-size: 20px;
  }
  mwc-tab.disabled {
    --mdc-theme-primary: var(--disabled-text-color);
    --mdc-tab-color-default: var(--disabled-text-color);
    --mdc-tab-text-label-color-default: var(--disabled-text-color);
  }

  ha-card alarmo-settings-row:first-child,
  ha-card alarmo-settings-row:first-of-type {
    border-top: 0px;
  }

  ha-card > ha-card {
    margin: 10px;
  }
`,On=h`
  /* mwc-dialog (ha-dialog) styles */
  ha-dialog {
    --mdc-dialog-min-width: 400px;
    --mdc-dialog-max-width: 600px;
    --mdc-dialog-heading-ink-color: var(--primary-text-color);
    --mdc-dialog-content-ink-color: var(--primary-text-color);
    --justify-action-buttons: space-between;
  }
  /* make dialog fullscreen on small screens */
  @media all and (max-width: 450px), all and (max-height: 500px) {
    ha-dialog {
      --mdc-dialog-min-width: calc(100vw - env(safe-area-inset-right) - env(safe-area-inset-left));
      --mdc-dialog-max-width: calc(100vw - env(safe-area-inset-right) - env(safe-area-inset-left));
      --mdc-dialog-min-height: 100%;
      --mdc-dialog-max-height: 100%;
      --vertial-align-dialog: flex-end;
      --ha-dialog-border-radius: 0px;
    }
  }
  ha-dialog div.description {
    margin-bottom: 10px;
  }
`,xn=()=>{const e=e=>{let a={};for(var t=0;t<e.length;t+=2){const i=e[t],s=t<e.length?e[t+1]:void 0;a=Object.assign(Object.assign({},a),{[i]:s});}return a;},a=window.location.pathname.split("/");let t={page:a[2]||"general",params:{}};if(a.length>3){let i=a.slice(3);if(a.includes("filter")){const a=i.findIndex(e=>"filter"==e),s=i.slice(a+1);i=i.slice(0,a),t=Object.assign(Object.assign({},t),{filter:e(s)});}i.length&&(i.length%2&&(t=Object.assign(Object.assign({},t),{subpage:i.shift()})),i.length&&(t=Object.assign(Object.assign({},t),{params:e(i)})));}return t;},Cn=(e,...a)=>{let t={page:e,params:{}};a.forEach(e=>{"string"==typeof e?t=Object.assign(Object.assign({},t),{subpage:e}):"params"in e?t=Object.assign(Object.assign({},t),{params:e.params}):"filter"in e&&(t=Object.assign(Object.assign({},t),{filter:e.filter}));});const i=e=>{let a=Object.keys(e);a=a.filter(a=>e[a]),a.sort();let t="";return a.forEach(a=>{let i=e[a];t=t.length?`${t}/${a}/${i}`:`${a}/${i}`;}),t;};let s=`/alarmo_plus/${t.page}`;return t.subpage&&(s=`${s}/${t.subpage}`),i(t.params).length&&(s=`${s}/${i(t.params)}`),t.filter&&(s=`${s}/filter/${i(t.filter)}`),s;},En=60;let Mn=class extends pe{constructor(){super(...arguments),this.min=0,this.max=300,this.value=0,this.step=15,this.disabled=!1,this.showArrows=!0,this.required=!1;}render(){return W`
      <div class="wrapper">
        ${this.required?X:W`
        <div class="column">
          <ha-checkbox
            @change=${this._toggleEnableClick}
            ?checked=${!this.disabled}
          >
          </ha-checkbox>`}
        </div>
        <div class="column">
          <div class="row">
          <ha-input
            id="minutes"
            inputmode="numeric"
            .value=${this.disabled?this.placeholder:this._getMinutes()}
            label=""
            @input=${this._minutesChanged}
            @focusin=${this._onFocus}
            no-spinner
            .autoValidate=${!0}
            maxlength="1"
            min="0"
            .max=${Math.floor(this.max/En)}
            .disabled=${this.disabled}
            .validityTransform=${this._validateMinutesInput}
          >
          </ha-input>
          <div class="time-separator">:</div>
          </div>
          <span class="label">${Ns("components.time_picker.minutes",this.hass.language)}</span>
        </div>
        <div class="column">
          <ha-input
            id="seconds"
            inputmode="numeric"
            .value=${this.disabled?this.placeholder:this._getSeconds()}
            label=""
            @input=${this._secondsChanged}
            @focusin=${this._onFocus}
            no-spinner
            .autoValidate=${!0}
            maxlength="2"
            min="0"
            max="59"
            .disabled=${this.disabled}
            .validityTransform=${this._validateSecondsInput}
          >
          </ha-input>
          <span class="label">${Ns("components.time_picker.seconds",this.hass.language)}</span>
        </div>
        ${this.showArrows?W`
        <div class="column">
          <wa-button
            appearance="plain"
            variant="brand"
            size="medium"
            ?disabled=${this.disabled}
            @click=${this._secondsUpClick}
          >
            <ha-icon icon="mdi:chevron-up"></ha-icon>
          </wa-button>
          <wa-button
            appearance="plain"
            variant="brand"
            size="medium"
            ?disabled=${this.disabled}
            @click=${this._secondsDownClick}
          >
            <ha-icon icon="mdi:chevron-down"></ha-icon>
          </wa-button>`:X}
        </div>
      </div>
    `;}_getMinutes(){return Math.floor(this.value/En);}_getSeconds(){return this.value%En;}_minutesChanged(e){let a=Number(e.target.value),t=a*En+this._getSeconds();t<this.min&&(t=this.min,a=Math.floor(t/En),e.target.value=String(a)),t>this.max&&(t=this.max,a=Math.floor(t/En),e.target.value=String(a)),this.value=t,this._valueChanged();}_secondsChanged(e){let a=Number(e.target.value);a>=En&&(a=59,e.target.value=String(a));let t=this._getMinutes()*En+a;t<this.min&&(t=this.min,a=this.value%En,e.target.value=String(a)),t>this.max&&(t=this.max,a=this.value%En,e.target.value=String(a)),this.value=t,this._valueChanged();}_validateMinutesInput(e,a){let t=null!==e.match(/^[0-9]+$/);return{valid:t,customError:!t};}_validateSecondsInput(e,a){let t=null!==e.match(/^[0-9]+$/);return{valid:t,customError:!t};}_secondsUpClick(){let e=Math.round(this.value/this.step)*this.step;e+=this.step,e>this.max&&(e=this.max),this.value=e,this._valueChanged();}_secondsDownClick(){let e=Math.round(this.value/this.step)*this.step;e-=this.step,e<this.min&&(e=this.min),this.value=e,this._valueChanged();}_toggleEnableClick(e){const a=e.target.checked;this.disabled=!a,e.target.blur(),this._valueChanged();}_onFocus(e){e.currentTarget.select();}_valueChanged(){let e=this.disabled?null:this.value;cn(this,"value-changed",{value:e});}};Mn.styles=h`
    :host {
      display: flex;
      padding: 8px 0px;
    }
    div.wrapper {
      display: flex;
      flex-direction: row;
      gap: 0px;
    }
    :host([required]) div.wrapper {
      margin-left: 10px;
    }
    ha-checkbox {
      margin-top: 18px;
    }
    ha-input {
      width: 70px;
      height: 56px;
      --ha-input-padding-top: 0px;
      --ha-input-padding-bottom: 0px;
      --ha-input-text-align: center;
      --wa-form-control-value-font-size: 16px;
    }
    ha-input::part(wa-input) {
      text-align: center;
    }
    ha-input#minutes::part(wa-base) {
      border-top-right-radius: 0px;
    }
    ha-input#seconds::part(wa-base) {
      border-top-left-radius: 0px;
    }
    .time-separator {
      background-color: var(--ha-color-form-background);
      color: var(--ha-color-text-secondary);
      border-bottom: 1px solid var(--ha-color-border-neutral-loud);
      box-sizing: border-box;
      height: 56px;
      width: 9px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 16px;
      font-weight: 600;
      transition: background 0.15s ease-in-out;
    }
    :host([disabled]) .time-separator {
      background-color: var(--ha-color-form-background-disabled);
      opacity: 0.5;
    }
    div.column {
      display: flex;
      flex-direction: column;
    }
    div.column > * {
      display: flex;
    }
    div.row {
      display: flex;
      flex-direction: row;
    }
    wa-button {
      width: 30px;
      height: 30px;
      --wa-form-control-border-radius: 8px;
      margin-left: 4px;
    }
    wa-button ha-icon {
      color: var(--wa-color-on-normal);
    }
    span.label {
      display: flex;
      padding: 2px 0px 0px 0px;
      justify-content: center;
      color: rgba(var(--rgb-primary-text-color), 0.6);
      font-size: 0.9rem;
    }
  `,s([fe({attribute:!1})],Mn.prototype,"hass",void 0),s([fe({type:Number})],Mn.prototype,"min",void 0),s([fe({type:Number})],Mn.prototype,"max",void 0),s([fe({type:Number})],Mn.prototype,"value",void 0),s([fe({type:Number})],Mn.prototype,"step",void 0),s([fe({type:Boolean})],Mn.prototype,"disabled",void 0),s([fe({type:Boolean})],Mn.prototype,"showArrows",void 0),s([fe({type:String})],Mn.prototype,"placeholder",void 0),s([fe({type:Boolean})],Mn.prototype,"required",void 0),Mn=s([ve("alarmo-duration-picker")],Mn);const Nn=[{name:"primary",weight:10},{name:"secondary",weight:8}];let Ln=class extends pe{constructor(){super(...arguments),this.label="",this.items=[],this.disabled=!1,this.showSearch=!1,this.clearable=!1,this.invalid=!1,this._valueRenderer=e=>{const a=this.items.find(a=>a.value===e);return W`
      ${(null==a?void 0:a.icon)?W`<ha-icon slot="start" .icon=${a.icon}></ha-icon>`:X}
      <span slot="headline">
        ${a?a.name:e}
      </span>
    `;},this._getItems=()=>this.items.map(e=>Object({id:e.value,primary:e.name,secondary:e.description,icon:e.icon}));}render(){if(this.showSearch)return W`
      <ha-generic-picker
        .hass=${this.hass}
        .autofocus=${this.autofocus}
        .notFoundLabel=${this.hass.localize("ui.components.combo-box.no_match")}
        .label=${this.label}
        .value=${this.value}
        .valueRenderer=${this._valueRenderer}
        .disabled=${this.disabled}
        .helper=${this.helper}
        .getItems=${this._getItems}
        .searchKeys=${Nn}
        @value-changed=${this._pickerChanged}
        ?hide-clear-icon=${!this.clearable}
      >
      </ha-generic-picker>
      ${this.invalid?W`<span class="invalid">Invalid</span>`:X}
   `;{const e=this.items.map(e=>({value:e.value,label:e.name,secondary:e.description,iconPath:e.icon}));return W`
        <ha-select
          .label=${this.label}
          .value=${this.value}
          .disabled=${this.disabled}
          .helper=${this.helper}
          ?clearable=${this.clearable}
          ?invalid=${this.invalid}
          .options=${e}
          @selected=${this._selectChanged}
          @closed=${e=>{e.stopPropagation();}}
          fixedMenuPosition
          naturalMenuWidth
        >
        </ha-select>
        ${this.invalid?W`<span class="invalid">Invalid</span>`:X}
      `;}}_renderOptions(){const e=this.items.some(e=>e.icon);return this.items.map(a=>W`
      <ha-dropdown-item
        .graphic=${e?"icon":""}
        .value=${a.value}
        ?selected=${this.value===a.value}
      >
        ${a.icon?W`<ha-icon slot="graphic" .icon=${a.icon}></ha-icon>`:X}
        <span>${a.name}</span>
      </ha-dropdown-item>
    `);}_selectChanged(e){e.stopPropagation(),this.value=e.detail.value,cn(this,"value-changed",{value:this.value});}_pickerChanged(e){e.stopPropagation(),this.value=e.detail.value,cn(this,"value-changed",{value:this.value});}clearValue(){if(this.showSearch){const e=this.shadowRoot.querySelector("ha-generic-picker");this.value="",e.blur();}else{const e=this.shadowRoot.querySelector("ha-select");this.value=void 0,setTimeout(()=>{e.blur();},50);}}};Ln.styles=h`
    ha-select {
      width: 100%;
    }
    .mdc-floating-label {
      inset-inline-start: var(--ha-space-4);
      inset-inline-end: initial;
      color: red;
      direction: var(--direction);
    }
    :host([invalid]) {
      --mdc-select-label-ink-color: var(--mdc-theme-error, red);
      --mdc-select-idle-line-color: var(--mdc-theme-error, red);
      --mdc-text-field-idle-line-color: var(--mdc-theme-error, red);
    }
    span.invalid {
      display: flex;
      font-size: 0.75rem;
      color: var(--mdc-theme-error, red);
      margin: 6px 16px 0px 16px;
    }
    ha-select {
      --ha-space-10: var(--ha-space-13);
    }
    :host([icons]) ha-select {
      --ha-space-10: var(--ha-space-15);
    }
  `,s([fe()],Ln.prototype,"hass",void 0),s([fe()],Ln.prototype,"label",void 0),s([fe()],Ln.prototype,"items",void 0),s([fe({type:String,reflect:!0})],Ln.prototype,"value",void 0),s([fe({type:Boolean,reflect:!0})],Ln.prototype,"disabled",void 0),s([fe()],Ln.prototype,"helper",void 0),s([fe({type:Boolean})],Ln.prototype,"showSearch",void 0),s([fe({type:Boolean})],Ln.prototype,"clearable",void 0),s([fe({type:Boolean})],Ln.prototype,"invalid",void 0),s([ke("ha-input")],Ln.prototype,"_menu",void 0),Ln=s([ve("alarmo-select")],Ln);let Hn=class extends pe{static get styles(){return h`
      :host {
        display: block;
      }
    `;}render(){return W`
      <slot></slot>
    `;}constructor(){super(),this.addEventListener("clickHeader",this.manageSpoilers);}manageSpoilers(e){const a=e.target;a.getAttribute("active")?a.removeAttribute("active"):a.setAttribute("active","true"),this.querySelectorAll("alarmo-collapsible-header[active]").forEach(function(e){e!==a&&e.removeAttribute("active");});}};Hn=s([ve("alarmo-collapsible-group")],Hn);let qn=class extends pe{static get styles(){return h`
      :host {
        display: block;
      }
    `;}render(){return W`
      <slot></slot>
    `;}};qn=s([ve("alarmo-collapsible-item")],qn);let Dn=class extends pe{constructor(){super(),this.clickHeader=new CustomEvent("clickHeader",{detail:{message:"clickHeader happened."},bubbles:!0,composed:!0}),this.active=!1,this.addEventListener("click",this.handleClick);}handleClick(){this.dispatchEvent(this.clickHeader);}render(){return W`
      <div class="row">
        <div class="icon"><slot name="icon"></slot></div>
        <div class="text">
          <div class="title"><slot name="title"></slot></div>
          <div class="description"><slot name="description"></slot></div>
        </div>
        <ha-icon icon="hass:chevron-down" class="chevron"></ha-icon>
      </div>
    `;}static get styles(){return h`
      :host {
        display: block;
        cursor: pointer;
      }
      .row {
        display: flex;
        align-items: center;
        gap: 16px;
        min-height: 64px;
        box-sizing: border-box;
        padding: 8px 16px;
        transition: background-color 15ms linear;
      }
      .row:hover {
        background-color: rgba(127, 127, 127, 0.08);
      }
      :host([active]) .row {
        background-color: rgba(127, 127, 127, 0.16);
      }
      .icon {
        display: flex;
        flex: none;
        align-items: center;
        justify-content: center;
        width: 40px;
        height: 40px;
        border-radius: 50%;
        background-color: rgba(127, 127, 127, 0.12);
      }
      ::slotted(ha-icon),
      ::slotted(ha-svg-icon) {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 24px;
        height: 24px;
      }
      .text {
        flex: 1;
        min-width: 0;
      }
      .title {
        font-size: 15px;
        color: var(--primary-text-color);
      }
      .description {
        font-size: 14px;
        color: var(--secondary-text-color);
      }
      .chevron {
        flex: none;
        display: block;
        transition: 0.4s;
        color: var(--secondary-text-color);
      }
      :host([active]) .chevron {
        transform: rotate(180deg);
      }
    `;}attributeChangedCallback(e,a,t){this.hasAttribute("active")&&this.nextElementSibling?this.nextElementSibling.style.maxHeight=this.nextElementSibling.scrollHeight+"px":this.nextElementSibling&&(this.nextElementSibling.style.maxHeight="0px"),super.attributeChangedCallback(e,a,t);}};s([fe({type:CustomEvent})],Dn.prototype,"clickHeader",void 0),s([fe({type:Boolean,attribute:!0,reflect:!0})],Dn.prototype,"active",void 0),Dn=s([ve("alarmo-collapsible-header")],Dn);let Pn=class extends pe{static get styles(){return h`
      :host {
        display: block;
        background-color: var(--card-background-color);
        max-height: 0px;
        overflow: hidden;
        transition: max-height 0.2s ease-out;
      }
      .wrapper {
      }
    `;}render(){return W`
      <div class="wrapper">
        <slot>Default details</slot>
      </div>
    `;}};Pn=s([ve("alarmo-collapsible-body")],Pn);let Bn=class extends De(pe){hassSubscribe(){return this._fetchData(),[this.hass.connection.subscribeMessage(()=>this._fetchData(),{type:"alarmo_plus_config_updated"})];}async _fetchData(){this.hass&&(this.areas=await Ne(this.hass),this.sensors=await Ae(this.hass));}async firstUpdated(){await this._fetchData(),this.selectedArea=Object.keys(this.areas)[0],this.data=Object.assign({},this.areas[this.selectedArea].modes);}render(){return this.data?W`
      <ha-card>
        <div class="card-header">
          <div class="name">
            ${Ns("panels.general.cards.modes.title",this.hass.language)}
          </div>

          ${Object.keys(this.areas).length>1?W`
          <alarmo-select
            .hass=${this.hass}
            .items=${Object.values(this.areas).map(e=>Object({value:e.area_id,name:e.name}))}
            value=${this.selectedArea}
            label=${this.hass.localize("ui.components.area-picker.area")}
            @value-changed=${e=>this.selectArea(e.target.value)}
          ></alarmo-select>
        `:""}
        </div>
        <div class="card-content">
          ${Ns("panels.general.cards.modes.description",this.hass.language)}
        </div>

        <alarmo-collapsible-group>
          ${Object.entries(dn).map(([e,a])=>{var t;return W`
                <alarmo-collapsible-item>
                  <alarmo-collapsible-header>
                    <ha-svg-icon slot="icon" .path=${en[e]}></ha-svg-icon>
                    <span slot="title">
                      ${this.hass.localize(`component.alarm_control_panel.entity_component._.state.${a}`)}
                    </span>
                    <span slot="description">
                      ${(null===(t=this.data[a])||void 0===t?void 0:t.enabled)?W`
                            ${Ns("common.enabled",this.hass.language)},
                            <a href="${Cn("sensors",{filter:{area:this.selectedArea,mode:a}})}">
                              ${Ns("panels.general.cards.modes.number_sensors_active",this.hass.language,"number",this.getSensorsByMode(a))}
                            </a>
                          `:Ns("common.disabled",this.hass.language)}
                    </span>
                  </alarmo-collapsible-header>
                  <alarmo-collapsible-body>
                    ${this.renderModeConfig(a)}
                  </alarmo-collapsible-body>
                </alarmo-collapsible-item>
              `;})}
        </alarmo-collapsible-group>
      </ha-card>
    `:W``;}getSensorsByMode(e){return Object.values(this.sensors).filter(a=>a.area==this.selectedArea&&(a.modes.includes(e)||a.always_on)).length;}renderModeConfig(e){const a=e in this.data?this.data[e]:void 0;return W`
      <div class="description">
        <ha-icon icon="mdi:information-outline"></ha-icon>
        ${Ns(`panels.general.cards.modes.modes.${e}`,this.hass.language)}
      </div>
      <alarmo-settings-row .narrow=${this.narrow}>
        <span slot="heading">
          ${Ns("panels.general.cards.modes.fields.status.heading",this.hass.language)}
        </span>
        <span slot="description">
          ${Ns("panels.general.cards.modes.fields.status.description",this.hass.language)}
        </span>
        <div>
          <ha-button
            appearance="${(null==a?void 0:a.enabled)?"filled":"plain"}"
            variant="${(null==a?void 0:a.enabled)?"brand":"neutral"}"
            @click=${a=>this.saveData(a,e,{enabled:!0})}
          >
            <ha-icon slot="start" icon="mdi:check"></ha-icon>
            ${Ns("common.enabled",this.hass.language)}
          </ha-button>
          <ha-button
            appearance="${(null==a?void 0:a.enabled)?"plain":"filled"}"
            variant="${(null==a?void 0:a.enabled)?"neutral":"brand"}"
            @click=${a=>this.saveData(a,e,{enabled:!1})}
          >
            <ha-icon slot="start" icon="mdi:close"></ha-icon>
            ${Ns("common.disabled",this.hass.language)}
          </ha-button>
        </div>
      </alarmo-settings-row>
      <alarmo-settings-row .narrow=${this.narrow}>
        <span slot="heading">
          ${Ns("panels.general.cards.modes.fields.exit_delay.heading",this.hass.language)}
        </span>
        <span slot="description">
          ${Ns("panels.general.cards.modes.fields.exit_delay.description",this.hass.language)}
        </span>
        <alarmo-duration-picker
          .hass=${this.hass}
          max="300"
          placeholder="-"
          value=${(null==a?void 0:a.exit_time)||0}
          @value-changed=${a=>{this.saveData(a,e,{exit_time:a.detail.value});}}
          ?disabled=${!(null==a?void 0:a.enabled)||!_n(null==a?void 0:a.exit_time)}
        ></alarmo-duration-picker>
      </alarmo-settings-row>
      <alarmo-settings-row .narrow=${this.narrow}>
        <span slot="heading">
          ${Ns("panels.general.cards.modes.fields.entry_delay.heading",this.hass.language)}
        </span>
        <span slot="description">
          ${Ns("panels.general.cards.modes.fields.entry_delay.description",this.hass.language)}
        </span>
        <alarmo-duration-picker
          .hass=${this.hass}
          max="300"
          placeholder="-"
          value=${(null==a?void 0:a.entry_time)||0}
          @value-changed=${a=>this.saveData(a,e,{entry_time:a.detail.value})}
          ?disabled=${!(null==a?void 0:a.enabled)||!_n(null==a?void 0:a.entry_time)}
        ></alarmo-duration-picker>
      </alarmo-settings-row>
      <alarmo-settings-row .narrow=${this.narrow}>
        <span slot="heading">
          ${Ns("panels.general.cards.modes.fields.trigger_time.heading",this.hass.language)}
        </span>
        <span slot="description">
          ${Ns("panels.general.cards.modes.fields.trigger_time.description",this.hass.language)}
        </span>
        <alarmo-duration-picker
          .hass=${this.hass}
          max="3600"
          step="60"
          placeholder="&#8734;"
          value=${(null==a?void 0:a.trigger_time)||0}
          @value-changed=${a=>this.saveData(a,e,{trigger_time:a.detail.value})}
          ?disabled=${!(null==a?void 0:a.enabled)||!_n(null==a?void 0:a.trigger_time)}
        ></alarmo-duration-picker>
      </alarmo-settings-row>
    `;}selectArea(e){e!=this.selectedArea&&(this.selectedArea=e,this.data=Object.assign({},this.areas[e].modes));}saveClick(e){Le(this.hass,{area_id:this.selectedArea,modes:this.data}).catch(a=>yn(a,e)).then();}saveData(e,a,t){this.data=Object.assign(Object.assign({},this.data),{[a]:Object.assign(Object.assign({},this.data[a]||{enabled:!1,exit_time:0,entry_time:0,trigger_time:0}),t)}),Le(this.hass,{area_id:this.selectedArea,modes:this.data}).catch(a=>yn(a,e.target)).then();}static get styles(){return h`
      ${Sn}
      alarmo-collapsible-header:first-of-type {
        border-top: 1px solid var(--divider-color);
      }
      .description {
        margin: 8px;
        padding: 12px;
        color: var(--primary-color);
        filter: brightness(0.85);
        font-size: 14px;
        line-height: 1.5em;
        min-height: 36px;
        display: flex;
        align-items: center;
        position: relative;
      }
      .description::before {
        position: absolute;
        top: 0;
        right: 0;
        bottom: 0;
        left: 0;
        pointer-events: none;
        content: '';
        background: rgba(var(--rgb-primary-color), 0.12);
        border-radius: 5px;
      }
      .description ha-icon {
        --mdc-icon-size: 36px;
        display: inline;
        float: left;
        margin-right: 12px;
        align-self: flex-start;
      }
      alarmo-select {
        display: flex;
        min-width: 180px;
      }
    `;}};s([fe()],Bn.prototype,"hass",void 0),s([fe({type:Boolean})],Bn.prototype,"narrow",void 0),s([fe()],Bn.prototype,"config",void 0),s([fe()],Bn.prototype,"areas",void 0),s([fe()],Bn.prototype,"sensors",void 0),s([fe()],Bn.prototype,"data",void 0),s([fe()],Bn.prototype,"selectedArea",void 0),Bn=s([ve("alarm-mode-card")],Bn);let Vn=class extends pe{constructor(){super(...arguments),this.threeLine=!1;}render(){return W`
      <div class="info">
        <slot name="heading"></slot>
        <div class="secondary"><slot name="description"></slot></div>
      </div>
      <slot></slot>
    `;}static get styles(){return h`
      /* A page can make the rows airier with these variables (defaults: unchanged). */
      :host {
        display: flex;
        flex-direction: row;
        padding: var(--alarmo-row-padding, 0px 16px);
        gap: var(--alarmo-row-gap, 0);
        border-top: var(--alarmo-row-divider, none);
        align-items: center;
        min-height: 72px;
      }
      :host([large]) {
        align-items: normal;
        flex-direction: column;
        border-top: 1px solid var(--divider-color);
        border-bottom: 1px solid var(--divider-color);
        padding: 16px 16px;
      }
      :host([narrow]) {
        align-items: normal;
        flex-direction: column;
        border-bottom: none;
        border-top: 1px solid var(--divider-color);
        padding: var(--alarmo-row-padding, 16px 16px);
        gap: var(--alarmo-row-gap-narrow, 0);
      }
      :host([nested]) {
        border: none;
        padding: 8px 16px 0px 16px;
        margin-top: -16px;
        min-height: 40px;
      }
      :host([nested]:not([narrow])) {
        padding: 16px 16px 0px 32px;
      }
      :host([first]) {
        border-top: none;
      }
      :host([last]) {
        border-bottom: none;
      }
      :host([dialog]) {
        border: none;
        padding: 12px 0px;
      }
      ::slotted(ha-switch) {
        padding: 16px 0;
      }
      .info {
        flex: var(--alarmo-row-info-flex, 1 0 60px);
        min-width: 0;
        margin-bottom: 4px;
      }
      :host([large]) .info,
      :host([narrow]) .info {
        flex: 1 0 40px;
      }
      :host([nested]) .info {
        flex: 1 0 26px;
      }
      :host([dialog]) .info {
        flex: 1 0 40px;
        padding-bottom: 8px;
      }
      .secondary {
        color: var(--secondary-text-color);
        margin-top: 4px;
        line-height: var(--alarmo-row-line-height, inherit);
      }
      ::slotted(:not([slot])) {
        max-width: var(--alarmo-row-control-max, none);
        min-width: 0;
      }
      /* stacked rows (phones, large rows): the control uses the whole width */
      :host([narrow]) ::slotted(:not([slot])),
      :host([large]) ::slotted(:not([slot])) {
        max-width: none;
      }
    `;}};s([fe({type:Boolean,reflect:!0})],Vn.prototype,"narrow",void 0),s([fe({type:Boolean,reflect:!0})],Vn.prototype,"large",void 0),s([fe({type:Boolean,attribute:"three-line"})],Vn.prototype,"threeLine",void 0),s([fe({type:Boolean})],Vn.prototype,"nested",void 0),s([fe({type:Boolean})],Vn.prototype,"dialog",void 0),Vn=s([ve("alarmo-settings-row")],Vn);let Rn=class extends pe{constructor(){super(...arguments),this.header="",this.open=!1;}render(){return W`
      ${this.open?W`
            <div class="header open">
              <span @click=${()=>{this.open=!1;}}>${this.header}</span>
              <ha-icon-button .path=${"M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z"} @click=${()=>{this.open=!1;}}>
              </ha-icon-button>
            </div>
            <slot></slot>
            <div class="header open">
              <span @click=${()=>{this.open=!1;}}>${this.header}</span>
              <ha-icon-button .path=${"M7.41,15.41L12,10.83L16.59,15.41L18,14L12,8L6,14L7.41,15.41Z"} @click=${()=>{this.open=!1;}}>
              </ha-icon-button>
            </div>
          `:W`
            <div class="header">
              <span @click=${()=>{this.open=!0;}}>${this.header}</span>
              <ha-icon-button .path=${Ds} @click=${()=>{this.open=!0;}}>
              </ha-icon-button>
            </div>
          `}
    `;}static get styles(){return h`
      :host {
      }

      div.header {
        display: flex;
        align-items: center;
        padding: 0px 16px;
        cursor: pointer;
      }
      div.header.open:first-of-type {
        border-bottom: 1px solid var(--divider-color);
      }
      div.header.open:last-of-type {
        border-top: 1px solid var(--divider-color);
      }

      :host([narrow]) div.header {
        border-top: 1px solid var(--divider-color);
        border-bottom: none;
      }

      div.header span {
        display: flex;
        flex-grow: 1;
      }

      div.seperator {
        height: 1px;
        background: var(--divider-color);
      }
    `;}};s([fe({type:Boolean,reflect:!0})],Rn.prototype,"narrow",void 0),s([fe()],Rn.prototype,"header",void 0),s([fe()],Rn.prototype,"open",void 0),Rn=s([ve("alarmo-collapsible-section")],Rn);let In=class extends De(pe){constructor(){super(...arguments),this.areas={};}hassSubscribe(){return this._fetchData(),[this.hass.connection.subscribeMessage(()=>this._fetchData(),{type:"alarmo_plus_config_updated"})];}async _fetchData(){if(!this.hass)return;const e=await ze(this.hass);this.config=e,this.areas=await Ne(this.hass),this.selection=e.mqtt;}firstUpdated(){(async()=>{await we();})();}render(){return this.hass&&this.selection?W`
      <ha-card>
        <div class="card-header">
          <div class="name">${Ns("panels.general.cards.mqtt.title",this.hass.language)}</div>
          <ha-icon-button .path=${Ps} @click=${this.cancelClick}></ha-icon-button>
        </div>
        <div class="card-content">${Ns("panels.general.cards.mqtt.description",this.hass.language)}</div>

        <alarmo-settings-row .narrow=${this.narrow}>
          <span slot="heading">
            ${Ns("panels.general.cards.mqtt.fields.state_topic.heading",this.hass.language)}
          </span>
          <span slot="description">
            ${Ns("panels.general.cards.mqtt.fields.state_topic.description",this.hass.language)}
          </span>
          <ha-input
            label="${Ns("panels.general.cards.mqtt.fields.state_topic.heading",this.hass.language)}"
            value=${this.selection.state_topic}
            @change=${e=>{this.selection=Object.assign(Object.assign({},this.selection),{state_topic:e.target.value});}}
          ></ha-input>
        </alarmo-settings-row>

        <alarmo-collapsible-section
          .narrow=${this.narrow}
          header=${Ns("panels.general.cards.mqtt.fields.state_payload.heading",this.hass.language)}
        >
          ${Object.values(an).filter(e=>Object.values(this.areas).some(a=>kn(e,a.modes))).map(e=>W`
                <alarmo-settings-row .narrow=${this.narrow}>
                  <span slot="heading">${hn(e)}</span>
                  <span slot="description">
                    ${Ns("panels.general.cards.mqtt.fields.state_payload.item",this.hass.language,"{state}",hn(e))}
                  </span>
                  <ha-input
                    label=${hn(e)}
                    placeholder=${e}
                    value=${this.selection.state_payload[e]||""}
                    @change=${a=>{this.selection=wn(this.selection,{state_payload:{[e]:a.target.value}});}}
                  ></ha-input>
                </alarmo-settings-row>
              `)}
        </alarmo-collapsible-section>

        <alarmo-settings-row .narrow=${this.narrow}>
          <span slot="heading">
            ${Ns("panels.general.cards.mqtt.fields.event_topic.heading",this.hass.language)}
          </span>
          <span slot="description">
            ${Ns("panels.general.cards.mqtt.fields.event_topic.description",this.hass.language)}
          </span>
          <ha-input
            label="${Ns("panels.general.cards.mqtt.fields.event_topic.heading",this.hass.language)}"
            value=${this.selection.event_topic}
            @change=${e=>{this.selection=Object.assign(Object.assign({},this.selection),{event_topic:e.target.value});}}
          ></ha-input>
        </alarmo-settings-row>

        <alarmo-settings-row .narrow=${this.narrow}>
          <span slot="heading">
            ${Ns("panels.general.cards.mqtt.fields.command_topic.heading",this.hass.language)}
          </span>
          <span slot="description">
            ${Ns("panels.general.cards.mqtt.fields.command_topic.description",this.hass.language)}
          </span>
          <ha-input
            label="${Ns("panels.general.cards.mqtt.fields.command_topic.heading",this.hass.language)}"
            value=${this.selection.command_topic}
            @change=${e=>{this.selection=Object.assign(Object.assign({},this.selection),{command_topic:e.target.value});}}
          ></ha-input>
        </alarmo-settings-row>

        <alarmo-collapsible-section
          .narrow=${this.narrow}
          header=${Ns("panels.general.cards.mqtt.fields.command_payload.heading",this.hass.language)}
        >
          ${Object.values(tn).filter(e=>Object.values(this.areas).some(a=>kn((e=>{switch(e){case tn.COMMAND_ALARM_DISARM:return an.STATE_ALARM_DISARMED;case tn.COMMAND_ALARM_ARM_HOME:return an.STATE_ALARM_ARMED_HOME;case tn.COMMAND_ALARM_ARM_AWAY:return an.STATE_ALARM_ARMED_AWAY;case tn.COMMAND_ALARM_ARM_NIGHT:return an.STATE_ALARM_ARMED_NIGHT;case tn.COMMAND_ALARM_ARM_CUSTOM_BYPASS:return an.STATE_ALARM_ARMED_CUSTOM_BYPASS;case tn.COMMAND_ALARM_ARM_VACATION:return an.STATE_ALARM_ARMED_VACATION;default:return;}})(e),a.modes))).map(e=>W`
                <alarmo-settings-row .narrow=${this.narrow}>
                  <span slot="heading">${hn(e)}</span>
                  <span slot="description">
                    ${Ns("panels.general.cards.mqtt.fields.command_payload.item",this.hass.language,"{command}",hn(e))}
                  </span>
                  <ha-input
                    label=${hn(e)}
                    placeholder=${e}
                    value=${this.selection.command_payload[e]||""}
                    @change=${a=>{this.selection=wn(this.selection,{command_payload:{[e]:a.target.value}});}}
                  ></ha-input>
                </alarmo-settings-row>
              `)}
        </alarmo-collapsible-section>

        <alarmo-settings-row .narrow=${this.narrow}>
          <span slot="heading">
            ${Ns("panels.general.cards.mqtt.fields.require_code.heading",this.hass.language)}
          </span>
          <span slot="description">
            ${Ns("panels.general.cards.mqtt.fields.require_code.description",this.hass.language)}
          </span>
          <ha-switch
            ?checked=${this.selection.require_code}
            ?disabled=${!this.config.code_arm_required&&!this.config.code_disarm_required}
            @change=${e=>{this.selection=Object.assign(Object.assign({},this.selection),{require_code:e.target.checked});}}
          ></ha-switch>
        </alarmo-settings-row>

        <div class="card-actions">
          <ha-button appearance="plain" @click=${this.saveClick}>
            ${this.hass.localize("ui.common.save")}
          </ha-button>
        </div>
      </ha-card>
    `:W``;}saveClick(e){this.hass&&Oe(this.hass,{mqtt:Object.assign(Object.assign({},this.selection),{enabled:!0})}).catch(a=>yn(a,e)).then(()=>{this.cancelClick();});}cancelClick(){zn(0,Cn("general"),!0);}};In.styles=Sn,s([fe()],In.prototype,"narrow",void 0),s([fe()],In.prototype,"config",void 0),s([fe()],In.prototype,"areas",void 0),s([fe()],In.prototype,"selection",void 0),In=s([ve("mqtt-config-card")],In);/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */const Un=2;class Gn{constructor(e){}get _$AU(){return this._$AM._$AU;}_$AT(e,a,t){this._$Ct=e,this._$AM=a,this._$Ci=t;}_$AS(e,a){return this.update(e,a);}update(e,a){return this.render(...a);}}/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */class Fn extends Gn{constructor(e){if(super(e),this.it=X,e.type!==Un)throw Error(this.constructor.directiveName+"() can only be used in child bindings");}render(e){if(e===X||null==e)return this._t=void 0,this.it=e;if(e===Y)return e;if("string"!=typeof e)throw Error(this.constructor.directiveName+"() called with a non-string value");if(e===this.it)return this._t;this.it=e;const a=[e];return a.raw=a,this._t={_$litType$:this.constructor.resultType,strings:a,values:[]};}}Fn.directiveName="unsafeHTML",Fn.resultType=1;const Kn=(e=>(...a)=>({_$litDirective$:e,values:a}))(Fn);let Zn=class extends pe{constructor(){super(...arguments),this.active=!1;}render(){return W`
      <div class="chip ${this.active?"active":""}" @click=${this._handleClick}>
        <div class="overlay"></div>
        ${this.renderIcon()}
        <span class="value"><slot></slot></span>
        ${this.renderTrailingIcon()}
      </div>
    `;}renderIcon(){var e;return this.icon||this.toggleable?this.toggleable?W`
        <div class="icon">
          <ha-icon
            icon="mdi:check"
          ></ha-icon>
        </div>
      `:W`
        <div class="icon filled">
          ${(null===(e=this.icon)||void 0===e?void 0:e.startsWith("mdi:"))?W`<ha-icon .icon=${this.icon}></ha-icon>`:W`<ha-svg-icon .path=${this.icon}></ha-svg-icon>`}
        </div>
      `:X;}renderTrailingIcon(){if(!this.removable&&!this.badge)return X;if(this.badge)return W`
        <div class="badge">
          ${this.badge}
        </div>
      `;const e=Math.random().toString(36).substring(2,9);return W`
        <div class="trailing-icon" @click=${this._iconClick}>
          <ha-icon icon="mdi:close" id="${e}"></ha-icon>
          <ha-tooltip for="${e}">${this.hass.localize("ui.common.remove")}</ha-tooltip>
        </div>
      `;}_handleClick(e){if(this.toggleable){this.active=!this.active;const e=new CustomEvent("click",{detail:{active:this.active,value:this.value}});this.dispatchEvent(e);}else{const e=new CustomEvent("click",{detail:{value:this.value}});this.dispatchEvent(e);}e.stopPropagation();}_iconClick(e){const a=new CustomEvent("icon-clicked",{detail:{value:this.value}});this.dispatchEvent(a),e.stopPropagation();}static get styles(){return h`
      :host {
        margin: 4px;
      }
      .chip {
        display: inline-flex;
        position: relative;
        height: var(--chip-height, 32px);
        background: none;
        user-select: none;
        z-index: 1;
        align-items: center;
        justify-content: center;
      }
      .chip:before {
        position: absolute;
        pointer-events: none;
        top: 0;
        right: 0;
        bottom: 0;
        left: 0;
        content: '';
        border: 1px solid var(--chip-color, rgb(168, 225, 251));
        border-radius: var(--chip-border-radius, 32px);
        background: rgba(0, 0, 0, 0);
        opacity: var(--background-opacity, 1);
        z-index: -2;
      }
      .chip.active:before {
        background: var(--chip-color, rgb(168, 225, 251));
      }
      .icon {
        position: relative;
        width: 32px;
        height: 32px;
        border-radius: 16px;
        display: flex;
        align-items: center;
        justify-content: center;
        --mdc-icon-size: 20px;
        margin-right: -8px;
        color: rgba(0, 0, 0, 0.54);
      }
      .icon.filled:before {
        position: absolute;
        pointer-events: none;
        top: 0;
        right: 0;
        bottom: 0;
        left: 0;
        content: '';
        background: var(--chip-color, rgb(168, 225, 251));
        border-radius: 32px;
        z-index: -2;
      }
      .value {
        color: var(--primary-text-color);
        font-size: var(--chip-font-size, 0.875rem);
        font-weight: 400;
        display: flex;
        align-items: center;
        padding: 0px 12px;
        opacity: 0.9;
      }
      .trailing-icon {
        position: relative;
        width: 26px;
        height: 26px;
        border-radius: 13px;
        display: flex;
        align-items: center;
        justify-content: center;
        --mdc-icon-size: 16px;
        margin: 0px 3px 0px -8px;
        color: var(--icon-color, rgba(0, 0, 0, 0.54));
        cursor: pointer;
      }
      .trailing-icon:before {
        position: absolute;
        pointer-events: none;
        top: 0;
        right: 0;
        bottom: 0;
        left: 0;
        content: '';
        background: var(--chip-color, var(--secondary-text-color));
        border-radius: 26px;
        z-index: -2;
        opacity: 0;
        transition: opacity 0.1s ease-in-out;
      }
      .trailing-icon:hover:before {
        opacity: 0.15;
      }
      .trailing-icon:active:before {
        opacity: 0.3;
      }
      :host([selectable]) .chip, :host([toggleable]) .chip {
        cursor: pointer;
      }
      .overlay {
        position: absolute;
        top: 0;
        right: 0;
        bottom: 0;
        left: 0;
        z-index: -1;
        background: rgba(0, 0, 0, 0);
        border-radius: var(--chip-border-radius, 32px);
        transition: background-color 0.1s ease-in-out, border 0.1s ease-in-out;
        border: 1px solid rgba(0, 0, 0, 0);
      }
      :host([selectable]) .chip:hover .overlay, :host([toggleable]) .chip:hover .overlay {
        border: 1px solid rgba(0, 0, 0, 0.05);
        background: rgba(0, 0, 0, 0.05);
      }
      :host([selectable]) .chip:active .overlay, :host([toggleable]) .chip:active .overlay {
        border: 1px solid rgba(0, 0, 0, 0.1);
        background: rgba(0, 0, 0, 0.1);
      }
      :host([selectable]) .chip:hover .value, :host([toggleable]) .chip:hover .value {
        opacity: 1;
      }
      :host([active]):host([selectable]) .chip:hover .overlay, :host([active]):host([toggleable]) .chip:hover .overlay {
        background: rgba(0, 0, 0, 0.1);
        border: 1px solid rgba(0, 0, 0, 0);
      }
      :host([active]):host([selectable]) .chip:active .overlay, :host([active]):host([toggleable]) .chip:active .overlay {
        background: rgba(0, 0, 0, 0.2);
        border: 1px solid rgba(0, 0, 0, 0);
      }
      
      :host([toggleable]) .icon {
        width: 0px;
        transition: width 0.1s ease-in-out;
        overflow: hidden;
        display: flex;
        align-items: center;
        margin-left: 12px;
      }
      :host([toggleable]) .active .icon {
        width: 20px;
      }
      .badge {
        position: relative;
        display: flex;
        height: 26px;
        min-width: 26px;
        border-radius: 13px;
        font-size: var(--chip-font-size, 0.875rem);
        align-items: center;
        justify-content: center;
        margin: 0px 3px 0px -8px;
      }
      .badge:before {
        position: absolute;
        pointer-events: none;
        top: 0;
        right: 0;
        bottom: 0;
        left: 0;
        content: '';
        background: var(--chip-color, var(--secondary-text-color));
        border-radius: 26px;
        z-index: -2;
        transition: opacity 0.1s ease-in-out;
        opacity: 0.1;
      }
    `;}};s([fe({attribute:!1})],Zn.prototype,"hass",void 0),s([fe({type:String})],Zn.prototype,"icon",void 0),s([fe({type:Boolean})],Zn.prototype,"selectable",void 0),s([fe({type:Boolean})],Zn.prototype,"removable",void 0),s([fe({type:Boolean})],Zn.prototype,"toggleable",void 0),s([fe({type:Boolean})],Zn.prototype,"active",void 0),s([fe({type:String})],Zn.prototype,"badge",void 0),s([fe({type:String})],Zn.prototype,"value",void 0),Zn=s([ve("alarmo-chip")],Zn);let Wn=class extends pe{constructor(){super(...arguments),this.value=[];}render(){return this.items?W`
      ${Object.values(this.items).map(e=>W`
          <alarmo-chip
            .hass=${this.hass}
            .value=${e.value||e.name}
            .icon=${e.icon}
            ?active=${this.value.includes(e.value||e.name)}
            .badge=${void 0!==e.badge?String(e.badge):void 0}
            ?selectable=${this.selectable}
            ?toggleable=${this.toggleable}
            ?removable=${this.removable}
            @click=${this._handleClick}
            @icon-clicked=${this._handleClick}
          >
            ${e.name}
          </alarmo-chip>
        `)}
    `:W``;}_handleClick(e){if(this.toggleable){const a=e.detail.value,t=e.detail.active;this.value.includes(a)&&!t?this.value=this.value.filter(e=>e!=a):!this.value.includes(a)&&a&&(this.value=[...this.value,a]);const i=new CustomEvent("value-changed",{detail:this.value});this.dispatchEvent(i);}else{const a=new CustomEvent("value-changed",{detail:e.detail.value});this.dispatchEvent(a);}}static get styles(){return h`
      :host {
        display: flex;
        flex-direction: row;
        flex: 1;
        margin: 0px -4px;
        flex-wrap: wrap;
      }
    `;}};s([fe({attribute:!1})],Wn.prototype,"hass",void 0),s([fe({attribute:!1})],Wn.prototype,"items",void 0),s([fe({attribute:!1})],Wn.prototype,"value",void 0),s([fe({type:Boolean})],Wn.prototype,"selectable",void 0),s([fe({type:Boolean})],Wn.prototype,"toggleable",void 0),s([fe({type:Boolean})],Wn.prototype,"removable",void 0),Wn=s([ve("alarmo-chip-set")],Wn);let Qn=class extends pe{constructor(){super(...arguments),this._search="",this._searchOpen=!1;}set filters(e){this.filterConfig||(this.filterConfig=e);}_sortStorageKey(){return`alarmo_plus.sort.${this.sortId}`;}willUpdate(e){if(e.has("sortId")&&this.sortId&&!this._sort)try{const e=JSON.parse(window.localStorage.getItem(this._sortStorageKey())||"null");e&&e.column&&["asc","desc"].includes(e.dir)&&(this._sort=e);}catch(e){}}_toggleSort(e){var a;if((null===(a=this._sort)||void 0===a?void 0:a.column)!=e?this._sort={column:e,dir:"asc"}:"asc"==this._sort.dir?this._sort={column:e,dir:"desc"}:this._sort=void 0,this.sortId)try{this._sort?window.localStorage.setItem(this._sortStorageKey(),JSON.stringify(this._sort)):window.localStorage.removeItem(this._sortStorageKey());}catch(e){}}_compare(e,a){const t=e=>Array.isArray(e)?e.join(", "):"boolean"==typeof e?Number(e):null!=e?e:"",i=t(e),s=t(a);return"number"==typeof i&&"number"==typeof s?i-s:String(i).toLowerCase().localeCompare(String(s).toLowerCase(),void 0,{numeric:!0});}_sortedData(e){var a;const t=this._sort,i=t?null===(a=this.columns)||void 0===a?void 0:a[t.column]:void 0;if(!t||!i||!i.sortable)return e;const s=e=>i.sortValue?i.sortValue(e):e[t.column],n="asc"==t.dir?1:-1;return[...e].sort((e,a)=>n*this._compare(s(e),s(a)));}_matchesSearch(e){const a=this._search.trim().toLowerCase();return!a||!this.searchFields||this.searchFields.some(t=>{var i;return String(null!==(i=e[t])&&void 0!==i?i:"").toLowerCase().includes(a);});}shouldUpdate(e){return e.get("filters")&&!this.filterConfig&&(this.filterConfig=e.get("filters")),!0;}render(){if(!this.columns||!this.data)return W``;const e=this._sortedData(this.data.filter(e=>this.filterTableData(e,this.filterConfig)&&this._matchesSearch(e)));return W`
      ${this.renderFilterRow()}
      <div class="table">
        ${this.renderHeaderRow()}
        ${e.length?e.map(e=>this.renderDataRow(e)):W`
              <div class="table-row">
                <div class="table-cell text grow">
                  <slot></slot>
                </div>
              </div>
            `}
      </div>
    `;}renderHeaderRow(){return this.columns?W`
      <div class="table-row header">
        ${Object.entries(this.columns).map(([e,a])=>{var t,i;if(a.hide)return"";const s=(null===(t=this._sort)||void 0===t?void 0:t.column)==e;return W`
            <div
              class="table-cell ${a.text?"text":""} ${a.grow?"grow":""} ${a.align?a.align:""} ${a.sortable?"sortable":""} ${s?"sorted":""}"
              style="${a.grow?"":`width: ${a.width}`}"
              @click=${a.sortable?()=>this._toggleSort(e):void 0}
            >
              <span>${a.title||""}</span>
              ${a.sortable?W`
                    <ha-svg-icon
                      class="sort-icon ${s?"active":""}"
                      .path=${s&&"desc"==(null===(i=this._sort)||void 0===i?void 0:i.dir)?"M11,4H13V16L18.5,10.5L19.92,11.92L12,19.84L4.08,11.92L5.5,10.5L11,16V4Z":"M13,20H11V8L5.5,13.5L4.08,12.08L12,4.16L19.92,12.08L18.5,13.5L13,8V20Z"}
                    ></ha-svg-icon>
                  `:""}
            </div>
          `;})}
      </div>
    `:W``;}renderDataRow(e){return this.columns?W`
      <div
        class="table-row ${this.selectable?"selectable":""} ${e.warning?"warning":""}"
        @click=${()=>this.handleClick(String(e.id))}
      >
        ${Object.entries(this.columns).map(([a,t])=>t.hide?"":W`
                <div
                  class="table-cell ${t.text?"text":""} ${t.grow?"grow":""} ${t.align?t.align:""}"
                  style="${t.grow?"":`width: ${t.width}`}"
                >
                  ${t.renderer?t.renderer(e):e[a]}
                </div>
              `)}
      </div>
    `:W``;}filterTableData(e,a){return!a||Object.keys(a).every(t=>{if(!Object.keys(e).includes(t))return!0;const i=a[t].value;return!i||!i.length||(Array.isArray(e[t])?e[t].some(e=>i.includes(e)):i.includes(e[t]));});}_getFilteredItems(){return this.data.filter(e=>!this.filterTableData(e,this.filterConfig)).length;}handleClick(e){if(!this.selectable)return;const a=new CustomEvent("row-click",{detail:{id:e}});this.dispatchEvent(a);}async _openSearch(){var e,a;this._searchOpen=!0,await this.updateComplete,null===(a=null===(e=this.shadowRoot)||void 0===e?void 0:e.querySelector("ha-input.search"))||void 0===a||a.focus();}_clearSearch(){this._search="",this._searchOpen=!1;}renderSearch(){return this.searchFields?this._searchOpen||this._search?W`
      <ha-input
        class="search"
        .value=${this._search}
        placeholder=${Ns("components.table.search.label",this.hass.language)}
        @input=${e=>this._search=e.target.value}
      ></ha-input>
      <ha-icon-button
        .path=${Ps}
        label=${Ns("components.table.search.clear",this.hass.language)}
        @click=${this._clearSearch}
      ></ha-icon-button>
    `:W`
        <ha-icon-button
          class="search-button"
          .path=${"M9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.44,13.73L14.71,14H15.5L20.5,19L19,20.5L14,15.5V14.71L13.73,14.44C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3M9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5Z"}
          label=${Ns("components.table.search.label",this.hass.language)}
          @click=${this._openSearch}
        ></ha-icon-button>
      `:"";}renderFilterRow(){return this.filterConfig||this.searchFields?W`
      <div class="table-filter">
        ${this.renderSearch()}
        ${this.filterConfig?this.renderFilterControl():""}
      </div>
    `:W``;}renderFilterControl(){var e;return W`
        <ha-dropdown
          @wa-show=${this._showFilterMenu}
          @wa-after-hide=${this._applyFilterSelection}
          placement="bottom-start"
        >
          <ha-icon-button
            slot="trigger"
            .path=${"M6,13H18V11H6M3,6V8H21V6M10,18H14V16H10V18Z"}
            ?disabled=${!(null===(e=this.data)||void 0===e?void 0:e.length)}
            label=${Ns("components.table.filter.label",this.hass.language)}
          ></ha-icon-button>
          ${this.renderFilterMenu()}
        </ha-dropdown>

        ${this._getFilteredItems()?W`
              <alarmo-chip
                .hass=${this.hass}
                removable
                active
                @icon-clicked=${this._clearFilters}
                style="--chip-color: var(--primary-color); --background-opacity: 0.12; --chip-border-radius: 8px; --chip-height: 40px; --chip-font-size: 1em; --icon-color: var(--dark-primary-color)"
              >
                ${Ns("components.table.filter.hidden_items",this.hass.language,"number",this._getFilteredItems())}
              </alarmo-chip>
            `:""}
    `;}_showFilterMenu(){this.filterSelection=Object.entries(this.filterConfig).reduce((e,[a,t])=>Object.assign(Object.assign({},e),{[a]:gn(t,["value"])}),{});}renderFilterMenu(){return this.filterConfig&&this.filterSelection?W`
      <span class="header">
        ${Ns("components.table.filter.label",this.hass.language)}
      </span>
      <ha-icon-button
        class="close"
        .path=${Ps}
        @click=${e=>{e.target.parentElement.parentElement.querySelector("ha-icon-button").click();}}
      ></ha-icon-button>
      ${Object.keys(this.filterConfig).map(e=>{if(this.filterConfig[e].binary)return W`
            <div class="dropdown-item checkbox">
              <ha-checkbox
                @change=${a=>this._updateFilterSelection(e,a.target.checked)}
                ?checked=${this.filterSelection[e].value.length}
              ></ha-checkbox>
              <span class="name">
                ${this.filterConfig[e].name}
              </span>
            </div>
          `;let a=this.filterConfig[e].items;a=a.map(a=>{var t;return a.badge&&"function"==typeof a.badge?Object.assign(Object.assign({},a),{badge:a.badge(null===(t=this.data)||void 0===t?void 0:t.filter(a=>this.filterTableData(a,vn(this.filterSelection,e))))}):a;});const t=this.filterSelection[e].value;return W`
          <div class="dropdown-item">
            <span class="name">
              ${this.filterConfig[e].name}
            </span>
            <alarmo-chip-set
              toggleable
              .items=${a}
              @value-changed=${a=>this._updateFilterSelection(e,a.detail)}
              .value=${t}
            ></alarmo-chip-set>
          </div>
        `;})}
    `:W``;}_updateFilterSelection(e,a){"boolean"==typeof a&&(a=a?this.filterConfig[e].items[0].value:[],1==Object.keys(this.filterConfig).length&&(this._menu.open=!1)),this.filterSelection=Object.assign(Object.assign({},this.filterSelection),{[e]:{value:a}});}_clearFilters(){Object.keys(this.filterConfig).forEach(e=>{this.filterConfig=Object.assign(Object.assign({},this.filterConfig),{[e]:Object.assign(Object.assign({},this.filterConfig[e]),{value:[]})});});}_applyFilterSelection(){Object.keys(this.filterConfig).forEach(e=>{this.filterConfig=Object.assign(Object.assign({},this.filterConfig),{[e]:Object.assign(Object.assign({},this.filterConfig[e]),this.filterSelection[e])});});}};Qn.styles=h`
    :host {
      width: 100%;
    }
    div.table {
      display: inline-flex;
      flex-direction: column;
      box-sizing: border-box;
      width: 100%;
    }
    div.table .header {
      font-weight: bold;
    }
    div.table-row {
      display: flex;
      width: 100%;
      min-height: 52px;
      border-top: 1px solid var(--divider-color);
      flex-direction: row;
      position: relative;
    }
    div.table-cell {
      align-self: center;
      overflow: hidden;
      text-overflow: ellipsis;
      flex-shrink: 0;
      box-sizing: border-box;
    }
    div.table-cell.text {
      padding: 8px 16px;
    }
    div.table-cell.grow {
      flex-grow: 1;
      flex-shrink: 1;
    }

    div.table-cell > ha-switch {
      width: 68px;
      height: 48px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    div.table-cell.center {
      display: flex;
      align-items: center;
      justify-content: center;
    }

    div.table-cell.right {
      display: flex;
      align-items: center;
      justify-content: flex-end;
    }

    div.table-cell > ha-icon-button {
      color: var(--secondary-text-color);
    }
    div.table-cell > ha-checkbox {
      display: flex;
      align-items: center;
    }
    div.table-cell > * {
      transition: color 0.2s ease-in-out;
    }
    div.table .header div.table-cell span {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      min-width: 0;
    }
    div.table-row.selectable {
      cursor: pointer;
    }
    div.table .header div.table-cell.sortable {
      display: flex;
      align-items: center;
      gap: 4px;
      cursor: pointer;
      user-select: none;
    }
    div.table .header div.table-cell.sortable.center {
      justify-content: center;
    }
    div.table .header div.table-cell.sortable:hover {
      color: var(--primary-text-color);
    }
    .sort-icon {
      flex: none;
      width: 24px;
      height: 24px;
      padding: 0;
      opacity: 0.25;
    }
    .sort-icon.active {
      opacity: 1;
      color: var(--primary-color);
    }
    div.table .header div.table-cell {
      color: var(--secondary-text-color);
    }
    div.table .header div.table-cell.sorted {
      color: var(--primary-text-color);
    }
    ha-input.search {
      flex: 1;
      max-width: 320px;
      margin: 0 4px;
    }
    .table-row::before {
      position: absolute;
      top: 0;
      right: 0;
      bottom: 0;
      left: 0;
      opacity: 0.12;
      pointer-events: none;
      content: '';
      border-radius: 4px;
    }
    div.table-row.selectable:hover::before {
      background-color: rgba(var(--rgb-primary-text-color), 0.5);
    }
    div.table-row.warning::before {
      background-color: var(--error-color);
      opacity: 0.06;
    }
    div.table-row.warning:hover::before {
      background-color: var(--error-color);
      opacity: 0.12;
    }
    div.table-row.warning span {
      color: var(--error-color);
    }

    ha-icon, ha-svg-icon {
      color: var(--state-icon-color);
      padding: 8px;
    }

    .secondary {
      color: var(--secondary-text-color);
      display: flex;
      padding-top: 4px;
    }

    a,
    a:visited {
      color: var(--primary-color);
    }

    span.disabled {
      color: var(--secondary-text-color);
    }
    span.secondary.disabled {
      color: var(--disabled-text-color);
    }
    ha-icon.disabled, ha-svg-icon.disabled {
      color: var(--state-unavailable-color);
    }

    div.table-filter {
      display: flex;
      width: 100%;
      min-height: 52px;
      border-top: 1px solid var(--divider-color);
      box-sizing: border-box;
      padding: 2px 8px;
      flex: 1;
      position: relative;
      flex-direction: row;
      align-items: center;
    }
    ha-dropdown .header {
      display: flex;
      padding: 8px 16px;
      font-weight: bold;
    }
    ha-dropdown ha-icon-button.close {
      position: absolute;
      top: 8px;
      right: 8px;
    }
    div.dropdown-item {
      display: flex;
      flex-direction: column;
      flex-shrink: 0;
      padding: 8px 16px;
      width: 100%;
      min-height: 52px;
      box-sizing: border-box;
    }
    div.dropdown-item .name {
      display: inline-flex;
    }
    div.dropdown-item alarmo-chips {
      display: flex;
      flex-direction: row;
    }
    div.dropdown-item.checkbox {
      flex-direction: row;
      align-items: center;
    }
  `,s([fe()],Qn.prototype,"hass",void 0),s([fe()],Qn.prototype,"columns",void 0),s([fe()],Qn.prototype,"data",void 0),s([ye()],Qn.prototype,"filterConfig",void 0),s([ye()],Qn.prototype,"filterSelection",void 0),s([fe({type:Boolean})],Qn.prototype,"selectable",void 0),s([fe()],Qn.prototype,"sortId",void 0),s([fe({attribute:!1})],Qn.prototype,"searchFields",void 0),s([ye()],Qn.prototype,"_sort",void 0),s([ye()],Qn.prototype,"_search",void 0),s([ye()],Qn.prototype,"_searchOpen",void 0),s([ke("ha-dropdown")],Qn.prototype,"_menu",void 0),Qn=s([ve("alarmo-table")],Qn);let Yn=class extends pe{async showDialog(e){this._params=e,await this.updateComplete;}async closeDialog(){this._params&&this._params.cancel(),this._params=void 0;}render(){return this._params?W`
      <ha-dialog
        open
        @closed=${this.closeDialog}
      >
        <ha-dialog-header slot="header">
          <ha-icon-button
            slot="navigationIcon"
            data-dialog="close"
            .label=${this.hass.localize("ui.common.close")}
            .path=${Ps}
          ></ha-icon-button>
          <div slot="title">${this._params.title}</div>
        </ha-dialog-header>
        <div class="wrapper">
          ${this._params.description}
        </div>
        <ha-dialog-footer slot="footer">
          <ha-button appearance="plain" slot="primaryAction" @click=${this.cancelClick} dialogAction="close">
            ${this.hass.localize("ui.common.cancel")}
          </ha-button>
          <ha-button appearance="plain" slot="secondaryAction" style="float: left" @click=${this.confirmClick} dialogAction="close">
            ${this.hass.localize("ui.common.ok")}
          </ha-button>
        </ha-dialog-footer>
      </ha-dialog>
    `:W``;}confirmClick(){this._params.confirm();}cancelClick(){this._params.cancel();}static get styles(){return h`
      ${Sn}
      div.wrapper {
        color: var(--primary-text-color);
      }
    `;}};s([fe({attribute:!1})],Yn.prototype,"hass",void 0),s([ye()],Yn.prototype,"_params",void 0),Yn=s([ve("confirm-delete-dialog")],Yn);var Xn=Object.freeze({__proto__:null,get ConfirmDeleteDialog(){return Yn;}});let Jn=class extends De(pe){constructor(){super(...arguments),this.areas={},this.sensors={},this.automations={},this.name="";}hassSubscribe(){return this._fetchData(),[this.hass.connection.subscribeMessage(()=>this._fetchData(),{type:"alarmo_plus_config_updated"})];}async _fetchData(){this.hass&&(this.areas=await Ne(this.hass),this.sensors=await Ae(this.hass),this.automations=await Te(this.hass));}async showDialog(e){await this._fetchData(),this._params=e,e.area_id&&(this.area_id=e.area_id,this.name=this.areas[this.area_id].name),await this.updateComplete;}async closeDialog(){this._params=void 0,this.area_id=void 0,this.name="";}render(){return this._params?W`
      <ha-dialog
        open
        @closed=${this.closeDialog}
      >
        <ha-dialog-header slot="header">
          <ha-icon-button
            slot="navigationIcon"
            data-dialog="close"
            .label=${this.hass.localize("ui.common.close")}
            .path=${Ps}
          ></ha-icon-button>
          <div slot="title">
            ${this.area_id?Ns("panels.general.dialogs.edit_area.title",this.hass.language,"{area}",this.areas[this.area_id].name):Ns("panels.general.dialogs.create_area.title",this.hass.language)}
          </div>
        </ha-dialog-header>
        <div class="wrapper">
          <ha-input
            label=${this.hass.localize("ui.common.name")}
            @input=${e=>this.name=e.target.value}
            value="${this.name}"
          ></ha-input>
          ${this.area_id?W`
                <span class="note">
                  ${Ns("panels.general.dialogs.edit_area.name_warning",this.hass.language)}
                </span>
              `:""}
          ${this.area_id?"":W`
          <alarmo-select
            .hass=${this.hass}
            .items=${Object.values(this.areas).map(e=>Object({value:e.area_id,name:e.name}))}
            value=${this.selectedArea}
            label="${Ns("panels.general.dialogs.create_area.fields.copy_from",this.hass.language)}"
            clearable=${!0}
            @value-changed=${e=>this.selectedArea=e.target.value}
          ></alarmo-select>
              `}
        </div>
        <ha-dialog-footer slot="footer">
          <ha-button appearance="plain" slot="primaryAction" @click=${this.saveClick}>
            ${this.hass.localize("ui.common.save")}
          </ha-button>
          ${this.area_id?W`
            <ha-button
              appearance="plain"
              slot="secondaryAction"
              @click=${this.deleteClick}
              variant="danger"
              ?disabled=${1==Object.keys(this.areas).length}
            >
              ${this.hass.localize("ui.common.delete")}
            </ha-button>
              `:""}
        </ha-dialog-footer>
      </ha-dialog>
    `:W``;}saveClick(e){const a=this.name.trim();if(!a.length)return;let t={name:a};this.area_id?t=Object.assign(Object.assign({},t),{area_id:this.area_id}):this.selectedArea&&(t=Object.assign(Object.assign({},t),{modes:Object.assign({},this.areas[this.selectedArea].modes)})),Le(this.hass,t).catch(a=>yn(a,e)).then(()=>{this.closeDialog();});}async deleteClick(e){if(!this.area_id)return;const a=Object.values(this.sensors).filter(e=>e.area==this.area_id).length,t=Object.values(this.automations).filter(e=>{var a;return null===(a=e.triggers)||void 0===a?void 0:a.map(e=>e.area).includes(this.area_id);}).length;let i=!1;var s,n;i=!a&&!t||(await new Promise(i=>{cn(e.target,"show-dialog",{dialogTag:"confirm-delete-dialog",dialogImport:()=>Promise.resolve().then(function(){return Xn;}),dialogParams:{title:Ns("panels.general.dialogs.remove_area.title",this.hass.language),description:Ns("panels.general.dialogs.remove_area.description",this.hass.language,"sensors",String(a),"automations",String(t)),cancel:()=>i(!1),confirm:()=>i(!0)}});})),i&&(s=this.hass,n=this.area_id,s.callApi("POST","alarmo_plus/area",{area_id:n,remove:!0})).catch(a=>yn(a,e)).then(()=>{this.closeDialog();});}static get styles(){return h`
      ${Sn}
      div.wrapper {
        color: var(--primary-text-color);
      }
      span.note {
        color: var(--secondary-text-color);
      }
      ha-input {
        display: block;
      }
      alarmo-select {
        margin-top: 10px;
      }
    `;}};s([fe({attribute:!1})],Jn.prototype,"hass",void 0),s([ye()],Jn.prototype,"_params",void 0),s([fe()],Jn.prototype,"areas",void 0),s([fe()],Jn.prototype,"sensors",void 0),s([fe()],Jn.prototype,"automations",void 0),s([fe()],Jn.prototype,"name",void 0),s([fe()],Jn.prototype,"area_id",void 0),s([fe()],Jn.prototype,"selectedArea",void 0),Jn=s([ve("create-area-dialog")],Jn);var er=Object.freeze({__proto__:null,get CreateAreaDialog(){return Jn;}});let ar=class extends De(pe){constructor(){super(...arguments),this.areas={},this.sensors={},this.automations={};}hassSubscribe(){return this._fetchData(),[this.hass.connection.subscribeMessage(()=>this._fetchData(),{type:"alarmo_plus_config_updated"})];}async _fetchData(){this.hass&&(this.areas=await Ne(this.hass),this.sensors=await Ae(this.hass),this.automations=await Te(this.hass));}render(){if(!this.hass)return W``;const e=Object.values(this.areas);e.sort($n);const a={actions:{width:"48px"},name:{title:this.hass.localize("ui.common.name"),width:"40%",grow:!0,text:!0,sortable:!0},remarks:{title:Ns("panels.general.cards.areas.table.remarks",this.hass.language),width:"60%",hide:this.narrow,text:!0}},t=Object.values(e).map(a=>{const t=Object.values(this.sensors).filter(e=>e.area==a.area_id).length,i=1==Object.values(e).length?Object.values(this.automations).filter(e=>{var t,i;return(null===(t=e.triggers)||void 0===t?void 0:t.map(e=>e.area).includes(a.area_id))||!(null===(i=e.triggers)||void 0===i?void 0:i.map(e=>e.area).length);}).length:Object.values(this.automations).filter(e=>{var t;return null===(t=e.triggers)||void 0===t?void 0:t.map(e=>e.area).includes(a.area_id);}).length,s=`<a href="${Cn("sensors",{filter:{area:a.area_id}})}">${Ns("panels.general.cards.areas.table.summary_sensors",this.hass.language,"number",t)}</a>`,n=`<a href="${Cn("actions",{filter:{area:a.area_id}})}">${Ns("panels.general.cards.areas.table.summary_automations",this.hass.language,"number",i)}</a>`;return{id:a.area_id,actions:W`
          <ha-icon-button @click=${e=>this.editClick(e,a.area_id)} .path=${"M20.71,7.04C21.1,6.65 21.1,6 20.71,5.63L18.37,3.29C18,2.9 17.35,2.9 16.96,3.29L15.12,5.12L18.87,8.87M3,17.25V21H6.75L17.81,9.93L14.06,6.18L3,17.25Z"}></ha-icon-button>
        `,name:hn(a.name),remarks:Kn(Ns("panels.general.cards.areas.table.summary",this.hass.language,"summary_sensors",s,"summary_automations",n))};});return W`
      <ha-card header="${Ns("panels.general.cards.areas.title",this.hass.language)}">
        <div class="card-content">
          ${Ns("panels.general.cards.areas.description",this.hass.language)}
        </div>

        <alarmo-table sortId="areas" .columns=${a} .data=${t}>
          ${Ns("panels.general.cards.areas.no_items",this.hass.language)}
        </alarmo-table>
        <div class="card-actions">
          <ha-button appearance="plain" @click=${this.addClick}>
            ${Ns("panels.general.cards.areas.actions.add",this.hass.language)}
          </ha-button>
        </div>
      </ha-card>
    `;}addClick(e){const a=e.target;cn(a,"show-dialog",{dialogTag:"create-area-dialog",dialogImport:()=>Promise.resolve().then(function(){return er;}),dialogParams:{}});}editClick(e,a){const t=e.target;cn(t,"show-dialog",{dialogTag:"create-area-dialog",dialogImport:()=>Promise.resolve().then(function(){return er;}),dialogParams:{area_id:a}});}};ar.styles=Sn,s([fe()],ar.prototype,"narrow",void 0),s([fe()],ar.prototype,"path",void 0),s([fe()],ar.prototype,"config",void 0),s([fe()],ar.prototype,"areas",void 0),s([fe()],ar.prototype,"sensors",void 0),s([fe()],ar.prototype,"automations",void 0),ar=s([ve("area-config-card")],ar);let tr=class extends pe{constructor(){super(...arguments),this.name="";}async showDialog(e){this._params=e;const a=await ze(this.hass);this.name=a.master.name||"",await this.updateComplete;}async closeDialog(){this._params=void 0;}render(){return this._params?W`
      <ha-dialog
        open
        @closed=${this.closeDialog}
      >
        <ha-dialog-header slot="header">
          <ha-icon-button
            slot="navigationIcon"
            data-dialog="close"
            .label=${this.hass.localize("ui.common.close")}
            .path=${Ps}
          ></ha-icon-button>
          <div slot="title">${Ns("panels.general.dialogs.edit_master.title",this.hass.language)}</div>
        </ha-dialog-header>
        <div class="wrapper">
          <ha-input
            label=${this.hass.localize("ui.common.name")}
            @input=${e=>this.name=e.target.value}
            value="${this.name}"
          ></ha-input>
          <span class="note">${Ns("panels.general.dialogs.edit_area.name_warning",this.hass.language)}</span>
        </div>
        <ha-dialog-footer slot="footer">
          <ha-button appearance="plain" slot="primaryAction" @click=${this.saveClick}>
            ${this.hass.localize("ui.common.save")}
          </ha-button>
          <ha-button appearance="plain" slot="secondaryAction" @click=${this.closeDialog}>
            ${this.hass.localize("ui.common.cancel")}
          </ha-button>
        </ha-dialog-footer>
      </ha-dialog>
    `:W``;}saveClick(){const e=this.name.trim();e.length&&Oe(this.hass,{master:{enabled:!0,name:e}}).catch().then(()=>{this.closeDialog();});}static get styles(){return h`
      div.wrapper {
        color: var(--primary-text-color);
      }
      span.note {
        color: var(--secondary-text-color);
      }
      ha-input {
        display: block;
      }
    `;}};s([fe({attribute:!1})],tr.prototype,"hass",void 0),s([ye()],tr.prototype,"_params",void 0),s([fe()],tr.prototype,"name",void 0),tr=s([ve("edit-master-dialog")],tr);var ir=Object.freeze({__proto__:null,get EditMasterDialog(){return tr;}});let sr=class extends De(pe){constructor(){super(...arguments),this.legacyAvailable=!1,this.haUsers=[],this.areas={},this.automations={};}hassSubscribe(){return this._fetchData(),[this.hass.connection.subscribeMessage(()=>this._fetchData(),{type:"alarmo_plus_config_updated"})];}async _fetchData(){if(this.hass){var e;this.legacyAvailable=(await(e=this.hass,e.callWS({type:"alarmo_plus/legacy_alarmo"}))).available;try{this.haUsers=await this.hass.callWS({type:"config/auth/list"});}catch(e){this.haUsers=[];}this.config=await ze(this.hass),this.areas=await Ne(this.hass),this.automations=await Te(this.hass),this.data=gn(this.config,["trigger_time","disarm_after_trigger","ignore_blocking_sensors_after_trigger","mqtt","master"]);}}renderImportCard(){if(!this.legacyAvailable)return"";const e=e=>Ns(`panels.general.cards.import_alarmo.${e}`,this.hass.language);return W`
      <ha-card header="${e("title")}">
        <div class="card-content">${e("description")}</div>
        <div class="card-actions">
          <ha-button appearance="filled" @click=${this.importClick}>${e("action")}</ha-button>
        </div>
      </ha-card>
    `;}renderAccessCard(){var e;const a=this.haUsers.filter(e=>!e.system_generated&&!e.group_ids.includes("system-admin"));if(!a.length)return"";const t=e=>Ns(`panels.general.cards.panel_access.${e}`,this.hass.language),i=(null===(e=this.config)||void 0===e?void 0:e.panel_users)||[];return W`
      <ha-card header="${t("title")}">
        <div class="card-content">${t("description")}</div>
        ${a.map(e=>W`
            <alarmo-settings-row .narrow=${this.narrow}>
              <span slot="heading">${e.name}</span>
              <ha-switch
                ?checked=${i.includes(e.id)}
                @change=${a=>this.toggleAccess(e.id,a.target.checked)}
              ></ha-switch>
            </alarmo-settings-row>
          `)}
      </ha-card>
    `;}toggleAccess(e,a){var t;const i=((null===(t=this.config)||void 0===t?void 0:t.panel_users)||[]).filter(a=>a!=e),s=a?[...i,e]:i;this.config=Object.assign(Object.assign({},this.config),{panel_users:s}),Oe(this.hass,{panel_users:s}).catch(e=>yn(e,this.shadowRoot.querySelector("ha-card")));}async importClick(e){var a,t;const i=e=>Ns(`panels.general.cards.import_alarmo.${e}`,this.hass.language);var s;if(confirm(i("confirm")))try{const e=await(s=this.hass,s.callApi("POST","alarmo_plus/import_alarmo",{remove_old:!0}));if(!e.success)return void alert(e.error||i("failed"));alert(Ns("panels.general.cards.import_alarmo.done",this.hass.language,"{areas}",null!==(a=e.areas)&&void 0!==a?a:0,"{sensors}",null!==(t=e.sensors)&&void 0!==t?t:0));}catch(a){yn(a,e);}}firstUpdated(){(async()=>{await we();})();}render(){var e,a,t,i,s,n,r,o,d;return this.hass&&this.config&&this.data?"mqtt_configuration"==this.path.subpage?W`
        <mqtt-config-card .hass=${this.hass} .narrow=${this.narrow}></mqtt-config-card>
      `:this.path.params.edit_area?W`
        <area-editor-card
          .hass=${this.hass}
          .narrow=${this.narrow}
          item=${this.path.params.edit_area}
        ></area-editor-card>
      `:W`
        ${this.renderImportCard()} ${this.renderAccessCard()}
        <ha-card header="${Ns("panels.general.title",this.hass.language)}">
          <div class="card-content">
            ${Ns("panels.general.cards.general.description",this.hass.language)}
          </div>

          <alarmo-settings-row .narrow=${this.narrow}>
            <span slot="heading">
              ${Ns("panels.general.cards.general.fields.disarm_after_trigger.heading",this.hass.language)}
            </span>
            <span slot="description">
              ${Ns("panels.general.cards.general.fields.disarm_after_trigger.description",this.hass.language)}
            </span>
            <ha-switch
              ?checked=${this.data.disarm_after_trigger}
              @change=${e=>{this.saveData({disarm_after_trigger:e.target.checked});}}
            ></ha-switch>
          </alarmo-settings-row>

          ${!1===(null===(e=this.data)||void 0===e?void 0:e.disarm_after_trigger)?W`
          <alarmo-settings-row .narrow=${this.narrow} nested>
            <span slot="heading">
              ${Ns("panels.general.cards.general.fields.ignore_blocking_sensors_after_trigger.heading",this.hass.language)}
            </span>
            <span slot="description">
              ${Ns("panels.general.cards.general.fields.ignore_blocking_sensors_after_trigger.description",this.hass.language)}
            </span>
            <ha-switch
              ?checked=${this.data.ignore_blocking_sensors_after_trigger}
              @change=${e=>{this.saveData({ignore_blocking_sensors_after_trigger:e.target.checked});}}
            ></ha-switch>
          </alarmo-settings-row>
          `:""}

          <alarmo-settings-row .narrow=${this.narrow}>
            <span slot="heading">
              ${Ns("panels.general.cards.general.fields.enable_mqtt.heading",this.hass.language)}
            </span>
            <span slot="description">
              ${Ns("panels.general.cards.general.fields.enable_mqtt.description",this.hass.language)}
            </span>
            <ha-switch
              ?checked=${null===(t=null===(a=this.data)||void 0===a?void 0:a.mqtt)||void 0===t?void 0:t.enabled}
              @change=${e=>{this.saveData({mqtt:Object.assign(Object.assign({},this.data.mqtt),{enabled:e.target.checked})});}}
            ></ha-switch>
          </alarmo-settings-row>

          ${(null===(s=null===(i=this.data)||void 0===i?void 0:i.mqtt)||void 0===s?void 0:s.enabled)?W`
                <div style="padding: 0px 0px 16px 16px; margin-top: -8px">
                  <ha-button
                    appearance="filled"
                    @click=${()=>zn(0,Cn("general","mqtt_configuration"),!0)}
                  >
                    ${Ns("panels.general.cards.general.actions.setup_mqtt",this.hass.language)}
                    <ha-icon slot="end" icon="mdi:open-in-new"></ha-icon>
                  </ha-button>
                </div>
              `:""}
          ${Object.keys(this.areas).length>=2?W`
                <alarmo-settings-row .narrow=${this.narrow}>
                  <span slot="heading">
                    ${Ns("panels.general.cards.general.fields.enable_master.heading",this.hass.language)}
                  </span>
                  <span slot="description">
                    ${Ns("panels.general.cards.general.fields.enable_master.description",this.hass.language)}
                  </span>
                  <ha-switch
                    ?checked=${(null===(r=null===(n=this.data)||void 0===n?void 0:n.master)||void 0===r?void 0:r.enabled)&&Object.keys(this.areas).length>=2}
                    ?disabled=${Object.keys(this.areas).length<2}
                    @change=${this.toggleEnableMaster}
                  ></ha-switch>
                </alarmo-settings-row>
              `:""}
          ${(null===(d=null===(o=this.data)||void 0===o?void 0:o.master)||void 0===d?void 0:d.enabled)&&Object.keys(this.areas).length>=2?W`
                <div style="padding: 0px 0px 16px 16px; margin-top: -8px">
                  <ha-button
                    appearance="filled"
                    @click=${this.setupMasterClick}
                  >
                    ${Ns("panels.general.cards.general.actions.setup_master",this.hass.language)}
                    <ha-icon slot="end" icon="mdi:open-in-new"></ha-icon>
                  </ha-button>
                </div>
              `:""}
        </ha-card>

        <alarm-mode-card .hass=${this.hass} .narrow=${this.narrow}></alarm-mode-card>

        <area-config-card .hass=${this.hass} .narrow=${this.narrow}></area-config-card>
      `:W``;}setupMasterClick(e){const a=e.target;cn(a,"show-dialog",{dialogTag:"edit-master-dialog",dialogImport:()=>Promise.resolve().then(function(){return ir;}),dialogParams:{}});}async toggleEnableMaster(e){const a=e.target;let t=a.checked;if(!t){const i=Object.values(this.automations).filter(e=>e.triggers.some(e=>!e.area));if(i.length){(await new Promise(e=>{cn(a,"show-dialog",{dialogTag:"confirm-delete-dialog",dialogImport:()=>Promise.resolve().then(function(){return Xn;}),dialogParams:{title:Ns("panels.general.dialogs.disable_master.title",this.hass.language),description:Ns("panels.general.dialogs.disable_master.description",this.hass.language,"automations",String(i.length)),cancel:()=>e(!1),confirm:()=>e(!0)}});}))?!t&&i.length&&i.forEach(a=>{Me(this.hass,a.automation_id).catch(a=>yn(a,e));}):(t=!0,a.checked=!0);}}this.saveData({master:Object.assign(Object.assign({},this.data.master),{enabled:t})});}saveData(e){this.hass&&this.data&&(this.data=Object.assign(Object.assign({},this.data),e),Oe(this.hass,this.data).catch(e=>yn(e,this.shadowRoot.querySelector("ha-card"))).then());}};sr.styles=Sn,s([fe()],sr.prototype,"narrow",void 0),s([fe()],sr.prototype,"path",void 0),s([fe()],sr.prototype,"data",void 0),s([fe()],sr.prototype,"legacyAvailable",void 0),s([fe()],sr.prototype,"haUsers",void 0),s([fe()],sr.prototype,"config",void 0),s([fe()],sr.prototype,"areas",void 0),s([fe()],sr.prototype,"automations",void 0),sr=s([ve("alarm-view-general")],sr);const nr=(e,a)=>{const t=function(e){const a="string"==typeof e?e:e.entity_id;return String(a.split(".").shift());}(e.entity_id);if("binary_sensor"==t){if(a)return!0;const t=e.attributes.device_class;return!!t&&!!["carbon_monoxide","door","garage_door","gas","heat","lock","moisture","motion","moving","occupancy","opening","presence","safety","smoke","sound","tamper","vibration","window"].includes(t);}return!1;},rr=e=>{switch(e.attributes.device_class){case"door":case"garage_door":case"lock":case"opening":return sn.Door;case"window":return sn.Window;case"carbon_monoxide":case"gas":case"heat":case"moisture":case"smoke":case"safety":return sn.Environmental;case"motion":case"moving":case"occupancy":case"presence":return sn.Motion;case"sound":case"vibration":case"glass_break":case"tamper":return sn.Tamper;default:return;}},or=e=>{const a=a=>a.filter(a=>e.includes(a));return{[sn.Door]:{modes:a([dn.ArmedAway,dn.ArmedHome,dn.ArmedNight,dn.ArmedVacation]),always_on:!1,allow_open:!1,arm_on_close:!1,use_entry_delay:!0,use_exit_delay:!0},[sn.Window]:{modes:a([dn.ArmedAway,dn.ArmedHome,dn.ArmedNight,dn.ArmedVacation]),always_on:!1,allow_open:!1,arm_on_close:!1,use_entry_delay:!1,use_exit_delay:!1},[sn.Motion]:{modes:a([dn.ArmedAway,dn.ArmedVacation]),always_on:!1,allow_open:!0,arm_on_close:!1,use_entry_delay:!0,use_exit_delay:!0},[sn.Tamper]:{modes:a([dn.ArmedAway,dn.ArmedHome,dn.ArmedNight,dn.ArmedVacation,dn.ArmedCustom]),always_on:!1,allow_open:!1,arm_on_close:!1,use_entry_delay:!1,use_exit_delay:!1},[sn.Environmental]:{modes:a([dn.ArmedAway,dn.ArmedHome,dn.ArmedNight,dn.ArmedVacation,dn.ArmedCustom]),always_on:!0,allow_open:!1,arm_on_close:!1,use_entry_delay:!1,use_exit_delay:!1}};};const dr=(e,a,t=!1)=>{const i=Object.values(e.states).filter(e=>nr(e,t)).filter(e=>!a.includes(e.entity_id)).map(e=>Object({id:e.entity_id,name:mn(e),icon:lr(e)}));return i.sort($n),i;},lr=(e,a)=>{const t="off"===a;switch(null==e?void 0:e.attributes.device_class){case"battery":return t?Hs:"M16,20H8V6H16M16.67,4H15V2H9V4H7.33A1.33,1.33 0 0,0 6,5.33V20.67C6,21.4 6.6,22 7.33,22H16.67A1.33,1.33 0 0,0 18,20.67V5.33C18,4.6 17.4,4 16.67,4Z";case"battery_charging":return t?Hs:"M16.67,4H15V2H9V4H7.33A1.33,1.33 0 0,0 6,5.33V20.66C6,21.4 6.6,22 7.33,22H16.66C17.4,22 18,21.4 18,20.67V5.33C18,4.6 17.4,4 16.67,4M11,20V14.5H9L13,7V12.5H15";case"cold":return t?Qs:"M20.79,13.95L18.46,14.57L16.46,13.44V10.56L18.46,9.43L20.79,10.05L21.31,8.12L19.54,7.65L20,5.88L18.07,5.36L17.45,7.69L15.45,8.82L13,7.38V5.12L14.71,3.41L13.29,2L12,3.29L10.71,2L9.29,3.41L11,5.12V7.38L8.5,8.82L6.5,7.69L5.92,5.36L4,5.88L4.47,7.65L2.7,8.12L3.22,10.05L5.55,9.43L7.55,10.56V13.45L5.55,14.58L3.22,13.96L2.7,15.89L4.47,16.36L4,18.12L5.93,18.64L6.55,16.31L8.55,15.18L11,16.62V18.88L9.29,20.59L10.71,22L12,20.71L13.29,22L14.7,20.59L13,18.88V16.62L15.5,15.17L17.5,16.3L18.12,18.63L20,18.12L19.53,16.35L21.3,15.88L20.79,13.95M9.5,10.56L12,9.11L14.5,10.56V13.44L12,14.89L9.5,13.44V10.56Z";case"connectivity":return t?"M13,19H14A1,1 0 0,1 15,20H15.73L13,17.27V19M22,20V21.18L20.82,20H22M21,22.72L19.73,24L17.73,22H15A1,1 0 0,1 14,23H10A1,1 0 0,1 9,22H2V20H9A1,1 0 0,1 10,19H11V17H4A1,1 0 0,1 3,16V12A1,1 0 0,1 4,11H6.73L4.73,9H4A1,1 0 0,1 3,8V7.27L1,5.27L2.28,4L21,22.72M4,3H20A1,1 0 0,1 21,4V8A1,1 0 0,1 20,9H9.82L7,6.18V5H5.82L3.84,3C3.89,3 3.94,3 4,3M20,11A1,1 0 0,1 21,12V16A1,1 0 0,1 20,17H17.82L11.82,11H20M9,7H10V5H9V7M9,15H10V14.27L9,13.27V15M5,13V15H7V13H5Z":"M13,19H14A1,1 0 0,1 15,20H22V22H15A1,1 0 0,1 14,23H10A1,1 0 0,1 9,22H2V20H9A1,1 0 0,1 10,19H11V17H4A1,1 0 0,1 3,16V12A1,1 0 0,1 4,11H20A1,1 0 0,1 21,12V16A1,1 0 0,1 20,17H13V19M4,3H20A1,1 0 0,1 21,4V8A1,1 0 0,1 20,9H4A1,1 0 0,1 3,8V4A1,1 0 0,1 4,3M9,7H10V5H9V7M9,15H10V13H9V15M5,5V7H7V5H5M5,13V15H7V13H5Z";case"door":return t?Vs:Rs;case"garage_door":return t?"M19,20H17V11H7V20H5V9L12,5L19,9V20M8,12H16V14H8V12M8,15H16V17H8V15M16,18V20H8V18H16Z":"M19,20H17V11H7V20H5V9L12,5L19,9V20M8,12H16V14H8V12Z";case"power":case"plug":return t?Ws:Zs;case"gas":case"problem":case"safety":case"tamper":return t?qs:Ls;case"smoke":return t?qs:"M17 19V22H15V19C15 17.9 14.1 17 13 17H10C7.2 17 5 14.8 5 12C5 10.8 5.4 9.8 6.1 8.9C3.8 8.5 2 6.4 2 4C2 3.3 2.2 2.6 2.4 2H4.8C4.3 2.5 4 3.2 4 4C4 5.7 5.3 7 7 7H10V9C8.3 9 7 10.3 7 12S8.3 15 10 15H13C15.2 15 17 16.8 17 19M17.9 8.9C20.2 8.5 22 6.4 22 4C22 3.3 21.8 2.6 21.6 2H19.2C19.7 2.5 20 3.2 20 4C20 5.7 18.7 7 17 7H15.8C15.9 7.3 16 7.6 16 8C16 9.7 14.7 11 13 11V13C15.8 13 18 15.2 18 18V22H20V18C20 15.3 18.5 13 16.2 11.8C17.1 11.1 17.7 10.1 17.9 8.9Z";case"heat":return t?Qs:Is;case"light":return t?"M12,18A6,6 0 0,1 6,12A6,6 0 0,1 12,6A6,6 0 0,1 18,12A6,6 0 0,1 12,18M20,15.31L23.31,12L20,8.69V4H15.31L12,0.69L8.69,4H4V8.69L0.69,12L4,15.31V20H8.69L12,23.31L15.31,20H20V15.31Z":"M12,8A4,4 0 0,0 8,12A4,4 0 0,0 12,16A4,4 0 0,0 16,12A4,4 0 0,0 12,8M12,18A6,6 0 0,1 6,12A6,6 0 0,1 12,6A6,6 0 0,1 18,12A6,6 0 0,1 12,18M20,8.69V4H15.31L12,0.69L8.69,4H4V8.69L0.69,12L4,15.31V20H8.69L12,23.31L15.31,20H20V15.31L23.31,12L20,8.69Z";case"lock":return t?Fs:Ks;case"moisture":return t?"M20.84 22.73L16.29 18.18C15.2 19.3 13.69 20 12 20C8.69 20 6 17.31 6 14C6 12.67 6.67 11.03 7.55 9.44L1.11 3L2.39 1.73L22.11 21.46L20.84 22.73M18 14C18 10 12 3.25 12 3.25S10.84 4.55 9.55 6.35L17.95 14.75C18 14.5 18 14.25 18 14Z":"M12,20A6,6 0 0,1 6,14C6,10 12,3.25 12,3.25C12,3.25 18,10 18,14A6,6 0 0,1 12,20Z";case"motion":return t?"M14.12,10H19V8.2H15.38L13.38,4.87C13.08,4.37 12.54,4.03 11.92,4.03C11.74,4.03 11.58,4.06 11.42,4.11L6,5.8V11H7.8V7.33L9.91,6.67L6,22H7.8L10.67,13.89L13,17V22H14.8V15.59L12.31,11.05L13.04,8.18M14,3.8C15,3.8 15.8,3 15.8,2C15.8,1 15,0.2 14,0.2C13,0.2 12.2,1 12.2,2C12.2,3 13,3.8 14,3.8Z":"M13.5,5.5C14.59,5.5 15.5,4.58 15.5,3.5C15.5,2.38 14.59,1.5 13.5,1.5C12.39,1.5 11.5,2.38 11.5,3.5C11.5,4.58 12.39,5.5 13.5,5.5M9.89,19.38L10.89,15L13,17V23H15V15.5L12.89,13.5L13.5,10.5C14.79,12 16.79,13 19,13V11C17.09,11 15.5,10 14.69,8.58L13.69,7C13.29,6.38 12.69,6 12,6C11.69,6 11.5,6.08 11.19,6.08L6,8.28V13H8V9.58L9.79,8.88L8.19,17L3.29,16L2.89,18L9.89,19.38Z";case"occupancy":case"presence":return t?Gs:Us;case"opening":return t?"M3,3V21H21V3":"M3,3H21V21H3V3M5,5V19H19V5H5Z";case"running":return t?"M18,18H6V6H18V18Z":"M8,5.14V19.14L19,12.14L8,5.14Z";case"sound":return t?"M4.27 3L3 4.27L12 13.27V13.55C11.41 13.21 10.73 13 10 13C7.79 13 6 14.79 6 17S7.79 21 10 21 14 19.21 14 17V15.27L19.73 21L21 19.73L4.27 3M14 7H18V3H12V8.18L14 10.18Z":"M12 3V13.55C11.41 13.21 10.73 13 10 13C7.79 13 6 14.79 6 17S7.79 21 10 21 14 19.21 14 17V7H18V3H12Z";case"update":return t?"M5.12,5H18.87L17.93,4H5.93L5.12,5M20.54,5.23C20.83,5.57 21,6 21,6.5V19A2,2 0 0,1 19,21H5A2,2 0 0,1 3,19V6.5C3,6 3.17,5.57 3.46,5.23L4.84,3.55C5.12,3.21 5.53,3 6,3H18C18.47,3 18.88,3.21 19.15,3.55L20.54,5.23M6,18H12V15H6V18Z":"M20.54,5.23C20.83,5.57 21,6 21,6.5V19A2,2 0 0,1 19,21H5A2,2 0 0,1 3,19V6.5C3,6 3.17,5.57 3.46,5.23L4.84,3.55C5.12,3.21 5.53,3 6,3H18C18.47,3 18.88,3.21 19.15,3.55L20.54,5.23M5.12,5H18.87L17.93,4H5.93L5.12,5M12,9.5L6.5,15H10V17H14V15H17.5L12,9.5Z";case"vibration":return t?Bs:Ys;case"window":return t?Xs:Js;default:return t?"M12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z":"M10,17L5,12L6.41,10.58L10,14.17L17.59,6.58L19,8M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z";}};let cr=class extends pe{async showDialog(e){this._params=e,await this.updateComplete;}async closeDialog(){this._params=void 0;}render(){return this._params?W`
      <ha-dialog
        open
        @closed=${this.closeDialog}
      >
        <ha-dialog-header slot="header">
          <ha-icon-button
            slot="navigationIcon"
            data-dialog="close"
            .label=${this.hass.localize("ui.common.close")}
            .path=${Ps}
          ></ha-icon-button>
          <div slot="title">${this.hass.localize("state_badge.default.error")}</div>
        </ha-dialog-header>
        <div class="wrapper">
          ${this._params.error||""}
        </div>
        <ha-dialog-footer slot="footer">
          <ha-button appearance="plain" slot="primaryAction" style="float: left" @click=${this.closeDialog} dialogAction="close">
            ${this.hass.localize("ui.common.ok")}
          </ha-button>
        </ha-dialog-footer>
      </ha-dialog>
    `:W``;}static get styles(){return h`
      div.wrapper {
        color: var(--primary-text-color);
      }
    `;}};s([fe({attribute:!1})],cr.prototype,"hass",void 0),s([ye()],cr.prototype,"_params",void 0),cr=s([ve("error-dialog")],cr);var hr=Object.freeze({__proto__:null,get ErrorDialog(){return cr;}});let mr=class extends De(pe){constructor(){super(...arguments),this.sensorGroups={},this.sensors={};}hassSubscribe(){return this._fetchData(),[this.hass.connection.subscribeMessage(()=>this._fetchData(),{type:"alarmo_plus_config_updated"})];}async _fetchData(){this.hass&&(this.sensorGroups=await Se(this.hass),this.sensors=await Ae(this.hass));}async showDialog(e){await this._fetchData(),this._params=e,e.group_id&&Object.keys(this.sensorGroups).includes(e.group_id)?this.data=Object.assign({},this.sensorGroups[e.group_id]):this.data={name:"",entities:[],timeout:600,event_count:2},await this.updateComplete;}async closeDialog(){this._params=void 0;}render(){return this._params?W`
      <ha-dialog
        open
        @closed=${this.closeDialog}
      >
        <ha-dialog-header slot="header">
          <ha-icon-button
            slot="navigationIcon"
            data-dialog="close"
            .label=${this.hass.localize("ui.common.close")}
            .path=${Ps}
          ></ha-icon-button>
          <div slot="title">
            ${this.data.group_id?Ns("panels.sensors.dialogs.edit_group.title",this.hass.language,"{name}",this.sensorGroups[this.data.group_id].name):Ns("panels.sensors.dialogs.create_group.title",this.hass.language)}
          </div>
        </ha-dialog-header>
        <div class="wrapper">
          <alarmo-settings-row dialog>
            <span slot="heading">
              ${Ns("panels.sensors.dialogs.create_group.fields.name.heading",this.hass.language)}
            </span>
            <span slot="description">
              ${Ns("panels.sensors.dialogs.create_group.fields.name.description",this.hass.language)}
            </span>
            <ha-input
              label=${this.hass.localize("ui.common.name")}
              @input=${e=>this.data=Object.assign(Object.assign({},this.data),{name:String(e.target.value).trim()})}
              value="${this.data.name}"
            ></ha-input>
          </alarmo-settings-row>

          <alarmo-settings-row large dialog>
            <span slot="heading">
              ${Ns("panels.sensors.dialogs.create_group.fields.sensors.heading",this.hass.language)}
            </span>
            <span slot="description">
              ${Ns("panels.sensors.dialogs.create_group.fields.sensors.description",this.hass.language)}
            </span>
            <div>
              ${this.renderSensorOptions()}
            </div>
          </alarmo-settings-row>

          <alarmo-settings-row dialog>
            <span slot="heading">
              ${Ns("panels.sensors.dialogs.create_group.fields.timeout.heading",this.hass.language)}
            </span>
            <span slot="description">
              ${Ns("panels.sensors.dialogs.create_group.fields.timeout.description",this.hass.language)}
            </span>
            <alarmo-duration-picker
              .hass=${this.hass}
              min="10"
              max="900"
              .value=${this.data.timeout}
              ?required=${!0}
              @value-changed=${e=>this.data=Object.assign(Object.assign({},this.data),{timeout:e.detail.value})}
            ></alarmo-duration-picker>
          </alarmo-settings-row>

          ${this.data.entities.length>2?W`
          <alarmo-settings-row dialog>
            <span slot="heading">
              ${Ns("panels.sensors.dialogs.create_group.fields.event_count.heading",this.hass.language)}
            </span>
            <span slot="description">
              ${Ns("panels.sensors.dialogs.create_group.fields.event_count.description",this.hass.language)}
            </span>
            <alarmo-select
              .hass=${this.hass}
              .items=${this.renderSensorCountOptions()}
              ?disabled=${this.data.entities.length<=2}
              @value-changed=${e=>{this.data=Object.assign(Object.assign({},this.data),{event_count:Number(e.detail.value)});}}
              .value=${String(this.data.event_count>this.data.entities.length?this.data.entities.length:this.data.event_count)}
            ></alarmo-select>
          </alarmo-settings-row>
          `:""}
        </div>
        <ha-dialog-footer slot="footer">
          <ha-button appearance="plain" slot="secondaryAction" @click=${this.saveClick}>
            ${this.hass.localize("ui.common.save")}
          </ha-button>
          ${this.data.group_id?W`
                <ha-button appearance="plain" slot="secondaryAction" @click=${this.deleteClick} variant="danger">
                  ${this.hass.localize("ui.common.delete")}
                </ha-button>
              `:""}
        </ha-dialog-footer>
      </ha-dialog>
    `:W``;}renderSensorOptions(){const e=Object.keys(this.sensors).map(e=>{const a=this.hass.states[e],t=Object.entries(sn).find(([,a])=>a==this.sensors[e].type)[0];return{value:e,name:hn(mn(a)),icon:nn[t]};});return e.sort($n),e.length?W`
      <alarmo-chip-set
        .hass=${this.hass}
        .items=${e}
        .value=${this.data.entities}
        toggleable
        @value-changed=${e=>this.data=Object.assign(Object.assign({},this.data),{entities:e.detail})}
      ></alarmo-chip-set>
    `:Ns("panels.sensors.cards.sensors.no_items",this.hass.language);}renderSensorCountOptions(){let e=[];for(let a=2;a<=this.data.entities.length;a++)e=[...e,{name:`${a}`,value:`${a}`}];return e;}saveClick(e){var a,t;this.data.name.length&&(this.data.group_id&&this.data.name==this.sensorGroups[this.data.group_id].name||!Object.values(this.sensorGroups).find(e=>e.name.toLowerCase()==this.data.name.toLowerCase()))?this.data.entities.length<2?fn(e,Ns("panels.sensors.dialogs.create_group.errors.insufficient_sensors",this.hass.language)):(this.data.event_count>this.data.entities.length&&(this.data=Object.assign(Object.assign({},this.data),{event_count:this.data.entities.length})),(a=this.hass,t=this.data,a.callApi("POST","alarmo_plus/sensor_groups",t)).catch(a=>yn(a,e)).then(()=>{this.closeDialog();})):fn(e,Ns("panels.sensors.dialogs.create_group.errors.invalid_name",this.hass.language));}deleteClick(e){var a,t;this.data.group_id&&(a=this.hass,t=this.data.group_id,a.callApi("POST","alarmo_plus/sensor_groups",{group_id:t,remove:!0})).catch(a=>yn(a,e)).then(()=>{this.closeDialog();});}static get styles(){return h`
      ${On}
      div.wrapper {
        color: var(--primary-text-color);
      }
    `;}};s([fe({attribute:!1})],mr.prototype,"hass",void 0),s([ye()],mr.prototype,"_params",void 0),s([fe()],mr.prototype,"sensorGroups",void 0),s([fe()],mr.prototype,"sensors",void 0),s([fe()],mr.prototype,"data",void 0),mr=s([ve("create-sensor-group-dialog")],mr);var ur=Object.freeze({__proto__:null,get CreateSensorGroupDialog(){return mr;}});let pr=class extends De(pe){constructor(){super(...arguments),this.sensorGroups={},this.sensors={};}hassSubscribe(){return this._fetchData(),[this.hass.connection.subscribeMessage(()=>this._fetchData(),{type:"alarmo_plus_config_updated"})];}async _fetchData(){this.hass&&(this.sensorGroups=await Se(this.hass),this.sensors=await Ae(this.hass));}async showDialog(e){await this._fetchData(),this._params=e,await this.updateComplete;}async closeDialog(){this._params=void 0;}render(){return this._params?W`
      <ha-dialog
        open
        @closed=${this.closeDialog}
      >
        <ha-dialog-header slot="header">
          <ha-icon-button
            slot="navigationIcon"
            data-dialog="close"
            .label=${this.hass.localize("ui.common.close")}
            .path=${Ps}
          ></ha-icon-button>
          <div slot="title">${Ns("panels.sensors.dialogs.manage_groups.title",this.hass.language)}</div>
        </ha-dialog-header>
        <div class="wrapper">
          <div class="description">
            ${Ns("panels.sensors.dialogs.manage_groups.description",this.hass.language)}
          </div>
          <div class="container">
            ${Object.keys(this.sensorGroups).length?Object.values(this.sensorGroups).map(e=>this.renderGroup(e)):Ns("panels.sensors.dialogs.manage_groups.no_items",this.hass.language)}
          </div>
        </div>
        <ha-button appearance="plain" @click=${this.createGroupClick}>
          <ha-icon icon="hass:plus"></ha-icon>
          ${Ns("panels.sensors.dialogs.manage_groups.actions.new_group",this.hass.language)}
        </ha-button>
      </ha-dialog>
    `:W``;}renderGroup(e){return W`
    <ha-card
      outlined
      @click=${a=>this.editGroupClick(a,e.group_id)}
    >
      <ha-icon icon="hass:folder-outline"></ha-icon>
      <div>
        <span class="name">${e.name}</span>
        <span class="description">${Ns("panels.general.cards.areas.table.summary_sensors",this.hass.language,"{number}",String(e.entities.length))}
      </div>
      <ha-icon-button .path=${Ds}>
      </ha-icon-button>
    </ha-card>
    `;}createGroupClick(e){const a=e.target;cn(a,"show-dialog",{dialogTag:"create-sensor-group-dialog",dialogImport:()=>Promise.resolve().then(function(){return ur;}),dialogParams:{}});}editGroupClick(e,a){const t=e.target;cn(t,"show-dialog",{dialogTag:"create-sensor-group-dialog",dialogImport:()=>Promise.resolve().then(function(){return ur;}),dialogParams:{group_id:a}});}static get styles(){return h`
      ${On}

      div.wrapper {
        color: var(--primary-text-color);
      }
      div.container {
        display: flex;
        flex-wrap: wrap;
      }
      ha-card {
        width: 100%;
        text-align: center;
        margin: 4px;
        box-sizing: border-box;
        padding: 8px;
        color: var(--primary-text-color);
        font-size: 16px;
        cursor: pointer;
        display: flex;
        flex-direction: row;
      }
      ha-card:hover {
        background: rgba(var(--rgb-secondary-text-color), 0.1);
      }
      ha-card ha-icon {
        --mdc-icon-size: 24px;
        display: flex;
        flex: 0 0 40px;
        margin: 0px 10px;
        align-items: center;
        color: var(--state-icon-color);
      }
      ha-card ha-icon-button {
        --mdc-icon-size: 24px;
        display: flex;
        flex: 0 0 40px;
        margin: 0px 10px;
        align-items: center;
      }
      ha-card div {
        display: flex;
        flex-wrap: wrap;
        flex: 1;
      }
      ha-card span {
        display: flex;
        flex: 0 0 100%;
      }
      ha-card span.description {
        color: var(--secondary-text-color);
      }
      ha-button ha-icon {
        padding-right: 11px;
      }
    `;}};s([fe({attribute:!1})],pr.prototype,"hass",void 0),s([ye()],pr.prototype,"_params",void 0),s([fe()],pr.prototype,"sensorGroups",void 0),s([fe()],pr.prototype,"sensors",void 0),pr=s([ve("manage-sensor-groups-dialog")],pr);var gr=Object.freeze({__proto__:null,get ManageSensorGroupsDialog(){return pr;}});let vr=class extends De(pe){constructor(){super(...arguments),this.showBypassModes=!1,this.sensorsList=[],this.entityIdUnlocked=!1;}hassSubscribe(){return this._fetchData(),[this.hass.connection.subscribeMessage(()=>this._fetchData(),{type:"alarmo_plus_config_updated"})];}async _fetchData(){var e;if(!this.hass)return;const a=await Ne(this.hass);this.areas=a;const t=await Se(this.hass);this.sensorGroups=t;const i=await Ae(this.hass);this.data=Object.keys(i).includes(this.item)?i[this.item]:void 0,this.data&&!(null===(e=this.data)||void 0===e?void 0:e.area)&&1==Object.keys(a).length&&(this.data=Object.assign(Object.assign({},this.data),{area:Object.keys(this.areas)[0]}));let s=dr(this.hass,Object.keys(i),!0);this.sensorsList=s.map(e=>Object(Object.assign(Object.assign({},e),{description:e.id,value:e.id}))),this.hass.states[this.item]||(this.entityIdUnlocked=!0);}render(){if(!this.data)return W``;let e=[...this.sensorsList];return e.find(e=>e.value==this.data.entity_id)||(e=[{value:this.data.entity_id,description:this.data.entity_id,name:mn(this.hass.states[this.item]),icon:lr(this.hass.states[this.item])},...e]),this.hass.states[this.data.entity_id],W`
      <ha-card>
        <div class="card-header">
          <div class="name">${Ns("panels.sensors.cards.editor.title",this.hass.language)}</div>
          <ha-icon-button .path=${Ps} @click=${this.cancelClick}></ha-icon-button>
        </div>
        <div class="card-content">
          ${Ns("panels.sensors.cards.editor.description",this.hass.language,"{entity}",mn(this.hass.states[this.item]))}
        </div>

        <alarmo-settings-row .narrow=${this.narrow} .large=${!0}>
          <span slot="heading">
            ${Ns("panels.sensors.cards.editor.fields.entity.heading",this.hass.language)}
          </span>
          <span slot="description">
            ${Ns("panels.sensors.cards.editor.fields.entity.description",this.hass.language)}
          </span>

          <div style="display: flex; flex-direction: row">
            <alarmo-select
              .hass=${this.hass}
              style="flex: 1; min-width: 0"
              .items=${e}
              .value=${this.data.entity_id}
              label="${Ns("panels.sensors.cards.editor.fields.entity.heading",this.hass.language)}"
              @value-changed=${e=>{this.data=Object.assign(Object.assign({},this.data),{new_entity_id:e.target.value});}}
              ?disabled=${!this.entityIdUnlocked}
              showSearch
              ?icons=${!0}
              ?invalid=${void 0===this.hass.states[this.data.new_entity_id||this.data.entity_id]}
            ></alarmo-select>

            <ha-icon-button
              .path=${this.entityIdUnlocked?Fs:Ks}
              @click=${()=>{this.entityIdUnlocked=!this.entityIdUnlocked;}}
              style="--mdc-icon-size: 20px; --mdc-icon-button-size: 48px"
            >

            </ha-icon-button>
          </div>
        </alarmo-settings-row>


        ${Object.keys(this.areas).length>1?W`
              <alarmo-settings-row .narrow=${this.narrow}>
                <span slot="heading">
                  ${Ns("panels.sensors.cards.editor.fields.area.heading",this.hass.language)}
                </span>
                <span slot="description">
                  ${Ns("panels.sensors.cards.editor.fields.area.description",this.hass.language)}
                </span>

                <alarmo-select
                  .hass=${this.hass}
                  .items=${Object.values(this.areas).map(e=>Object({value:e.area_id,name:e.name}))}
                  value=${this.data.area}
                  label=${Ns("panels.sensors.cards.editor.fields.area.heading",this.hass.language)}
                  @value-changed=${e=>this.data=Object.assign(Object.assign({},this.data),{area:e.target.value})}
                  ?invalid=${!this.data.area}
                ></alarmo-select>
              </alarmo-settings-row>
            `:""}

        <alarmo-settings-row .narrow=${this.narrow} .large=${!0}>
          <span slot="heading">
            ${Ns("panels.sensors.cards.editor.fields.device_type.heading",this.hass.language)}
          </span>
          <span slot="description">
            ${Ns("panels.sensors.cards.editor.fields.device_type.description",this.hass.language)}
          </span>

          <alarmo-select
            .hass=${this.hass}
            .items=${a=this.hass,Object.entries(sn).filter(([,e])=>e!=sn.Other).map(([e,t])=>Object({value:t,name:Ns(`panels.sensors.cards.editor.fields.device_type.choose.${t}.name`,a.language),description:Ns(`panels.sensors.cards.editor.fields.device_type.choose.${t}.description`,a.language),icon:nn[e]}))}
            label=${Ns("panels.sensors.cards.editor.fields.device_type.heading",this.hass.language)}
            clearable=${!0}
            icons=${!0}
            value=${this.data.type}
            @value-changed=${e=>this.setType(e.target.value||sn.Other)}
          ></alarmo-select>
        </alarmo-settings-row>

        <alarmo-settings-row .narrow=${this.narrow} .large=${this.modesByArea(this.data.area).length>3}>
          <span slot="heading">
            ${Ns("panels.sensors.cards.editor.fields.modes.heading",this.hass.language)}
          </span>
          <span slot="description">
            ${Ns("panels.sensors.cards.editor.fields.modes.description",this.hass.language)}
          </span>

          <div>
            ${this.modesByArea(this.data.area).map(e=>W`
                <ha-button
                  appearance="${this.data.modes.includes(e)||this.data.always_on?"filled":"plain"}"
                  variant="${this.data.modes.includes(e)||this.data.always_on?"brand":"neutral"}"
                  @click=${()=>{this.setMode(e);}}
                  ?disabled=${this.data.always_on}
                >
                  <ha-svg-icon slot="start" .path=${en[Object.entries(dn).find(([,a])=>a==e)[0]]}></ha-svg-icon>
                  ${Ns(`common.modes_short.${e}`,this.hass.language)}
                </ha-button>
              `)}
          </div>
        </alarmo-settings-row>

        <alarmo-settings-row .narrow=${this.narrow} .large=${!0}>
          <span slot="heading">
            ${Ns("panels.sensors.cards.editor.fields.group.heading",this.hass.language)}
          </span>
          <span slot="description">
            ${Ns("panels.sensors.cards.editor.fields.group.description",this.hass.language)}
          </span>

          <alarmo-selector
            .hass=${this.hass}
            .items=${this.getSensorGroups()}
            label=${Ns("panels.sensors.cards.editor.fields.group.heading",this.hass.language)}
            .value=${this.data.groups||[]}
            @value-changed=${e=>{e.stopPropagation();const a=e.detail.value;this.data=Object.assign(Object.assign({},this.data),{groups:a});}}
          ></alarmo-selector>
          <div style="margin-top: 8px">
            <ha-button appearance="filled" @click=${this.manageGroupsClick}>
              ${Ns("panels.sensors.cards.editor.actions.setup_groups",this.hass.language)}
              <ha-icon slot="end" icon="mdi:open-in-new"></ha-icon>
            </ha-button>
          </div>
        </alarmo-settings-row>

        <alarmo-collapsible-section
          .narrow=${this.narrow}
          header=${Ns("panels.sensors.cards.editor.actions.toggle_advanced",this.hass.language)}
        >
          ${!this.data.type||[sn.Environmental,sn.Tamper,sn.Other].includes(this.data.type)?W`
                <alarmo-settings-row .narrow=${this.narrow}>
                  <span slot="heading">
                    ${Ns("panels.sensors.cards.editor.fields.always_on.heading",this.hass.language)}
                  </span>
                  <span slot="description">
                    ${Ns("panels.sensors.cards.editor.fields.always_on.description",this.hass.language)}
                  </span>

                  <ha-switch
                    ?checked=${this.data.always_on}
                    @change=${e=>this._SetData({always_on:e.target.checked})}
                  ></ha-switch>
                </alarmo-settings-row>
              `:""}
          ${!this.data.type||[sn.Window,sn.Door,sn.Motion,sn.Other].includes(this.data.type)?W`
                <alarmo-settings-row .narrow=${this.narrow}>
                  <span slot="heading">
                    ${Ns("panels.sensors.cards.editor.fields.use_exit_delay.heading",this.hass.language)}
                  </span>
                  <span slot="description">
                    ${Ns("panels.sensors.cards.editor.fields.use_exit_delay.description",this.hass.language)}
                  </span>

                  <ha-switch
                    ?checked=${this.data.use_exit_delay}
                    ?disabled=${this.data.always_on}
                    @change=${e=>this._SetData({use_exit_delay:e.target.checked})}
                  ></ha-switch>
                </alarmo-settings-row>

                ${this.data.type==sn.Motion&&this.data.use_exit_delay?W`
                      <alarmo-settings-row .narrow=${this.narrow} nested>
                        <span slot="heading">
                          ${Ns("panels.sensors.cards.editor.fields.allow_open.heading",this.hass.language)}
                        </span>
                        <span slot="description">
                          ${Ns("panels.sensors.cards.editor.fields.allow_open.description",this.hass.language)}
                        </span>

                        <ha-switch
                          ?checked=${this.data.allow_open}
                          ?disabled=${this.data.always_on||this.data.arm_on_close}
                          @change=${e=>this._SetData({allow_open:e.target.checked})}
                        ></ha-switch>
                      </alarmo-settings-row>
                    `:""}
              `:""}
          ${!this.data.type||[sn.Window,sn.Door,sn.Motion,sn.Other].includes(this.data.type)?W`
                <alarmo-settings-row .narrow=${this.narrow}>
                  <span slot="heading">
                    ${Ns("panels.sensors.cards.editor.fields.use_entry_delay.heading",this.hass.language)}
                  </span>
                  <span slot="description">
                    ${Ns("panels.sensors.cards.editor.fields.use_entry_delay.description",this.hass.language)}
                  </span>

                  <ha-switch
                    ?checked=${this.data.use_entry_delay}
                    ?disabled=${this.data.always_on}
                    @change=${e=>this._SetData({use_entry_delay:e.target.checked})}
                  ></ha-switch>
                </alarmo-settings-row>
              `:""}


          ${this.data.type&&![sn.Window,sn.Door,sn.Motion,sn.Other].includes(this.data.type)||!this.data.use_entry_delay?"":W`
                <alarmo-settings-row .narrow=${this.narrow} nested>
                  <span slot="heading">
                    ${Ns("panels.sensors.cards.editor.fields.entry_delay.heading",this.hass.language)}
                  </span>
                  <span slot="description">
                    ${Ns("panels.sensors.cards.editor.fields.entry_delay.description",this.hass.language)}
                  </span>

                  <alarmo-duration-picker
                    .hass=${this.hass}
                    max="900"
                    placeholder="-"
                    ?disabled=${!_n(this.data.entry_delay)}
                    value=${this.data.entry_delay}
                    @value-changed=${e=>this._SetData({entry_delay:e.detail.value})}
                  ></alarmo-duration-picker>
                </alarmo-settings-row>
              `}

          ${!this.data.type||[sn.Window,sn.Door,sn.Motion,sn.Other].includes(this.data.type)?W`
                <alarmo-settings-row .narrow=${this.narrow}>
                  <span slot="heading">
                    ${Ns("panels.sensors.cards.editor.fields.delay_on.heading",this.hass.language)}
                  </span>
                  <span slot="description">
                    ${Ns("panels.sensors.cards.editor.fields.delay_on.description",this.hass.language)}
                  </span>

                  <alarmo-duration-picker
                    .hass=${this.hass}
                    max="300"
                    step="5"
                    placeholder="-"
                    ?disabled=${!_n(this.data.delay_on)}
                    value=${this.data.delay_on}
                    @value-changed=${e=>this._SetData({delay_on:e.detail.value})}
                  ></alarmo-duration-picker>
                </alarmo-settings-row>
              `:""}

          ${!this.data.type||[sn.Door,sn.Other].includes(this.data.type)?W`
                <alarmo-settings-row .narrow=${this.narrow}>
                  <span slot="heading">
                    ${Ns("panels.sensors.cards.editor.fields.arm_on_close.heading",this.hass.language)}
                  </span>
                  <span slot="description">
                    ${Ns("panels.sensors.cards.editor.fields.arm_on_close.description",this.hass.language)}
                  </span>

                  <ha-switch
                    ?checked=${this.data.arm_on_close}
                    ?disabled=${this.data.always_on}
                    @change=${e=>this._SetData({arm_on_close:e.target.checked})}
                  ></ha-switch>
                </alarmo-settings-row>
              `:""}
          ${!this.data.type||[sn.Window,sn.Door,sn.Other].includes(this.data.type)?W`
                <alarmo-settings-row .narrow=${this.narrow}>
                  <span slot="heading">
                    ${Ns("panels.sensors.cards.editor.fields.auto_bypass.heading",this.hass.language)}
                  </span>
                  <span slot="description">
                    ${Ns("panels.sensors.cards.editor.fields.auto_bypass.description",this.hass.language)}
                  </span>

                  <ha-switch
                    ?checked=${this.data.auto_bypass}
                    ?disabled=${this.data.always_on}
                    @change=${e=>this._SetData({auto_bypass:e.target.checked})}
                  ></ha-switch>
                </alarmo-settings-row>

                ${this.data.auto_bypass?W`
                      <alarmo-settings-row .narrow=${this.narrow} .large=${this.modesByArea(this.data.area).length>2} nested>
                        <span slot="heading">
                          ${Ns("panels.sensors.cards.editor.fields.auto_bypass.modes",this.hass.language)}
                        </span>
                        <div>
                          ${this.modesByArea(this.data.area).map(e=>W`
                              <ha-button
                                appearance="${this.data.auto_bypass_modes.includes(e)&&this.data.modes.includes(e)?"filled":"plain"}"
                                variant="${this.data.auto_bypass_modes.includes(e)&&this.data.modes.includes(e)?"brand":"neutral"}"
                                ?disabled=${!this.data.modes.includes(e)}
                                @click=${()=>{this.setBypassMode(e);}}
                              >
                                <ha-svg-icon
                                  slot="start"
                                  .path=${en[Object.entries(dn).find(([,a])=>a==e)[0]]}
                                ></ha-svg-icon>
                                ${Ns(`common.modes_short.${e}`,this.hass.language)}
                              </ha-button>
                            `)}
                        </div>
                      </alarmo-settings-row>
                    `:""}
              `:""}

        ${!this.data.type||[sn.Window,sn.Door,sn.Other].includes(this.data.type)?W`
              <alarmo-settings-row .narrow=${this.narrow}>
                <span slot="heading">
                  ${Ns("panels.sensors.cards.editor.fields.allow_open.heading",this.hass.language)}
                </span>
                <span slot="description">
                  ${Ns("panels.sensors.cards.editor.fields.allow_open.description",this.hass.language)}
                </span>

                <ha-switch
                  ?checked=${this.data.allow_open}
                  ?disabled=${this.data.always_on||this.data.arm_on_close}
                  @change=${e=>this._SetData({allow_open:e.target.checked})}
                ></ha-switch>
              </alarmo-settings-row>
            `:""}

          <alarmo-settings-row .narrow=${this.narrow}>
            <span slot="heading">
              ${Ns("panels.sensors.cards.editor.fields.trigger_unavailable.heading",this.hass.language)}
            </span>
            <span slot="description">
              ${Ns("panels.sensors.cards.editor.fields.trigger_unavailable.description",this.hass.language)}
            </span>

            <ha-switch
              ?checked=${this.data.trigger_unavailable}
              @change=${e=>this._SetData({trigger_unavailable:e.target.checked})}
            ></ha-switch>
          </alarmo-settings-row>
        </alarmo-collapsible-section>

        <div class="card-actions">
          <ha-button appearance="plain" @click=${this.saveClick}>
            ${this.hass.localize("ui.common.save")}
          </ha-button>

          <ha-button appearance="plain" variant="danger" @click=${this.deleteClick}>
            ${Ns("panels.sensors.cards.editor.actions.remove",this.hass.language)}
          </ha-button>
        </div>
      </ha-card>
    `;var a;}modesByArea(e){const a=Object.keys(this.areas).reduce((e,a)=>Object.assign(e,{[a]:Object.entries(this.areas[a].modes).filter(([,e])=>e.enabled).map(([e])=>e)}),{});return e?a[e]:Object.values(a).reduce((e,a)=>e.filter(e=>a.includes(e)));}_SetData(e){if(this.data)for(const[a,t]of Object.entries(e))switch(a){case"always_on":this.data=Object.assign(Object.assign({},this.data),{always_on:1==t}),t&&(this.data=Object.assign(Object.assign({},this.data),{arm_on_close:!1,use_exit_delay:!1,use_entry_delay:!1,allow_open:!1,auto_bypass:!1}));break;case"silent":this.data=Object.assign(Object.assign({},this.data),{silent:1==t});break;case"use_entry_delay":this.data=Object.assign(Object.assign({},this.data),{use_entry_delay:1==t});break;case"use_exit_delay":this.data=Object.assign(Object.assign({},this.data),{use_exit_delay:1==t}),this.data.type!==sn.Motion||t||(this.data=Object.assign(Object.assign({},this.data),{allow_open:!1}));break;case"arm_on_close":this.data=Object.assign(Object.assign({},this.data),{arm_on_close:1==t}),t&&(this.data=Object.assign(Object.assign({},this.data),{always_on:!1,allow_open:!1}));break;case"allow_open":this.data=Object.assign(Object.assign({},this.data),{allow_open:1==t}),t&&(this.data=Object.assign(Object.assign({},this.data),{arm_on_close:!1,always_on:!1}));break;case"auto_bypass":this.data=Object.assign(Object.assign({},this.data),{auto_bypass:1==t}),t&&(this.data=Object.assign(Object.assign({},this.data),{always_on:!1}));break;case"trigger_unavailable":this.data=Object.assign(Object.assign({},this.data),{trigger_unavailable:1==t});break;case"entry_delay":this.data=Object.assign(Object.assign({},this.data),{entry_delay:t});break;case"delay_on":this.data=Object.assign(Object.assign({},this.data),{delay_on:t});}}setMode(e){this.data&&(this.data=Object.assign(Object.assign({},this.data),{modes:this.data.modes.includes(e)?pn(this.data.modes,e):un(this.data.modes.concat([e]))}));}setBypassMode(e){this.data&&(this.data=Object.assign(Object.assign({},this.data),{auto_bypass_modes:this.data.auto_bypass_modes.includes(e)?pn(this.data.auto_bypass_modes,e):un(this.data.auto_bypass_modes.concat([e]))}));}setType(e){if(!this.data)return;const a=e!=sn.Other?or(this.modesByArea(this.data.area))[e]:{};this.data=Object.assign(Object.assign(Object.assign({},this.data),{type:e}),a);}deleteClick(e){var a,t;(a=this.hass,t=this.item,a.callApi("POST","alarmo_plus/sensors",{entity_id:t,remove:!0})).catch(a=>yn(a,e)).then(()=>{this.cancelClick();});}saveClick(e){if(!this.data)return;const a=[];this.data.new_entity_id&&this.data.new_entity_id==this.data.entity_id&&(this.data=vn(this.data,"new_entity_id")),this.data=Object.assign(Object.assign({},this.data),{auto_bypass_modes:this.data.auto_bypass_modes.filter(e=>this.data.modes.includes(e))}),this.data.area||a.push(Ns("panels.sensors.cards.editor.errors.no_area",this.hass.language)),this.data.modes.length||this.data.always_on||a.push(Ns("panels.sensors.cards.editor.errors.no_modes",this.hass.language)),this.data.auto_bypass&&!this.data.auto_bypass_modes.length&&a.push(Ns("panels.sensors.cards.editor.errors.no_auto_bypass_modes",this.hass.language)),a.length?fn(e,W`
          ${Ns("panels.sensors.cards.editor.errors.description",this.hass.language)}
          <ul>
            ${a.map(e=>W`
                  <li>${e}</li>
                `)}
          </ul>
        `):xe(this.hass,Object.assign({},this.data)).catch(a=>yn(a,e)).then(()=>{this.cancelClick();});}cancelClick(){zn(0,Cn("sensors"),!0);}manageGroupsClick(e){const a=e.target;cn(a,"show-dialog",{dialogTag:"manage-sensor-groups-dialog",dialogImport:()=>Promise.resolve().then(function(){return gr;}),dialogParams:{}});}getSensorGroups(){return Object.keys(this.sensorGroups).map(e=>Object({value:e,name:this.sensorGroups[e].name}));}};vr.styles=Sn,s([fe()],vr.prototype,"hass",void 0),s([fe()],vr.prototype,"narrow",void 0),s([fe()],vr.prototype,"item",void 0),s([fe()],vr.prototype,"data",void 0),s([fe()],vr.prototype,"showBypassModes",void 0),s([ye()],vr.prototype,"entityIdUnlocked",void 0),vr=s([ve("sensor-editor-card")],vr);const _r=e=>Object.keys(e.modes).filter(a=>e.modes[a].enabled),br=e=>{let a=[];return Object.values(e).forEach(e=>{a=[...a,..._r(e)];}),a=un(a),a.sort((e,a)=>{const t=Object.values(dn),i=t.findIndex(a=>a==e),s=t.findIndex(e=>e==a);return i-s;}),a;},fr="no_area";let yr=class extends De(pe){constructor(){super(...arguments),this.silent=!1,this.health={};}hassSubscribe(){return this._fetchData(),[this.hass.connection.subscribeMessage(()=>this._fetchData(),{type:"alarmo_plus_config_updated"})];}async _fetchData(){if(this.hass){this.areas=await Ne(this.hass),this.sensors=await Ae(this.hass);try{this.health=await He(this.hass);}catch(e){this.health={};}}}async firstUpdated(){this.path&&2==this.path.length&&"filter"==this.path[0]&&(this.selectedArea=this.path[1]);}shouldUpdate(e){const a=e.get("hass");return!a||1!=e.size||!this.sensors||Object.keys(this.sensors).some(e=>a.states[e]!==this.hass.states[e]);}render(){return this.hass&&this.areas&&this.sensors?W`
      <ha-card header="${Ns("panels.sensors.title",this.hass.language)}">
        <div class="card-content">
          ${Ns("panels.sensors.cards.sensors.description",this.hass.language)}
        </div>
        ${this.renderHealthAlert()}

        <alarmo-table
          .hass=${this.hass}
          ?selectable=${!0}
          sortId="sensors"
          .searchFields=${["name","entity_id","type_name","area_name"]}
          .columns=${this.tableColumns()}
          .data=${this.getTableData()}
          .filters=${this.getTableFilterOptions()}
          @row-click=${e=>zn(0,Cn("sensors",{params:{edit:e.detail.id}}),!0)}
        >
          ${this.silent?Ns("panels.sensors.cards.sensors.no_silent_items",this.hass.language):Ns("panels.sensors.cards.sensors.table.no_items",this.hass.language)}
        </alarmo-table>
      </ha-card>
    `:W``;}duration(e){const a=[[86400,"d"],[3600,"h"],[60,"min"]];for(const[t,i]of a)if(e>=t)return`${Math.round(e/t)} ${i}`;return`${e} s`;}healthReason(e){if("silent"==e.reason&&e.silent_for){const a=Ns("panels.sensors.cards.sensors.health.reasons.silent",this.hass.language,"{time}",this.duration(e.silent_for));return e.typical_gap?`${a} ${Ns("panels.sensors.cards.sensors.health.usually",this.hass.language,"{time}",this.duration(e.typical_gap))}`:a;}const a=`panels.sensors.cards.sensors.health.reasons.${e.reason}`;try{const t=Ns(a,this.hass.language);return t&&t!==a?t:e.reason;}catch(a){return e.reason;}}renderHealthAlert(){const e=Object.values(this.health).filter(e=>["check","failed"].includes(e.status));if(!e.length)return X;const a=e=>Ns(`panels.sensors.cards.sensors.health.${e}`,this.hass.language);return W`
      <ha-alert alert-type="warning" title="${a("alert_title")}">
        ${e.map(e=>W`
            <div>
              <b>${e.name}</b> – ${a(`status.${e.status}`)}${e.reason?W`: ${this.healthReason(e)}`:X}
              ${null!==e.battery?W` (${e.battery}%)`:X}
            </div>
          `)}
      </ha-alert>
    `;}tableColumns(){const e=(...e)=>e.map(e=>e.replace(".","_")).join("_");return{icon:{width:"40px",renderer:a=>{const t=this.hass.states[a.entity_id],i=Object.keys(sn).find(e=>sn[e]==a.type),s=t?"on"===t.state?rn[i]:nn[i]:"M11,18H13V16H11V18M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,20C7.59,20 4,16.41 4,12C4,7.59 7.59,4 12,4C16.41,4 20,7.59 20,12C20,16.41 16.41,20 12,20M12,6A4,4 0 0,0 8,10H10A2,2 0 0,1 12,8A2,2 0 0,1 14,10C14,12 11,11.75 11,15H13C13,12.75 16,12.5 16,10A4,4 0 0,0 12,6Z";return a.area==fr?W`
              <ha-icon icon="mdi:alert" style="color: var(--error-color)" id="${e(a.entity_id,"icon")}"></ha-icon>
              <ha-tooltip for="${e(a.entity_id,"icon")}">${Ns("panels.sensors.cards.sensors.table.no_area_warning",this.hass.language)}</ha-tooltip>
            `:W`
              <ha-svg-icon .path=${s} class="${a.enabled?"":"disabled"}" id="${e(a.entity_id,"icon")}"></ha-svg-icon>
              <ha-tooltip for="${e(a.entity_id,"icon")}">${t?Ns(`panels.sensors.cards.editor.fields.device_type.choose.${a.type}.name`,this.hass.language):this.hass.localize("state_badge.default.entity_not_found")}</ha-tooltip>
            `;}},name:{title:this.hass.localize("ui.components.entity.entity-picker.entity"),width:"60%",grow:!0,text:!0,sortable:!0,renderer:a=>W`
          <span class="${a.enabled?"":"disabled"}" id="${e(a.entity_id,"name")}">
            ${a.name}
          </span>
          ${a.area==fr?W`<ha-tooltip for="${e(a.entity_id,"name")}">${Ns("panels.sensors.cards.sensors.table.no_area_warning",this.hass.language)}</ha-tooltip>`:X}
          <span class="secondary ${a.enabled?"":"disabled"}" id="${e(a.entity_id,"name","secondary")}">
            ${a.entity_id}
          </span>
          ${a.area==fr?W`<ha-tooltip for="${e(a.entity_id,"name","secondary")}">${Ns("panels.sensors.cards.sensors.table.no_area_warning",this.hass.language)}</ha-tooltip>`:X}
        `},type_name:{title:Ns("panels.sensors.cards.sensors.table.type",this.hass.language),width:"14%",hide:this.narrow,text:!0,sortable:!0,renderer:e=>W`
          <span class="${e.enabled?"":"disabled"}">${e.type_name}</span>
        `},area_name:{title:Ns("panels.sensors.cards.sensors.table.area",this.hass.language),width:"14%",hide:this.narrow,text:!0,sortable:!0,renderer:e=>W`
          <span class="${e.enabled?"":"disabled"}">${e.area_name}</span>
        `},modes:{title:Ns("panels.sensors.cards.sensors.table.arm_modes",this.hass.language),width:"22%",hide:this.narrow,text:!0,sortValue:e=>e.always_on?"0":(e.modes||[]).join(","),sortable:!0,renderer:a=>W`
          <span class="${a.enabled?"":"disabled"}" id="${e(a.entity_id,"modes")}">
            ${a.always_on?Ns("panels.sensors.cards.sensors.table.always_on",this.hass.language):a.modes.length?a.modes.map(e=>Ns(`common.modes_short.${e}`,this.hass.language)).join(", "):this.hass.localize("state_attributes.climate.preset_mode.none")}
          </span>
          ${a.area==fr?W`<ha-tooltip for="${e(a.entity_id,"modes")}">${Ns("panels.sensors.cards.sensors.table.no_area_warning",this.hass.language)}</ha-tooltip>`:X}
        `},health:{title:Ns("panels.sensors.cards.sensors.health.title",this.hass.language),width:"68px",align:"center",hide:this.narrow,renderer:a=>{const t=this.health[a.entity_id];if(!t)return W``;const i={ok:"var(--success-color)",learning:"var(--success-color)",watch:"var(--warning-color)",check:"var(--error-color)",failed:"var(--error-color)"}[t.status],s=null!==t.battery||t.reason.startsWith("battery")?"mdi:battery-alert":"mdi:heart-pulse",n=e(a.entity_id,"health");return"ok"==t.status||"learning"==t.status?W`<ha-icon icon="mdi:check-circle-outline" style="color: ${i}" id="${n}"></ha-icon><ha-tooltip for="${n}">${Ns("panels.sensors.cards.sensors.health.status.ok",this.hass.language)}${null!==t.battery?` (${t.battery}%)`:""}</ha-tooltip>`:W`<ha-icon icon="${s}" style="color: ${i}" id="${n}"></ha-icon><ha-tooltip for="${n}">${Ns(`panels.sensors.cards.sensors.health.status.${t.status}`,this.hass.language)}: ${this.healthReason(t)}</ha-tooltip>`;}},enabled:{title:Ns("common.enabled",this.hass.language),width:"68px",align:"center",sortable:!0,renderer:e=>W`
          <ha-switch
            @click=${e=>e.stopPropagation()}
            ?checked=${e.enabled}
            @change=${a=>this.toggleEnabled(a,e.entity_id)}
          ></ha-switch>
        `}};}getTableData(){const e=Object.keys(this.sensors).filter(e=>!!this.sensors[e].silent==this.silent).map(e=>{const a=this.hass.states[e],t=this.sensors[e],i=t.area?_r(this.areas[t.area]):br(this.areas),s=Object.assign(Object.assign({},t),{id:e,name:mn(a),modes:t.always_on?i:t.modes.filter(e=>i.includes(e)),warning:!t.area,area:t.area||fr,area_name:t.area&&this.areas[t.area]?this.areas[t.area].name:"–",type_name:Ns(`panels.sensors.cards.editor.fields.device_type.choose.${t.type}.name`,this.hass.language)});return s;});return e.sort($n),e;}toggleEnabled(e,a){const t=e.target.checked;xe(this.hass,{entity_id:a,enabled:t}).catch(a=>yn(a,e)).then();}removeCustomName(e){const a={entity_id:e,name:""};xe(this.hass,a);}getTableFilterOptions(){let e=Object.values(this.areas).map(e=>Object({value:e.area_id,name:e.name,badge:a=>a.filter(a=>a.area==e.area_id).length})).sort($n);Object.values(this.sensors).filter(e=>!!e.silent==this.silent&&!e.area).length&&(e=[{value:fr,name:this.hass.localize("state_attributes.climate.preset_mode.none"),badge:e=>e.filter(e=>e.area==fr).length},...e]);const a=br(this.areas).map(e=>Object({value:e,name:Ns(`common.modes_short.${e}`,this.hass.language),badge:a=>a.filter(a=>a.modes.includes(e)).length}));return{area:{name:Ns("components.table.filter.item",this.hass.language,"name",Ns("panels.actions.cards.new_action.fields.area.heading",this.hass.language)),items:e,value:this.selectedArea?[this.selectedArea]:[]},modes:{name:Ns("components.table.filter.item",this.hass.language,"name",Ns("panels.actions.cards.new_action.fields.mode.heading",this.hass.language)),items:a,value:this.selectedMode?[this.selectedMode]:[]}};}};yr.styles=Sn,s([fe()],yr.prototype,"hass",void 0),s([fe()],yr.prototype,"narrow",void 0),s([fe()],yr.prototype,"areas",void 0),s([fe()],yr.prototype,"sensors",void 0),s([fe({type:Boolean})],yr.prototype,"silent",void 0),s([fe()],yr.prototype,"selectedArea",void 0),s([fe()],yr.prototype,"selectedMode",void 0),s([fe()],yr.prototype,"path",void 0),s([fe()],yr.prototype,"health",void 0),yr=s([ve("sensors-overview-card")],yr);let kr=class extends De(pe){constructor(){super(...arguments),this.addSelection=[],this.addSilent=!1,this.areas={},this.sensors={};}hassSubscribe(){return this._fetchData(),[this.hass.connection.subscribeMessage(()=>this._fetchData(),{type:"alarmo_plus_config_updated"})];}async _fetchData(){this.hass&&(this.areas=await Ne(this.hass));}async firstUpdated(){this.areas=await Ne(this.hass),this.sensors=await Ae(this.hass);}render(){const e={checkbox:{width:"48px",renderer:e=>W`
          <ha-checkbox
            @change=${a=>this.toggleSelect(a,e.id)}
            ?checked=${this.addSelection.includes(e.id)}
          ></ha-checkbox>
        `},icon:{width:"40px",renderer:e=>W`
          <state-badge .hass=${this.hass} .stateObj=${this.hass.states[e.id]}></state-badge>
        `},name:{title:this.hass.localize("ui.components.entity.entity-picker.entity"),width:"40%",grow:!0,text:!0,sortable:!0,renderer:e=>W`
          ${hn(e.name)}
          <span class="secondary">${e.id}</span>
        `},type:{title:Ns("panels.sensors.cards.add_sensors.table.type",this.hass.language),width:"40%",hide:this.narrow,text:!0,sortable:!0,sortValue:e=>e.type_name,renderer:e=>e.type?Ns(`panels.sensors.cards.editor.fields.device_type.choose.${e.type}.name`,this.hass.language):this.hass.localize("state.default.unknown")}},a=dr(this.hass,Object.keys(this.sensors),!0).map(e=>Object.assign(Object.assign({},e),{type:rr(this.hass.states[e.id]),type_name:rr(this.hass.states[e.id])?Ns(`panels.sensors.cards.editor.fields.device_type.choose.${rr(this.hass.states[e.id])}.name`,this.hass.language):"",isSupportedType:void 0!==rr(this.hass.states[e.id])?"true":"false"}));return W`
      <ha-card header="${Ns("panels.sensors.cards.add_sensors.title",this.hass.language)}">
        <div class="card-content">
          ${Ns("panels.sensors.cards.add_sensors.description",this.hass.language)}
        </div>

        <div class="add-bar">
          <ha-formfield .label=${Ns("panels.sensors.cards.add_sensors.actions.silent_option",this.hass.language)}>
            <ha-checkbox
              ?checked=${this.addSilent}
              @change=${e=>this.addSilent=e.target.checked}
            ></ha-checkbox>
          </ha-formfield>
          <ha-button appearance="filled" @click=${this.addSelected} ?disabled=${0==this.addSelection.length}>
            ${Ns("panels.sensors.cards.add_sensors.actions.add_to_alarm",this.hass.language)}
            ${this.addSelection.length?` (${this.addSelection.length})`:""}
          </ha-button>
        </div>

        <alarmo-table
          .hass=${this.hass}
          sortId="add-sensors"
          .searchFields=${["name","id","type_name"]}
          .columns=${e}
          .data=${a}
          .filters=${this.getTableFilterOptions()}
        >
          ${Ns("panels.sensors.cards.add_sensors.no_items",this.hass.language)}
        </alarmo-table>

      </ha-card>
    `;}toggleSelect(e,a){const t=e.target.checked;this.addSelection=t&&!this.addSelection.includes(a)?[...this.addSelection,a]:t?this.addSelection:this.addSelection.filter(e=>e!=a);}addSelected(e){if(!this.hass)return;const a=Object.values(this.areas).map(e=>Object.entries(e.modes).filter(([,e])=>e.enabled).map(([e])=>e)).reduce((e,a)=>e.filter(e=>a.includes(e))),t=this.addSelection.map(e=>function(e,a){if(!e)return null;const t=An(e.entity_id);let i={entity_id:e.entity_id,modes:[],use_entry_delay:!0,use_exit_delay:!0,entry_delay:null,delay_on:null,arm_on_close:!1,allow_open:!1,always_on:!1,auto_bypass:!1,auto_bypass_modes:[],trigger_unavailable:!1,type:sn.Other,enabled:!0};if("binary_sensor"==t){const t=rr(e);t&&(i=Object.assign(Object.assign(Object.assign({},i),{type:t}),or(a)[t]));}return i;}(this.hass.states[e],a)).map(e=>1==Object.keys(this.areas).length?Object.assign(e,{area:Object.keys(this.areas)[0]}):e).filter(e=>e).map(e=>this.addSilent?Object.assign(Object.assign({},e),{silent:!0}):e);t.forEach(a=>{xe(this.hass,a).catch(a=>yn(a,e)).then();}),this.addSelection=[];}getTableFilterOptions(){return{isSupportedType:{name:Ns("panels.sensors.cards.add_sensors.actions.filter_supported",this.hass.language),items:[{value:"true",name:"true"}],value:["true"],binary:!0}};}};kr.styles=[Sn,h`
      .add-bar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 8px 16px;
        padding: 0 16px 8px;
      }
    `],s([fe()],kr.prototype,"hass",void 0),s([fe()],kr.prototype,"narrow",void 0),s([fe()],kr.prototype,"addSelection",void 0),s([fe({type:Boolean})],kr.prototype,"addSilent",void 0),s([fe()],kr.prototype,"areas",void 0),s([fe()],kr.prototype,"sensors",void 0),kr=s([ve("add-sensors-card")],kr);let wr=class extends pe{constructor(){super(...arguments),this.activeTab="normal";}firstUpdated(){(async()=>{await we();})();}render(){var e,a;if(!this.hass)return W``;if(this.path.params.edit)return W`
        <sensor-editor-card
          .hass=${this.hass}
          .narrow=${this.narrow}
          .item=${this.path.params.edit}
        ></sensor-editor-card>
      `;{const t=null===(e=this.path.filter)||void 0===e?void 0:e.area,i=null===(a=this.path.filter)||void 0===a?void 0:a.mode;return W`
        <ha-tab-group @wa-tab-show=${e=>this.activeTab=e.detail.name}>
          ${["normal","silent","add"].map(e=>W`
              <ha-tab-group-tab slot="nav" panel="${e}" .active=${this.activeTab===e}>
                ${Ns(`panels.sensors.tabs.${e}`,this.hass.language)}
              </ha-tab-group-tab>
            `)}
        </ha-tab-group>
        ${"add"==this.activeTab?W`<add-sensors-card .hass=${this.hass} .narrow=${this.narrow}></add-sensors-card>`:W`
              <sensors-overview-card
                .hass=${this.hass}
                .narrow=${this.narrow}
                .silent=${"silent"==this.activeTab}
                .selectedArea=${t}
                .selectedMode=${i}
              ></sensors-overview-card>
            `}
      `;}}};s([fe()],wr.prototype,"hass",void 0),s([fe()],wr.prototype,"narrow",void 0),s([fe()],wr.prototype,"path",void 0),s([ye()],wr.prototype,"activeTab",void 0),wr=s([ve("alarm-view-sensors")],wr);let $r=class extends pe{constructor(){super(...arguments),this.data={can_arm:!0,can_disarm:!0,is_override_code:!1},this.repeatCode="",this.areas={};}async firstUpdated(){if(this.users=await je(this.hass),this.areas=await Ne(this.hass),this.item){const e=this.users[this.item];this.data=vn(e,"code","code_format","code_length");}this.data=Object.assign(Object.assign({},this.data),{area_limit:(this.data.area_limit||[]).filter(e=>Object.keys(this.areas).includes(e))}),(this.data.area_limit||[]).length||(this.data=Object.assign(Object.assign({},this.data),{area_limit:Object.keys(this.areas)}));}render(){var e;return this.users?W`
      <ha-card>
        <div class="card-header">
          <div class="name">
            ${this.item?Ns("panels.codes.cards.edit_user.title",this.hass.language):Ns("panels.codes.cards.new_user.title",this.hass.language)}
          </div>
          <ha-icon-button .path=${Ps} @click=${this.cancelClick}></ha-icon-button>
        </div>
        <div class="card-content">
          ${this.item?Ns("panels.codes.cards.edit_user.description",this.hass.language,"{name}",this.users[this.item].name):Ns("panels.codes.cards.new_user.description",this.hass.language)}
        </div>

        <alarmo-settings-row .narrow=${this.narrow}>
          <span slot="heading">${Ns("panels.codes.cards.new_user.fields.name.heading",this.hass.language)}</span>
          <span slot="description">
            ${Ns("panels.codes.cards.new_user.fields.name.description",this.hass.language)}
          </span>

          <ha-input
            label="${Ns("panels.codes.cards.new_user.fields.name.heading",this.hass.language)}"
            placeholder=""
            value=${this.data.name}
            @input=${e=>this.data=Object.assign(Object.assign({},this.data),{name:e.target.value})}
          ></ha-input>
        </alarmo-settings-row>

        ${this.item?W`
              <alarmo-settings-row .narrow=${this.narrow}>
                <span slot="heading">
                  ${Ns("panels.codes.cards.edit_user.fields.old_code.heading",this.hass.language)}
                </span>
                <span slot="description">
                  ${Ns("panels.codes.cards.edit_user.fields.old_code.description",this.hass.language)}
                </span>

                <ha-input
                  label="${Ns("panels.codes.cards.edit_user.fields.old_code.heading",this.hass.language)}"
                  placeholder=""
                  type="password"
                  value=${this.data.old_code||""}
                  @input=${e=>this.data=Object.assign(Object.assign({},this.data),{old_code:String(e.target.value).trim()})}
                ></ha-input>
              </alarmo-settings-row>
            `:""}
        ${this.item&&!(null===(e=this.data.old_code)||void 0===e?void 0:e.length)?"":W`
              <alarmo-settings-row .narrow=${this.narrow}>
                <span slot="heading">
                  ${Ns("panels.codes.cards.new_user.fields.code.heading",this.hass.language)}
                </span>
                <span slot="description">
                  ${Ns("panels.codes.cards.new_user.fields.code.description",this.hass.language)}
                </span>

                <ha-input
                  label="${Ns("panels.codes.cards.new_user.fields.code.heading",this.hass.language)}"
                  placeholder=""
                  type="password"
                  value=${this.data.code}
                  @input=${e=>this.data=Object.assign(Object.assign({},this.data),{code:String(e.target.value).trim()})}
                ></ha-input>
              </alarmo-settings-row>

              <alarmo-settings-row .narrow=${this.narrow}>
                <span slot="heading">
                  ${Ns("panels.codes.cards.new_user.fields.confirm_code.heading",this.hass.language)}
                </span>
                <span slot="description">
                  ${Ns("panels.codes.cards.new_user.fields.confirm_code.description",this.hass.language)}
                </span>

                <ha-input
                  label="${Ns("panels.codes.cards.new_user.fields.confirm_code.heading",this.hass.language)}"
                  placeholder=""
                  type="password"
                  value=${this.repeatCode||""}
                  @input=${e=>this.repeatCode=String(e.target.value).trim()}
                ></ha-input>
              </alarmo-settings-row>
            `}

        <alarmo-settings-row .narrow=${this.narrow}>
          <span slot="heading">
            ${Ns("panels.codes.cards.new_user.fields.can_arm.heading",this.hass.language)}
          </span>
          <span slot="description">
            ${Ns("panels.codes.cards.new_user.fields.can_arm.description",this.hass.language)}
          </span>

          <ha-switch
            ?checked=${this.data.can_arm}
            @change=${e=>this.data=Object.assign(Object.assign({},this.data),{can_arm:e.target.checked})}
          ></ha-switch>
        </alarmo-settings-row>

        <alarmo-settings-row .narrow=${this.narrow}>
          <span slot="heading">
            ${Ns("panels.codes.cards.new_user.fields.can_disarm.heading",this.hass.language)}
          </span>
          <span slot="description">
            ${Ns("panels.codes.cards.new_user.fields.can_disarm.description",this.hass.language)}
          </span>

          <ha-switch
            ?checked=${this.data.can_disarm}
            @change=${e=>this.data=Object.assign(Object.assign({},this.data),{can_disarm:e.target.checked})}
          ></ha-switch>
        </alarmo-settings-row>

        ${this.getAreaOptions().length>=2?W`
              <alarmo-settings-row .narrow=${this.narrow}>
                <span slot="heading">
                  ${Ns("panels.codes.cards.new_user.fields.area_limit.heading",this.hass.language)}
                </span>
                <span slot="description">
                  ${Ns("panels.codes.cards.new_user.fields.area_limit.description",this.hass.language)}
                </span>

                <div class="checkbox-list">
                  ${this.getAreaOptions().map(e=>{var a;const t=(this.data.area_limit||[]).includes(e.value)||!(null===(a=this.data.area_limit)||void 0===a?void 0:a.length);return W`
                      <div>
                        <ha-checkbox
                          @change=${a=>this.toggleSelectArea(e.value,a.target.checked)}
                          ?disabled=${t&&(this.data.area_limit||[]).length<=1}
                          ?checked=${t}
                        ></ha-checkbox>
                        <span @click=${()=>this.toggleSelectArea(e.value,!t)}>
                          ${e.name}
                        </span>
                      </div>
                    `;})}
                </div>
              </alarmo-settings-row>
            `:""}

        <alarmo-settings-row .narrow=${this.narrow}>
          <span slot="heading">
            ${Ns("panels.codes.cards.new_user.fields.is_override_code.heading",this.hass.language)}
          </span>
          <span slot="description">
            ${Ns("panels.codes.cards.new_user.fields.is_override_code.description",this.hass.language)}
          </span>

          <ha-switch
            ?checked=${this.data.is_override_code}
            @change=${e=>this.data=Object.assign(Object.assign({},this.data),{is_override_code:e.target.checked})}
          ></ha-switch>
        </alarmo-settings-row>

        <div class="card-actions">
          <ha-button appearance="plain" @click=${this.saveClick}>
            ${this.hass.localize("ui.common.save")}
          </ha-button>

          ${this.item?W`
                <ha-button appearance="plain" variant="danger" @click=${this.deleteClick}>
                  ${this.hass.localize("ui.common.delete")}
                </ha-button>
              `:""}
        </div>
      </ha-card>
    `:W``;}getAreaOptions(){let e=Object.keys(this.areas||{}).map(e=>Object({value:e,name:this.areas[e].name}));return e.sort($n),e;}toggleSelectArea(e,a){if((this.data.area_limit||[]).length<=1&&!a)return;let t=this.data.area_limit||[];t=a?t.includes(e)?t:[...t,e]:t.includes(e)?t.filter(a=>a!=e):t,this.data=Object.assign(Object.assign({},this.data),{area_limit:t});}deleteClick(e){var a,t;this.item&&(a=this.hass,t=this.item,a.callApi("POST","alarmo_plus/users",{user_id:t,remove:!0})).catch(a=>yn(a,e)).then(()=>{this.cancelClick();});}saveClick(e){var a,t,i;let s=Object.assign({},this.data);(null===(a=s.name)||void 0===a?void 0:a.length)?(null===(t=s.code)||void 0===t?void 0:t.length)&&!(s.code.length<4)||this.item&&!(null===(i=s.old_code)||void 0===i?void 0:i.length)?(s.code||"").length&&s.code!==this.repeatCode?(fn(e,Ns("panels.codes.cards.new_user.errors.code_mismatch",this.hass.language)),this.data=vn(this.data,"code"),this.repeatCode=""):(this.item&&(s.old_code||"").length<4&&vn(s,"old_code","code"),this.getAreaOptions().length&&!this.getAreaOptions().every(e=>(this.data.area_limit||[]).includes(e.value))||(s=Object.assign(Object.assign({},s),{area_limit:[]})),Ce(this.hass,s).catch(a=>{yn(a,e);}).then(a=>{if((a||{}).success)this.cancelClick();else{const t=(a||{}).error||"unknown error";fn(e,t);}})):fn(e,Ns("panels.codes.cards.new_user.errors.no_code",this.hass.language)):fn(e,Ns("panels.codes.cards.new_user.errors.no_name",this.hass.language));}cancelClick(){zn(0,Cn("codes"),!0);}static get styles(){return h`
      ${Sn}
      div.checkbox-list {
        display: flex;
        flex-direction: row;
      }
      div.checkbox-list div {
        display: flex;
        align-items: center;
      }
      div.checkbox-list div span {
        cursor: pointer;
      }
    `;}};s([fe()],$r.prototype,"hass",void 0),s([fe()],$r.prototype,"narrow",void 0),s([fe()],$r.prototype,"item",void 0),s([fe()],$r.prototype,"data",void 0),s([fe()],$r.prototype,"repeatCode",void 0),$r=s([ve("user-editor-card")],$r);let zr=class extends De(pe){constructor(){super(...arguments),this.users={};}hassSubscribe(){return this._fetchData(),[this.hass.connection.subscribeMessage(()=>this._fetchData(),{type:"alarmo_plus_config_updated"})];}async _fetchData(){if(!this.hass)return;const e=await ze(this.hass);this.data=gn(e,["code_arm_required","code_disarm_required","code_mode_change_required","code_format","push_actions_without_code"]);const a=await je(this.hass);this.users=a;}render(){if(!this.hass||!this.data)return W``;if("new_user"==this.path.subpage)return W`
        <user-editor-card .hass=${this.hass} .narrow=${this.narrow}></user-editor-card>
      `;if(this.path.params.edit_user)return W`
        <user-editor-card
          .hass=${this.hass}
          .narrow=${this.narrow}
          item=${this.path.params.edit_user}
        ></user-editor-card>
      `;{const e=this.data.code_arm_required||this.data.code_disarm_required||this.data.code_mode_change_required;return W`
        <ha-card header="${Ns("panels.codes.title",this.hass.language)}">
          <div class="card-content">${Ns("panels.codes.cards.codes.description",this.hass.language)}</div>

          <alarmo-settings-row .narrow=${this.narrow}>
            <span slot="heading">
              ${Ns("panels.codes.cards.codes.fields.code_arm_required.heading",this.hass.language)}
            </span>
            <span slot="description">
              ${Ns("panels.codes.cards.codes.fields.code_arm_required.description",this.hass.language)}
            </span>
            <ha-switch
              ?checked=${this.data.code_arm_required}
              @change=${e=>{this.saveData({code_arm_required:e.target.checked});}}
            ></ha-switch>
          </alarmo-settings-row>

          <alarmo-settings-row .narrow=${this.narrow}>
            <span slot="heading">
              ${Ns("panels.codes.cards.codes.fields.code_disarm_required.heading",this.hass.language)}
            </span>
            <span slot="description">
              ${Ns("panels.codes.cards.codes.fields.code_disarm_required.description",this.hass.language)}
            </span>
            <ha-switch
              ?checked=${this.data.code_disarm_required}
              @change=${e=>{this.saveData({code_disarm_required:e.target.checked});}}
            ></ha-switch>
          </alarmo-settings-row>

          <alarmo-settings-row .narrow=${this.narrow}>
            <span slot="heading">
              ${Ns("panels.codes.cards.codes.fields.code_mode_change_required.heading",this.hass.language)}
            </span>
            <span slot="description">
              ${Ns("panels.codes.cards.codes.fields.code_mode_change_required.description",this.hass.language)}
            </span>
            <ha-switch
              ?checked=${this.data.code_mode_change_required}
              @change=${e=>{this.saveData({code_mode_change_required:e.target.checked});}}
            ></ha-switch>
          </alarmo-settings-row>

          <alarmo-settings-row .narrow=${this.narrow}>
            <span slot="heading">
              ${Ns("panels.codes.cards.codes.fields.code_format.heading",this.hass.language)}
            </span>
            <span slot="description">
              ${Ns("panels.codes.cards.codes.fields.code_format.description",this.hass.language)}
            </span>
            <ha-button
              appearance="${"number"==this.data.code_format?"filled":"plain"}"
              variant="${"number"==this.data.code_format?"brand":"neutral"}"
          : ''}"
              @click=${()=>{this.saveData({code_format:"number"});}}
              ?disabled=${!e}
            >
              ${Ns("panels.codes.cards.codes.fields.code_format.code_format_number",this.hass.language)}
            </ha-button>
            <ha-button
              appearance="${"text"==this.data.code_format?"filled":"plain"}"
              variant="${"text"==this.data.code_format?"brand":"neutral"}"
          : ''
        }"
              @click=${()=>{this.saveData({code_format:"text"});}}
              ?disabled=${!e}
            >
              ${Ns("panels.codes.cards.codes.fields.code_format.code_format_text",this.hass.language)}
            </ha-button>
          </alarmo-settings-row>
          <alarmo-settings-row .narrow=${this.narrow}>
            <span slot="heading">
              ${Ns("panels.codes.cards.codes.fields.push_actions_without_code.heading",this.hass.language)}
            </span>
            <span slot="description">
              ${Ns("panels.codes.cards.codes.fields.push_actions_without_code.description",this.hass.language)}
            </span>
            <ha-switch
              ?checked=${this.data.push_actions_without_code}
              ?disabled=${!e}
              @change=${e=>{this.saveData({push_actions_without_code:e.target.checked});}}
            ></ha-switch>
          </alarmo-settings-row>
        </ha-card>

        ${this.usersPanel()}
      `;}}usersPanel(){if(!this.hass)return W``;const e=Object.values(this.users);e.sort($n);const a={icon:{width:"40px"},name:{title:this.hass.localize("ui.common.name"),width:"40%",grow:!0,text:!0,sortable:!0,sortValue:e=>e.raw_name},code_format:{title:Ns("panels.codes.cards.codes.fields.code_format.heading",this.hass.language),width:"40%",hide:this.narrow,text:!0,sortable:!0,sortValue:e=>e.raw_format},enabled:{title:Ns("common.enabled",this.hass.language),width:"68px",align:"center",sortable:!0,sortValue:e=>e.raw_enabled}},t=e.map(e=>({id:e.user_id,raw_name:e.name,raw_format:e.code_format||"",raw_enabled:e.enabled,icon:W`
          <ha-icon icon="mdi:account-outline" class="${e.enabled?"":"disabled"}"></ha-icon>
        `,name:W`
          <span class="${e.enabled?"":"disabled"}">
            ${hn(e.name)}
          </span>
        `,code_format:W`
          <span class="${e.enabled?"":"disabled"}">
          ${"number"==e.code_format?hn(Ns("panels.codes.cards.codes.fields.code_format.code_format_number",this.hass.language)):"text"==e.code_format?hn(Ns("panels.codes.cards.codes.fields.code_format.code_format_text",this.hass.language)):this.hass.localize("state.default.unknown")}
          </span>
        `,enabled:W`
          <ha-switch
            @click=${e=>e.stopPropagation()}
            ?checked=${e.enabled}
            @change=${a=>this.toggleEnabled(a,e.user_id)}
          ></ha-switch>
        `}));return W`
      <ha-card header="${Ns("panels.codes.cards.user_management.title",this.hass.language)}">
        <div class="card-content">
          ${Ns("panels.codes.cards.user_management.description",this.hass.language)}
        </div>

        <alarmo-table
          ?selectable=${!0}
          sortId="codes"
          .columns=${a}
          .data=${t}
          @row-click=${e=>{const a=String(e.detail.id);zn(0,Cn("codes",{params:{edit_user:a}}),!0);}}
        >
          ${Ns("panels.codes.cards.user_management.no_items",this.hass.language)}
        </alarmo-table>
        <div class="card-actions">
          <ha-button appearance="plain" @click=${this.addUserClick}>
            ${Ns("panels.codes.cards.user_management.actions.new_user",this.hass.language)}
          </ha-button>
        </div>
      </ha-card>
    `;}addUserClick(){zn(0,Cn("codes","new_user"),!0);}saveData(e){this.hass&&(this.data=Object.assign(Object.assign({},this.data),e),Oe(this.hass,this.data).catch(e=>yn(e,this.shadowRoot.querySelector("ha-card"))).then());}toggleEnabled(e,a){const t=e.target.checked;Ce(this.hass,{user_id:a,enabled:t}).catch(e=>yn(e,this.shadowRoot.querySelector("ha-card"))).then();}};zr.styles=Sn,s([fe()],zr.prototype,"hass",void 0),s([fe()],zr.prototype,"narrow",void 0),s([fe()],zr.prototype,"path",void 0),s([fe()],zr.prototype,"data",void 0),s([fe()],zr.prototype,"users",void 0),zr=s([ve("alarm-view-codes")],zr);let Ar=class extends pe{constructor(){super(...arguments),this.items=[],this.value=[],this.label="",this.invalid=!1,this.showSearch=!1;}shouldUpdate(e){return e.get("items")&&(bn(this.items,e.get("items"))||this.firstUpdated()),!0;}firstUpdated(){this.value.some(e=>!this.items.map(e=>e.value).includes(e))&&(this.value=this.value.filter(e=>this.items.map(e=>e.value).includes(e)),cn(this,"value-changed",{value:this.value}));}render(){return W`
      <alarmo-chip-set
        .hass=${this.hass}
        .items=${this.value.map(e=>this.items.find(a=>a.value==e)).filter(_n)}
        removable
        @value-changed=${this._removeClick}
      >
      </alarmo-chip-set>
      <alarmo-select
        .hass=${this.hass}
        .items=${this.items.filter(e=>!this.value.includes(e.value))}
        ?disabled=${this.value.length==this.items.length}
        label=${this.label}
        icons=${!0}
        @value-changed=${this._addClick}
        ?invalid=${this.invalid&&this.value.length!=this.items.length}
        ?showSearch=${this.showSearch}
      ></alarmo-select>
    `;}_removeClick(e){const a=e.detail;this.value=this.value.filter(e=>e!==a),cn(this,"value-changed",{value:this.value});}_addClick(e){e.stopPropagation();const a=e.target,t=a.value;""!==t&&(this.value.includes(t)||(this.value=[...this.value,t]),cn(this,"value-changed",{value:[...this.value]}),a.clearValue());}};var jr;s([fe()],Ar.prototype,"hass",void 0),s([fe()],Ar.prototype,"items",void 0),s([fe({type:Array})],Ar.prototype,"value",void 0),s([fe()],Ar.prototype,"label",void 0),s([fe({type:Boolean})],Ar.prototype,"invalid",void 0),s([fe({type:Boolean})],Ar.prototype,"showSearch",void 0),Ar=s([ve("alarmo-selector")],Ar);const Tr=[ln.Triggered,ln.Pending,ln.ArmFailure,ln.SensorProblem,ln.SensorOk],Sr=[ln.Triggered,ln.Pending];let Or=jr=class extends pe{constructor(){super(...arguments),this.sensors=[];}async firstUpdated(){const e=await Ae(this.hass);this.sensors=Object.values(e).map(e=>{var a;return{value:e.entity_id,name:(null===(a=this.hass.states[e.entity_id])||void 0===a?void 0:a.attributes.friendly_name)||e.entity_id,description:e.entity_id};}).sort($n);}static noModes(e){return e==ln.SensorProblem||e==ln.SensorOk;}static applies(e){return!!e&&Tr.includes(e);}render(){var e;const a=null===(e=this.trigger)||void 0===e?void 0:e.event;if(!jr.applies(a))return W``;const t=e=>Ns(`panels.actions.cards.filters.${e}`,this.hass.language),i=Sr.includes(a);return W`
      <alarmo-settings-row .narrow=${this.narrow} .large=${!0} ?last=${!i}>
        <span slot="heading">${t("sensors.heading")}</span>
        <span slot="description">${t("sensors.description")}</span>
        <alarmo-selector
          .hass=${this.hass}
          .items=${this.sensors}
          .value=${this.trigger.sensors||[]}
          label=${t("sensors.heading")}
          showSearch
          @value-changed=${e=>{e.stopPropagation(),cn(this,"filters-changed",{sensors:e.detail.value});}}
        ></alarmo-selector>
      </alarmo-settings-row>

      ${i?W`
            <alarmo-settings-row .narrow=${this.narrow} .large=${!0} last>
              <span slot="heading">${t("silent.heading")}</span>
              <span slot="description">${t("silent.description")}</span>
              <alarmo-select
                .hass=${this.hass}
                .items=${[{value:"any",name:t("silent.any")},{value:"normal",name:t("silent.normal")},{value:"silent",name:t("silent.silent")}]}
                label=${t("silent.heading")}
                .value=${this.trigger.silent||"any"}
                @value-changed=${e=>{e.stopPropagation(),cn(this,"filters-changed",{silent:e.target.value});}}
              ></alarmo-select>
            </alarmo-settings-row>
          `:""}
    `;}};s([fe()],Or.prototype,"hass",void 0),s([fe()],Or.prototype,"narrow",void 0),s([fe()],Or.prototype,"trigger",void 0),s([ye()],Or.prototype,"sensors",void 0),Or=jr=s([ve("alarmo-trigger-filters")],Or);const xr=(e,a)=>{switch(e){case dn.ArmedAway:return{value:dn.ArmedAway,name:Ns("common.modes_short.armed_away",a.language),icon:en.ArmedAway};case dn.ArmedHome:return{value:dn.ArmedHome,name:Ns("common.modes_short.armed_home",a.language),icon:en.ArmedHome};case dn.ArmedNight:return{value:dn.ArmedNight,name:Ns("common.modes_short.armed_night",a.language),icon:en.ArmedNight};case dn.ArmedCustom:return{value:dn.ArmedCustom,name:Ns("common.modes_short.armed_custom_bypass",a.language),icon:en.ArmedCustom};case dn.ArmedVacation:return{value:dn.ArmedVacation,name:Ns("common.modes_short.armed_vacation",a.language),icon:en.ArmedVacation};}},Cr=(e,a)=>{switch(e){case ln.Armed:return{value:ln.Armed,name:Ns("panels.actions.cards.new_notification.fields.event.choose.armed.name",a.language),description:Ns("panels.actions.cards.new_notification.fields.event.choose.armed.description",a.language),icon:"hass:shield-check-outline"};case ln.Disarmed:return{value:ln.Disarmed,name:Ns("panels.actions.cards.new_notification.fields.event.choose.disarmed.name",a.language),description:Ns("panels.actions.cards.new_notification.fields.event.choose.disarmed.description",a.language),icon:"hass:shield-off-outline"};case ln.Triggered:return{value:ln.Triggered,name:Ns("panels.actions.cards.new_notification.fields.event.choose.triggered.name",a.language),description:Ns("panels.actions.cards.new_notification.fields.event.choose.triggered.description",a.language),icon:"hass:bell-alert-outline"};case ln.Untriggered:return{value:ln.Untriggered,name:Ns("panels.actions.cards.new_notification.fields.event.choose.untriggered.name",a.language),description:Ns("panels.actions.cards.new_notification.fields.event.choose.untriggered.description",a.language),icon:"hass:bell-off-outline"};case ln.ArmFailure:return{value:ln.ArmFailure,name:Ns("panels.actions.cards.new_notification.fields.event.choose.arm_failure.name",a.language),description:Ns("panels.actions.cards.new_notification.fields.event.choose.arm_failure.description",a.language),icon:"hass:alert-outline"};case ln.SensorProblem:return{value:ln.SensorProblem,name:Ns("panels.actions.cards.new_notification.fields.event.choose.sensor_problem.name",a.language),description:Ns("panels.actions.cards.new_notification.fields.event.choose.sensor_problem.description",a.language),icon:"hass:battery-alert-variant-outline"};case ln.SensorOk:return{value:ln.SensorOk,name:Ns("panels.actions.cards.new_notification.fields.event.choose.sensor_ok.name",a.language),description:Ns("panels.actions.cards.new_notification.fields.event.choose.sensor_ok.description",a.language),icon:"hass:battery-check-outline"};case ln.Arming:return{value:ln.Arming,name:Ns("panels.actions.cards.new_notification.fields.event.choose.arming.name",a.language),description:Ns("panels.actions.cards.new_notification.fields.event.choose.arming.description",a.language),icon:"hass:home-export-outline"};case ln.Pending:return{value:ln.Pending,name:Ns("panels.actions.cards.new_notification.fields.event.choose.pending.name",a.language),description:Ns("panels.actions.cards.new_notification.fields.event.choose.pending.description",a.language),icon:"hass:home-import-outline"};}},Er=(e,a,t)=>0==e?{name:t.master.name,value:"0"}:Object.keys(a).includes(String(e))?{name:a[e].name,value:String(e)}:{name:String(e),value:String(e)},Mr=(e,...a)=>{const t=a.map(a=>{if(a.entity_id){return Hr([a.entity_id],e).pop();}if(!a||!a.service)return null;const t=An(a.service),i=jn(a.service);let s={value:a.service,name:i.replace(/_/g," ").split(" ").map(e=>e.substring(0,1).toUpperCase()+e.substring(1)).join(" "),icon:"hass:home",description:a.service};switch(t){case"notify":const a=e.states[`device_tracker.${i.replace("mobile_app_","")}`];s=a?Object.assign(Object.assign({},s),{name:a.attributes.friendly_name||jn(a.entity_id),icon:a.attributes.icon||"hass:cellphone-text"}):Object.assign(Object.assign({},s),{icon:"hass:comment-alert"});break;case"tts":s=Object.assign(Object.assign({},s),{icon:"hass:microphone"});break;case"telegram_bot":s=Object.assign(Object.assign({},s),{icon:"mdi:send"});}return s;}).filter(_n);return t.sort((e,a)=>{const t=An(e.value),i=An(a.value);return t!=i?$n(t,i):$n(e,a);}),t;},Nr=(e,a)=>{let t=[];const i=Object.keys(e).filter(a=>Object.values(e[a].modes).some(e=>e.enabled));return a.master.enabled&&i.length>1&&(t=[...t,0]),t=[...t,...i],t;},Lr=(e,a)=>{const t=e=>Object.keys(e.modes).filter(a=>e.modes[a].enabled);if(_n(e)&&Object.keys(a).includes(String(e)))return t(a[e]);{const e=Object.keys(a).map(e=>t(a[e]));return e[0].filter(a=>e.every(e=>e.includes(a)));}},Hr=(e,a)=>{const t=e.map(e=>({value:e,name:e in a.states?a.states[e].attributes.friendly_name||jn(e):e,icon:e in a.states&&a.states[e].attributes.icon||Tn(An(e)),description:e}));return t;},qr=e=>{let a=[];return"notify"in e.services&&(a=[...a,...Object.keys(e.services.notify).filter(e=>"send_message"!=e).map(e=>Object({service:`notify.${e}`}))]),"tts"in e.services&&(a=[...a,...Object.keys(e.services.tts).filter(e=>"clear_cache"!=e).map(e=>Object({service:`tts.${e}`}))]),"telegram_bot"in e.services&&(a=[...a,{service:"telegram_bot.send_message"}]),Object.keys(e.states).filter(e=>"notify"==An(e)).map(e=>{a=[...a,{service:"notify.send_message",entity_id:e}];}),a;},Dr=(...e)=>{if(!e.length||!e.every(e=>e.length))return[];if(1==e.length&&e[0].length>1&&un(e[0].map(An)).length>1)return Dr(...e[0].map(e=>Array(e)));let a=[...e[0]];return e.forEach(e=>{a=a.map(a=>e.includes(a)?a:"script"==An(a)&&e.map(An).includes("script")?"script.script":e.map(jn).includes(jn(a))?`homeassistant.${jn(a)}`:null).filter(_n);}),a;},Pr=(e,a,t=1)=>{if(t>10)return[];if(Array.isArray(e)){const i=e.map(e=>Pr(e,a,t+1));return Dr(...i);}if(!_n(e))return[];const i=An(e);switch(i){case"light":case"switch":case"input_boolean":case"siren":return[`${i}.turn_on`,`${i}.turn_off`];case"script":return[e];case"lock":return["lock.lock","lock.unlock"];case"group":const s=e in a.states?a.states[e]:void 0,n=(null==s?void 0:s.attributes.entity_id)||[];return Pr(n,a,t+1);default:return[];}},Br=(e,a)=>{let t=[...Object.keys(e.states).filter(a=>"script"!=An(a)&&Pr(a,e).length)];const i=Object.keys(e.services.script||{}).filter(e=>!["turn_on","turn_off","reload","toggle"].includes(e)).map(e=>`script.${e}`);return t=[...t,...i],a&&a.length&&(t=[...t,...a.filter(e=>!t.includes(e))]),t.sort($n),t;},Vr=(e,...a)=>{let t=[...Object.keys(e.states).filter(e=>a.includes(An(e)))];return t.sort($n),t;},Rr=e=>{let a=[{value:"{{arm_mode}}",name:e.translationMetadata.translations.en.nativeName}];return"en"!=e.language&&(a=[...a,{value:`{{arm_mode|lang=${e.language}}}`,name:e.translationMetadata.translations[e.language].nativeName}]),a;},Ir=e=>"string"==typeof e&&e.trim().length>0,Ur=(e,a)=>Ir(e)&&a.services[An(e)]&&a.services[An(e)][jn(e)],Gr=(e,a)=>Ir(e)&&(a.states[e]||"script"==An(e)&&a.services.script[jn(e)]),Fr=e=>"object"==typeof e&&null!==e&&!Array.isArray(e),Kr=e=>"string"==typeof e;var Zr;!function(e){e[e.Yaml=0]="Yaml",e[e.UI=1]="UI";}(Zr||(Zr={}));let Wr=class extends pe{constructor(){super(...arguments),this.config={type:on.Action,triggers:[{}],actions:[{}]},this.viewMode=Zr.UI,this.errors={};}async firstUpdated(){if(await $e(),this.areas=await Ne(this.hass),this.alarmoConfig=await ze(this.hass),this.item){let e=this.item.actions.map(e=>e.entity_id?e:vn(e,"entity_id"));this.config=Object.assign(Object.assign({},this.item),{actions:[e[0],...e.slice(1)]}),this.config.triggers.length>1&&(this.config=Object.assign(Object.assign({},this.config),{triggers:[this.config.triggers[0]]}));let a=this.config.triggers[0].area;_n(a)&&!Nr(this.areas,this.alarmoConfig).includes(a)?a=void 0:null===a&&(a=0),this._setArea(new CustomEvent("value-changed",{detail:{value:a}})),this._hasCustomEntities()&&(this.viewMode=Zr.Yaml);}if(!_n(this.config.triggers[0].area)){const e=Nr(this.areas,this.alarmoConfig);1==e.length?this._setArea(new CustomEvent("value-changed",{detail:{value:e[0]}})):e.includes(0)&&this._setArea(new CustomEvent("value-changed",{detail:{value:0}}));}!this.item||this.config.triggers[0].area||this.alarmoConfig.master.enabled||(this.errors=Object.assign(Object.assign({},this.errors),{area:!0}));}render(){var e;return this.hass&&this.areas&&this.alarmoConfig?W`
      <div class="heading">
        <ha-icon-button .path=${Ps} @click=${this._cancelClick} class="icon"></ha-icon-button>
        <div class="header">${Ns("panels.actions.cards.new_action.title",this.hass.language)}</div>
        <div class="description">${Ns("panels.actions.cards.new_action.description",this.hass.language)}</div>
      </div>
      <div class="section-header">${Ns("panels.actions.cards.new_notification.trigger",this.hass.language)}</div>
      <ha-card>
        <div class="card-content">
          <alarmo-settings-row .narrow=${this.narrow} .large=${!0} first>
            <span slot="heading">
              ${Ns("panels.actions.cards.new_action.fields.event.heading",this.hass.language)}
            </span>
            <span slot="description">
              ${Ns("panels.actions.cards.new_action.fields.event.description",this.hass.language)}
            </span>

            <alarmo-select
              .hass=${this.hass}
              .items=${Object.values(ln).map(e=>Cr(e,this.hass))}
              label=${Ns("panels.actions.cards.new_action.fields.event.heading",this.hass.language)}
              icons=${!0}
              .value=${this.config.triggers[0].event}
              @value-changed=${this._setEvent}
              ?invalid=${this.errors.event}
              showSearch
            ></alarmo-select>
          </alarmo-settings-row>

          ${Object.keys(this.areas).length>1?W`
                <alarmo-settings-row .narrow=${this.narrow} .large=${!0}>
                  <span slot="heading">
                    ${Ns("panels.actions.cards.new_action.fields.area.heading",this.hass.language)}
                  </span>
                  <span slot="description">
                    ${Ns("panels.actions.cards.new_action.fields.area.description",this.hass.language)}
                  </span>

                  <alarmo-select
                    .hass=${this.hass}
                    .items=${Nr(this.areas,this.alarmoConfig).map(e=>Er(e,this.areas,this.alarmoConfig))}
                    label=${Ns("panels.actions.cards.new_action.fields.area.heading",this.hass.language)}
                    .value=${String(this.config.triggers[0].area)}
                    @value-changed=${this._setArea}
                    ?invalid=${this.errors.area}
                  ></alarmo-select>
                </alarmo-settings-row>
              `:""}

          ${Or.noModes(this.config.triggers[0].event)?"":W`
          <alarmo-settings-row .narrow=${this.narrow} .large=${!0} ?last=${!Or.applies(this.config.triggers[0].event)}>
            <span slot="heading">
              ${Ns("panels.actions.cards.new_notification.fields.mode.heading",this.hass.language)}
            </span>
            <span slot="description">
              ${Ns("panels.actions.cards.new_notification.fields.mode.description",this.hass.language)}
            </span>

            <alarmo-selector
              .hass=${this.hass}
              .items=${Lr(this.config.triggers[0].area,this.areas).map(e=>xr(e,this.hass))}
              label=${Ns("panels.actions.cards.new_action.fields.mode.heading",this.hass.language)}
              .value=${this.config.triggers[0].modes||[]}
              @value-changed=${this._setModes}
              ?invalid=${this.errors.modes}
            ></alarmo-selector>
          </alarmo-settings-row>
        `}

          <alarmo-trigger-filters
            .hass=${this.hass}
            .narrow=${this.narrow}
            .trigger=${this.config.triggers[0]}
            @filters-changed=${this._setFilters}
          ></alarmo-trigger-filters>
        </div>
      </ha-card>

      <div class="section-header">${Ns("panels.actions.cards.new_notification.action",this.hass.language)}</div>
      <ha-card>
        <div class="card-content">
          ${this.viewMode==Zr.UI?W`
                <alarmo-settings-row .narrow=${this.narrow} .large=${!0} first>
                  <span slot="heading">
                    ${Ns("panels.actions.cards.new_action.fields.entity.heading",this.hass.language)}
                  </span>
                  <span slot="description">
                    ${Ns("panels.actions.cards.new_action.fields.entity.description",this.hass.language)}
                  </span>

                  <alarmo-selector
                    .hass=${this.hass}
                    .items=${Hr(Br(this.hass,this._getEntities()),this.hass)}
                    ?disabled=${!Br(this.hass,this._getEntities()).length}
                    label=${Ns("panels.actions.cards.new_action.fields.entity.heading",this.hass.language)}
                    .value=${this._getEntities()}
                    @value-changed=${this._setEntity}
                    ?invalid=${this.errors.entity_id}
                    showSearch
                  ></alarmo-selector>
                </alarmo-settings-row>

                ${this._getEntities().length?W`
                      <alarmo-settings-row .narrow=${this.narrow} .large=${!0}>
                        <span slot="heading">
                          ${Ns("panels.actions.cards.new_action.fields.action.heading",this.hass.language)}
                        </span>
                        <span slot="description">
                          ${Ns("panels.actions.cards.new_action.fields.action.description",this.hass.language)}
                        </span>

                        <div>
                          ${this.renderActions()||Ns("panels.actions.cards.new_action.fields.action.no_common_actions",this.hass.language)}
                        </div>
                        ${this.errors.service?W`
                              <span class="error-message">
                                ${this.hass.localize("ui.common.error_required",this.hass.language)}
                              </span>
                            `:""}
                      </alarmo-settings-row>
                    `:""}
              `:W`
                <h2>${Ns("components.editor.edit_in_yaml",this.hass.language)}</h2>

                <ha-yaml-editor
                  .defaultValue=${this.config.actions||""}
                  @value-changed=${this._setYaml}
                ></ha-yaml-editor>

                ${this.errors.service||this.errors.entity_id?W`
                      <span class="error-message">
                        ${this.hass.localize("ui.errors.config.key_missing","key",Object.entries(this.errors).find(([e,a])=>a&&["service","entity_id"].includes(e))[0])}
                      </span>
                    `:""}
              `}
        </div>

        <div class="toggle-button">
          <ha-button appearance="plain" @click=${this._toggleYamlMode}>
            <ha-icon slot="start" icon="hass:shuffle-variant"></ha-icon>
            ${this.viewMode==Zr.Yaml?Ns("components.editor.ui_mode",this.hass.language):Ns("components.editor.yaml_mode",this.hass.language)}
          </ha-button>
        </div>

        <div class="card-actions">
          <ha-button appearance="plain" ?disabled=${!this._validAction()} @click=${this._testClick}>
            ${Ns("panels.actions.cards.new_notification.actions.test",this.hass.language)}
            <ha-icon slot="end" icon="hass:arrow-right"></ha-icon>
          </ha-button>
        </div>
      </ha-card>

      <div class="section-header">${Ns("panels.actions.cards.new_notification.options",this.hass.language)}</div>
      <ha-card>
        <div class="card-content">
          <alarmo-settings-row .narrow=${this.narrow} .large=${!0} first>
            <span slot="heading">
              ${Ns("panels.actions.cards.new_action.fields.name.heading",this.hass.language)}
            </span>
            <span slot="description">
              ${Ns("panels.actions.cards.new_action.fields.name.description",this.hass.language)}
            </span>

            <ha-input
              label="${Ns("panels.actions.cards.new_action.fields.name.heading",this.hass.language)}"
              .placeholder=${this._namePlaceholder()}
              .value=${this.config.name||""}
              @input=${this._setName}
              ?invalid=${this.errors.name}
            ></ha-input>
          </alarmo-settings-row>

          ${(null===(e=this.item)||void 0===e?void 0:e.automation_id)?W`
                <alarmo-settings-row .narrow=${this.narrow}>
                  <span slot="heading">
                    ${Ns("panels.actions.cards.new_notification.fields.delete.heading",this.hass.language)}
                  </span>
                  <span slot="description">
                    ${Ns("panels.actions.cards.new_notification.fields.delete.description",this.hass.language)}
                  </span>
                  <div>
                    <ha-button appearance="filled" variant="danger" @click=${this._deleteClick}>
                      <ha-icon slot="start" icon="hass:trash-can-outline"></ha-icon>
                      ${this.hass.localize("ui.common.delete")}
                    </ha-button>
                  </div>
                </alarmo-settings-row>
              `:""}
        </div>
      </ha-card>

      <div class="actions">
        <ha-button appearance="filled" @click=${this._saveClick} style="width: 100%">
          <ha-icon slot="start" icon="hass:content-save-outline"></ha-icon>
          ${this.hass.localize("ui.common.save")}
        </ha-button>
      </div>
    `:W``;}renderActions(){let e=this.config.actions.map(e=>e.entity_id),a=Pr(e,this.hass);if(!a.length)return;const t=(...e)=>!!e.every(_n)&&1==un(Dr(e.filter(_n))).length;return a.map(e=>W`
        <ha-button
          appearance="${t(this._selectedAction(),e)?"filled":"plain"}"
          variant="${t(this._selectedAction(),e)?"brand":"neutral"}"
          @click=${()=>this._setAction(e)}
        >
          ${((e,a)=>{let t=jn(e);switch("script"==An(e)&&(t="run"),t){case"turn_on":return a.localize("ui.card.media_player.turn_on");case"turn_off":return a.localize("ui.card.media_player.turn_off");case"lock":return a.localize("ui.card.lock.lock");case"unlock":return a.localize("ui.card.lock.unlock");case"run":return a.localize("ui.card.script.run");default:return t;}})(e,this.hass)}
        </ha-button>
      `);}_selectedAction(){let e=this.config.actions.map(e=>e.service);return e.every(_n)?(e=un(Dr(e.filter(_n))),1==e.length?e[0]:null):null;}_setEvent(e){e.stopPropagation();const a=e.detail.value;let t=this.config.triggers;Object.assign(t,{0:Object.assign(Object.assign({},t[0]),{event:a})}),this.config=Object.assign(Object.assign({},this.config),{triggers:t}),Object.keys(this.errors).includes("event")&&this._validateConfig();}_setArea(e){var a;e.stopPropagation();let t=e.detail.value;"0"===t&&(t=0);let i=this.config.triggers;Object.assign(i,{0:Object.assign(Object.assign({},i[0]),{area:t})});const s=Lr(t,this.areas);(null===(a=i[0].modes)||void 0===a?void 0:a.length)&&this._setModes(new CustomEvent("value-changed",{detail:{value:i[0].modes.filter(e=>s.includes(e))}})),this.config=Object.assign(Object.assign({},this.config),{triggers:i}),Object.keys(this.errors).includes("area")&&this._validateConfig();}_setFilters(e){e.stopPropagation();const a=this.config.triggers;Object.assign(a,{0:Object.assign(Object.assign({},a[0]),e.detail)}),this.config=Object.assign(Object.assign({},this.config),{triggers:a});}_setModes(e){e.stopPropagation();const a=e.detail.value,t=this.config.triggers;Object.assign(t,{0:Object.assign(Object.assign({},t[0]),{modes:a})}),this.config=Object.assign(Object.assign({},this.config),{triggers:t}),Object.keys(this.errors).includes("service")&&this._validateConfig();}_setEntity(e){e.stopPropagation();const a=e.detail.value;let t=this.config.actions,i=null;if(a.length>t.length&&this._selectedAction()&&(i=this._selectedAction()),t.length>a.length){let e=t.findIndex(e=>!a.includes(e.entity_id||""));e<0&&(e=t.length-1),t.splice(e,1);}a.length||Object.assign(t,{0:vn(t[0],"entity_id")}),a.forEach((e,a)=>{let i=t.length>a?Object.assign({},t[a]):{};i=i.entity_id==e?Object.assign({},i):{entity_id:e},Object.assign(t,{[a]:i});}),this.config=Object.assign(Object.assign({},this.config),{actions:t}),i&&this._setAction(i),Object.keys(this.errors).includes("entity_id")&&this._validateConfig();}_setAction(e){let a=this.config.actions,t=this.config.actions.map(e=>e.entity_id);Pr(t,this.hass).length&&(a.forEach((t,i)=>{let s=Pr(t.entity_id,this.hass),n=(r=e,s.find(e=>e==r||"turn_on"==jn(r)&&"turn_on"==jn(e)||"turn_off"==jn(r)&&"turn_off"==jn(e)||"script"==An(r)&&"script"==An(e)));var r;Object.assign(a,{[i]:Object.assign({service:n},vn(t,"service"))});}),this.config=Object.assign(Object.assign({},this.config),{actions:a}),Object.keys(this.errors).includes("service")&&this._validateConfig());}_setName(e){e.stopPropagation();const a=e.target.value;this.config=Object.assign(Object.assign({},this.config),{name:a});}_setYaml(e){let a=e.detail.value,t=[{}];var i;Fr(a)&&(a=[a]),"object"==typeof(i=a)&&null!==i&&Array.isArray(i)&&(a.forEach((e,a)=>{let i={};Fr(e)&&Kr(e.service)&&(i=Object.assign(Object.assign({},i),{service:e.service})),Fr(e)&&Kr(e.entity_id)&&(i=Object.assign(Object.assign({},i),{entity_id:e.entity_id})),Fr(e)&&Fr(e.data)&&(i=Object.assign(Object.assign({},i),{data:e.data})),Object.assign(t,{[a]:i});}),this.config=Object.assign(Object.assign({},this.config),{actions:t}));}_validateConfig(){this.errors={};const e=this._parseAutomation(),a=e.triggers[0];a.event&&Object.values(ln).includes(a.event)||(this.errors=Object.assign(Object.assign({},this.errors),{event:!0})),_n(a.area)&&Nr(this.areas,this.alarmoConfig).includes(a.area)||(this.errors=Object.assign(Object.assign({},this.errors),{area:!0})),(a.modes||[]).every(e=>Lr(a.area,this.areas).includes(e))||(this.errors=Object.assign(Object.assign({},this.errors),{modes:!0}));let t=e.actions.map(e=>e.entity_id);this.viewMode==Zr.Yaml&&(t=t.filter(_n)),e.actions.length&&t.every(e=>Gr(e,this.hass))||(this.errors=Object.assign(Object.assign({},this.errors),{entity_id:!0}));const i=e.actions.map(e=>e.service).filter(_n);if(!i.length||!i.every(e=>Ur(e,this.hass))){this.errors=Object.assign(Object.assign({},this.errors),{service:!0}),!Pr(t,this.hass).length&&i.length&&(this.viewMode=Zr.Yaml);}return Ir(e.name)||(this.errors=Object.assign(Object.assign({},this.errors),{name:!0})),!Object.values(this.errors).length;}_validAction(){const e=this._parseAutomation(),a=e.actions.map(e=>e.service);let t=e.actions.map(e=>e.entity_id);return this.viewMode==Zr.Yaml&&(t=t.filter(_n)),a.length&&a.every(e=>Ur(e,this.hass))&&t.every(e=>Gr(e,this.hass));}_toggleYamlMode(){this.viewMode=this.viewMode==Zr.UI?Zr.Yaml:Zr.UI,this.viewMode==Zr.Yaml&&(this.config=Object.assign(Object.assign({},this.config),{actions:Object.assign(this.config.actions,{0:Object.assign(Object.assign({},this.config.actions[0]),{service:this.config.actions[0].service||"",data:Object.assign({},this.config.actions[0].data||{})})})}));}_namePlaceholder(){var e,a,t,i;if(!this._validAction)return"";const s=this.config.triggers[0].event,n=this.config.actions.map(e=>e.entity_id).filter(_n),r=Hr(n,this.hass).map(e=>e.name).join(", "),o=un(this.config.actions.map(e=>e.service).filter(_n).map(e=>jn(e))),d=this.hass.states[n[0]];let l;return 1==o.length&&(null===(e=o[0])||void 0===e?void 0:e.includes("turn_on"))&&(l="on"),1==o.length&&(null===(a=o[0])||void 0===a?void 0:a.includes("turn_off"))&&(l="off"),1==o.length&&(null===(t=o[0])||void 0===t?void 0:t.includes("lock"))&&(l="locked"),1==o.length&&(null===(i=o[0])||void 0===i?void 0:i.includes("unlock"))&&(l="unlocked"),s&&r&&l&&d?Ns(`panels.actions.cards.new_action.fields.name.placeholders.${s}`,this.hass.language,"entity",r,"state",this.hass.formatEntityState(d,l)):"";}_getEntities(){return un(this.config.actions.map(e=>e.entity_id).filter(_n))||[];}_hasCustomEntities(){return this._getEntities().some(e=>!Br(this.hass).includes(e));}_parseAutomation(){let e=Object.assign({},this.config);return!Ir(e.name)&&this._namePlaceholder()&&(e=Object.assign(Object.assign({},e),{name:this._namePlaceholder()})),e;}_saveClick(e){if(!this._validateConfig())return;let a=this._parseAutomation();Lr(a.triggers[0].area,this.areas).every(e=>{var t;return null===(t=a.triggers[0].modes)||void 0===t?void 0:t.includes(e);})&&(a=Object.assign(Object.assign({},a),{triggers:Object.assign(a.triggers,{0:Object.assign(Object.assign({},a.triggers[0]),{modes:[]})})})),Ee(this.hass,a).catch(a=>yn(a,e)).then(()=>this._cancelClick());}_deleteClick(e){var a;(null===(a=this.item)||void 0===a?void 0:a.automation_id)&&Me(this.hass,this.item.automation_id).catch(a=>yn(a,e)).then(()=>this._cancelClick());}_testClick(e){this._parseAutomation().actions.forEach(a=>{const[t,i]=a.service.split(".");let s=Object.assign({},a.data);a.entity_id&&(s=Object.assign(Object.assign({},s),{entity_id:a.entity_id})),this.hass.callService(t,i,s).then().catch(a=>{fn(e,a.message);});});}_cancelClick(){zn(0,Cn("actions"),!0);}static get styles(){return h`
      div.content {
        padding: 28px 20px 0;
        max-width: 1040px;
        margin: 0 auto;
        display: flex;
        flex-direction: column;
      }
      div.header {
        font-size: 24px;
        font-weight: 400;
        letter-spacing: -0.012em;
        line-height: 32px;
        opacity: var(--dark-primary-opacity);
      }
      div.section-header {
        font-size: 18px;
        font-weight: 400;
        letter-spacing: -0.012em;
        line-height: 32px;
        opacity: var(--dark-primary-opacity);
        margin: 20px 0px 5px 10px;
      }
      div.actions {
        padding: 20px 0px 30px 0px;
      }
      .toggle-button {
        position: absolute;
        right: 20px;
        top: 20px;
      }
      h2 {
        margin-top: 10px;
        font-size: 24px;
        font-weight: 400;
        letter-spacing: -0.012em;
      }
      span.error-message {
        color: var(--error-color);
        font-size: 0.875rem;
        display: flex;
        margin-top: 10px;
      }
      div.heading {
        display: grid;
        grid-template-areas:
          'header icon'
          'description icon';
        grid-template-rows: 1fr 1fr;
        grid-template-columns: 1fr 48px;
        margin: 20px 0px 10px 10px;
      }
      div.heading .icon {
        grid-area: icon;
      }
      div.heading .header {
        grid-area: header;
      }
      div.heading .description {
        grid-area: description;
      }
    `;}};s([fe({attribute:!1})],Wr.prototype,"hass",void 0),s([fe()],Wr.prototype,"narrow",void 0),s([fe()],Wr.prototype,"config",void 0),s([fe()],Wr.prototype,"item",void 0),s([fe()],Wr.prototype,"areas",void 0),s([fe()],Wr.prototype,"alarmoConfig",void 0),s([fe()],Wr.prototype,"viewMode",void 0),s([fe()],Wr.prototype,"errors",void 0),Wr=s([ve("automation-editor-card")],Wr);const Qr="no_area",Yr=(e,a)=>({type:{width:"40px",renderer:t=>t.area!=Qr||e.config.master.enabled?t.type==on.Notification?W`
              <ha-icon icon="hass:message-text-outline" class="${t.enabled?"":"disabled"}"></ha-icon>
            `:W`
              <ha-icon icon="hass:flash" class="${t.enabled?"":"disabled"}"></ha-icon>
            `:W`
            ${a()}
            <ha-icon icon="mdi:alert" style="color: var(--error-color)"></ha-icon>
          `},name:{title:e.hass.localize("ui.common.name"),renderer:t=>W`
      ${t.area!=Qr||e.config.master.enabled?"":a()}
      <span class="${t.enabled?"":"disabled"}">${t.name}</span>
    `,width:"40%",grow:!0,text:!0,sortable:!0},event_name:{title:Ns("panels.actions.table.event",e.hass.language),width:"25%",hide:e.narrow,text:!0,sortable:!0,renderer:e=>W`
      <span class="${e.enabled?"":"disabled"}">${e.event_name}</span>
    `},area_name:{title:Ns("panels.actions.table.area",e.hass.language),width:"20%",hide:e.narrow,text:!0,sortable:!0,renderer:e=>W`
      <span class="${e.enabled?"":"disabled"}">${e.area_name}</span>
    `},enabled:{title:Ns("common.enabled",e.hass.language),width:"68px",align:"center",sortable:!0,renderer:a=>W`
      <ha-switch
        ?checked=${a.enabled}
        @click=${e=>e.stopPropagation()}
        @change=${t=>e.toggleEnable(t,a.automation_id)}
      ></ha-switch>
    `}}),Xr=(e,a)=>{var t;const i=e.getAreaForAutomation(a),s=a.triggers[0];return Object(Object.assign(Object.assign({},a),{id:a.automation_id,warning:!e.config.master.enabled&&!i,area:i||Qr,area_name:_n(i)?Er(i,e.areas,e.config).name:e.config.master.enabled?e.config.master.name:"–",event_name:(null==s?void 0:s.event)?(null===(t=Cr(s.event,e.hass))||void 0===t?void 0:t.name)||s.event:""}));},Jr="no_area";let eo=class extends De(pe){constructor(){super(...arguments),this.areas={},this.getAreaForAutomation=e=>{if(!this.config)return;const a=Nr(this.areas,this.config);let t=e.triggers[0].area;return _n(t)&&a.includes(t)?t:void 0;};}hassSubscribe(){return this._fetchData(),[this.hass.connection.subscribeMessage(()=>this._fetchData(),{type:"alarmo_plus_config_updated"})];}async _fetchData(){if(!this.hass)return;const e=await Te(this.hass);this.automations=Object.values(e),this.areas=await Ne(this.hass),this.config=await ze(this.hass);}firstUpdated(){var e;this.path.filter&&(this.selectedArea=null===(e=this.path.filter)||void 0===e?void 0:e.area),(async()=>{await we();})();}render(){if(!this.hass||!this.automations||!this.config)return W``;if("new_notification"==this.path.subpage||this.path.params.edit_notification)return zn(0,"new_notification"==this.path.subpage?Cn("notifications","new_notification"):Cn("notifications",{params:{edit_notification:String(this.path.params.edit_notification)}}),!0),W``;if("new_action"==this.path.subpage)return W`
        <automation-editor-card .hass=${this.hass} .narrow=${this.narrow}></automation-editor-card>
      `;if(this.path.params.edit_action){const e=this.automations.find(e=>e.automation_id==this.path.params.edit_action&&e.type==on.Action);return W`
        <automation-editor-card .hass=${this.hass} .narrow=${this.narrow} .item=${e}></automation-editor-card>
      `;}{const e=Yr(this,()=>W`
        <paper-tooltip animation-delay="0">
          ${Ns("panels.actions.cards.notifications.table.no_area_warning",this.hass.language)}
        </paper-tooltip>
      `),a=this.automations.filter(e=>e.type==on.Action).map(e=>Xr(this,e));return W`
        <ha-card header="${Ns("panels.actions.title",this.hass.language)}">
          <div class="card-content">${Ns("panels.actions.cards.actions.description",this.hass.language)}</div>

          <alarmo-table
            .hass=${this.hass}
            ?selectable=${!0}
            sortId="actions"
            .searchFields=${["name","event_name","area_name"]}
            .columns=${e}
            .data=${a}
            .filters=${this.getTableFilterOptions()}
            @row-click=${e=>zn(0,Cn("actions",{params:{edit_action:e.detail.id}}),!0)}
          >
            ${Ns("panels.actions.cards.actions.table.no_items",this.hass.language)}
          </alarmo-table>

          <div class="card-actions">
            <ha-button appearance="plain" @click=${this.addActionClick}>
              ${Ns("panels.actions.cards.actions.actions.new_action",this.hass.language)}
            </ha-button>
          </div>
        </ha-card>
      `;}}toggleEnable(e,a){Ee(this.hass,{automation_id:a,enabled:e.target.checked}).catch(a=>yn(a,e)).then();}getTableFilterOptions(){if(!this.hass)return;let e=Object.values(this.areas).map(e=>Object({value:e.area_id,name:e.name,badge:a=>a.filter(a=>a.area==e.area_id).length})).sort($n);Object.values(this.automations||[]).filter(e=>!this.getAreaForAutomation(e)).length&&(e=[{value:Jr,name:this.config.master.enabled?this.config.master.name:this.hass.localize("state_attributes.climate.preset_mode.none"),badge:e=>e.filter(e=>e.area==Jr).length},...e]);return{area:{name:Ns("components.table.filter.item",this.hass.language,"name",Ns("panels.actions.cards.new_action.fields.area.heading",this.hass.language)),items:e,value:this.selectedArea?[this.selectedArea]:[]}};}addActionClick(){zn(0,Cn("actions","new_action"),!0);}};eo.styles=Sn,s([fe()],eo.prototype,"hass",void 0),s([fe()],eo.prototype,"narrow",void 0),s([fe()],eo.prototype,"path",void 0),s([fe()],eo.prototype,"alarmEntity",void 0),s([fe()],eo.prototype,"automations",void 0),s([fe()],eo.prototype,"areas",void 0),s([fe()],eo.prototype,"config",void 0),s([fe()],eo.prototype,"selectedArea",void 0),eo=s([ve("alarm-view-actions")],eo);const ao=(e,a)=>{let t="";if("silent"==e.reason&&e.silent_for)t=Ns("panels.health.reasons.silent",a,"{time}",(e=>{const a=[[86400,"d"],[3600,"h"],[60,"min"]];for(const[t,i]of a)if(e>=t)return`${Math.round(e/t)} ${i}`;return`${Math.round(e)} s`;})(e.silent_for));else if(e.reason){const i=`panels.health.reasons.${e.reason}`,s=Ns(i,a);t=s&&s!==i?s:e.reason;}return null!==e.battery&&void 0!==e.battery&&(t=t?`${t} (${Math.round(e.battery)}%)`:`${Math.round(e.battery)}%`),t;};var to;!function(e){e[e.Yaml=0]="Yaml",e[e.UI=1]="UI";}(to||(to={}));let io=class extends pe{constructor(){super(...arguments),this.config={type:on.Notification,triggers:[{}],actions:[{}]},this.extraTargets=[],this.otherActions=[],this.viewMode=to.UI,this.errors={};}async firstUpdated(){if(await $e(),this.areas=await Ne(this.hass),this.alarmoConfig=await ze(this.hass),this.item){let e=[...this.item.actions];this.config=Object.assign(Object.assign({},this.item),{actions:[e[0],...e.slice(1)]});const[a,...t]=e;this.extraTargets=[],this.otherActions=[],t.forEach(e=>{const t=qr(this.hass).find(a=>a.service==e.service&&(a.entity_id||null)==(e.entity_id||null));t&&JSON.stringify(e.data||{})==JSON.stringify(a.data||{})?this.extraTargets.push(t.entity_id||t.service):this.otherActions.push(e);}),this.config=Object.assign(Object.assign({},this.config),{actions:[a]}),null===this.config.actions[0].entity_id&&Object.assign(this.config.actions,{0:vn(this.config.actions[0],"entity_id")}),this.config.triggers.length>1&&(this.config=Object.assign(Object.assign({},this.config),{triggers:[this.config.triggers[0]]}));let i=this.config.triggers[0].area;_n(i)&&!Nr(this.areas,this.alarmoConfig).includes(i)?i=void 0:null===i&&(i=0),this._setArea(new CustomEvent("value-changed",{detail:{value:i}}));}if(!_n(this.config.triggers[0].area)){const e=Nr(this.areas,this.alarmoConfig);1==e.length?this._setArea(new CustomEvent("value-changed",{detail:{value:e[0]}})):e.includes(0)&&this._setArea(new CustomEvent("value-changed",{detail:{value:0}}));}}render(){var e,a,t,i,s,n,r;return this.hass&&this.areas&&this.alarmoConfig?W`
      <div class="heading">
        <ha-icon-button .path=${Ps} @click=${this._cancelClick} class="icon"></ha-icon-button>
        <div class="header">${Ns("panels.actions.cards.new_notification.title",this.hass.language)}</div>
        <div class="description">
          ${Ns("panels.actions.cards.new_notification.description",this.hass.language)}
        </div>
      </div>
      <div class="section-header">${Ns("panels.actions.cards.new_notification.trigger",this.hass.language)}</div>
      <ha-card>
        <div class="card-content">
          <alarmo-settings-row .narrow=${this.narrow} .large=${!0} first>
            <span slot="heading">
              ${Ns("panels.actions.cards.new_notification.fields.event.heading",this.hass.language)}
            </span>
            <span slot="description">
              ${Ns("panels.actions.cards.new_notification.fields.event.description",this.hass.language)}
            </span>

            <alarmo-select
              .hass=${this.hass}
              .items=${Object.values(ln).map(e=>Cr(e,this.hass))}
              label=${Ns("panels.actions.cards.new_action.fields.event.heading",this.hass.language)}
              icons=${!0}
              .value=${this.config.triggers[0].event}
              @value-changed=${this._setEvent}
              ?invalid=${this.errors.event}
              showSearch
            ></alarmo-select>
          </alarmo-settings-row>

          ${Object.keys(this.areas).length>1?W`
                <alarmo-settings-row .narrow=${this.narrow} .large=${!0}>
                  <span slot="heading">
                    ${Ns("panels.actions.cards.new_action.fields.area.heading",this.hass.language)}
                  </span>
                  <span slot="description">
                    ${Ns("panels.actions.cards.new_action.fields.area.description",this.hass.language)}
                  </span>

                  <alarmo-select
                    .hass=${this.hass}
                    .items=${Nr(this.areas,this.alarmoConfig).map(e=>Er(e,this.areas,this.alarmoConfig))}
                    label=${Ns("panels.actions.cards.new_action.fields.area.heading",this.hass.language)}
                    .value=${String(this.config.triggers[0].area)}
                    @value-changed=${this._setArea}
                    ?invalid=${this.errors.area||!this.config.triggers[0].area&&!this.alarmoConfig.master.enabled}
                  ></alarmo-select>
                </alarmo-settings-row>
              `:""}

          ${Or.noModes(this.config.triggers[0].event)?"":W`
          <alarmo-settings-row .narrow=${this.narrow} .large=${!0} ?last=${!Or.applies(this.config.triggers[0].event)}>
            <span slot="heading">
              ${Ns("panels.actions.cards.new_notification.fields.mode.heading",this.hass.language)}
            </span>
            <span slot="description">
              ${Ns("panels.actions.cards.new_notification.fields.mode.description",this.hass.language)}
            </span>

            <alarmo-selector
              .hass=${this.hass}
              .items=${Lr(this.config.triggers[0].area,this.areas).map(e=>xr(e,this.hass))}
              label=${Ns("panels.actions.cards.new_action.fields.mode.heading",this.hass.language)}
              .value=${this.config.triggers[0].modes||[]}
              @value-changed=${this._setModes}
              ?invalid=${this.errors.modes}
            ></alarmo-selector>
          </alarmo-settings-row>
        `}

          <alarmo-trigger-filters
            .hass=${this.hass}
            .narrow=${this.narrow}
            .trigger=${this.config.triggers[0]}
            @filters-changed=${this._setFilters}
          ></alarmo-trigger-filters>
        </div>
      </ha-card>

      <div class="section-header">${Ns("panels.actions.cards.new_notification.action",this.hass.language)}</div>
      <ha-card>
        <div class="card-content">
          ${this.viewMode==to.UI?W`
                <alarmo-settings-row .narrow=${this.narrow} .large=${!0} first>
                  <span slot="heading">
                    ${Ns("panels.actions.cards.new_notification.fields.target.heading",this.hass.language)}
                  </span>
                  <span slot="description">
                    ${Ns("panels.actions.cards.new_notification.fields.target.description",this.hass.language)}
                  </span>

                  <alarmo-select
                    .hass=${this.hass}
                    .items=${Mr(this.hass,...qr(this.hass))}
                    ?disabled=${!qr(this.hass).length}
                    label=${Ns("panels.actions.cards.new_notification.fields.target.heading",this.hass.language)}
                    .value=${(null===(e=qr(this.hass).find(e=>e.entity_id==this.config.actions[0].entity_id&&e.service==this.config.actions[0].service))||void 0===e?void 0:e.entity_id)||(null===(a=qr(this.hass).find(e=>e.service==this.config.actions[0].service))||void 0===a?void 0:a.service)||void 0}
                    @value-changed=${this._setService}
                    ?invalid=${this.errors.service}
                    showSearch
                  ></alarmo-select>
                </alarmo-settings-row>

                ${this._primaryTargetValue()&&this._extraTargetOptions().length?W`
                      <alarmo-settings-row .narrow=${this.narrow} .large=${!0}>
                        <span slot="heading">
                          ${Ns("panels.actions.cards.new_notification.fields.extra_targets.heading",this.hass.language)}
                        </span>
                        <span slot="description">
                          ${Ns("panels.actions.cards.new_notification.fields.extra_targets.description",this.hass.language)}
                        </span>

                        <alarmo-selector
                          .hass=${this.hass}
                          .items=${this._extraTargetOptions()}
                          .value=${this.extraTargets}
                          label=${Ns("panels.actions.cards.new_notification.fields.extra_targets.heading",this.hass.language)}
                          showSearch
                          @value-changed=${this._setExtraTargets}
                        ></alarmo-selector>
                      </alarmo-settings-row>
                    `:""}

                ${this.config.actions[0].service&&"notify"!=An(this.config.actions[0].service)?"":W`
                      <alarmo-settings-row .narrow=${this.narrow}>
                        <span slot="heading">
                          ${Ns("panels.actions.cards.new_notification.fields.title.heading",this.hass.language)}
                        </span>
                        <span slot="description">
                          ${Ns("panels.actions.cards.new_notification.fields.title.description",this.hass.language)}
                        </span>

                        <ha-input
                          label="${Ns("panels.actions.cards.new_notification.fields.title.heading",this.hass.language)}"
                          .value=${(null===(t=this.config.actions[0].data)||void 0===t?void 0:t.title)||""}
                          .placeholder=${this._titlePlaceholder()}
                          @input=${this._setTitle}
                          ?invalid=${this.errors.title}
                        ></ha-input>
                      </alarmo-settings-row>
                    `}
                ${this.config.actions[0].service&&"tts"==An(this.config.actions[0].service)?W`
                      <alarmo-settings-row .narrow=${this.narrow} .large=${!0} first>
                        <span slot="heading">
                          ${Ns("panels.actions.cards.new_action.fields.entity.heading",this.hass.language)}
                        </span>
                        <span slot="description">
                          ${Ns("panels.actions.cards.new_action.fields.entity.description",this.hass.language)}
                        </span>

                        <alarmo-select
                          .hass=${this.hass}
                          .items=${Hr("tts.speak"==this.config.actions[0].service?Vr(this.hass,"tts"):Vr(this.hass,"media_player","tts"),this.hass)}
                          label=${Ns("panels.actions.cards.new_action.fields.entity.heading",this.hass.language)}
                          .value=${(null===(i=this.config.actions[0].data)||void 0===i?void 0:i.entity_id)||""}
                          @value-changed=${this._setEntity}
                          ?invalid=${this.errors.entity}
                          showSearch
                        ></alarmo-select>
                      </alarmo-settings-row>
                    `:""}

                  
                ${this.config.actions[0].service&&"tts.speak"==this.config.actions[0].service?W`
                      <alarmo-settings-row .narrow=${this.narrow} .large=${!0}>
                        <span slot="heading">
                          ${Ns("panels.actions.cards.new_notification.fields.media_player_entity.heading",this.hass.language)}
                        </span>
                        <span slot="description">
                          ${Ns("panels.actions.cards.new_notification.fields.media_player_entity.description",this.hass.language)}
                        </span>

                        <alarmo-select
                          .hass=${this.hass}
                          .items=${Hr(Vr(this.hass,"media_player"),this.hass)}
                          label=${Ns("panels.actions.cards.new_notification.fields.media_player_entity.heading",this.hass.language)}
                          .value=${(null===(s=this.config.actions[0].data)||void 0===s?void 0:s.media_player_entity_id)||""}
                          @value-changed=${this._setMediaPlayerEntity}
                          .icons=${!0}
                          showSearch
                          ?invalid=${this.errors.media_player_entity}
                        ></alarmo-select>
                      </alarmo-settings-row>
                    `:""}

                <alarmo-settings-row .narrow=${this.narrow} .large=${!0} last>
                  <span slot="heading">
                    ${Ns("panels.actions.cards.new_notification.fields.message.heading",this.hass.language)}
                  </span>
                  <span slot="description">
                    ${Ns("panels.actions.cards.new_notification.fields.message.description",this.hass.language)}
                  </span>

                  <ha-selector
                    .hass=${this.hass}
                    .selector=${Object({text:{multiline:!0,type:"text"}})}
                    id="message"
                    label="${Ns("panels.actions.cards.new_notification.fields.message.heading",this.hass.language)}"
                    placeholder=${this._messagePlaceholder()}
                    .value=${(null===(n=this.config.actions[0].data)||void 0===n?void 0:n.message)||""}
                    @value-changed=${e=>{this._setMessage(e.detail.value);}}
                    ?invalid=${this.errors.message}
                  ></ha-selector>
                  ${this.errors.message?W`
                   <span class="error-message">
                      ${this.hass.localize("ui.common.error_required")}
                    </span>
                  `:X}
                  ${this.config.triggers[0].event?W`
                        <div style="margin-top: 10px">
                          <span style="padding-right: 10px">
                            ${Ns("panels.actions.cards.new_notification.fields.message.insert_wildcard",this.hass.language)}:
                          </span>
                          <alarmo-chip-set
                            selectable
                            .items=${((e,a)=>{let t=[];return t=[],e&&![ln.Pending,ln.Triggered,ln.ArmFailure].includes(e)||(t=[...t,{name:"Open Sensors",value:"{{open_sensors}}"}]),e&&![ln.SensorProblem,ln.SensorOk].includes(e)||(t=[...t,{name:"Sensor Name",value:"{{sensor_name}}"},{name:"Sensor Problem",value:"{{sensor_reason}}"},{name:"Sensor Status",value:"{{sensor_status}}"},{name:"Sensors Needing Attention",value:"{{problem_sensors}}"}]),e&&![ln.Armed].includes(e)||(t=[...t,{name:"Bypassed Sensors",value:"{{bypassed_sensors}}"}]),(!e||(null==a?void 0:a.code_arm_required)&&[ln.Armed,ln.Arming,ln.ArmFailure].includes(e)||(null==a?void 0:a.code_disarm_required)&&[ln.Disarmed,ln.Untriggered].includes(e))&&(t=[...t,{name:"Changed By",value:"{{changed_by}}"}]),e&&![ln.Armed,ln.Arming,ln.Pending,ln.Triggered,ln.ArmFailure].includes(e)||(t=[...t,{name:"Arm Mode",value:"{{arm_mode}}"}]),e&&![ln.Arming,ln.Pending].includes(e)||(t=[...t,{name:"Delay",value:"{{delay}}"}]),t;})(this.config.triggers[0].event,this.alarmoConfig)}
                            @value-changed=${e=>this._insertWildCard(e.detail)}
                          ></alarmo-chip-set>
                        </div>
                      `:""}
                </alarmo-settings-row>

                ${null!==this._getOpenSensorsFormat()?W`
                      <alarmo-settings-row .narrow=${this.narrow} .large=${!0}>
                        <span slot="heading">
                          ${Ns("panels.actions.cards.new_notification.fields.open_sensors_format.heading",this.hass.language)}
                        </span>

                        <span slot="description">
                          ${Ns("panels.actions.cards.new_notification.fields.open_sensors_format.description",this.hass.language)}
                        </span>

                        <alarmo-select
                          .hass=${this.hass}
                          .items=${(e=>{let a=[];return a="en"!=e.language?[...a,{value:"{{open_sensors}}",name:`${Ns("panels.actions.cards.new_notification.fields.open_sensors_format.options.default",e.language)} (${e.translationMetadata.translations.en.nativeName})`},{value:`{{open_sensors|lang=${e.language}}}`,name:`${Ns("panels.actions.cards.new_notification.fields.open_sensors_format.options.default",e.language)} (${e.translationMetadata.translations[e.language].nativeName})`}]:[...a,{value:"{{open_sensors}}",name:Ns("panels.actions.cards.new_notification.fields.open_sensors_format.options.default",e.language)}],a=[...a,{value:"{{open_sensors|format=short}}",name:Ns("panels.actions.cards.new_notification.fields.open_sensors_format.options.short",e.language)}],a;})(this.hass)}
                          .value=${this._getOpenSensorsFormat(!0)}
                          @value-changed=${this._setOpenSensorsFormat}
                        ></alarmo-select>
                      </alarmo-settings-row>
                    `:""}
                ${null!==this._getArmModeFormat()&&(Rr(this.hass).length>1||1==Rr(this.hass).length&&Rr(this.hass)[0].value!=this._getArmModeFormat())?W`
                      <alarmo-settings-row .narrow=${this.narrow} .large=${!0}>
                        <span slot="heading">
                          ${Ns("panels.actions.cards.new_notification.fields.arm_mode_format.heading",this.hass.language)}
                        </span>

                        <span slot="description">
                          ${Ns("panels.actions.cards.new_notification.fields.arm_mode_format.description",this.hass.language)}
                        </span>

                        <alarmo-select
                          .hass=${this.hass}
                          .items=${Rr(this.hass)}
                          .value=${this._getArmModeFormat(!0)}
                          @value-changed=${this._setArmModeFormat}
                        ></alarmo-select>
                      </alarmo-settings-row>
                    `:""}
              `:W`
                <h2>${Ns("components.editor.edit_in_yaml",this.hass.language)}</h2>

                <ha-yaml-editor
                  .defaultValue=${this.config.actions[0]||""}
                  @value-changed=${this._setYaml}
                ></ha-yaml-editor>

                ${this.errors.service||this.errors.title||this.errors.message||this.errors.entity||this.errors.media_player_entity?W`
                      <span class="error-message">
                        ${this.hass.localize("ui.errors.config.key_missing","key",Object.entries(this.errors).find(([e,a])=>a&&["service","title","message","entity","media_player_entity"].includes(e))[0])}
                      </span>
                    `:""}
              `}
        </div>

        <div class="toggle-button">
          <ha-button appearance="filled" @click=${this._toggleYamlMode}>
            <ha-icon slot="start" icon="hass:shuffle-variant"></ha-icon>
            ${this.viewMode==to.Yaml?Ns("components.editor.ui_mode",this.hass.language):Ns("components.editor.yaml_mode",this.hass.language)}
          </ha-button>
        </div>

        <div class="card-actions">
          <ha-button appearance="plain" ?disabled=${!this._validAction()} @click=${this._testClick}>
            ${Ns("panels.actions.cards.new_notification.actions.test",this.hass.language)}
            <ha-icon slot="end" icon="hass:arrow-right"></ha-icon>
          </ha-button>
        </div>
      </ha-card>

      <div class="section-header">${Ns("panels.actions.cards.new_notification.options",this.hass.language)}</div>
      <ha-card>
        <div class="card-content">
          <alarmo-settings-row .narrow=${this.narrow} .large=${!0} first>
            <span slot="heading">
              ${Ns("panels.actions.cards.new_notification.fields.name.heading",this.hass.language)}
            </span>
            <span slot="description">
              ${Ns("panels.actions.cards.new_notification.fields.name.description",this.hass.language)}
            </span>

            <ha-input
              label="${Ns("panels.actions.cards.new_notification.fields.name.heading",this.hass.language)}"
              .placeholder=${this._namePlaceholder()}
              .value=${this.config.name||""}
              @input=${this._setName}
              ?invalid=${this.errors.name}
            ></ha-input>
          </alarmo-settings-row>

          ${(null===(r=this.item)||void 0===r?void 0:r.automation_id)?W`
                <alarmo-settings-row .narrow=${this.narrow}>
                  <span slot="heading">
                    ${Ns("panels.actions.cards.new_notification.fields.delete.heading",this.hass.language)}
                  </span>
                  <span slot="description">
                    ${Ns("panels.actions.cards.new_notification.fields.delete.description",this.hass.language)}
                  </span>
                  <div>
                    <ha-button appearance="filled" variant="danger" @click=${this._deleteClick}>
                      <ha-icon slot="start" icon="hass:trash-can-outline"></ha-icon>
                      ${this.hass.localize("ui.common.delete")}
                    </ha-button>
                  </div>
                </alarmo-settings-row>
              `:""}
        </div>
      </ha-card>

      <div class="actions">
        <ha-button appearance="filled" @click=${this._saveClick} style="width: 100%">
          <ha-icon slot="start" icon="hass:content-save-outline"></ha-icon>
          ${this.hass.localize("ui.common.save")}
        </ha-button>
      </div>
    `:W``;}_setEvent(e){e.stopPropagation();const a=e.target.value;let t=this.config.triggers;Object.assign(t,{0:Object.assign(Object.assign({},t[0]),{event:a})}),this.config=Object.assign(Object.assign({},this.config),{triggers:t}),Object.keys(this.errors).includes("event")&&this._validateConfig();}_setArea(e){var a;e.stopPropagation();let t=e.detail.value;"0"===t&&(t=0);let i=this.config.triggers;Object.assign(i,{0:Object.assign(Object.assign({},i[0]),{area:t})});const s=Lr(t,this.areas);(null===(a=i[0].modes)||void 0===a?void 0:a.length)&&this._setModes(new CustomEvent("value-changed",{detail:{value:i[0].modes.filter(e=>s.includes(e))}})),this.config=Object.assign(Object.assign({},this.config),{triggers:i}),Object.keys(this.errors).includes("area")&&this._validateConfig();}_setFilters(e){e.stopPropagation();const a=this.config.triggers;Object.assign(a,{0:Object.assign(Object.assign({},a[0]),e.detail)}),this.config=Object.assign(Object.assign({},this.config),{triggers:a});}_setModes(e){e.stopPropagation();const a=e.detail.value;let t=this.config.triggers;Object.assign(t,{0:Object.assign(Object.assign({},t[0]),{modes:a})}),this.config=Object.assign(Object.assign({},this.config),{triggers:t}),Object.keys(this.errors).includes("modes")&&this._validateConfig();}_primaryTargetValue(){var e,a;const t=this.config.actions[0],i=qr(this.hass);return(null===(e=i.find(e=>e.entity_id&&e.entity_id==t.entity_id&&e.service==t.service))||void 0===e?void 0:e.entity_id)||(null===(a=i.find(e=>!e.entity_id&&e.service==t.service))||void 0===a?void 0:a.service);}_extraTargetOptions(){const e=this._primaryTargetValue(),a=this.config.actions[0].service?An(this.config.actions[0].service):"";if("notify"!=a&&"telegram_bot"!=a)return[];const t=qr(this.hass).filter(a=>["notify","telegram_bot"].includes(An(a.service))&&(a.entity_id||a.service)!=e);return Mr(this.hass,...t);}_setExtraTargets(e){e.stopPropagation(),this.extraTargets=e.detail.value;}_setService(e){e.stopPropagation();const a=String(e.detail.value);let t=qr(this.hass).find(e=>e.entity_id==a||e.service==a),i=this.config.actions;Object.assign(i,{0:Object.assign(Object.assign({},t),vn(i[0],"service","entity_id"))}),this.config=Object.assign(Object.assign({},this.config),{actions:i}),(Object.keys(this.errors).includes("service")||Object.keys(this.errors).includes("entity"))&&this._validateConfig();}_setTitle(e){e.stopPropagation();const a=e.target.value;let t=this.config.actions;Object.assign(t,{0:Object.assign(Object.assign({},t[0]),{service:t[0].service||"",data:Object.assign(Object.assign({},t[0].data||{}),{title:a})})}),this.config=Object.assign(Object.assign({},this.config),{actions:t}),Object.keys(this.errors).includes("title")&&this._validateConfig();}_setEntity(e){e.stopPropagation();const a=e.target.value;let t=this.config.actions;Object.assign(t,{0:Object.assign(Object.assign({},t[0]),{service:t[0].service||"",data:Object.assign(Object.assign({},t[0].data||{}),{entity_id:a})})}),this.config=Object.assign(Object.assign({},this.config),{actions:t}),Object.keys(this.errors).includes("entity")&&this._validateConfig();}_setMediaPlayerEntity(e){e.stopPropagation();const a=e.target.value;let t=this.config.actions;Object.assign(t,{0:Object.assign(Object.assign({},t[0]),{service:t[0].service||"",data:Object.assign(Object.assign({},t[0].data||{}),{media_player_entity_id:a})})}),this.config=Object.assign(Object.assign({},this.config),{actions:t}),Object.keys(this.errors).includes("media_player_entity")&&this._validateConfig();}_setMessage(e){let a=this.config.actions;Object.assign(a,{0:Object.assign(Object.assign({},a[0]),{service:a[0].service||"",data:Object.assign(Object.assign({},a[0].data||{}),{message:e})})}),this.config=Object.assign(Object.assign({},this.config),{actions:a}),Object.keys(this.errors).includes("message")&&this._validateConfig();}_setName(e){e.stopPropagation();const a=e.target.value;this.config=Object.assign(Object.assign({},this.config),{name:a});}_setYaml(e){const a=e.detail.value;let t={};Kr(null==a?void 0:a.service)&&(t=Object.assign(Object.assign({},t),{service:String(a.service)})),Fr(null==a?void 0:a.data)&&(t=Object.assign(Object.assign({},t),{data:a.data})),Object.keys(t).length&&(this.config=Object.assign(Object.assign({},this.config),{actions:Object.assign(this.config.actions,{0:Object.assign(Object.assign({},this.config.actions[0]),t)})})),Object.keys(this.errors).some(e=>["service","message","title"].includes(e))&&this._validateConfig();}_validateConfig(){var e;this.errors={};const a=this._parseAutomation(),t=a.triggers[0];t.event&&Object.values(ln).includes(t.event)||(this.errors=Object.assign(Object.assign({},this.errors),{event:!0})),_n(t.area)&&Nr(this.areas,this.alarmoConfig).includes(t.area)||(this.errors=Object.assign(Object.assign({},this.errors),{area:!0})),(t.modes||[]).every(e=>Lr(t.area,this.areas).includes(e))||(this.errors=Object.assign(Object.assign({},this.errors),{modes:!0}));const i=a.actions[0];return!i.service||!qr(this.hass).find(e=>e.service==i.service&&e.entity_id==i.entity_id)&&"script"!=An(i.service)?this.errors=Object.assign(Object.assign({},this.errors),{service:!0}):!i.service||"tts"!=An(i.service)||Object.keys(i.data||{}).includes("entity_id")&&Vr(this.hass,"media_player","tts").includes(i.data.entity_id)||(this.errors=Object.assign(Object.assign({},this.errors),{entity:!0})),i.service&&"tts.speak"==i.service&&(this.errors.entity||Vr(this.hass,"tts").includes(i.data.entity_id)||(this.errors=Object.assign(Object.assign({},this.errors),{entity:!0})),Object.keys(i.data||{}).includes("media_player_entity_id")&&Vr(this.hass,"media_player").includes(i.data.media_player_entity_id)||(this.errors=Object.assign(Object.assign({},this.errors),{media_player_entity:!0}))),Ir(null===(e=i.data)||void 0===e?void 0:e.message)||(this.errors=Object.assign(Object.assign({},this.errors),{message:!0})),Ir(a.name)||(this.errors=Object.assign(Object.assign({},this.errors),{name:!0})),!Object.values(this.errors).length;}_validAction(){var e;const a=this._parseAutomation().actions[0];return a.service&&("script"==An(a.service)||qr(this.hass).find(e=>e.service==a.service&&e.entity_id==a.entity_id))&&Ir(null===(e=a.data)||void 0===e?void 0:e.message);}_insertWildCard(e){var a,t,i;let s=this.shadowRoot.querySelector("#message"),n=(null===(a=this.config.actions[0].data)||void 0===a?void 0:a.message)||"";if(s){let e=null===(t=s.shadowRoot)||void 0===t?void 0:t.querySelector("ha-selector-text");e&&(s=e),e=null===(i=s.shadowRoot)||void 0===i?void 0:i.querySelector("ha-textarea"),e&&(s=e),s.focus();}n=s&&_n(s.selectionStart)&&_n(s.selectionEnd)?n.substring(0,s.selectionStart)+e+n.substring(s.selectionEnd,n.length):n+e,this._setMessage(n);}_toggleYamlMode(){if(this.viewMode=this.viewMode==to.UI?to.Yaml:to.UI,this.viewMode==to.Yaml){let e=Object.assign({},this.config.actions[0]),a="object"==typeof e.data&&_n(e.data)?e.data:{};e=Object.assign(Object.assign({},e),{service:e.service||""}),a.message||(a=Object.assign(Object.assign({},a),{message:""})),qr(this.hass).find(a=>a.service==e.service&&a.entity_id==e.entity_id)&&("notify"!=An(e.service)||a.title||(a=Object.assign(Object.assign({},a),{title:""})),"tts"!=An(e.service)||a.entity_id||(a=Object.assign(Object.assign({},a),{entity_id:""}))),e=Object.assign(Object.assign({},e),{data:a}),this.config=Object.assign(Object.assign({},this.config),{actions:Object.assign(this.config.actions,{0:e})});}}_namePlaceholder(){const e=this.config.triggers[0].event,a=this.config.actions[0].service?An(this.config.actions[0].service):null;if(!e)return"";if("notify"==a){const a=Mr(this.hass,this.config.actions[0]);return a.length?Ns(`panels.actions.cards.new_notification.fields.name.placeholders.${e}`,this.hass.language,"{target}",a[0].name):"";}if("tts"==a){const a="object"==typeof this.config.actions[0].data&&_n(this.config.actions[0].data)?this.config.actions[0].data.entity_id:null;if(!a||!this.hass.states[a])return"";const t=mn(this.hass.states[a]);return Ns(`panels.actions.cards.new_notification.fields.name.placeholders.${e}`,this.hass.language,"{target}",t);}if("telegram_bot"==a){const t=hn(a);return Ns(`panels.actions.cards.new_notification.fields.name.placeholders.${e}`,this.hass.language,"{target}",t);}return"";}_titlePlaceholder(){const e=this.config.triggers[0].event;return e!=ln.SensorProblem&&e!=ln.SensorOk?"":Ns(`panels.actions.cards.new_notification.fields.title.placeholders.${e}`,this.hass.language);}_messagePlaceholder(){const e=this.config.triggers[0].event;return e?Ns(`panels.actions.cards.new_notification.fields.message.placeholders.${e}`,this.hass.language):"";}_parseAutomation(){var e,a;let t=Object.assign({},this.config),i=t.actions[0];!Ir(null===(e=i.data)||void 0===e?void 0:e.message)&&this.viewMode==to.UI&&this._messagePlaceholder()&&(i=Object.assign(Object.assign({},i),{data:Object.assign(Object.assign({},i.data),{message:this._messagePlaceholder()})}),Object.assign(t,{actions:Object.assign(t.actions,{0:i})})),Ir(null===(a=i.data)||void 0===a?void 0:a.title)||this.viewMode!=to.UI||!this._titlePlaceholder()||i.service&&"notify"!=An(i.service)||(i=Object.assign(Object.assign({},i),{data:Object.assign(Object.assign({},i.data),{title:this._titlePlaceholder()})}),Object.assign(t,{actions:Object.assign(t.actions,{0:i})}));const s=this.extraTargets.map(e=>qr(this.hass).find(a=>a.entity_id==e||a.service==e)).filter(_n).filter(e=>(e.entity_id||e.service)!=this._primaryTargetValue()).map(e=>Object.assign(Object.assign({},e),{data:Object.assign({},i.data||{})}));return Object.assign(t,{actions:[i,...s,...this.otherActions]}),!Ir(t.name)&&this._namePlaceholder()&&(t=Object.assign(Object.assign({},t),{name:this._namePlaceholder()})),t;}_getOpenSensorsFormat(e=!1){var a;const t=((null===(a=this.config.actions[0].data)||void 0===a?void 0:a.message)||"").match(/{{open_sensors(\|[^}]+)?}}/);return null!==t?t[0]:e?"{{open_sensors}}":null;}_setOpenSensorsFormat(e){var a;e.stopPropagation();const t=String(e.detail.value);let i=(null===(a=this.config.actions[0].data)||void 0===a?void 0:a.message)||"";i=i.replace(/{{open_sensors(\|[^}]+)?}}/,t);let s=this.config.actions;Object.assign(s,{0:Object.assign(Object.assign({},s[0]),{service:s[0].service||"",data:Object.assign(Object.assign({},s[0].data||{}),{message:i})})}),this.config=Object.assign(Object.assign({},this.config),{actions:s});}_getArmModeFormat(e=!1){var a;const t=((null===(a=this.config.actions[0].data)||void 0===a?void 0:a.message)||"").match(/{{arm_mode(\|[^}]+)?}}/);return null!==t?t[0]:e?"{{arm_mode}}":null;}_setArmModeFormat(e){var a;e.stopPropagation();const t=String(e.detail.value);let i=(null===(a=this.config.actions[0].data)||void 0===a?void 0:a.message)||"";i=i.replace(/{{arm_mode(\|[^}]+)?}}/,t);let s=this.config.actions;Object.assign(s,{0:Object.assign(Object.assign({},s[0]),{service:s[0].service||"",data:Object.assign(Object.assign({},s[0].data||{}),{message:i})})}),this.config=Object.assign(Object.assign({},this.config),{actions:s});}_saveClick(e){if(!this._validateConfig())return;let a=this._parseAutomation();Lr(a.triggers[0].area,this.areas).every(e=>{var t;return null===(t=a.triggers[0].modes)||void 0===t?void 0:t.includes(e);})&&(a=Object.assign(Object.assign({},a),{triggers:Object.assign(a.triggers,{0:Object.assign(Object.assign({},a.triggers[0]),{modes:[]})})})),this.item&&(a=Object.assign(Object.assign({},a),{automation_id:this.item.automation_id})),Ee(this.hass,a).catch(a=>yn(a,e)).then(()=>this._cancelClick());}_deleteClick(e){var a;(null===(a=this.item)||void 0===a?void 0:a.automation_id)&&Me(this.hass,this.item.automation_id).catch(a=>yn(a,e)).then(()=>this._cancelClick());}async _testSamples(){var e,a;let t=[],i=[];try{t=Object.keys(await Ae(this.hass)).map(e=>{var a;return(null===(a=this.hass.states[e])||void 0===a?void 0:a.attributes.friendly_name)||e;}),i=Object.values(await He(this.hass));}catch(e){}const s=i.filter(e=>["check","failed"].includes(e.status)),n=i.filter(e=>null!==e.battery).sort((e,a)=>e.battery-a.battery)[0],r=s[0]||i.find(e=>"watch"==e.status)||n||i[0],o=this.config.triggers[0].event,d=this.hass.language,l=!!s.length,c=o==ln.SensorOk?"":ao(l?s[0]:{reason:"battery_low",silent_for:void 0,battery:Math.min(null!==(e=null==r?void 0:r.battery)&&void 0!==e?e:15,15)},d),h=o==ln.SensorOk?"ok":l?s[0].status:"check",m=(l?s:r?[r]:[]).map(e=>`${e.name} (${l?ao(e,d):c})`);return{names:t.slice(0,2),sensorName:(null==r?void 0:r.name)||"Some Example Sensor",reason:c,status:h,problemList:m.join(", ")||"Some Example Sensor (battery low)",user:(null===(a=this.hass.user)||void 0===a?void 0:a.name)||"Some Example User"};}async _testClick(e){const a=this._parseAutomation();let t=Object.assign({},a.actions[0]);const i=await this._testSamples(),s=i.names.length?i.names:["Some Example Sensor"];let n=t.data.message;n=n.replace("{{open_sensors|format=short}}",s.join(", ")),n=n.replace(/{{open_sensors(\|[^}]+)?}}/,s.map(e=>`${e} is open`).join(", ")),n=n.replace("{{bypassed_sensors}}",s[s.length-1]),n=n.replace(/{{arm_mode(\|[^}]+)?}}/,"Armed away"),n=n.replace("{{changed_by}}",i.user),n=n.replace("{{delay}}","30"),n=n.replace("{{sensor_name}}",i.sensorName),n=n.replace("{{sensor_reason}}",i.reason),n=n.replace("{{sensor_status}}",i.status),n=n.replace("{{problem_sensors}}",i.problemList),n=`${Ns("panels.actions.cards.new_notification.test_prefix",this.hass.language)} ${n}`,t=Object.assign(Object.assign({},t),{data:Object.assign(Object.assign({},t.data),{message:n})});const r=a.actions.map(e=>Object.assign(Object.assign({},vn(Object.assign(Object.assign({},e),{data:Object.assign(Object.assign({},e.data),{message:n})}),"service")),{action:e.service}));this.hass.callWS({type:"execute_script",sequence:r}).then().catch(a=>{fn(e,a.message);});}_cancelClick(){zn(0,Cn("notifications"),!0);}static get styles(){return h`
      div.content {
        padding: 28px 20px 0;
        max-width: 1040px;
        margin: 0 auto;
        display: flex;
        flex-direction: column;
      }
      div.header {
        font-size: 24px;
        font-weight: 400;
        letter-spacing: -0.012em;
        line-height: 32px;
        opacity: var(--dark-primary-opacity);
      }
      div.section-header {
        font-size: 18px;
        font-weight: 400;
        letter-spacing: -0.012em;
        line-height: 32px;
        opacity: var(--dark-primary-opacity);
        margin: 20px 0px 5px 10px;
      }
      div.actions {
        padding: 20px 0px 30px 0px;
      }
      .toggle-button {
        position: absolute;
        right: 20px;
        top: 20px;
      }
      h2 {
        margin-top: 10px;
        font-size: 24px;
        font-weight: 400;
        letter-spacing: -0.012em;
      }
      span.error-message {
        color: var(--error-color);
      }
      div.heading {
        display: grid;
        grid-template-areas:
          'header icon'
          'description icon';
        grid-template-rows: 1fr 1fr;
        grid-template-columns: 1fr 48px;
        margin: 20px 0px 10px 10px;
      }
      div.heading .icon {
        grid-area: icon;
      }
      div.heading .header {
        grid-area: header;
      }
      div.heading .description {
        grid-area: description;
      }
      ha-textarea[invalid] {
        --mdc-text-field-idle-line-color: var(--mdc-theme-error);
        --mdc-text-field-label-ink-color: var(--mdc-theme-error);
      }
    `;}};s([fe({attribute:!1})],io.prototype,"hass",void 0),s([fe()],io.prototype,"narrow",void 0),s([fe()],io.prototype,"config",void 0),s([fe()],io.prototype,"item",void 0),s([fe()],io.prototype,"areas",void 0),s([fe()],io.prototype,"alarmoConfig",void 0),s([fe()],io.prototype,"extraTargets",void 0),s([fe()],io.prototype,"viewMode",void 0),s([fe()],io.prototype,"errors",void 0),io=s([ve("notification-editor-card")],io);const so="no_area";let no=class extends De(pe){constructor(){super(...arguments),this.areas={},this.getAreaForAutomation=e=>{if(!this.config)return;const a=Nr(this.areas,this.config);let t=e.triggers[0].area;return _n(t)&&a.includes(t)?t:void 0;};}hassSubscribe(){return this._fetchData(),[this.hass.connection.subscribeMessage(()=>this._fetchData(),{type:"alarmo_plus_config_updated"})];}async _fetchData(){if(!this.hass)return;const e=await Te(this.hass);this.automations=Object.values(e),this.areas=await Ne(this.hass),this.config=await ze(this.hass);}firstUpdated(){var e;this.path.filter&&(this.selectedArea=null===(e=this.path.filter)||void 0===e?void 0:e.area),(async()=>{await we();})();}render(){if(!this.hass||!this.automations||!this.config)return W``;if("new_notification"==this.path.subpage)return W`
        <notification-editor-card .hass=${this.hass} .narrow=${this.narrow}></notification-editor-card>
      `;if(this.path.params.edit_notification){const e=this.automations.find(e=>e.automation_id==this.path.params.edit_notification&&e.type==on.Notification);return W`
        <notification-editor-card .hass=${this.hass} .narrow=${this.narrow} .item=${e}></notification-editor-card>
      `;}{const e=Yr(this,()=>W`
        <paper-tooltip animation-delay="0">
          ${Ns("panels.actions.cards.notifications.table.no_area_warning",this.hass.language)}
        </paper-tooltip>
      `),a=this.automations.filter(e=>e.type==on.Notification).map(e=>Xr(this,e));return W`
        <ha-card header="${Ns("panels.actions.cards.notifications.title",this.hass.language)}">
          <div class="card-content">
            ${Ns("panels.actions.cards.notifications.description",this.hass.language)}
          </div>

          <alarmo-table
            .hass=${this.hass}
            ?selectable=${!0}
            sortId="notifications"
            .searchFields=${["name","event_name","area_name"]}
            .columns=${e}
            .data=${a}
            .filters=${this.getTableFilterOptions()}
            @row-click=${e=>zn(0,Cn("notifications",{params:{edit_notification:e.detail.id}}),!0)}
          >
            ${Ns("panels.actions.cards.notifications.table.no_items",this.hass.language)}
          </alarmo-table>

          <div class="card-actions">
            <ha-button appearance="plain" @click=${this.addNotificationClick}>
              ${Ns("panels.actions.cards.notifications.actions.new_notification",this.hass.language)}
            </ha-button>
          </div>
        </ha-card>
      `;}}toggleEnable(e,a){Ee(this.hass,{automation_id:a,enabled:e.target.checked}).catch(a=>yn(a,e)).then();}getTableFilterOptions(){if(!this.hass)return;let e=Object.values(this.areas).map(e=>Object({value:e.area_id,name:e.name,badge:a=>a.filter(a=>a.area==e.area_id).length})).sort($n);Object.values(this.automations||[]).filter(e=>!this.getAreaForAutomation(e)).length&&(e=[{value:so,name:this.config.master.enabled?this.config.master.name:this.hass.localize("state_attributes.climate.preset_mode.none"),badge:e=>e.filter(e=>e.area==so).length},...e]);return{area:{name:Ns("components.table.filter.item",this.hass.language,"name",Ns("panels.actions.cards.new_action.fields.area.heading",this.hass.language)),items:e,value:this.selectedArea?[this.selectedArea]:[]}};}addNotificationClick(){zn(0,Cn("notifications","new_notification"),!0);}};no.styles=Sn,s([fe()],no.prototype,"hass",void 0),s([fe()],no.prototype,"narrow",void 0),s([fe()],no.prototype,"path",void 0),s([fe()],no.prototype,"alarmEntity",void 0),s([fe()],no.prototype,"automations",void 0),s([fe()],no.prototype,"areas",void 0),s([fe()],no.prototype,"config",void 0),s([fe()],no.prototype,"selectedArea",void 0),no=s([ve("alarm-view-notifications")],no);const ro=["armed_away","armed_home","armed_night","armed_custom_bypass","armed_vacation"],oo=["light","switch","cover","media_player","input_boolean","input_select","select","fan","group","automation","script"],lo=e=>e.callWS({type:"alarmo_plus/presence"}),co=e=>{history.pushState({alarmoFromList:!0},"",e),cn(window,"location-changed",{replace:!1});};let ho=class extends pe{constructor(){super(...arguments),this.data={name:"",entities:[],labels:[],delta:7,random:0,interval:30,restore_states:!1,unavailable_as_off:!1,brightness:0,modes:[],keep_on_entities:[],illuminance_entity:"",illuminance_threshold:50,variety:!0,same_day_type:!0},this.labels=[],this.loaded=!1,this.activeTab="general";}async firstUpdated(){if(this.item){const e=await lo(this.hass);e[this.item]&&(this.data=Object.assign({},e[this.item]));}try{this.labels=await this.hass.callWS({type:"config/label_registry/list"});}catch(e){this.labels=[];}this.activeTab=this.item&&this.stateObj?"status":"general",this.loaded=!0;}get stateObj(){return this.data.entity_id?this.hass.states[this.data.entity_id]:void 0;}entityOptions(){return Object.keys(this.hass.states).filter(e=>oo.includes(e.split(".")[0])).filter(e=>e!=this.data.entity_id).map(e=>({value:e,name:this.hass.states[e].attributes.friendly_name||e,description:e,icon:this.hass.states[e].attributes.icon})).sort($n);}lightOptions(){return this.entityOptions().filter(e=>e.value.startsWith("light.")||e.value.startsWith("switch."));}illuminanceOptions(){return Object.keys(this.hass.states).filter(e=>{if(!e.startsWith("sensor."))return!1;const a=this.hass.states[e].attributes;return"illuminance"==a.device_class||"lx"==a.unit_of_measurement||"lux"==a.unit_of_measurement;}).map(e=>({value:e,name:this.hass.states[e].attributes.friendly_name||e,description:e})).sort($n);}toggleMode(e,a){const t=this.data.modes.filter(a=>a!=e);this.data=Object.assign(Object.assign({},this.data),{modes:a?[...t,e]:t});}renderModes(){const e=this.hass.language,a=a=>Ns(`panels.presence.cards.editor.${a}`,e);return W`
      <alarmo-settings-row .narrow=${this.narrow}>
        <span slot="heading">${a("fields.modes.heading")}</span>
        <span slot="description">${a("fields.modes.description")}</span>
        <div class="checkbox-list">
          ${ro.map(a=>{const t=this.data.modes.includes(a);return W`
              <div>
                <ha-checkbox
                  ?checked=${t}
                  @change=${e=>this.toggleMode(a,e.target.checked)}
                ></ha-checkbox>
                <span @click=${()=>this.toggleMode(a,!t)}>
                  ${Ns(`common.modes_short.${a}`,e)}
                </span>
              </div>
            `;})}
        </div>
      </alarmo-settings-row>
    `;}get shutters(){return Object.assign(Object.assign({},{enabled:!1,entities:[],open_mode:"sunrise",open_offset:15,open_time:"08:00",close_mode:"sunset",close_offset:15,close_time:"21:00",restore:!1,random_minutes:20,stagger_seconds:30,open_position:100,closed_position:0,heat_enabled:!1,heat_position:30,lux_entity:"",lux_threshold:3e4,temp_entity:"",temp_threshold:26,weather_entity:"",sun_elevation_min:25}),this.data.shutters||{});}setShutters(e){this.data=Object.assign(Object.assign({},this.data),{shutters:Object.assign(Object.assign({},this.shutters),e)});}coverOptions(){return Object.keys(this.hass.states).filter(e=>e.startsWith("cover.")).map(e=>({value:e,name:this.hass.states[e].attributes.friendly_name||e,description:e,icon:this.hass.states[e].attributes.icon})).sort($n);}sensorOptions(e){return Object.keys(this.hass.states).filter(e=>e.startsWith("sensor.")).filter(a=>{const t=this.hass.states[a].attributes;return"lux"==e?"illuminance"==t.device_class||["lx","lux"].includes(t.unit_of_measurement||""):"temperature"==t.device_class;}).map(e=>({value:e,name:this.hass.states[e].attributes.friendly_name||e,description:e})).sort($n);}renderHeatNow(){var e,a;const t=null===(a=null===(e=this.stateObj)||void 0===e?void 0:e.attributes)||void 0===a?void 0:a.shutters_heat_check;if(!t)return"";const i=e=>Ns(`panels.presence.cards.editor.shutters.${e}`,this.hass.language);return W`
      <div class="card-content muted">
        ${i("heat_now")}: ${t.bright?i("bright"):i("not_bright")},
        ${t.hot?i("hot"):i("not_hot")}${null!==t.temperature?` (${Math.round(t.temperature)}°)`:""}
      </div>
    `;}weatherOptions(){return Object.keys(this.hass.states).filter(e=>e.startsWith("weather.")).map(e=>({value:e,name:this.hass.states[e].attributes.friendly_name||e,description:e})).sort($n);}shutterNumber(e,a){const t=e=>Ns(`panels.presence.cards.editor.shutters.${e}`,this.hass.language);return W`
      <alarmo-settings-row .narrow=${this.narrow}>
        <span slot="heading">${t(`${a}.heading`)}</span>
        <span slot="description">${t(`${a}.description`)}</span>
        <ha-input
          type="number"
          label="${t(`${a}.heading`)}"
          value=${String(this.shutters[e])}
          @input=${a=>this.setShutters({[e]:Number(a.target.value)||0})}
        ></ha-input>
      </alarmo-settings-row>
    `;}shutterWhen(e){const a=e=>Ns(`panels.presence.cards.editor.shutters.${e}`,this.hass.language),t="open"==e?"sunrise":"sunset",i=this.shutters[`${e}_mode`];return W`
      <alarmo-settings-row .narrow=${this.narrow}>
        <span slot="heading">${a(`${e}.heading`)}</span>
        <span slot="description">${a(`${e}.description`)}</span>
        <alarmo-select
          .hass=${this.hass}
          .items=${[{value:t,name:a(`modes.${t}`)},{value:"time",name:a("modes.time")}]}
          label=${a(`${e}.heading`)}
          .value=${i}
          @value-changed=${a=>this.setShutters({[`${e}_mode`]:a.target.value})}
        ></alarmo-select>
      </alarmo-settings-row>
      ${"time"==i?W`
            <alarmo-settings-row .narrow=${this.narrow}>
              <span slot="heading">${a("time.heading")}</span>
              <span slot="description">${a("time.description")}</span>
              <ha-input
                type="time"
                label="${a("time.heading")}"
                value=${this.shutters[`${e}_time`]}
                @input=${a=>this.setShutters({[`${e}_time`]:a.target.value})}
              ></ha-input>
            </alarmo-settings-row>
          `:W`
            <alarmo-settings-row .narrow=${this.narrow}>
              <span slot="heading">${a("offset.heading")}</span>
              <span slot="description">${a("offset.description")}</span>
              <ha-input
                type="number"
                label="${a("offset.heading")}"
                value=${String(this.shutters[`${e}_offset`])}
                @input=${a=>this.setShutters({[`${e}_offset`]:Number(a.target.value)||0})}
              ></ha-input>
            </alarmo-settings-row>
          `}
    `;}renderShutters(){const e=e=>Ns(`panels.presence.cards.editor.shutters.${e}`,this.hass.language),a=this.shutters;return W`
      <alarmo-settings-row .narrow=${this.narrow}>
        <span slot="heading">${e("enabled.heading")}</span>
        <span slot="description">${e("enabled.description")}</span>
        <ha-switch
          ?checked=${a.enabled}
          @change=${e=>this.setShutters({enabled:e.target.checked})}
        ></ha-switch>
      </alarmo-settings-row>

      ${a.enabled?W`
            <alarmo-settings-row .narrow=${this.narrow}>
              <span slot="heading">${e("entities.heading")}</span>
              <span slot="description">${e("entities.description")}</span>
              <alarmo-selector
                .hass=${this.hass}
                .items=${this.coverOptions()}
                .value=${a.entities}
                label=${e("entities.heading")}
                showSearch
                @value-changed=${e=>{e.stopPropagation(),this.setShutters({entities:e.detail.value});}}
              ></alarmo-selector>
            </alarmo-settings-row>

            ${this.shutterWhen("open")} ${this.shutterWhen("close")}
            ${this.shutterNumber("random_minutes","random")} ${this.shutterNumber("stagger_seconds","stagger")}
            ${this.shutterNumber("open_position","open_position")} ${this.shutterNumber("closed_position","closed_position")}

            <alarmo-settings-row .narrow=${this.narrow}>
              <span slot="heading">${e("restore.heading")}</span>
              <span slot="description">${e("restore.description")}</span>
              <ha-switch
                ?checked=${a.restore}
                @change=${e=>this.setShutters({restore:e.target.checked})}
              ></ha-switch>
            </alarmo-settings-row>

            <alarmo-settings-row .narrow=${this.narrow}>
              <span slot="heading">${e("heat.heading")}</span>
              <span slot="description">${e("heat.description")}</span>
              <ha-switch
                ?checked=${a.heat_enabled}
                @change=${e=>this.setShutters({heat_enabled:e.target.checked})}
              ></ha-switch>
            </alarmo-settings-row>

            ${a.heat_enabled?W`
                  ${this.shutterNumber("heat_position","heat_position")}
                  <ha-alert alert-type="info">${e("heat.source_info")}</ha-alert>
                  ${a.temp_entity||this.weatherOptions().length?"":W`
                        <ha-alert alert-type="warning">${e("no_source_warning")}</ha-alert>
                      `}
                  ${this.renderHeatNow()}
                  <alarmo-settings-row .narrow=${this.narrow}>
                    <span slot="heading">${e("weather_entity.heading")}</span>
                    <span slot="description">${e("weather_entity.description")}</span>
                    <alarmo-select
                      .hass=${this.hass}
                      .items=${this.weatherOptions()}
                      .value=${a.weather_entity||""}
                      label=${e("weather_entity.heading")}
                      showSearch
                      clearable
                      @value-changed=${e=>this.setShutters({weather_entity:e.target.value||""})}
                    ></alarmo-select>
                  </alarmo-settings-row>
                  ${a.lux_entity?"":this.shutterNumber("sun_elevation_min","sun_elevation_min")}
                  <alarmo-settings-row .narrow=${this.narrow}>
                    <span slot="heading">${e("lux_entity.heading")}</span>
                    <span slot="description">${e("lux_entity.description")}</span>
                    <alarmo-select
                      .hass=${this.hass}
                      .items=${this.sensorOptions("lux")}
                      .value=${a.lux_entity||""}
                      label=${e("lux_entity.heading")}
                      showSearch
                      clearable
                      @value-changed=${e=>this.setShutters({lux_entity:e.target.value||""})}
                    ></alarmo-select>
                  </alarmo-settings-row>
                  ${a.lux_entity?this.shutterNumber("lux_threshold","lux_threshold"):""}
                  <alarmo-settings-row .narrow=${this.narrow}>
                    <span slot="heading">${e("temp_entity.heading")}</span>
                    <span slot="description">${e("temp_entity.description")}</span>
                    <alarmo-select
                      .hass=${this.hass}
                      .items=${this.sensorOptions("temp")}
                      .value=${a.temp_entity||""}
                      label=${e("temp_entity.heading")}
                      showSearch
                      clearable
                      @value-changed=${e=>this.setShutters({temp_entity:e.target.value||""})}
                    ></alarmo-select>
                  </alarmo-settings-row>
                  ${this.shutterNumber("temp_threshold","temp_threshold")}
                `:""}
          `:""}
    `;}renderKeepOn(){const e=this.hass.language,a=a=>Ns(`panels.presence.cards.editor.${a}`,e);return W`
      <alarmo-settings-row .narrow=${this.narrow}>
        <span slot="heading">${a("fields.keep_on_entities.heading")}</span>
        <span slot="description">${a("fields.keep_on_entities.description")}</span>
        <alarmo-selector
          .hass=${this.hass}
          .items=${this.lightOptions()}
          .value=${this.data.keep_on_entities}
          label=${a("fields.keep_on_entities.heading")}
          showSearch
          @value-changed=${e=>{e.stopPropagation(),this.data=Object.assign(Object.assign({},this.data),{keep_on_entities:e.detail.value});}}
        ></alarmo-selector>
      </alarmo-settings-row>

      <alarmo-settings-row .narrow=${this.narrow}>
        <span slot="heading">${a("fields.illuminance_entity.heading")}</span>
        <span slot="description">${a("fields.illuminance_entity.description")}</span>
        <alarmo-select
          .hass=${this.hass}
          .items=${this.illuminanceOptions()}
          .value=${this.data.illuminance_entity||""}
          label=${a("fields.illuminance_entity.heading")}
          showSearch
          clearable
          @value-changed=${e=>this.data=Object.assign(Object.assign({},this.data),{illuminance_entity:e.target.value||""})}
        ></alarmo-select>
      </alarmo-settings-row>
      ${this.numberField("illuminance_threshold",!this.data.illuminance_entity)}
    `;}labelOptions(){return this.labels.map(e=>({value:e.label_id,name:e.name})).sort($n);}numberField(e,a=!1){const t=this.hass.language;return W`
      <alarmo-settings-row .narrow=${this.narrow}>
        <span slot="heading">${Ns(`panels.presence.cards.editor.fields.${e}.heading`,t)}</span>
        <span slot="description">${Ns(`panels.presence.cards.editor.fields.${e}.description`,t)}</span>
        <ha-input
          type="number"
          ?disabled=${a}
          label="${Ns(`panels.presence.cards.editor.fields.${e}.heading`,t)}"
          value=${String(this.data[e])}
          @input=${a=>this.data=Object.assign(Object.assign({},this.data),{[e]:Number(a.target.value)||0})}
        ></ha-input>
      </alarmo-settings-row>
    `;}switchField(e){const a=this.hass.language;return W`
      <alarmo-settings-row .narrow=${this.narrow}>
        <span slot="heading">${Ns(`panels.presence.cards.editor.fields.${e}.heading`,a)}</span>
        <span slot="description">${Ns(`panels.presence.cards.editor.fields.${e}.description`,a)}</span>
        <ha-switch
          ?checked=${this.data[e]}
          @change=${a=>this.data=Object.assign(Object.assign({},this.data),{[e]:a.target.checked})}
        ></ha-switch>
      </alarmo-settings-row>
    `;}render(){if(!this.loaded)return W``;const e=this.hass.language,a=a=>Ns(`panels.presence.cards.editor.${a}`,e),t=(e,t)=>W`
      <ha-card header="${a(`sections.${e}.title`)}">
        <div class="card-content section-description">${a(`sections.${e}.description`)}</div>
        ${t}
      </ha-card>
    `;return W`
      <ha-card>
        <div class="card-header">
          <div class="name">${this.item?a("title_edit"):a("title_new")}</div>
          <ha-icon-button .path=${Ps} @click=${this.cancelClick}></ha-icon-button>
        </div>
        <div class="card-content">${a("description")}</div>
      </ha-card>

      <ha-tab-group @wa-tab-show=${this.handleTabShow}>
        ${this.tabs().map(e=>W`
            <ha-tab-group-tab slot="nav" panel="${e}" .active=${this.activeTab===e}>
              ${a(`tabs.${e}`)}
            </ha-tab-group-tab>
          `)}
      </ha-tab-group>

      ${"status"==this.activeTab?this.renderStatus():""}
      ${"general"==this.activeTab?t("general",W`
              ${this.renderGeneral()} ${this.renderModes()} ${this.numberField("interval")}
              ${this.switchField("restore_states")}
            `):""}
      ${"lighting"==this.activeTab?t("lighting",W`
              ${this.renderTargets()} ${this.numberField("brightness")} ${this.switchField("unavailable_as_off")}
              ${this.renderKeepOn()}
            `):""}
      ${"shutters"==this.activeTab?t("shutters",this.renderShutters()):""}
      ${"realism"==this.activeTab?t("realism",W`
              ${this.numberField("delta")} ${this.switchField("variety")}
              ${this.data.variety?this.switchField("same_day_type"):""} ${this.numberField("random")}
            `):""}

      <ha-card>
        <div class="card-actions">
          <ha-button appearance="filled" @click=${this.saveClick}>
            ${this.hass.localize("ui.common.save")}
          </ha-button>
          <ha-button appearance="plain" @click=${this.cancelClick}>
            ${this.hass.localize("ui.common.cancel")}
          </ha-button>
          ${this.item?W`
                <ha-button appearance="plain" variant="danger" @click=${this.deleteClick}>
                  ${this.hass.localize("ui.common.delete")}
                </ha-button>
              `:""}
        </div>
      </ha-card>
    `;}tabs(){const e=["general","lighting","shutters","realism"];return this.item&&this.stateObj?["status",...e]:e;}handleTabShow(e){this.activeTab=e.detail.name;}renderGeneral(){const e=e=>Ns(`panels.presence.cards.editor.${e}`,this.hass.language);return W`
      <alarmo-settings-row .narrow=${this.narrow}>
        <span slot="heading">${e("fields.name.heading")}</span>
        <span slot="description">${e("fields.name.description")}</span>
        <ha-input
          label="${e("fields.name.heading")}"
          value=${this.data.name}
          @input=${e=>this.data=Object.assign(Object.assign({},this.data),{name:e.target.value})}
        ></ha-input>
      </alarmo-settings-row>
    `;}renderTargets(){const e=e=>Ns(`panels.presence.cards.editor.${e}`,this.hass.language);return W`
      <alarmo-settings-row .narrow=${this.narrow}>
        <span slot="heading">${e("fields.entities.heading")}</span>
        <span slot="description">${e("fields.entities.description")}</span>
        <alarmo-selector
          .hass=${this.hass}
          .items=${this.entityOptions()}
          .value=${this.data.entities}
          label=${e("fields.entities.heading")}
          showSearch
          @value-changed=${e=>{e.stopPropagation(),this.data=Object.assign(Object.assign({},this.data),{entities:e.detail.value});}}
        ></alarmo-selector>
      </alarmo-settings-row>

      ${this.labels.length?W`
            <alarmo-settings-row .narrow=${this.narrow}>
              <span slot="heading">${e("fields.labels.heading")}</span>
              <span slot="description">${e("fields.labels.description")}</span>
              <alarmo-selector
                .hass=${this.hass}
                .items=${this.labelOptions()}
                .value=${this.data.labels}
                label=${e("fields.labels.heading")}
                @value-changed=${e=>{e.stopPropagation(),this.data=Object.assign(Object.assign({},this.data),{labels:e.detail.value});}}
              ></alarmo-selector>
            </alarmo-settings-row>
          `:""}
    `;}renderStatus(){const e=this.stateObj;if(!this.item||!e)return"";const a=this.hass.language,t=e=>Ns(`panels.presence.cards.editor.${e}`,a),i=e.attributes,s=i.next_events||[],n="on"==e.state,r="ready"==i.snapshot_status;return W`
      <ha-card header="${t("status.title")}">
        <div class="card-content status">
          <span class="chip ${n?"on":"off"}">${t(n?"status.running":"status.stopped")}</span>
          ${i.auto_started&&n?W`<span class="chip">${t("status.automatic")}</span>`:""}
          <div class="muted">
            ${r?Ns("panels.presence.cards.editor.status.snapshot_ready",a,"{date}",new Date(i.snapshot_captured_at).toLocaleString(),"{number}",i.snapshot_event_count):t("status.snapshot_missing")}
          </div>
          ${n&&i.source_day?W`<div class="muted">${t("status.source_day")}: ${new Date(i.source_day+"T12:00:00").toLocaleDateString(void 0,{weekday:"long",day:"numeric",month:"long"})}</div>`:""}
          ${n&&i.shutters_next?W`
                <div class="muted">
                  ${t("status.shutters_next")}: ${t(`status.shutter_${i.shutters_next.action}`)} –
                  ${new Date(i.shutters_next.datetime).toLocaleString()}${i.shutters_heat_active?` (${t("status.shutters_heat")})`:""}
                </div>
              `:""}
        ${n?W`
                <div>${t("status.active")}: <b>${i.active_entity_count||0}</b></div>
                ${s.length?W`
                      <div class="muted">${t("status.next")}</div>
                      <ul>
                        ${s.map(e=>W`
                            <li>${new Date(e.datetime).toLocaleString()} – ${this.friendlyName(e.entity_id)} → ${e.state}</li>
                          `)}
                      </ul>
                    `:""}
              `:""}
        </div>
        <div class="card-actions">
          <ha-button appearance="${n?"plain":"filled"}" @click=${this.toggleClick}>
            ${t(n?"actions.stop":"actions.start")}
          </ha-button>
          <ha-button appearance="plain" @click=${this.snapshotClick}>${t("actions.snapshot")}</ha-button>
        </div>
        <div class="card-content help">${t("actions.help")}</div>
      </ha-card>
    `;}friendlyName(e){var a;return(null===(a=this.hass.states[e])||void 0===a?void 0:a.attributes.friendly_name)||e;}toggleClick(){var e;const a="on"==(null===(e=this.stateObj)||void 0===e?void 0:e.state);this.hass.callService("switch",a?"turn_off":"turn_on",{entity_id:this.data.entity_id});}snapshotClick(){this.hass.callService("alarmo_plus","presence_capture_snapshot",{entity_id:this.data.entity_id});}deleteClick(e){var a,t;this.item&&(a=this.hass,t=this.item,a.callApi("POST","alarmo_plus/presence",{simulation_id:t,remove:!0})).catch(a=>yn(a,e)).then(()=>this.cancelClick());}saveClick(e){var a;if(!(null===(a=this.data.name)||void 0===a?void 0:a.trim().length))return this.activeTab="general",void fn(e,Ns("panels.presence.cards.editor.errors.no_name",this.hass.language));const t=this.shutters.enabled&&this.shutters.entities.length>0;if(!this.data.entities.length&&!this.data.labels.length&&!t)return this.activeTab="general",void fn(e,Ns("panels.presence.cards.editor.errors.no_entities",this.hass.language));const s=this.data,{entity_id:n,preferred_entity_id:r}=s,o=i(s,["entity_id","preferred_entity_id"]);var d,l;(d=this.hass,l=o,d.callApi("POST","alarmo_plus/presence",l)).catch(a=>yn(a,e)).then(()=>this.cancelClick());}cancelClick(){((e,a)=>{var t;(null===(t=history.state)||void 0===t?void 0:t.alarmoFromList)?history.back():zn(0,a,!0);})(0,Cn("presence"));}static get styles(){return h`
      ${Sn}
      alarmo-settings-row {
        --alarmo-row-padding: 16px 16px;
        --alarmo-row-gap: 32px;
        --alarmo-row-gap-narrow: 12px;
        --alarmo-row-divider: 1px solid var(--divider-color);
        --alarmo-row-info-flex: 1 1 50%;
        --alarmo-row-line-height: 1.45;
        --alarmo-row-control-max: 46%;
      }
      .section-description + alarmo-settings-row {
        border-top: none;
      }
      div.checkbox-list {
        display: flex;
        flex-wrap: wrap;
        gap: 4px 20px;
      }
      div.checkbox-list div {
        display: flex;
        align-items: center;
      }
      div.checkbox-list div span {
        cursor: pointer;
      }
      .section-description {
        color: var(--secondary-text-color);
        padding-top: 0;
      }
      .chip {
        display: inline-block;
        padding: 2px 12px;
        margin: 0 6px 8px 0;
        border-radius: 12px;
        font-size: 0.9em;
        background: var(--secondary-background-color);
      }
      .chip.on {
        background: var(--success-color, #43a047);
        color: #fff;
      }
      .muted {
        color: var(--secondary-text-color);
        margin-bottom: 4px;
      }
      .help {
        font-size: 0.85em;
        color: var(--secondary-text-color);
      }
      .status ul {
        margin: 4px 0 0;
        padding-left: 20px;
      }
    `;}};s([fe()],ho.prototype,"hass",void 0),s([fe()],ho.prototype,"narrow",void 0),s([fe()],ho.prototype,"item",void 0),s([fe()],ho.prototype,"data",void 0),s([fe()],ho.prototype,"labels",void 0),s([fe()],ho.prototype,"loaded",void 0),s([fe()],ho.prototype,"activeTab",void 0),ho=s([ve("presence-editor-card")],ho);let mo=class extends De(pe){constructor(){super(...arguments),this.legacyPresence=!1;}hassSubscribe(){return this._fetchData(),[this.hass.connection.subscribeMessage(()=>this._fetchData(),{type:"alarmo_plus_config_updated"})];}async _fetchData(){if(this.hass){this.simulations=await lo(this.hass);try{this.legacyPresence=(await(e=this.hass,e.callWS({type:"alarmo_plus/legacy_presence"}))).available;}catch(e){this.legacyPresence=!1;}var e;}}render(){if(!this.hass||!this.simulations)return W``;if("new_simulation"==this.path.subpage)return W`
        <presence-editor-card .hass=${this.hass} .narrow=${this.narrow}></presence-editor-card>
      `;if(this.path.params.edit_simulation)return W`
        <presence-editor-card
          .hass=${this.hass}
          .narrow=${this.narrow}
          item=${this.path.params.edit_simulation}
        ></presence-editor-card>
      `;const e=this.hass.language,a=Object.values(this.simulations);a.sort($n);const t=a=>Ns(`panels.presence.cards.simulations.fields.${a}`,e),i={icon:{width:"40px"},name:{title:this.hass.localize("ui.common.name"),width:"25%",grow:!0,text:!0,sortable:!0,renderer:e=>W`
          <span>${hn(e.name)}</span>
        `},lighting:{title:t("lighting"),width:"14%",hide:this.narrow,text:!0,sortable:!0,renderer:e=>W`
          <span>${e.lighting||"–"}</span>
        `},shutters:{title:t("shutters"),width:"12%",hide:this.narrow,text:!0,sortable:!0,renderer:e=>W`
          <span>${e.shutters_count||"–"}</span>
        `},modes_text:{title:t("modes"),width:"20%",hide:this.narrow,text:!0,sortable:!0},next:{title:t("next"),width:"25%",hide:this.narrow,text:!0,sortable:!0,sortValue:e=>e.next_time||"9999",renderer:e=>W`
          <span>${e.next_text||"–"}</span>
        `},status:{title:t("status"),width:"68px",align:"center",sortable:!0,sortValue:e=>e.running}},s=a.map(a=>{var t,i;const s=a.entity_id?this.hass.states[a.entity_id]:void 0,n="on"==(null==s?void 0:s.state),r=(null==s?void 0:s.attributes)||{},o=(null===(t=a.shutters)||void 0===t?void 0:t.enabled)?a.shutters.entities.length:0;let d="",l="";if(n){const a=[],t=(r.next_events||[])[0];t&&a.push({time:t.datetime,text:`${(null===(i=this.hass.states[t.entity_id])||void 0===i?void 0:i.attributes.friendly_name)||t.entity_id} → ${t.state}`}),r.shutters_next&&a.push({time:r.shutters_next.datetime,text:Ns(`panels.presence.cards.editor.status.shutter_${r.shutters_next.action}`,e)}),a.sort((e,a)=>e.time.localeCompare(a.time)),a.length&&(d=a[0].time,l=`${new Date(d).toLocaleString(void 0,{weekday:"short",hour:"2-digit",minute:"2-digit"})} – ${a[0].text}`);}const c={id:a.simulation_id,icon:W`
          <ha-icon icon="mdi:home-clock-outline"></ha-icon>
        `,name:a.name,lighting:a.entities.length+a.labels.length,shutters:o,shutters_count:o,modes_text:(h=a.modes||[],h.length?h.map(a=>Ns(`common.modes_short.${a}`,e)).join(", "):Ns("panels.presence.cards.simulations.manual",e)),next_time:d,next_text:l,running:n,status:W`
          <ha-switch
            @click=${e=>e.stopPropagation()}
            ?checked=${n}
            ?disabled=${!s}
            @change=${e=>this.toggleRunning(e,a)}
          ></ha-switch>
        `};var h;return c;});return W`
      <ha-card header="${Ns("panels.presence.title",e)}">
        <div class="card-content">${Ns("panels.presence.cards.simulations.description",e)}</div>
        <alarmo-table
          .hass=${this.hass}
          ?selectable=${!0}
          sortId="presence"
          .searchFields=${["name","modes_text"]}
          .columns=${i}
          .data=${s}
          @row-click=${e=>co(Cn("presence",{params:{edit_simulation:String(e.detail.id)}}))}
        >
          ${Ns("panels.presence.cards.simulations.no_items",e)}
        </alarmo-table>
        <div class="card-actions">
          <ha-button appearance="plain" @click=${()=>co(Cn("presence","new_simulation"))}>
            ${Ns("panels.presence.cards.simulations.actions.new_simulation",e)}
          </ha-button>
          ${this.legacyPresence?W`
                <ha-button appearance="plain" @click=${this.importClick}>
                  ${Ns("panels.presence.cards.simulations.actions.import",e)}
                </ha-button>
              `:""}
        </div>
      </ha-card>
    `;}toggleRunning(e,a){const t=e.target.checked;this.hass.callService("switch",t?"turn_on":"turn_off",{entity_id:a.entity_id});}importClick(e){var a;(a=this.hass,a.callApi("POST","alarmo_plus/presence_import",{})).catch(a=>yn(a,e)).then(e=>{e&&alert(Ns("panels.presence.cards.simulations.imported",this.hass.language,"{number}",e.imported));});}};mo.styles=Sn,s([fe()],mo.prototype,"hass",void 0),s([fe()],mo.prototype,"narrow",void 0),s([fe()],mo.prototype,"path",void 0),s([fe()],mo.prototype,"simulations",void 0),s([fe()],mo.prototype,"legacyPresence",void 0),mo=s([ve("alarm-view-presence")],mo);const uo={ok:"var(--success-color)",learning:"var(--success-color)",watch:"var(--warning-color)",check:"var(--error-color)",failed:"var(--error-color)"},po={failed:0,check:1,watch:2,learning:3,ok:3};let go=class extends De(pe){constructor(){super(...arguments),this.activeTab="status";}hassSubscribe(){return this._fetchData(),[this.hass.connection.subscribeMessage(()=>this._fetchData(),{type:"alarmo_plus_config_updated"})];}async _fetchData(){var e;this.hass&&(this.health=await He(this.hass),this.config=await ze(this.hass),this.notifications=await(e=this.hass,e.callWS({type:"alarmo_plus/health_notifications"})));}t(e,...a){return Ns(`panels.health.${e}`,this.hass.language,...a);}duration(e){const a=[[86400,"d"],[3600,"h"],[60,"min"]];for(const[t,i]of a)if(e>=t)return`${Math.round(e/t)} ${i}`;return`${Math.round(e)} s`;}reason(e){if(!e.reason)return"";if("silent"==e.reason&&e.silent_for)return this.t("reasons.silent","{time}",this.duration(e.silent_for));const a=`panels.health.reasons.${e.reason}`,t=Ns(a,this.hass.language);return t&&t!==a?t:e.reason;}render(){if(!(this.hass&&this.health&&this.config&&this.notifications))return W``;const e=Object.values(this.health).sort((e,a)=>po[e.status]-po[a.status]||$n(e.name,a.name)),a=a=>e.filter(e=>a.includes(e.status)).length;return W`
      <ha-card header="${this.t("heading")}">
        <div class="card-content">${this.t("description")}</div>
      </ha-card>

      <ha-tab-group @wa-tab-show=${e=>this.activeTab=e.detail.name}>
        ${["status","notifications","settings","how"].map(e=>W`
            <ha-tab-group-tab slot="nav" panel="${e}" .active=${this.activeTab===e}>
              ${this.t(`tabs.${e}`)}
            </ha-tab-group-tab>
          `)}
      </ha-tab-group>

      ${"status"==this.activeTab?W`
            <ha-card>
              <div class="card-content summary">
                <span class="chip" style="--c: ${uo.ok}">${this.t("summary.ok","{number}",a(["ok","learning"]))}</span>
                <span class="chip" style="--c: ${uo.watch}">${this.t("summary.watch","{number}",a(["watch"]))}</span>
                <span class="chip" style="--c: ${uo.check}">${this.t("summary.problem","{number}",a(["check","failed"]))}</span>
              </div>
              <alarmo-table .columns=${this.columns()} .data=${this.rows(e)}>
                ${this.t("no_items")}
              </alarmo-table>
            </ha-card>
          `:X}
      ${"notifications"==this.activeTab?W`
            <ha-card header="${this.t("notifications.title")}">
              <div class="card-content">${this.t("notifications.description")}</div>
              ${this.renderNotifications()}
            </ha-card>
          `:X}
      ${"settings"==this.activeTab?W`
            <ha-card header="${this.t("settings.title")}">
              <alarmo-settings-row .narrow=${this.narrow}>
                <span slot="heading">${this.t("settings.rhythm.heading")}</span>
                <span slot="description">${this.t("settings.rhythm.description")}</span>
                <ha-switch
                  ?checked=${!1!==this.config.health_rhythm}
                  @change=${e=>this.toggleRhythm(e.target.checked)}
                ></ha-switch>
              </alarmo-settings-row>
            </ha-card>
          `:X}
      ${"how"==this.activeTab?W`
            <ha-card header="${this.t("how.title")}">
              <div class="card-content how">
                <p>${this.t("how.intro")}</p>
                <ul>
                  <li>${this.t("how.battery")}</li>
                  <li>${this.t("how.unavailable")}</li>
                  <li>${this.t("how.rhythm")}</li>
                  <li>${this.t("how.pulse")}</li>
                </ul>
                <p>${this.t("how.report")}</p>
              </div>
            </ha-card>
          `:X}
    `;}saveNotifications(e){const a=this.notifications,t=Object.assign({},a);for(const[i,s]of Object.entries(e))t[i]=s&&"object"==typeof s&&!Array.isArray(s)?Object.assign(Object.assign({},a[i]),s):s;this.notifications=t,((e,a)=>e.callWS(Object.assign({type:"alarmo_plus/health_notifications_set"},a)))(this.hass,e).catch(e=>yn(e,this.shadowRoot.querySelector("ha-card")));}sendNow(e){((e,a)=>e.callWS({type:"alarmo_plus/health_notifications_test",action:a}))(this.hass,e).catch(e=>yn(e,this.shadowRoot.querySelector("ha-card")));}renderNotifications(){const e=this.notifications,a=e=>this.t(`notifications.${e}`),t=["now","daily","off"].map(e=>({value:e,name:a(`levels.${e}`)})),i=[0,1,2,3,4,5,6].map(e=>({value:String(e),name:a(`days.${e}`)})),s=e.available_targets.map(e=>({value:e.value,name:e.name,description:e.phone?a("phone"):void 0})),n=(e,a,t)=>W`
      <input
        type="time"
        .value=${e}
        ?disabled=${a}
        @change=${e=>{const a=e.target.value;a&&t(a);}}
      />
    `,r=(e,t,i)=>W`
      <alarmo-settings-row .narrow=${this.narrow}>
        <span slot="heading">${a(`${e}.heading`)}</span>
        <span slot="description">${a(`${e}.description`)}</span>
        <ha-switch ?checked=${t} @change=${e=>i(e.target.checked)}></ha-switch>
      </alarmo-settings-row>
    `;return W`
      <alarmo-settings-row .narrow=${this.narrow}>
        <span slot="heading">${a("targets.heading")}</span>
        <span slot="description">${a("targets.description")}</span>
        <alarmo-selector
          .hass=${this.hass}
          .items=${s}
          .value=${e.targets}
          label=${a("targets.heading")}
          showSearch
          @value-changed=${e=>{e.stopPropagation(),this.saveNotifications({targets:e.detail.value});}}
        ></alarmo-selector>
      </alarmo-settings-row>

      ${qe.map(i=>W`
          <alarmo-settings-row .narrow=${this.narrow}>
            <span slot="heading">${a(`kinds.${i}.heading`)}</span>
            <span slot="description">${a(`kinds.${i}.description`)}</span>
            <alarmo-select
              .hass=${this.hass}
              .items=${t}
              .value=${e.levels[i]}
              label=${a(`kinds.${i}.heading`)}
              @value-changed=${e=>{e.stopPropagation(),this.saveNotifications({levels:{[i]:e.detail.value}});}}
            ></alarmo-select>
          </alarmo-settings-row>
        `)}

      <alarmo-settings-row .narrow=${this.narrow}>
        <span slot="heading">${a("summary_time.heading")}</span>
        <span slot="description">${a("summary_time.description")}</span>
        <div class="controls">${n(e.summary_time,!1,e=>this.saveNotifications({summary_time:e}))}</div>
      </alarmo-settings-row>

      <alarmo-settings-row .narrow=${this.narrow}>
        <span slot="heading">${a("quiet.heading")}</span>
        <span slot="description">${a("quiet.description")}</span>
        <div class="controls">
          ${n(e.quiet.start,!e.quiet.enabled,e=>this.saveNotifications({quiet:{start:e}}))}
          <span>${a("quiet.to")}</span>
          ${n(e.quiet.end,!e.quiet.enabled,e=>this.saveNotifications({quiet:{end:e}}))}
          <ha-switch
            ?checked=${e.quiet.enabled}
            @change=${e=>this.saveNotifications({quiet:{enabled:e.target.checked}})}
          ></ha-switch>
        </div>
      </alarmo-settings-row>

      ${r("recovered",e.recovered,e=>this.saveNotifications({recovered:e}))}
      ${r("critical",e.critical_alerts,e=>this.saveNotifications({critical_alerts:e}))}
      ${r("repairs",e.repairs,e=>this.saveNotifications({repairs:e}))}
      ${r("weekly",e.weekly_summary,e=>this.saveNotifications({weekly_summary:e}))}
      ${e.weekly_summary?W`
            <alarmo-settings-row .narrow=${this.narrow}>
              <span slot="heading">${a("weekly_day.heading")}</span>
              <alarmo-select
                .hass=${this.hass}
                .items=${i}
                .value=${String(e.weekly_day)}
                label=${a("weekly_day.heading")}
                @value-changed=${e=>{e.stopPropagation(),this.saveNotifications({weekly_day:Number(e.detail.value)});}}
              ></alarmo-select>
            </alarmo-settings-row>
          `:X}

      <div class="buttons">
        <ha-button appearance="plain" @click=${()=>this.sendNow("test")}>${a("send_test")}</ha-button>
        <ha-button appearance="plain" @click=${()=>this.sendNow("summary")}>${a("send_summary")}</ha-button>
        <ha-button appearance="plain" @click=${()=>this.sendNow("simulate")}>${a("simulate")}</ha-button>
      </div>
      <div class="card-content simulate-help">${a("simulate_help")}</div>
    `;}columns(){return{name:{title:this.hass.localize("ui.components.entity.entity-picker.entity"),width:"35%",grow:!0,text:!0,renderer:e=>W`
          <span>${e.name}</span>
          <span class="secondary">${e.entity_id}</span>
          ${this.narrow?this.sparkline(e.strip,e.status):X}
        `},status:{title:this.t("columns.status"),width:"25%",text:!0,renderer:e=>W`
          <span class="chip" style="--c: ${uo[e.status]||uo.ok}">${this.t(`status.${e.status}`)}</span>
          ${e.reasonText?W`<span class="secondary">${e.reasonText}</span>`:X}
        `},strip:{title:this.t("columns.heartbeat"),width:"230px",hide:this.narrow,renderer:e=>W`${this.sparkline(e.strip,e.status)}`},battery:{title:this.t("columns.battery"),width:"70px",hide:this.narrow,text:!0,renderer:e=>W`${null!==e.battery?`${Math.round(e.battery)}%`:"–"}`},last_seen:{title:this.t("columns.last_seen"),width:"22%",hide:this.narrow,text:!0,renderer:e=>W`
          ${e.last_seen?new Date(1e3*e.last_seen).toLocaleString():"–"}
          ${e.typical_gap?W`<span class="secondary">${this.t("usually","{time}",this.duration(e.typical_gap))}</span>`:X}
        `}};}sparkline(e,a){if(!e||!e.length)return X;const t=Math.max(1,...e.map(e=>e||0)),i=uo[a]||uo.ok,s=e.map((e,a)=>{const s=3*a;if(null===e)return Q`<rect x=${s} y=${27} width=${2} height="1" fill="var(--divider-color)" />`;if(0===e)return Q`<rect x=${s} y=${25} width=${2} height="3" fill="var(--error-color)" opacity="0.7" />`;const n=4+22*e/t;return Q`<rect x=${s} y=${28-n} width=${2} height=${n} rx="0.5" fill=${i} />`;});return W`
      <svg
        class="strip"
        viewBox="0 0 ${3*e.length} ${28}"
        preserveAspectRatio="none"
        role="img"
        aria-label=${this.t("heartbeat_label")}
      >
        <title>${this.t("heartbeat_label")}</title>
        ${s}
      </svg>
    `;}rows(e){return e.map(e=>Object.assign(Object.assign({},e),{id:e.entity_id,reasonText:this.reason(e)}));}toggleRhythm(e){this.config=Object.assign(Object.assign({},this.config),{health_rhythm:e}),Oe(this.hass,{health_rhythm:e}).catch(e=>yn(e,this.shadowRoot.querySelector("ha-card"))).then(()=>this._fetchData());}};go.styles=[Sn,h`
      .chip {
        display: inline-flex;
        align-items: center;
        padding: 4px 12px;
        border-radius: 12px;
        font-size: 0.9em;
        line-height: 1.2;
        color: #fff;
        background: var(--c, var(--secondary-text-color));
      }
      .secondary {
        display: block;
        font-size: 0.85em;
        color: var(--secondary-text-color);
      }
      .summary {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
        padding: 16px;
      }
      svg.strip {
        display: block;
        width: 100%;
        max-width: 210px;
        height: 28px;
        margin-top: 4px;
      }
      .controls {
        display: flex;
        align-items: center;
        gap: 12px;
        flex-wrap: wrap;
        justify-content: flex-end;
      }
      input[type='time'] {
        font: inherit;
        color: var(--primary-text-color);
        background: var(--card-background-color);
        border: 1px solid var(--divider-color);
        border-radius: 8px;
        padding: 8px 10px;
        min-width: 110px;
      }
      input[type='time']:disabled {
        opacity: 0.4;
      }
      .simulate-help {
        padding-top: 0;
        color: var(--secondary-text-color);
        font-size: 0.9em;
      }
      .buttons {
        display: flex;
        gap: 12px;
        flex-wrap: wrap;
        padding: 16px;
      }
      .how ul {
        margin: 4px 0 8px;
        padding-left: 20px;
      }
    `],s([fe()],go.prototype,"hass",void 0),s([fe()],go.prototype,"narrow",void 0),s([fe()],go.prototype,"path",void 0),s([fe()],go.prototype,"health",void 0),s([fe()],go.prototype,"config",void 0),s([fe()],go.prototype,"notifications",void 0),s([fe()],go.prototype,"activeTab",void 0),go=s([ve("alarm-view-health")],go);const vo=["disarmed","armed_home","armed_away","armed_night","armed_custom_bypass","armed_vacation","arming","pending","triggered"],_o=vo.filter(e=>e.startsWith("armed_")),bo=(e,a)=>e.callApi("POST","alarmo_plus/indicators",a);let fo=class extends De(pe){hassSubscribe(){return this._fetchData(),[this.hass.connection.subscribeMessage(()=>this._fetchData(),{type:"alarmo_plus_config_updated"})];}async _fetchData(){var e;this.hass&&(this.config=await(e=this.hass,e.callWS({type:"alarmo_plus/indicators"})));}t(e){return Ns(`panels.indicators.${e}`,this.hass.language);}save(e){this.config=Object.assign(Object.assign({},this.config),e),bo(this.hass,e).catch(e=>yn(e,this.shadowRoot.querySelector("ha-card")));}saveState(e,a){const t=Object.assign(Object.assign({},this.config.states),{[e]:Object.assign(Object.assign({},this.config.states[e]),a)});this.config=Object.assign(Object.assign({},this.config),{states:t}),bo(this.hass,{states:{[e]:a}}).catch(e=>yn(e,this.shadowRoot.querySelector("ha-card")));}lightOptions(){return Object.keys(this.hass.states).filter(e=>e.startsWith("light.")||e.startsWith("switch.")).map(e=>({value:e,name:this.hass.states[e].attributes.friendly_name||e,description:e,icon:this.hass.states[e].attributes.icon})).sort($n);}test(e){this.hass.callService("alarmo_plus","indicator_test",{state:e});}render(){if(!this.hass||!this.config)return W``;const e=this.config;return W`
      <ha-card header="${this.t("heading")}">
        <div class="card-content">${this.t("description")}</div>
        ${e.enabled?"":W`
              <ha-alert alert-type="warning">${this.t("disabled_warning")}</ha-alert>
            `}
        ${e.last_change?W`
              <div class="card-content last-change">
                ${this.t("last_change.title")}:
                <b>${this.t(`states.names.${e.last_change.state}`)}</b>
                (${new Date(e.last_change.at).toLocaleTimeString()}) – ${this.t(`last_change.results.${e.last_change.result}`)}
              </div>
            `:W`
              <div class="card-content last-change">${this.t("last_change.none")}</div>
            `}

        <alarmo-settings-row .narrow=${this.narrow}>
          <span slot="heading">${this.t("enabled.heading")}</span>
          <span slot="description">${this.t("enabled.description")}</span>
          <ha-switch
            ?checked=${e.enabled}
            @change=${e=>this.save({enabled:e.target.checked})}
          ></ha-switch>
        </alarmo-settings-row>

        <alarmo-settings-row .narrow=${this.narrow}>
          <span slot="heading">${this.t("lights.heading")}</span>
          <span slot="description">${this.t("lights.description")}</span>
          <alarmo-selector
            .hass=${this.hass}
            .items=${this.lightOptions()}
            .value=${e.lights}
            label=${this.t("lights.heading")}
            showSearch
            @value-changed=${e=>{e.stopPropagation(),this.save({lights:e.detail.value});}}
          ></alarmo-selector>
        </alarmo-settings-row>

        <alarmo-settings-row .narrow=${this.narrow}>
          <span slot="heading">${this.t("duration.heading")}</span>
          <span slot="description">${this.t("duration.description")}</span>
          <ha-input
            type="number"
            label="${this.t("duration.heading")}"
            value=${String(e.duration)}
            @change=${e=>this.save({duration:Math.max(1,Math.min(120,Number(e.target.value)||5))})}
          ></ha-input>
        </alarmo-settings-row>

        <alarmo-settings-row .narrow=${this.narrow}>
          <span slot="heading">${this.t("brightness.heading")}</span>
          <span slot="description">${this.t("brightness.description")}</span>
          <ha-input
            type="number"
            label="${this.t("brightness.heading")}"
            value=${String(e.brightness)}
            @change=${e=>this.save({brightness:Math.max(1,Math.min(100,Number(e.target.value)||100))})}
          ></ha-input>
        </alarmo-settings-row>

        <alarmo-settings-row .narrow=${this.narrow}>
          <span slot="heading">${this.t("blink_interval.heading")}</span>
          <span slot="description">${this.t("blink_interval.description")}</span>
          <ha-input
            type="number"
            label="${this.t("blink_interval.heading")}"
            value=${String(e.blink_interval)}
            @change=${e=>this.save({blink_interval:Math.max(.2,Math.min(30,Number(e.target.value)||.4))})}
          ></ha-input>
        </alarmo-settings-row>
      </ha-card>

      <ha-card header="${this.t("states.title")}">
        <div class="card-content">${this.t("states.description")}</div>
        ${vo.map(a=>W`
            <alarmo-settings-row .narrow=${this.narrow}>
              <span slot="heading">${this.t(`states.names.${a}`)}</span>
              <div class="state-controls ${this.narrow?"narrow":""}">
                <ha-input
                  class="blinks"
                  type="number"
                  label="${this.t("blinks")}"
                  value=${String(e.states[a].blinks)}
                  ?disabled=${!e.states[a].enabled}
                  @change=${e=>this.saveState(a,{blinks:Math.max(0,Math.min(30,Math.round(Number(e.target.value)||0)))})}
                ></ha-input>
                <span class="swatch" style="background: ${e.states[a].color}" ?data-disabled=${!e.states[a].enabled}>
                  <input
                    type="color"
                    aria-label="${this.t(`states.names.${a}`)}"
                    .value=${e.states[a].color}
                    ?disabled=${!e.states[a].enabled}
                    @change=${e=>this.saveState(a,{color:e.target.value})}
                  />
                </span>
                <ha-button appearance="plain" ?disabled=${!e.lights.length} @click=${()=>this.test(a)}>
                  ${this.t("test")}
                </ha-button>
                <ha-switch
                  ?checked=${e.states[a].enabled}
                  @change=${e=>this.saveState(a,{enabled:e.target.checked})}
                ></ha-switch>
              </div>
            </alarmo-settings-row>
          `)}
        <alarmo-settings-row .narrow=${this.narrow}>
          <span slot="heading">${this.t("only_from.heading")}</span>
          <span slot="description">${this.t("only_from.description")}</span>
          <alarmo-selector
            .hass=${this.hass}
            .items=${_o.map(e=>({value:e,name:Ns(`common.modes_short.${e}`,this.hass.language)}))}
            .value=${e.states.disarmed.only_from||[]}
            label=${this.t("only_from.heading")}
            @value-changed=${e=>{e.stopPropagation(),this.saveState("disarmed",{only_from:e.detail.value});}}
          ></alarmo-selector>
        </alarmo-settings-row>
      </ha-card>
    `;}};var yo;fo.styles=[Sn,h`
      .last-change {
        color: var(--secondary-text-color);
        padding-top: 0;
      }
      .state-controls {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 12px;
        justify-content: flex-end;
        min-width: 0;
      }
      .state-controls.narrow {
        justify-content: flex-start;
      }
      ha-input.blinks {
        flex: 1 1 90px;
        width: 110px;
        min-width: 90px;
        max-width: 160px;
      }
      /* iOS draws no swatch in a restyled colour input: the colour is painted by
         the wrapper and the (invisible) input on top of it opens the picker. */
      .swatch {
        position: relative;
        display: inline-block;
        flex: none;
        width: 44px;
        height: 32px;
        border: 1px solid var(--divider-color);
        border-radius: 6px;
        overflow: hidden;
      }
      .swatch[data-disabled] {
        opacity: 0.4;
      }
      .swatch input[type='color'] {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        margin: 0;
        padding: 0;
        border: none;
        opacity: 0;
        cursor: pointer;
      }
      .swatch input[type='color']:disabled {
        cursor: default;
      }
    `],s([fe()],fo.prototype,"hass",void 0),s([fe()],fo.prototype,"narrow",void 0),s([fe()],fo.prototype,"path",void 0),s([fe()],fo.prototype,"config",void 0),fo=s([ve("alarm-view-indicators")],fo),function(e){e.General="general",e.Sensors="sensors",e.Codes="codes",e.Actions="actions",e.Notifications="notifications",e.Health="health",e.Indicators="indicators",e.Presence="presence";}(yo||(yo={}));let ko=class extends pe{async firstUpdated(){window.addEventListener("location-changed",()=>{window.location.pathname.includes("alarmo_plus")&&this.requestUpdate();}),await we(),this.userConfig=await je(this.hass),this.requestUpdate();}render(){if(!customElements.get("ha-panel-config")||!this.userConfig)return W`
        loading...
      `;const e=xn();return W`
      <div class="header">
        <div class="toolbar">
          <ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>
          <div class="main-title">
            ${Ns("title",this.hass.language)}
          </div>
          <div class="version">
            v${"1.10.20"}
          </div>
        </div>

        <ha-tab-group
          @wa-tab-show=${this.handlePageSelected}
        >
          ${Object.values(yo).map(a=>W`
            <ha-tab-group-tab slot="nav" panel="${a}" .active=${e.page===a}>
              ${Ns(`panels.${a}.title`,this.hass.language)}
            </ha-tab-group-tab>
          `)}
        </ha-tab-group>
      </div>
      <div class="view">
        ${this.getView(e)}
      </div>
    `;}getView(e){switch(e.page){case"general":return W`
          <alarm-view-general .hass=${this.hass} .narrow=${this.narrow} .path=${e}></alarm-view-general>
        `;case"sensors":return W`
          <alarm-view-sensors .hass=${this.hass} .narrow=${this.narrow} .path=${e}></alarm-view-sensors>
        `;case"codes":return W`
          <alarm-view-codes .hass=${this.hass} .narrow=${this.narrow} .path=${e}></alarm-view-codes>
        `;case"actions":return W`
          <alarm-view-actions .hass=${this.hass} .narrow=${this.narrow} .path=${e}></alarm-view-actions>
        `;case"indicators":return W`
          <alarm-view-indicators .hass=${this.hass} .narrow=${this.narrow} .path=${e}></alarm-view-indicators>
        `;case"notifications":return W`
          <alarm-view-notifications .hass=${this.hass} .narrow=${this.narrow} .path=${e}></alarm-view-notifications>
        `;case"health":return W`
          <alarm-view-health .hass=${this.hass} .narrow=${this.narrow} .path=${e}></alarm-view-health>
        `;case"presence":return W`
          <alarm-view-presence .hass=${this.hass} .narrow=${this.narrow} .path=${e}></alarm-view-presence>
        `;default:return W`
          <ha-card header="Page not found">
            <div class="card-content">
              The page you are trying to reach cannot be found. Please select a page from the menu above to continue.
            </div>
          </ha-card>
        `;}}handlePageSelected(e){const a=e.detail.name;a!==xn().page?(zn(0,Cn(a)),this.requestUpdate()):scrollTo(0,0);}static get styles(){return h`
      ${Sn} :host {
        color: var(--primary-text-color);
        --paper-card-header-color: var(--primary-text-color);
      }
      .header {
        background-color: var(--app-header-background-color);
        color: var(--app-header-text-color, white);
        border-bottom: var(--app-header-border-bottom, none);
      }
      .toolbar {
        height: var(--header-height);
        display: flex;
        align-items: center;
        font-size: 20px;
        padding: 0 16px;
        font-weight: 400;
        box-sizing: border-box;
      }
      .main-title {
        margin: 0 0 0 24px;
        line-height: 20px;
        flex-grow: 1;
      }
      ha-tab-group {
        margin-left: max(env(safe-area-inset-left), 24px);
        margin-right: max(env(safe-area-inset-right), 24px);
        --ha-tab-active-text-color: var(--app-header-text-color, white);
        --ha-tab-indicator-color: var(--app-header-text-color, white);
        --ha-tab-track-color: transparent;
      }
      /* every page, lists as well as editors, uses the whole available width */
      .view {
        height: calc(100vh - 112px);
        display: flex;
        justify-content: center;
        padding: 0 8px;
        box-sizing: border-box;
      }
      .view > * {
        width: 100%;
        max-width: none;
      }
      /* the same airy rows for the settings of every page */
      .view {
        --alarmo-row-padding: 16px 16px;
        --alarmo-row-gap: 32px;
        --alarmo-row-gap-narrow: 12px;
        --alarmo-row-divider: 1px solid var(--divider-color);
        --alarmo-row-info-flex: 1 1 50%;
        --alarmo-row-line-height: 1.45;
        --alarmo-row-control-max: 46%;
      }
      .view > *:last-child {
        margin-bottom: 20px;
      }
      .version {
        font-size: 14px;
        color: var(--primary-text-color);
      }
    `;}};s([fe({attribute:!1})],ko.prototype,"hass",void 0),s([fe({type:Boolean,reflect:!0})],ko.prototype,"narrow",void 0),s([fe({attribute:!1})],ko.prototype,"userConfig",void 0),ko=s([ve("alarmo-plus-panel")],ko);export{ko as MyAlarmPanel};
