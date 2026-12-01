var Se=Object.defineProperty;var Te=Object.getOwnPropertyDescriptor;var h=(a,i,t,e)=>{for(var s=e>1?void 0:e?Te(i,t):i,r=a.length-1,n;r>=0;r--)(n=a[r])&&(s=(e?n(i,t,s):n(s))||s);return e&&s&&Se(i,t,s),s};var tt=globalThis,et=tt.ShadowRoot&&(tt.ShadyCSS===void 0||tt.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,bt=Symbol(),qt=new WeakMap,K=class{constructor(i,t,e){if(this._$cssResult$=!0,e!==bt)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=i,this.t=t}get styleSheet(){let i=this.o,t=this.t;if(et&&i===void 0){let e=t!==void 0&&t.length===1;e&&(i=qt.get(t)),i===void 0&&((this.o=i=new CSSStyleSheet).replaceSync(this.cssText),e&&qt.set(t,i))}return i}toString(){return this.cssText}},Gt=a=>new K(typeof a=="string"?a:a+"",void 0,bt),E=(a,...i)=>{let t=a.length===1?a[0]:i.reduce((e,s,r)=>e+(n=>{if(n._$cssResult$===!0)return n.cssText;if(typeof n=="number")return n;throw Error("Value passed to 'css' function must be a 'css' function result: "+n+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+a[r+1],a[0]);return new K(t,a,bt)},Wt=(a,i)=>{if(et)a.adoptedStyleSheets=i.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(let t of i){let e=document.createElement("style"),s=tt.litNonce;s!==void 0&&e.setAttribute("nonce",s),e.textContent=t.cssText,a.appendChild(e)}},_t=et?a=>a:a=>a instanceof CSSStyleSheet?(i=>{let t="";for(let e of i.cssRules)t+=e.cssText;return Gt(t)})(a):a;var{is:Ce,defineProperty:ze,getOwnPropertyDescriptor:Ae,getOwnPropertyNames:Ee,getOwnPropertySymbols:Re,getPrototypeOf:De}=Object,it=globalThis,Zt=it.trustedTypes,Me=Zt?Zt.emptyScript:"",Ie=it.reactiveElementPolyfillSupport,q=(a,i)=>a,G={toAttribute(a,i){switch(i){case Boolean:a=a?Me:null;break;case Object:case Array:a=a==null?a:JSON.stringify(a)}return a},fromAttribute(a,i){let t=a;switch(i){case Boolean:t=a!==null;break;case Number:t=a===null?null:Number(a);break;case Object:case Array:try{t=JSON.parse(a)}catch{t=null}}return t}},st=(a,i)=>!Ce(a,i),Vt={attribute:!0,type:String,converter:G,reflect:!1,useDefault:!1,hasChanged:st};Symbol.metadata??=Symbol("metadata"),it.litPropertyMetadata??=new WeakMap;var w=class extends HTMLElement{static addInitializer(i){this._$Ei(),(this.l??=[]).push(i)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(i,t=Vt){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(i)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(i,t),!t.noAccessor){let e=Symbol(),s=this.getPropertyDescriptor(i,e,t);s!==void 0&&ze(this.prototype,i,s)}}static getPropertyDescriptor(i,t,e){let{get:s,set:r}=Ae(this.prototype,i)??{get(){return this[t]},set(n){this[t]=n}};return{get:s,set(n){let c=s?.call(this);r?.call(this,n),this.requestUpdate(i,c,e)},configurable:!0,enumerable:!0}}static getPropertyOptions(i){return this.elementProperties.get(i)??Vt}static _$Ei(){if(this.hasOwnProperty(q("elementProperties")))return;let i=De(this);i.finalize(),i.l!==void 0&&(this.l=[...i.l]),this.elementProperties=new Map(i.elementProperties)}static finalize(){if(this.hasOwnProperty(q("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(q("properties"))){let t=this.properties,e=[...Ee(t),...Re(t)];for(let s of e)this.createProperty(s,t[s])}let i=this[Symbol.metadata];if(i!==null){let t=litPropertyMetadata.get(i);if(t!==void 0)for(let[e,s]of t)this.elementProperties.set(e,s)}this._$Eh=new Map;for(let[t,e]of this.elementProperties){let s=this._$Eu(t,e);s!==void 0&&this._$Eh.set(s,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(i){let t=[];if(Array.isArray(i)){let e=new Set(i.flat(1/0).reverse());for(let s of e)t.unshift(_t(s))}else i!==void 0&&t.push(_t(i));return t}static _$Eu(i,t){let e=t.attribute;return e===!1?void 0:typeof e=="string"?e:typeof i=="string"?i.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(i=>this.enableUpdating=i),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(i=>i(this))}addController(i){(this._$EO??=new Set).add(i),this.renderRoot!==void 0&&this.isConnected&&i.hostConnected?.()}removeController(i){this._$EO?.delete(i)}_$E_(){let i=new Map,t=this.constructor.elementProperties;for(let e of t.keys())this.hasOwnProperty(e)&&(i.set(e,this[e]),delete this[e]);i.size>0&&(this._$Ep=i)}createRenderRoot(){let i=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Wt(i,this.constructor.elementStyles),i}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(i=>i.hostConnected?.())}enableUpdating(i){}disconnectedCallback(){this._$EO?.forEach(i=>i.hostDisconnected?.())}attributeChangedCallback(i,t,e){this._$AK(i,e)}_$ET(i,t){let e=this.constructor.elementProperties.get(i),s=this.constructor._$Eu(i,e);if(s!==void 0&&e.reflect===!0){let r=(e.converter?.toAttribute!==void 0?e.converter:G).toAttribute(t,e.type);this._$Em=i,r==null?this.removeAttribute(s):this.setAttribute(s,r),this._$Em=null}}_$AK(i,t){let e=this.constructor,s=e._$Eh.get(i);if(s!==void 0&&this._$Em!==s){let r=e.getPropertyOptions(s),n=typeof r.converter=="function"?{fromAttribute:r.converter}:r.converter?.fromAttribute!==void 0?r.converter:G;this._$Em=s;let c=n.fromAttribute(t,r.type);this[s]=c??this._$Ej?.get(s)??c,this._$Em=null}}requestUpdate(i,t,e,s=!1,r){if(i!==void 0){let n=this.constructor;if(s===!1&&(r=this[i]),e??=n.getPropertyOptions(i),!((e.hasChanged??st)(r,t)||e.useDefault&&e.reflect&&r===this._$Ej?.get(i)&&!this.hasAttribute(n._$Eu(i,e))))return;this.C(i,t,e)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(i,t,{useDefault:e,reflect:s,wrapped:r},n){e&&!(this._$Ej??=new Map).has(i)&&(this._$Ej.set(i,n??t??this[i]),r!==!0||n!==void 0)||(this._$AL.has(i)||(this.hasUpdated||e||(t=void 0),this._$AL.set(i,t)),s===!0&&this._$Em!==i&&(this._$Eq??=new Set).add(i))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}let i=this.scheduleUpdate();return i!=null&&await i,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,r]of this._$Ep)this[s]=r;this._$Ep=void 0}let e=this.constructor.elementProperties;if(e.size>0)for(let[s,r]of e){let{wrapped:n}=r,c=this[s];n!==!0||this._$AL.has(s)||c===void 0||this.C(s,void 0,r,c)}}let i=!1,t=this._$AL;try{i=this.shouldUpdate(t),i?(this.willUpdate(t),this._$EO?.forEach(e=>e.hostUpdate?.()),this.update(t)):this._$EM()}catch(e){throw i=!1,this._$EM(),e}i&&this._$AE(t)}willUpdate(i){}_$AE(i){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(i)),this.updated(i)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(i){return!0}update(i){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(i){}firstUpdated(i){}};w.elementStyles=[],w.shadowRootOptions={mode:"open"},w[q("elementProperties")]=new Map,w[q("finalized")]=new Map,Ie?.({ReactiveElement:w}),(it.reactiveElementVersions??=[]).push("2.1.2");var Tt=globalThis,Yt=a=>a,rt=Tt.trustedTypes,Qt=rt?rt.createPolicy("lit-html",{createHTML:a=>a}):void 0,se="$lit$",T=`lit$${Math.random().toFixed(9).slice(2)}$`,re="?"+T,je=`<${re}>`,M=document,Z=()=>M.createComment(""),V=a=>a===null||typeof a!="object"&&typeof a!="function",Ct=Array.isArray,Le=a=>Ct(a)||typeof a?.[Symbol.iterator]=="function",xt=`[ 	
\f\r]`,W=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Jt=/-->/g,Xt=/>/g,R=RegExp(`>|${xt}(?:([^\\s"'>=/]+)(${xt}*=${xt}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),te=/'/g,ee=/"/g,ae=/^(?:script|style|textarea|title)$/i,zt=a=>(i,...t)=>({_$litType$:a,strings:i,values:t}),l=zt(1),hi=zt(2),ui=zt(3),_=Symbol.for("lit-noChange"),p=Symbol.for("lit-nothing"),ie=new WeakMap,D=M.createTreeWalker(M,129);function oe(a,i){if(!Ct(a)||!a.hasOwnProperty("raw"))throw Error("invalid template strings array");return Qt!==void 0?Qt.createHTML(i):i}var Ne=(a,i)=>{let t=a.length-1,e=[],s,r=i===2?"<svg>":i===3?"<math>":"",n=W;for(let c=0;c<t;c++){let o=a[c],d,m,f=-1,k=0;for(;k<o.length&&(n.lastIndex=k,m=n.exec(o),m!==null);)k=n.lastIndex,n===W?m[1]==="!--"?n=Jt:m[1]!==void 0?n=Xt:m[2]!==void 0?(ae.test(m[2])&&(s=RegExp("</"+m[2],"g")),n=R):m[3]!==void 0&&(n=R):n===R?m[0]===">"?(n=s??W,f=-1):m[1]===void 0?f=-2:(f=n.lastIndex-m[2].length,d=m[1],n=m[3]===void 0?R:m[3]==='"'?ee:te):n===ee||n===te?n=R:n===Jt||n===Xt?n=W:(n=R,s=void 0);let S=n===R&&a[c+1].startsWith("/>")?" ":"";r+=n===W?o+je:f>=0?(e.push(d),o.slice(0,f)+se+o.slice(f)+T+S):o+T+(f===-2?c:S)}return[oe(a,r+(a[t]||"<?>")+(i===2?"</svg>":i===3?"</math>":"")),e]},Y=class a{constructor({strings:i,_$litType$:t},e){let s;this.parts=[];let r=0,n=0,c=i.length-1,o=this.parts,[d,m]=Ne(i,t);if(this.el=a.createElement(d,e),D.currentNode=this.el.content,t===2||t===3){let f=this.el.content.firstChild;f.replaceWith(...f.childNodes)}for(;(s=D.nextNode())!==null&&o.length<c;){if(s.nodeType===1){if(s.hasAttributes())for(let f of s.getAttributeNames())if(f.endsWith(se)){let k=m[n++],S=s.getAttribute(f).split(T),X=/([.?@])?(.*)/.exec(k);o.push({type:1,index:r,name:X[2],strings:S,ctor:X[1]==="."?$t:X[1]==="?"?kt:X[1]==="@"?wt:U}),s.removeAttribute(f)}else f.startsWith(T)&&(o.push({type:6,index:r}),s.removeAttribute(f));if(ae.test(s.tagName)){let f=s.textContent.split(T),k=f.length-1;if(k>0){s.textContent=rt?rt.emptyScript:"";for(let S=0;S<k;S++)s.append(f[S],Z()),D.nextNode(),o.push({type:2,index:++r});s.append(f[k],Z())}}}else if(s.nodeType===8)if(s.data===re)o.push({type:2,index:r});else{let f=-1;for(;(f=s.data.indexOf(T,f+1))!==-1;)o.push({type:7,index:r}),f+=T.length-1}r++}}static createElement(i,t){let e=M.createElement("template");return e.innerHTML=i,e}};function P(a,i,t=a,e){if(i===_)return i;let s=e!==void 0?t._$Co?.[e]:t._$Cl,r=V(i)?void 0:i._$litDirective$;return s?.constructor!==r&&(s?._$AO?.(!1),r===void 0?s=void 0:(s=new r(a),s._$AT(a,t,e)),e!==void 0?(t._$Co??=[])[e]=s:t._$Cl=s),s!==void 0&&(i=P(a,s._$AS(a,i.values),s,e)),i}var yt=class{constructor(i,t){this._$AV=[],this._$AN=void 0,this._$AD=i,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(i){let{el:{content:t},parts:e}=this._$AD,s=(i?.creationScope??M).importNode(t,!0);D.currentNode=s;let r=D.nextNode(),n=0,c=0,o=e[0];for(;o!==void 0;){if(n===o.index){let d;o.type===2?d=new Q(r,r.nextSibling,this,i):o.type===1?d=new o.ctor(r,o.name,o.strings,this,i):o.type===6&&(d=new St(r,this,i)),this._$AV.push(d),o=e[++c]}n!==o?.index&&(r=D.nextNode(),n++)}return D.currentNode=M,s}p(i){let t=0;for(let e of this._$AV)e!==void 0&&(e.strings!==void 0?(e._$AI(i,e,t),t+=e.strings.length-2):e._$AI(i[t])),t++}},Q=class a{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(i,t,e,s){this.type=2,this._$AH=p,this._$AN=void 0,this._$AA=i,this._$AB=t,this._$AM=e,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let i=this._$AA.parentNode,t=this._$AM;return t!==void 0&&i?.nodeType===11&&(i=t.parentNode),i}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(i,t=this){i=P(this,i,t),V(i)?i===p||i==null||i===""?(this._$AH!==p&&this._$AR(),this._$AH=p):i!==this._$AH&&i!==_&&this._(i):i._$litType$!==void 0?this.$(i):i.nodeType!==void 0?this.T(i):Le(i)?this.k(i):this._(i)}O(i){return this._$AA.parentNode.insertBefore(i,this._$AB)}T(i){this._$AH!==i&&(this._$AR(),this._$AH=this.O(i))}_(i){this._$AH!==p&&V(this._$AH)?this._$AA.nextSibling.data=i:this.T(M.createTextNode(i)),this._$AH=i}$(i){let{values:t,_$litType$:e}=i,s=typeof e=="number"?this._$AC(i):(e.el===void 0&&(e.el=Y.createElement(oe(e.h,e.h[0]),this.options)),e);if(this._$AH?._$AD===s)this._$AH.p(t);else{let r=new yt(s,this),n=r.u(this.options);r.p(t),this.T(n),this._$AH=r}}_$AC(i){let t=ie.get(i.strings);return t===void 0&&ie.set(i.strings,t=new Y(i)),t}k(i){Ct(this._$AH)||(this._$AH=[],this._$AR());let t=this._$AH,e,s=0;for(let r of i)s===t.length?t.push(e=new a(this.O(Z()),this.O(Z()),this,this.options)):e=t[s],e._$AI(r),s++;s<t.length&&(this._$AR(e&&e._$AB.nextSibling,s),t.length=s)}_$AR(i=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);i!==this._$AB;){let e=Yt(i).nextSibling;Yt(i).remove(),i=e}}setConnected(i){this._$AM===void 0&&(this._$Cv=i,this._$AP?.(i))}},U=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(i,t,e,s,r){this.type=1,this._$AH=p,this._$AN=void 0,this.element=i,this.name=t,this._$AM=s,this.options=r,e.length>2||e[0]!==""||e[1]!==""?(this._$AH=Array(e.length-1).fill(new String),this.strings=e):this._$AH=p}_$AI(i,t=this,e,s){let r=this.strings,n=!1;if(r===void 0)i=P(this,i,t,0),n=!V(i)||i!==this._$AH&&i!==_,n&&(this._$AH=i);else{let c=i,o,d;for(i=r[0],o=0;o<r.length-1;o++)d=P(this,c[e+o],t,o),d===_&&(d=this._$AH[o]),n||=!V(d)||d!==this._$AH[o],d===p?i=p:i!==p&&(i+=(d??"")+r[o+1]),this._$AH[o]=d}n&&!s&&this.j(i)}j(i){i===p?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,i??"")}},$t=class extends U{constructor(){super(...arguments),this.type=3}j(i){this.element[this.name]=i===p?void 0:i}},kt=class extends U{constructor(){super(...arguments),this.type=4}j(i){this.element.toggleAttribute(this.name,!!i&&i!==p)}},wt=class extends U{constructor(i,t,e,s,r){super(i,t,e,s,r),this.type=5}_$AI(i,t=this){if((i=P(this,i,t,0)??p)===_)return;let e=this._$AH,s=i===p&&e!==p||i.capture!==e.capture||i.once!==e.once||i.passive!==e.passive,r=i!==p&&(e===p||s);s&&this.element.removeEventListener(this.name,this,e),r&&this.element.addEventListener(this.name,this,i),this._$AH=i}handleEvent(i){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,i):this._$AH.handleEvent(i)}},St=class{constructor(i,t,e){this.element=i,this.type=6,this._$AN=void 0,this._$AM=t,this.options=e}get _$AU(){return this._$AM._$AU}_$AI(i){P(this,i)}};var Pe=Tt.litHtmlPolyfillSupport;Pe?.(Y,Q),(Tt.litHtmlVersions??=[]).push("3.3.3");var ne=(a,i,t)=>{let e=t?.renderBefore??i,s=e._$litPart$;if(s===void 0){let r=t?.renderBefore??null;e._$litPart$=s=new Q(i.insertBefore(Z(),r),r,void 0,t??{})}return s._$AI(a),s};var At=globalThis,C=class extends w{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let i=super.createRenderRoot();return this.renderOptions.renderBefore??=i.firstChild,i}update(i){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(i),this._$Do=ne(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return _}};C._$litElement$=!0,C.finalized=!0,At.litElementHydrateSupport?.({LitElement:C});var Ue=At.litElementPolyfillSupport;Ue?.({LitElement:C});(At.litElementVersions??=[]).push("4.2.2");var Oe={attribute:!0,type:String,converter:G,reflect:!1,hasChanged:st},Fe=(a=Oe,i,t)=>{let{kind:e,metadata:s}=t,r=globalThis.litPropertyMetadata.get(s);if(r===void 0&&globalThis.litPropertyMetadata.set(s,r=new Map),e==="setter"&&((a=Object.create(a)).wrapped=!0),r.set(t.name,a),e==="accessor"){let{name:n}=t;return{set(c){let o=i.get.call(this);i.set.call(this,c),this.requestUpdate(n,o,a,!0,c)},init(c){return c!==void 0&&this.C(n,void 0,a,c),c}}}if(e==="setter"){let{name:n}=t;return function(c){let o=this[n];i.call(this,c),this.requestUpdate(n,o,a,!0,c)}}throw Error("Unsupported decorator location: "+e)};function O(a){return(i,t)=>typeof t=="object"?Fe(a,i,t):((e,s,r)=>{let n=s.hasOwnProperty(r);return s.constructor.createProperty(r,e),n?Object.getOwnPropertyDescriptor(s,r):void 0})(a,i,t)}function g(a){return O({...a,state:!0,attribute:!1})}var ot={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},nt=a=>(...i)=>({_$litDirective$:a,values:i}),F=class{constructor(i){}get _$AU(){return this._$AM._$AU}_$AT(i,t,e){this._$Ct=i,this._$AM=t,this._$Ci=e}_$AS(i,t){return this.update(i,t)}update(i,t){return this.render(...t)}};var b=nt(class extends F{constructor(a){if(super(a),a.type!==ot.ATTRIBUTE||a.name!=="class"||a.strings?.length>2)throw Error("`classMap()` can only be used in the `class` attribute and must be the only part in the attribute.")}render(a){return" "+Object.keys(a).filter(i=>a[i]).join(" ")+" "}update(a,[i]){if(this.st===void 0){this.st=new Set,a.strings!==void 0&&(this.nt=new Set(a.strings.join(" ").split(/\s/).filter(e=>e!=="")));for(let e in i)i[e]&&!this.nt?.has(e)&&this.st.add(e);return this.render(i)}let t=a.element.classList;for(let e of this.st)e in i||(t.remove(e),this.st.delete(e));for(let e in i){let s=!!i[e];s===this.st.has(e)||this.nt?.has(e)||(s?(t.add(e),this.st.add(e)):(t.remove(e),this.st.delete(e)))}return _}});var le="important",Be=" !"+le,z=nt(class extends F{constructor(a){if(super(a),a.type!==ot.ATTRIBUTE||a.name!=="style"||a.strings?.length>2)throw Error("The `styleMap` directive must be used in the `style` attribute and must be the only part in the attribute.")}render(a){return Object.keys(a).reduce((i,t)=>{let e=a[t];return e==null?i:i+`${t=t.includes("-")?t:t.replace(/(?:^(webkit|moz|ms|o)|)(?=[A-Z])/g,"-$&").toLowerCase()}:${e};`},"")}update(a,[i]){let{style:t}=a.element;if(this.ft===void 0)return this.ft=new Set(Object.keys(i)),this.render(i);for(let e of this.ft)i[e]==null&&(this.ft.delete(e),e.includes("-")?t.removeProperty(e):t[e]=null);for(let e in i){let s=i[e];if(s!=null){this.ft.add(e);let r=typeof s=="string"&&s.endsWith(Be);e.includes("-")||r?t.setProperty(e,r?s.slice(0,-11):s,r?le:""):t[e]=s}}return _}});var I=class extends C{};h([O({attribute:!1})],I.prototype,"hass",2);var lt=E`
  :host {
    color: var(--primary-text-color);
    font-family: var(--paper-font-body1_-_font-family, inherit);
  }
  a {
    color: var(--primary-color);
  }
  .muted {
    color: var(--secondary-text-color);
  }
  code {
    background: var(--secondary-background-color);
    padding: 2px 6px;
    border-radius: 4px;
    font-size: 0.9em;
  }
  .row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 8px 0;
    border-bottom: 1px solid var(--divider-color);
  }
  .row:last-child {
    border-bottom: none;
  }
  .value {
    font-weight: 500;
  }
  .pill {
    display: inline-block;
    padding: 2px 10px;
    border-radius: 12px;
    background: var(--primary-color);
    color: var(--text-primary-color, #fff);
    font-size: 0.85em;
  }
`;var ct="meal_planner",Et="meal-planner-panel",J="meal-planner-card",ce="Karta: Posi\u0142ki na tydzie\u0144",de="Zaplanowane posi\u0142ki na najbli\u017Csze 7 dni.",Rt=["breakfast","lunch","dinner","snack"];function Dt(a,i,t={}){return a.callWS({type:`${ct}/${i}`,...t})}function dt(a,i){return a.connection.subscribeMessage(t=>i(t.state),{type:`${ct}/subscribe`})}async function Mt(a,i){return i.length?(await Dt(a,"sign_media",{paths:i})).urls:{}}async function It(a,i){let t=a.auth?.accessToken??a.auth?.data?.access_token,e=new FormData;e.append("file",i);let s=await fetch(`/api/${ct}/upload`,{method:"POST",body:e,headers:t?{authorization:`Bearer ${t}`}:void 0});if(!s.ok)throw new Error(await s.text()||`upload failed (${s.status})`);let{path:r}=await s.json();return r}var pt={recipes:[],plan:[],tags:[]};function pe(a){return[...a.recipes].sort((i,t)=>i.title.localeCompare(t.title))}function y(a,i){return a.recipes.find(t=>t.id===i)}function He(a){return[...new Set(a.recipes.flatMap(i=>i.tags))].sort()}function jt(a){let i=a.tags.map(s=>s.name),t=new Set(i.map(s=>s.toLowerCase())),e=He(a).filter(s=>!t.has(s.toLowerCase()));return[...i,...e]}function he(a,i){return a.tags.find(e=>e.name.toLowerCase()===i.toLowerCase())?.color||j(i)}function Ke(a){return`${a.getFullYear()}-${String(a.getMonth()+1).padStart(2,"0")}-${String(a.getDate()).padStart(2,"0")}`}function ht(){let a=[],i=new Date;for(let t=0;t<7;t++)a.push(Ke(new Date(i.getFullYear(),i.getMonth(),i.getDate()+t)));return a}function Lt(a,i,t){return a.plan.find(e=>e.date===i&&e.slot===t)}function ue(a){let i=new Date(a+"T00:00:00");return Number.isNaN(i.getTime())?a:i.toLocaleDateString("pl",{weekday:"short",month:"short",day:"numeric"})}function ut(a,i){if(i===0)return"Dzi\u015B";if(i===1)return"Jutro";let t=new Date(a+"T00:00:00");return Number.isNaN(t.getTime())?a:t.toLocaleDateString("pl",{weekday:"long"})}function Nt(a){let i=new Date(a+"T00:00:00");return Number.isNaN(i.getTime())?a:i.toLocaleDateString("pl",{month:"short",day:"numeric"})}function qe(a){let i=Math.round(a*10)/10;return String(i)}function ge(a,i){if(!i)return a;if(!a)return i;let t=a.toLowerCase(),e=i.toLowerCase();return t===e||t.endsWith(` ${e}`)?a:`${a} ${i}`}function me(a,i){let t=String(a.quantity).trim(),e=typeof a.quantity=="number"?a.quantity:Number(t),s=t===""||Number.isNaN(e)?t:qe(e*i);return ge(s,a.unit)}function ve(a){return ge(String(a.quantity).trim(),a.unit)}var Ge=[["calories","kcal"],["protein","bia\u0142ko g"],["carbs","w\u0119glowodany g"],["fat","t\u0142uszcz g"]];function fe(a){return Ge.filter(([i])=>typeof a.nutrition?.[i]=="number").map(([i,t])=>({label:t,value:a.nutrition[i]}))}var B=["#4fd1c5","#7c93ff","#ff8a65","#ba68c8","#ffca42","#81c784","#4fc3f7","#f06292","#90a4ae"],Pt="#0d1013";function j(a){if(!a)return B[B.length-1];let i=0;for(let t=0;t<a.length;t++)i=i*31+a.charCodeAt(t)|0;return B[Math.abs(i)%B.length]}function A(a,i,t,e){let s=a%10,r=a%100;return a===1?i:s>=2&&s<=4&&(r<12||r>14)?t:e}var be=["AC","AD","AE","AF","AG","AI","AL","AM","AO","AQ","AR","AS","AT","AU","AW","AX","AZ","BA","BB","BD","BE","BF","BG","BH","BI","BJ","BL","BM","BN","BO","BQ","BR","BS","BT","BV","BW","BY","BZ","CA","CC","CD","CF","CG","CH","CI","CK","CL","CM","CN","CO","CP","CQ","CR","CU","CV","CW","CX","CY","CZ","DE","DG","DJ","DK","DM","DO","DZ","EC","EE","EG","EH","ER","ES","ET","FI","FJ","FK","FM","FO","FR","GA","GB","GD","GE","GF","GG","GH","GI","GL","GM","GN","GP","GQ","GR","GS","GT","GU","GW","GY","HK","HM","HN","HR","HT","HU","ID","IE","IL","IM","IN","IO","IQ","IR","IS","IT","JE","JM","JO","JP","KE","KG","KH","KI","KM","KN","KP","KR","KW","KY","KZ","LA","LB","LC","LI","LK","LR","LS","LT","LU","LV","LY","MA","MC","MD","ME","MF","MG","MH","MK","ML","MM","MN","MO","MP","MQ","MR","MS","MT","MU","MV","MW","MX","MY","MZ","NA","NC","NE","NF","NG","NI","NL","NO","NP","NR","NU","NZ","OM","PA","PE","PF","PG","PH","PK","PL","PM","PN","PR","PS","PT","PW","PY","QA","RE","RO","RS","RU","RW","SA","SB","SC","SD","SE","SG","SH","SI","SJ","SK","SL","SM","SN","SO","SR","SS","ST","SV","SX","SY","SZ","TA","TC","TD","TF","TG","TH","TJ","TK","TL","TM","TN","TO","TR","TT","TV","TW","TZ","UA","UG","UM","US","UY","UZ","VA","VC","VE","VG","VI","VN","VU","WF","WS","XK","YE","YT","ZA","ZM","ZW"];var We=(()=>{try{return new Intl.DisplayNames(["pl"],{type:"region"})}catch{return}})();function xe(a){if(!a)return"";try{return We?.of(a)??a}catch{return a}}function gt(a){return/^[A-Z]{2}$/.test(a)?String.fromCodePoint(...[...a].map(i=>127462+i.charCodeAt(0)-65)):""}function L(a){return a?`${gt(a)} ${xe(a)}`:""}var _e;function Ut(){return _e??=be.map(a=>({code:a,name:xe(a)})).sort((a,i)=>a.name.localeCompare(i.name,"pl")),_e}var Ze=["recipes","discover","planner","shopping"],Ve={recipes:"Przepisy",discover:"Odkrywaj",planner:"Plan",shopping:"Zakupy"},ye=()=>({countries:[],tags:[],sources:[],include:[],exclude:[],maxMinutes:0,sort:"default",seed:Ye()}),Ot=a=>a.charAt(0).toUpperCase()+a.slice(1);function Ye(){return Math.floor(Date.now()/864e5)}var Qe=48,Ft=10,$e=[{key:"mine",label:"Moje"},{key:"mealdb",label:"Przepisy"},{key:"wikidata",label:"Pomys\u0142y"}],ke={mine:"M\xF3j",mealdb:"Przepis",wikidata:"Pomys\u0142"},Je=[0,15,30,45,60,90],mt={breakfast:"\u015Aniadanie",lunch:"Obiad",dinner:"Kolacja",snack:"Przek\u0105ska"},Bt="Ten tydzie\u0144",Xe={"json-ld":"dane przepisu",microdata:"znaczniki przepisu",ai:"tekst, przez AI"};function $(a){return a instanceof Error?a.message:a&&typeof a=="object"&&"message"in a?String(a.message):String(a)}var ft=()=>({name:"",quantity:"",unit:"",category:""}),vt=()=>({title:"",tags:[],servings:2,photos:[],ingredients:[ft()],stepsText:"",description:"",prepMinutes:0,cookMinutes:0,nutrition:{},sourceUrl:"",country:"",importedPhotos:[]}),v=(a,i=20,t=2.2)=>l`
  <svg
    viewBox="0 0 24 24"
    width=${i}
    height=${i}
    fill="none"
    stroke="currentColor"
    stroke-width=${t}
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path d=${a}></path>
  </svg>
`,Ht=l`
  <svg
    viewBox="0 0 24 24"
    width="18"
    height="18"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    aria-hidden="true"
  >
    <circle cx="11" cy="11" r="7"></circle>
    <path d="M21 21l-4.3-4.3"></path>
  </svg>
`,x="M6 6l12 12M18 6L6 18",ti="M4 6h16M7 12h10M10 18h4",ei="M16 4h4v4M4 20l16-16M20 16v4h-4M15 15l5 5M4 4l5 5",H="M12 5v14M5 12h14",Kt="M19 13H5v-2h14v2Z",ii="M4 12.5l5 5L20 6.5",si="M15 6l-6 6 6 6",ri="M9 6l6 6-6 6",we="M5 7h14M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3",ai="M4 20h4l10-10-4-4L4 16v4zM14.5 5.5l4 4",oi="M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.6 1.6 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.6 1.6 0 00-2.7 1.1V21a2 2 0 11-4 0v-.1A1.6 1.6 0 006.9 19.4l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.6 1.6 0 00-1.1-2.7H3a2 2 0 110-4h.1A1.6 1.6 0 004.6 6.9l-.1-.1a2 2 0 112.8-2.8l.1.1a1.6 1.6 0 002.7-1.1V3a2 2 0 114 0v.1a1.6 1.6 0 002.7 1.1l.1-.1a2 2 0 112.8 2.8l-.1.1a1.6 1.6 0 001.1 2.7H21a2 2 0 110 4h-.1a1.6 1.6 0 00-1.5 1z",u=class extends I{constructor(){super(...arguments);this.narrow=!1;this._state=pt;this._tab="recipes";this._sheet=null;this._toast="";this._query="";this._tagFilter="";this._pickerQuery="";this._pickerTag="";this._pickerCatalog=[];this._pickerCatalogTotal=0;this._pickerCatalogLoading=!1;this._catalogDownloading=!1;this._adoptingRef="";this._dQuery="";this._dFilters=ye();this._dItems=[];this._dTotal=0;this._dFacets=null;this._dStatus=null;this._dLoading=!1;this._dError="";this._dFiltersOpen=window.matchMedia?.("(min-width: 640px)").matches??!0;this._dAllTags=!1;this._dIncludeDraft="";this._dExcludeDraft="";this._dish=null;this._dishError="";this._detailServings=null;this._galleryIndex=0;this._busy=!1;this._draft=vt();this._importUrl="";this._importing=!1;this._importSource="";this._importUsedAi=!1;this._importWarnings=[];this._cookStep=0;this._screenAwake=!1;this._newTag="";this._editingTag=null;this._items=[];this._checked=[];this._exporting=!1;this._signed={};this._pickerSeq=0;this._dSeq=0;this._dRecipeCount=-1;this._week=ht();this._closeSheet=()=>{this._sheet?.kind==="add"&&this._discardDraftPhotos(),this._sheet?.kind==="cook"&&this._releaseWakeLock(),this._sheet=null,this._busy=!1};this._export=async()=>{if(!this.hass||this._exporting)return;let t=this._activeChecked;this._exporting=!0;try{let s=(await this.hass.callWS({type:"call_service",domain:"meal_planner",service:"export_to_shopping",service_data:{start_date:this._week[0],end_date:this._week[6],list:Bt,exclude:t},return_response:!0}))?.response?.item_count??0;this._showToast(`Wyeksportowano pozycje: ${s} \u2192 \u201E${Bt}\u201D`),this._checked=this._items.map(r=>r.key)}catch(e){this._showToast(`Eksport nie powi\xF3d\u0142 si\u0119: ${$(e)}`)}finally{this._exporting=!1}};this._addTag=async()=>{let t=this._newTag.trim();t&&await this._tagOp(this._call("add_tag",{name:t}),`Added \u201C${t}\u201D`)&&(this._newTag="")};this._addDraftPhotos=async()=>{let t=await this._pickFiles(!0);t.length&&this._patchDraft({photos:[...this._draft.photos,...t.map(e=>({file:e,url:URL.createObjectURL(e)}))]})};this._runImport=async()=>{let t=this._importUrl.trim();if(!(!t||this._importing)){this._importing=!0,this._importWarnings=[],this._importSource="",this._importUsedAi=!1;try{let{draft:e,source:s,used_ai:r,warnings:n}=await this._call("import_url",{url:t}),c=e.ingredients.map(o=>({name:o.name,quantity:o.quantity===""?"":String(o.quantity),unit:o.unit,category:o.category}));this._discardDraftPhotos(),this._draft={title:e.title,tags:e.tags,servings:e.servings||2,photos:[],ingredients:c.length?c:[ft()],stepsText:e.steps.join(`
`),description:e.description,prepMinutes:e.prep_minutes,cookMinutes:e.cook_minutes,nutrition:e.nutrition,sourceUrl:e.source_url,country:e.country||this._draft.country,importedPhotos:e.photos},this._importSource=s,this._importUsedAi=r,this._importWarnings=n,await this._signImported(e.photos),this._showToast(`Zaimportowano \u201E${e.title}\u201D`)}catch(e){this._showToast(`Import nie powi\xF3d\u0142 si\u0119: ${$(e)}`)}finally{this._importing=!1}}};this._saveRecipe=async()=>{if(!this.hass)return;let t=this._draft,e=t.title.trim();if(!(!e||this._busy)){this._busy=!0;try{let s=[...t.importedPhotos];for(let r of t.photos)s.push(await It(this.hass,r.file));await this._call("add_recipe",{title:e,tags:t.tags,servings:t.servings,photos:s,ingredients:t.ingredients.filter(r=>r.name.trim()).map(r=>({name:r.name.trim(),quantity:r.quantity.trim(),unit:r.unit.trim(),category:r.category.trim()})),steps:t.stepsText.split(`
`).map(r=>r.trim()).filter(Boolean),...t.description?{description:t.description}:{},...t.prepMinutes?{prep_minutes:t.prepMinutes}:{},...t.cookMinutes?{cook_minutes:t.cookMinutes}:{},...Object.keys(t.nutrition).length?{nutrition:t.nutrition}:{},...t.sourceUrl?{source_url:t.sourceUrl}:{},...t.country?{country:t.country}:{}}),this._discardDraftPhotos(),this._draft=vt(),this._resetImport(),this._sheet=null,this._showToast(`Dodano \u201E${e}\u201D do przepis\xF3w`)}catch(s){this._showToast(`Nie uda\u0142o si\u0119 zapisa\u0107: ${$(s)}`)}finally{this._busy=!1}}}}connectedCallback(){super.connectedCallback(),this._maybeSubscribe()}disconnectedCallback(){super.disconnectedCallback(),this._unsub?.then(t=>t()),this._unsub=void 0,clearTimeout(this._toastTimer),clearTimeout(this._pickerTimer),clearTimeout(this._dTimer),this._releaseWakeLock(),this._discardDraftPhotos()}willUpdate(t){t.has("hass")&&this._maybeSubscribe()}_maybeSubscribe(){!this.hass||this._unsub||(this._unsub=dt(this.hass,t=>this._onState(t)))}_onState(t){this._state=t,this._signPhotos(t),this._tab==="shopping"&&this._loadAggregate(),this._tab==="discover"&&t.recipes.length!==this._dRecipeCount&&this._queueDiscover(0)}async _signPhotos(t){if(!this.hass)return;let e=t.recipes.flatMap(s=>s.photos).filter(s=>!(s in this._signed));if(e.length)try{let s=await Mt(this.hass,[...new Set(e)]);this._signed={...this._signed,...s}}catch{}}_call(t,e){return this.hass?Dt(this.hass,t,e):Promise.resolve(void 0)}_showToast(t){clearTimeout(this._toastTimer),this._toast=t;let e=Math.max(2600,t.length*55);this._toastTimer=window.setTimeout(()=>this._toast="",e)}_pickFiles(t){return new Promise(e=>{let s=document.createElement("input");s.type="file",s.accept="image/*",s.multiple=t,s.addEventListener("change",()=>e([...s.files??[]]),{once:!0}),s.addEventListener("cancel",()=>e([]),{once:!0}),s.click()})}_discardDraftPhotos(){this._draft.photos.forEach(t=>URL.revokeObjectURL(t.url))}_photo(t,e,s){let r=t?this._signed[t]:void 0;if(r)return l`<img class="photo" src=${r} alt=${s} loading="lazy" />`;let n=j(e),c=`repeating-linear-gradient(135deg, ${n}, ${n} 12px,
      color-mix(in srgb, ${n} 78%, #000) 12px, color-mix(in srgb, ${n} 78%, #000) 24px)`;return l`<div class="photo placeholder" style=${z({background:c})}></div>`}_tagPill(t){return l`<span
      class="tag"
      style=${z({background:he(this._state,t),color:Pt})}
      >${t}</span
    >`}get _detailRecipe(){return this._sheet?.kind==="detail"||this._sheet?.kind==="place"?y(this._state,this._sheet.recipeId):void 0}_filtered(t,e){let s=t.trim().toLowerCase();return pe(this._state).filter(r=>(!e||r.tags.includes(e))&&(!s||r.title.toLowerCase().includes(s)||r.tags.some(n=>n.includes(s))))}_meta(t){let e=t.prep_minutes+t.cook_minutes,s=`${t.servings} ${A(t.servings,"porcja","porcje","porcji")}`;return[L(t.country),s,e?`${e} min`:""].filter(Boolean).join(" \xB7 ")}_countrySelect(t,e,s){return l`<select
      class="input country-select"
      aria-label=${s}
      @change=${r=>e(r.target.value)}
    >
      <option value="" ?selected=${!t}>— nie wybrano —</option>
      ${Ut().map(r=>l`<option value=${r.code} ?selected=${r.code===t}>
            ${gt(r.code)} ${r.name}
          </option>`)}
    </select>`}get _activeChecked(){let t=new Set(this._items.map(e=>e.key));return this._checked.filter(e=>t.has(e))}render(){return l`
      <div class="app-header">
        <ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>
        <div class="title">Posiłki</div>
        <button
          class="icon-btn header-btn"
          title="Zarządzaj tagami"
          aria-label="Zarządzaj tagami"
          @click=${()=>this._openSettings()}
        >
          ${v(oi,22,2)}
        </button>
      </div>

      <div class="tabs" role="tablist">
        ${Ze.map(t=>l`<button
            class=${b({tab:!0,active:this._tab===t})}
            role="tab"
            aria-selected=${this._tab===t}
            @click=${()=>this._selectTab(t)}
          >
            ${Ve[t]}
          </button>`)}
      </div>

      <div class="content">
        <div class=${b({inner:!0,wide:this._tab==="discover"})}>
          ${this._tab==="recipes"?this._renderRecipes():this._tab==="discover"?this._renderDiscover():this._tab==="planner"?this._renderPlanner():this._renderShopping()}
        </div>
      </div>

      ${this._tab==="shopping"&&this._items.length?this._renderExportBar():p}
      ${this._tab==="recipes"&&!this._sheet?this._renderFab():p}
      ${this._sheet&&this._sheet.kind!=="cook"?l`<div class="backdrop" @click=${this._closeSheet}></div>`:p}
      ${this._renderSheet()}
      ${this._toast?l`<div class="toast" role="status">${this._toast}</div>`:p}
    `}_selectTab(t){this._tab=t,this._sheet=null,t==="shopping"&&this._loadAggregate();let e=this._dFacets===null||this._dStatus&&this._catalogBusy(this._dStatus);t==="discover"&&e&&this._searchDiscover()}_renderFab(){return l`<button
      class="fab"
      title="Dodaj przepis"
      aria-label="Dodaj przepis"
      @click=${()=>{this._draft=vt(),this._resetImport(),this._sheet={kind:"add"}}}
    >
      ${v(H,24,2.6)}
    </button>`}_renderRecipes(){let t=this._filtered(this._query,this._tagFilter);return l`
      <div class="search">
        ${Ht}
        <input
          placeholder="Szukaj przepisów…"
          aria-label="Szukaj przepisów"
          .value=${this._query}
          @input=${e=>this._query=e.target.value}
        />
      </div>

      ${this._renderChips(jt(this._state),this._tagFilter,e=>this._tagFilter=e)}

      ${t.length===0?l`<div class="empty">
            ${this._state.recipes.length===0?l`Nie ma jeszcze przepisów. Kliknij <b>+</b>, aby dodać pierwszy.`:l`Żaden przepis nie pasuje do filtrów.`}
          </div>`:l`<div class="recipe-grid">
            ${t.map(e=>l`
                <div
                  class="recipe-card"
                  role="button"
                  tabindex="0"
                  @click=${()=>this._openDetail(e)}
                  @keydown=${s=>s.key==="Enter"&&this._openDetail(e)}
                >
                  ${this._photo(e.photos[0],e.id,e.title)}
                  <div class="recipe-body">
                    <div class="recipe-title">${e.title}</div>
                    <div class="sub">${this._meta(e)}</div>
                    <div class="tags">${e.tags.slice(0,3).map(s=>this._tagPill(s))}</div>
                  </div>
                </div>
              `)}
          </div>`}
    `}_renderChips(t,e,s){return t.length?l`<div class="chips">
      ${[{key:"",label:"Wszystkie"},...t.map(r=>({key:r,label:r}))].map(r=>l`<button
          class=${b({chip:!0,active:e===r.key})}
          @click=${()=>s(e===r.key?"":r.key)}
        >
          ${r.label}
        </button>`)}
    </div>`:p}_openDetail(t){this._sheet={kind:"detail",recipeId:t.id},this._detailServings=t.servings,this._galleryIndex=0}get _dActiveCount(){let t=this._dFilters;return t.countries.length+t.tags.length+t.sources.length+t.include.length+t.exclude.length+(t.maxMinutes?1:0)}_patchFilters(t){this._dFilters={...this._dFilters,...t},this._queueDiscover(0)}_clearFilters(){let{sort:t,seed:e}=this._dFilters;this._dFilters={...ye(),sort:t,seed:e},this._dIncludeDraft="",this._dExcludeDraft="",this._queueDiscover(0)}_queueDiscover(t=250){clearTimeout(this._dTimer),this._dTimer=window.setTimeout(()=>void this._searchDiscover(),t)}_catalogBusy(t){return Object.values(t.sources).some(e=>e.refreshing&&e.count===0)}async _searchDiscover(t=!1){if(!this.hass)return;clearTimeout(this._dTimer);let e=++this._dSeq,s=this._dFilters,r=this._dQuery.trim(),n=s.sort==="default"&&!r?"random":s.sort;this._dLoading=!0,this._dRecipeCount=this._state.recipes.length;try{let c=await this._call("catalog_search",{query:r,countries:s.countries,tags:s.tags,sources:s.sources,include:s.include,exclude:s.exclude,...s.maxMinutes?{max_minutes:s.maxMinutes}:{},sort:n,seed:s.seed,offset:t?this._dItems.length:0,limit:Qe});if(!c||e!==this._dSeq)return;this._dItems=t?[...this._dItems,...c.items]:c.items,this._dTotal=c.total,this._dFacets=c.facets,this._dStatus=c.status,this._dError="",this._catalogBusy(c.status)&&this._tab==="discover"&&(this._dTimer=window.setTimeout(()=>void this._searchDiscover(),5e3))}catch(c){e===this._dSeq&&(this._dError=$(c))}finally{e===this._dSeq&&(this._dLoading=!1)}}async _retryCatalog(){try{await this._call("catalog_refresh",{force:!0})}catch(t){this._showToast(`Nie uda\u0142o si\u0119: ${$(t)}`)}this._queueDiscover(1e3)}_renderDiscover(){let t=this._dActiveCount;return l`
      <div class="discover-bar">
        <div class="search">
          ${Ht}
          <input
            placeholder="Szukaj dań, składników, kuchni…"
            aria-label="Szukaj w katalogu dań"
            .value=${this._dQuery}
            @input=${e=>{this._dQuery=e.target.value,this._queueDiscover()}}
          />
          ${this._dQuery?l`<button
                class="icon-btn"
                aria-label="Wyczyść wyszukiwanie"
                @click=${()=>{this._dQuery="",this._queueDiscover(0)}}
              >
                ${v(x,14,2.4)}
              </button>`:p}
        </div>
        <button
          class=${b({"filter-toggle":!0,active:this._dFiltersOpen})}
          aria-expanded=${this._dFiltersOpen}
          @click=${()=>this._dFiltersOpen=!this._dFiltersOpen}
        >
          ${v(ti,18,2.4)}
          <span>Filtry</span>
          ${t?l`<span class="count-badge">${t}</span>`:p}
        </button>
      </div>
      ${this._dFiltersOpen?this._renderDiscoverFilters():this._renderActiveFilters()}
      ${this._renderDiscoverResults()}
    `}_facetChip(t,e,s,r){return l`<button
      class=${b({chip:!0,active:s,"facet-chip":!0})}
      aria-pressed=${s}
      ?disabled=${!s&&!e}
      @click=${r}
    >
      ${t}${e!==void 0?l`<span class="chip-count">${e}</span>`:p}
    </button>`}_removableChip(t,e){return l`<button class="chip active removable" @click=${e}>
      ${t} ${v(x,12,2.8)}
      <span class="visually-hidden">— usuń filtr</span>
    </button>`}_renderDiscoverFilters(){let t=this._dFilters,e=this._dFacets,s=(o,d)=>o.includes(d)?o.filter(m=>m!==d):[...o,d],r=Object.entries(e?.tag??{}),n=this._dAllTags?r:r.filter(([o],d)=>d<Ft||t.tags.includes(o)),c=t.tags.filter(o=>!r.some(([d])=>d===o));return l`<div class="filters">
      <div class="filter-row">
        <span class="filter-label">Źródło</span>
        <div class="chips wrap">
          ${$e.map(({key:o,label:d})=>this._facetChip(d,e?.source[o]??0,t.sources.includes(o),()=>this._patchFilters({sources:s(t.sources,o)})))}
        </div>
      </div>
      <div class="sub filter-hint">
        Przepisy: pełne przepisy z TheMealDB, po angielsku. Pomysły: dania z Wikidaty — nazwa,
        zdjęcie i opis, bez przepisu.
      </div>

      <div class="filter-row">
        <span class="filter-label">Kraj</span>
        <div class="chips wrap">
          ${t.countries.map(o=>this._removableChip(L(o),()=>this._patchFilters({countries:t.countries.filter(d=>d!==o)})))}
          ${this._countryFilterSelect()}
        </div>
      </div>

      <div class="filter-row">
        <span class="filter-label">Rodzaj</span>
        <div class="chips wrap">
          ${c.map(o=>this._facetChip(Ot(o),0,!0,()=>this._patchFilters({tags:s(t.tags,o)})))}
          ${n.map(([o,d])=>this._facetChip(Ot(o),d,t.tags.includes(o),()=>this._patchFilters({tags:s(t.tags,o)})))}
          ${r.length>Ft?l`<button class="link-btn" @click=${()=>this._dAllTags=!this._dAllTags}>
                ${this._dAllTags?"mniej":`wi\u0119cej (${r.length-Ft})`}
              </button>`:p}
        </div>
      </div>

      <div class="filter-row">
        <span class="filter-label">Składniki</span>
        <div class="ing-filters">
          ${this._termFilter("include","Mam: np. chicken, ry\u017C","\u2713")}
          ${this._termFilter("exclude","Bez: np. mushrooms","\u2715")}
        </div>
      </div>
      <div class="sub filter-hint">
        Składniki w katalogu są po angielsku: chicken, rice, mushrooms. Kilka oddziel przecinkiem.
      </div>

      <div class="filter-row">
        <span class="filter-label">Czas</span>
        <select
          class="input filter-select"
          aria-label="Najdłuższy czas przygotowania"
          @change=${o=>this._patchFilters({maxMinutes:Number(o.target.value)})}
        >
          ${Je.map(o=>l`<option value=${o} ?selected=${t.maxMinutes===o}>
                ${o?`do ${o} min`:"dowolny"}
              </option>`)}
        </select>
        <span class="filter-label">Kolejność</span>
        <select
          class="input filter-select"
          aria-label="Kolejność wyników"
          @change=${o=>this._patchFilters({sort:o.target.value})}
        >
          <option value="default" ?selected=${t.sort==="default"}>domyślna</option>
          <option value="title" ?selected=${t.sort==="title"}>A–Z</option>
          <option value="random" ?selected=${t.sort==="random"}>losowa</option>
        </select>
        <button
          class="icon-btn"
          title="Przetasuj"
          aria-label="Przetasuj wyniki"
          @click=${()=>this._patchFilters({sort:"random",seed:Math.floor(Math.random()*2**31)})}
        >
          ${v(ei,18,2.2)}
        </button>
      </div>
      ${t.maxMinutes?l`<div class="sub filter-hint">
            Katalog nie podaje czasu, więc ten filtr zostawia tylko Twoje przepisy.
          </div>`:p}
      ${this._dActiveCount?l`<button class="link-btn" @click=${()=>this._clearFilters()}>Wyczyść filtry</button>`:p}
    </div>`}_renderActiveFilters(){let t=this._dFilters;if(!this._dActiveCount)return p;let e=(s,r)=>()=>this._patchFilters({[s]:t[s].filter(n=>n!==r)});return l`<div class="chips active-filters">
      ${t.sources.map(s=>this._removableChip($e.find(r=>r.key===s)?.label??s,e("sources",s)))}
      ${t.countries.map(s=>this._removableChip(L(s),e("countries",s)))}
      ${t.tags.map(s=>this._removableChip(Ot(s),e("tags",s)))}
      ${t.include.map(s=>this._removableChip(`\u2713 ${s}`,e("include",s)))}
      ${t.exclude.map(s=>this._removableChip(`\u2715 ${s}`,e("exclude",s)))}
      ${t.maxMinutes?this._removableChip(`do ${t.maxMinutes} min`,()=>this._patchFilters({maxMinutes:0})):p}
    </div>`}_countryFilterSelect(){let t=this._dFacets?.country??{},e=Ut().filter(s=>t[s.code]&&!this._dFilters.countries.includes(s.code));return l`<select
      class="input filter-select country-filter"
      aria-label="Dodaj kraj do filtra"
      ?disabled=${!e.length}
      @change=${s=>{let r=s.target,n=r.value;r.value="",n&&this._patchFilters({countries:[...this._dFilters.countries,n]})}}
    >
      <option value="" selected>+ kraj${e.length?` (${e.length})`:""}</option>
      ${e.map(s=>l`<option value=${s.code}>${gt(s.code)} ${s.name} (${t[s.code]})</option>`)}
    </select>`}_termFilter(t,e,s){let r=this._dFilters[t],n=t==="include"?"_dIncludeDraft":"_dExcludeDraft",c=o=>{let d=o.value.split(",").map(m=>m.trim().toLowerCase()).filter(m=>m&&!r.includes(m));this[n]="",o.value="",d.length&&this._patchFilters({[t]:[...r,...d]})};return l`<div class="term-filter">
      <input
        class="input"
        placeholder=${e}
        aria-label=${t==="include"?"Sk\u0142adniki, kt\xF3re masz":"Sk\u0142adniki, kt\xF3rych nie chcesz"}
        .value=${this[n]}
        @input=${o=>this[n]=o.target.value}
        @change=${o=>c(o.target)}
      />
      ${r.map(o=>this._removableChip(`${s} ${o}`,()=>this._patchFilters({[t]:r.filter(d=>d!==o)})))}
    </div>`}_renderDiscoverResults(){let t=this._dStatus,e=t?Object.values(t.sources):[],s=!!t&&this._catalogBusy(t),r=!!t&&!s&&e.every(m=>!m.count)&&e.some(m=>m.error),n=this._dItems,c=this._dTotal,o=new Set(this._state.recipes.map(m=>m.origin?.ref).filter(Boolean)),d=p;if(this._dError)d=l`<div class="notice error">
        Wyszukiwanie nie powiodło się: ${this._dError}
        <button class="link-btn" @click=${()=>this._queueDiscover(0)}>Spróbuj ponownie</button>
      </div>`;else if(s)d=l`<div class="notice">
        Pobieram katalog przepisów — za pierwszym razem trwa to około minuty. Lista uzupełni się sama.
      </div>`;else if(r){let m=e.find(f=>f.error)?.error??"";d=l`<div class="notice error">
        Nie udało się pobrać katalogu: ${m}. Widać tylko Twoje przepisy.
        <button class="link-btn" @click=${()=>this._retryCatalog()}>Spróbuj ponownie</button>
      </div>`}return n.length?l`
      ${d}
      <div class="results-head">
        <span class="sub">${c} ${A(c,"danie","dania","da\u0144")}</span>
        ${this._dLoading?l`<span class="sub">Szukam…</span>`:p}
      </div>
      <div class="dish-grid">${n.map(m=>this._renderDishCard(m,o.has(m.ref)))}</div>
      ${n.length<c?l`<button
            class="btn secondary block"
            ?disabled=${this._dLoading}
            @click=${()=>this._searchDiscover(!0)}
          >
            Pokaż więcej (${n.length} z ${c})
          </button>`:p}
    `:l`${d}
        <div class="empty">
          ${this._dLoading||this._dFacets===null?"Szukam\u2026":l`Nic nie pasuje.
                ${this._dActiveCount?l`<br /><button class="link-btn" @click=${()=>this._clearFilters()}>
                        Wyczyść filtry
                      </button>`:p}`}
        </div>`}_countriesLabel(t){if(!t.length)return"";let e=t.slice(0,2).map(s=>L(s)).join(", ");return t.length>2?`${e} +${t.length-2}`:e}_catalogThumb(t){return t.thumb?l`<img class="photo" src=${t.thumb} alt="" loading="lazy" referrerpolicy="no-referrer" />`:this._photo(t.photo||void 0,t.ref,"")}_renderDishCard(t,e){let s=[this._countriesLabel(t.countries),t.minutes?`${t.minutes} min`:""].filter(Boolean).join(" \xB7 ");return l`
      <div
        class="dish-card"
        role="button"
        tabindex="0"
        aria-label=${t.title}
        @click=${()=>this._openDish(t)}
        @keydown=${r=>r.key==="Enter"&&this._openDish(t)}
      >
        <div class="dish-photo">
          ${this._catalogThumb(t)}
          <span class=${b({badge:!0,[t.source]:!0,copied:e})}>
            ${e?"\u2713 w Twoich":ke[t.source]}
          </span>
        </div>
        <div class="dish-body">
          <div class="dish-title">${t.title}</div>
          ${t.title_en?l`<div class="sub dish-en">${t.title_en}</div>`:p}
          ${s?l`<div class="sub dish-meta">${s}</div>`:p}
          ${t.tags.length?l`<div class="tags">${t.tags.slice(0,2).map(r=>this._tagPill(r))}</div>`:p}
        </div>
        ${t.has_recipe?l`<button
              class="dish-plan"
              aria-label=${`Dodaj \u201E${t.title}\u201D do planu`}
              @click=${r=>{r.stopPropagation(),this._placeDish(t)}}
            >
              ${v(H,15,2.8)} Do planu
            </button>`:p}
      </div>
    `}_copyOf(t){return this._state.recipes.find(e=>e.origin?.ref===t)}_openDish(t){if(t.source==="mine"){let e=t.recipe_id?y(this._state,t.recipe_id):void 0;e&&this._openDetail(e);return}this._sheet={kind:"dish",item:t},this._dishError="",this._dish?.ref!==t.ref&&(this._dish=null,this._loadDish(t.ref))}async _loadDish(t){try{let e=await this._call("catalog_get",{ref:t});this._sheet?.kind==="dish"&&this._sheet.item.ref===t&&(this._dish=e)}catch(e){this._sheet?.kind==="dish"&&this._sheet.item.ref===t&&(this._dishError=$(e))}}_placeDish(t){let e=t.source==="mine"&&t.recipe_id?y(this._state,t.recipe_id):this._copyOf(t.ref);e?(this._detailServings=e.servings,this._sheet={kind:"place",recipeId:e.id}):this._sheet={kind:"placeCatalog",item:t}}async _saveDish(t){if(!this._adoptingRef){this._adoptingRef=t.ref;try{let e=await this._call("catalog_adopt",{ref:t.ref}),s=e.created?`Zapisano \u201E${t.title}\u201D w Twoich przepisach`:`\u201E${t.title}\u201D ju\u017C jest w Twoich przepisach`;this._showToast(e.warnings.length?`${s}. ${e.warnings[0]}`:s);let r=y(this._state,e.recipe_id);r&&this._openDetail(r)}catch(e){this._showToast(`Nie uda\u0142o si\u0119 zapisa\u0107: ${$(e)}`)}finally{this._adoptingRef=""}}}_newRecipeFromIdea(t){this._discardDraftPhotos(),this._draft={...vt(),title:t.title,country:t.countries[0]??""},this._resetImport(),this._sheet={kind:"add"}}_renderDishSheet(t){let e=this._dish?.ref===t.ref?this._dish:null,s=e?.image?t.source==="wikidata"?`${e.image}?width=900`:e.image:t.thumb,r;return this._dishError?r=l`<div class="empty">Nie udało się wczytać: ${this._dishError}</div>`:e?r=e.has_recipe?this._renderDishRecipe(t,e):this._renderDishIdea(t,e):r=l`<div class="empty">Wczytuję…</div>`,l`
      <div class="sheet tall" role="dialog" aria-label=${t.title}>
        <div class="gallery">
          ${s?l`<img class="photo" src=${s} alt=${t.title} referrerpolicy="no-referrer" />`:this._photo(void 0,t.ref,t.title)}
          <button class="round-btn close" aria-label="Zamknij" @click=${this._closeSheet}>
            ${v(x,18,2.6)}
          </button>
        </div>
        <div class="sheet-body">
          <div class="detail-title">${t.title}</div>
          ${t.title_en?l`<div class="sub">${t.title_en}</div>`:p}
          <div class="dish-origin">
            ${t.countries.map(n=>l`<span class="origin-chip">${L(n)}</span>`)}
            <span class=${b({badge:!0,inline:!0,[t.source]:!0})}>
              ${ke[t.source]}
            </span>
          </div>
          ${t.tags.length?l`<div class="tags">${t.tags.map(n=>this._tagPill(n))}</div>`:p}
          ${r}
        </div>
      </div>
    `}_renderDishRecipe(t,e){let s=this._copyOf(t.ref),r=this._adoptingRef===t.ref,c=[["TheMealDB",`https://www.themealdb.com/meal/${t.ref.split(":")[1]}`]];return e.youtube&&c.push(["Film (YouTube)",e.youtube]),e.source_url&&c.push(["Strona autora",e.source_url]),l`
      <div class="notice">
        ${s?l`Ten przepis jest już w Twoich przepisach.`:l`Przepis z TheMealDB, po angielsku. Po zapisaniu możesz go edytować jak własny.`}
      </div>

      ${e.lines?.length?l`
            <div class="field-label">Składniki</div>
            ${e.lines.map(o=>l`<div class="ing-row">
                <span class="ing-name">${o.name}</span>
                <span class="ing-qty">${o.measure}</span>
              </div>`)}
          `:p}
      ${e.steps?.length?l`
            <div class="field-label">Kroki</div>
            ${e.steps.map((o,d)=>l`<div class="step-row">
                <span class="step-num">${d+1}</span>
                <span class="step-text">${o}</span>
              </div>`)}
          `:p}

      <div class="dish-links">
        ${c.map(([o,d])=>l`<a class="link-btn" href=${d} target="_blank" rel="noopener noreferrer">${o} ↗</a>`)}
      </div>

      <div class="sheet-actions">
        ${s?l`<button class="btn secondary" @click=${()=>this._openDetail(s)}>
              Otwórz w moich
            </button>`:l`<button class="btn secondary" ?disabled=${r} @click=${()=>this._saveDish(t)}>
              ${r?"Zapisuj\u0119\u2026":"Zapisz w moich"}
            </button>`}
        <button class="btn primary" ?disabled=${r} @click=${()=>this._placeDish(t)}>
          Dodaj do planu
        </button>
      </div>
    `}_renderDishIdea(t,e){let s=`https://www.google.com/search?q=${encodeURIComponent(`${t.title} przepis`)}`;return l`
      ${e.description?l`<p class="dish-desc">${e.description}</p>`:p}
      <div class="notice">
        To pomysł na danie, bez przepisu. Znajdź przepis w sieci i wklej jego link w „Dodaj przepis” —
        składniki i kroki wczytają się same.
      </div>
      <div class="dish-links">
        ${e.wiki_url?l`<a class="link-btn" href=${e.wiki_url} target="_blank" rel="noopener noreferrer"
              >Wikipedia ↗</a
            >`:p}
        <a class="link-btn" href=${s} target="_blank" rel="noopener noreferrer"
          >Szukaj przepisu w sieci ↗</a
        >
      </div>
      <div class="sheet-actions">
        <button class="btn primary" @click=${()=>this._newRecipeFromIdea(t)}>Dodaj przepis</button>
      </div>
    `}_renderPlanner(){return l`
      <div class="section-title">Ten tydzień</div>
      <div class="section-sub">
        Kliknij pole, aby zaplanować posiłek. Gdy plan jest gotowy, przejdź do zakładki Zakupy.
      </div>
      <div class="planner">
        ${this._week.map((t,e)=>l`
            <div class="day-card">
              <div class="day-head">
                <span class="day-label">${ut(t,e)}</span>
                <span class="day-date">${Nt(t)}</span>
              </div>
              <div class="day-slots">
                ${Rt.map(s=>this._renderSlot(t,s))}
              </div>
            </div>
          `)}
      </div>
    `}_renderSlot(t,e){let s=Lt(this._state,t,e),r=s?y(this._state,s.recipe_id):void 0;return l`
      <div class="slot">
        <span class="slot-name">${mt[e]??e}</span>
        ${s?l`<div
              class="slot-chip"
              role="button"
              tabindex="0"
              @click=${()=>r&&this._openDetail(r)}
            >
              <span
                class="slot-thumb"
                style=${z({background:j(s.recipe_id)})}
              ></span>
              <span class="slot-title">${r?r.title:"(usuni\u0119ty przepis)"}</span>
              <span class="slot-servings">${s.servings}×</span>
              <button
                class="icon-btn"
                title="Usuń z planu"
                aria-label="Usuń z planu"
                @click=${n=>{n.stopPropagation(),this._call("remove_plan",{entry_id:s.id}),this._showToast(`Usuni\u0119to ${r?`\u201E${r.title}\u201D`:"posi\u0142ek"} (${(mt[e]??e).toLowerCase()})`)}}
              >
                ${v(Kt,15,2.4)}
              </button>
            </div>`:l`<button
              class="slot-add"
              @click=${()=>{this._pickerQuery="",this._pickerTag="",this._pickerCatalog=[],this._sheet={kind:"pick",date:t,slot:e},this._searchPickerCatalog()}}
            >
              + Dodaj posiłek
            </button>`}
      </div>
    `}async _loadAggregate(){if(this.hass)try{let t=await this._call("aggregate",{start_date:this._week[0],end_date:this._week[6]});this._items=t.items}catch{this._items=[]}}_renderShopping(){if(!this._items.length)return l`<div class="section-title">Zakupy z planu</div>
        <div class="empty">
          Na ten tydzień nic jeszcze nie zaplanowano.<br />Dodaj posiłki w zakładce Plan, a powstanie lista.
        </div>`;let t=new Set(this._activeChecked),e=[...new Set(this._items.map(r=>r.category))],s=this._state.plan.filter(r=>r.date>=this._week[0]&&r.date<=this._week[6]).length;return l`
      <div class="section-title">Zakupy z planu</div>
      <div class="section-sub">
        Składniki: ${this._items.length}, zaplanowane posiłki: ${s}.
        Odhacz to, co już masz.
      </div>

      ${e.map(r=>{let n=this._items.filter(c=>c.category===r);return l`
          <div class="group-head">
            <span class="dot" style=${z({background:j(r)})}></span>
            <span class="group-name">${r||"Bez kategorii"}</span>
            <span class="group-count">${n.length}</span>
          </div>
          ${n.map(c=>this._renderShoppingRow(c,t.has(c.key)))}
        `})}
      <div class="export-spacer"></div>
    `}_renderShoppingRow(t,e){return l`
      <div
        class="item-row"
        role="checkbox"
        aria-checked=${e}
        tabindex="0"
        @click=${()=>this._toggleChecked(t.key)}
        @keydown=${s=>s.key==="Enter"&&this._toggleChecked(t.key)}
      >
        <span class=${b({checkbox:!0,checked:e})}>
          ${e?v(ii,13,2.6):p}
        </span>
        <div class="item-main">
          <div class=${b({"item-name":!0,struck:e})}>${t.name}</div>
          <div class="item-for">do: ${t.sources.join(", ")}</div>
        </div>
        <div class="item-qty">${ve(t)}</div>
      </div>
    `}_toggleChecked(t){this._checked=this._checked.includes(t)?this._checked.filter(e=>e!==t):[...this._checked,t]}_renderExportBar(){let t=this._activeChecked,e=this._items.length-t.length;return l`
      <div class="export-bar">
        <div class="export-text">
          <div class="export-count">
            Eksportuj pozycje: ${e}
          </div>
          <div class="sub">do Zakupów · „${Bt}”</div>
        </div>
        <button
          class="btn primary"
          ?disabled=${!e||this._exporting}
          @click=${this._export}
        >
          ${this._exporting?"Eksportowanie\u2026":"Eksportuj"}
        </button>
      </div>
    `}_renderSheet(){switch(this._sheet?.kind){case"detail":return this._renderDetailSheet();case"pick":return this._renderPickerSheet(this._sheet.date,this._sheet.slot);case"place":return this._renderPlaceSheet();case"placeCatalog":return this._renderPlaceCatalogSheet(this._sheet.item);case"dish":return this._renderDishSheet(this._sheet.item);case"add":return this._renderAddSheet();case"cook":return this._renderCookMode();case"settings":return this._renderSettingsSheet();default:return p}}_grabber(){return l`<div class="grabber"></div>`}_openSettings(){this._newTag="",this._editingTag=null,this._sheet={kind:"settings"}}async _tagOp(t,e){try{return await t,e&&this._showToast(e),!0}catch(s){return this._showToast($(s)||"Nie uda\u0142o si\u0119"),!1}}_renderSettingsSheet(){let t=this._state.tags;return l`
      <div class="sheet" role="dialog" aria-label="Zarządzaj tagami">
        ${this._grabber()}
        <div class="sheet-head">
          <div class="sheet-head-text">
            <div class="sheet-title">Tagi</div>
            <div class="sub">
              Nowa nazwa tagu trafia do wszystkich przepisów. Tagu w użyciu nie można usunąć.
            </div>
          </div>
          <button class="icon-btn" aria-label="Zamknij" @click=${this._closeSheet}>
            ${v(x,20,2.4)}
          </button>
        </div>

        <div class="new-tag">
          <input
            class="input"
            placeholder="Nowy tag…"
            aria-label="Nazwa nowego tagu"
            .value=${this._newTag}
            @input=${e=>this._newTag=e.target.value}
            @keydown=${e=>e.key==="Enter"&&this._addTag()}
          />
          <button class="btn primary" ?disabled=${!this._newTag.trim()} @click=${this._addTag}>
            Dodaj
          </button>
        </div>

        ${t.length===0?l`<div class="empty">Nie ma jeszcze tagów.</div>`:l`<div class="tag-list">${t.map(e=>this._renderTagRow(e))}</div>`}
      </div>
    `}_renderTagRow(t){let e=t.color||j(t.name);return this._editingTag?.name===t.name?l`
        <div class="tag-row editing">
          <input
            class="input"
            aria-label="Nazwa tagu"
            .value=${this._editingTag.draft}
            @input=${s=>this._editingTag={name:t.name,draft:s.target.value}}
            @keydown=${s=>s.key==="Enter"&&this._commitRename(t.name)}
          />
          <div class="swatches">
            ${B.map(s=>l`<button
                class=${b({swatch:!0,on:e.toLowerCase()===s.toLowerCase()})}
                style=${z({background:s})}
                aria-label=${`Kolor ${s}`}
                @click=${()=>this._setTagColor(t.name,s)}
              ></button>`)}
            <button
              class=${b({swatch:!0,auto:!0,on:!t.color})}
              title="Kolor automatyczny"
              aria-label="Kolor automatyczny"
              @click=${()=>this._setTagColor(t.name,"")}
            >
              A
            </button>
          </div>
          <div class="tag-row-actions">
            <button class="link-btn" @click=${()=>this._commitRename(t.name)}>Gotowe</button>
          </div>
        </div>
      `:l`
      <div class="tag-row">
        <span class="tag" style=${z({background:e,color:Pt})}>
          ${t.name}
        </span>
        <span class="sub tag-usage">
          ${t.usage?`${t.usage} ${A(t.usage,"przepis","przepisy","przepis\xF3w")}`:"nieu\u017Cywany"}
        </span>
        <button
          class="icon-btn"
          title="Zmień nazwę lub kolor"
          aria-label=${`Edytuj ${t.name}`}
          @click=${()=>this._editingTag={name:t.name,draft:t.name}}
        >
          ${v(ai,17,2)}
        </button>
        <button
          class="icon-btn"
          title=${t.usage?"W u\u017Cyciu \u2014 najpierw usu\u0144 go z przepis\xF3w":"Usu\u0144 tag"}
          aria-label=${`Usu\u0144 ${t.name}`}
          ?disabled=${!!t.usage}
          @click=${()=>this._deleteTag(t.name)}
        >
          ${v(we,17,2)}
        </button>
      </div>
    `}async _commitRename(t){let e=this._editingTag?.draft.trim()??"";if(!e||e===t){this._editingTag=null;return}await this._tagOp(this._call("update_tag",{name:t,new_name:e}))&&(this._editingTag=null)}async _setTagColor(t,e){await this._tagOp(this._call("update_tag",{name:t,color:e}))}async _deleteTag(t){await this._tagOp(this._call("delete_tag",{name:t}),`Deleted \u201C${t}\u201D`)}_renderDetailSheet(){let t=this._detailRecipe;if(!t)return p;let e=this._detailServings??t.servings,s=t.servings>0?e/t.servings:1,r=t.photos,n=Math.min(this._galleryIndex,Math.max(0,r.length-1)),c=fe(t);return l`
      <div class="sheet tall" role="dialog" aria-label=${t.title}>
        <div class="gallery">
          ${this._photo(r[n],t.id,t.title)}
          <button class="round-btn close" aria-label="Zamknij" @click=${this._closeSheet}>
            ${v(x,18,2.6)}
          </button>
          ${n>0?l`<button
                class="round-btn nav prev"
                aria-label="Poprzednie zdjęcie"
                @click=${()=>this._galleryIndex=n-1}
              >
                ${v(si,18,2.6)}
              </button>`:p}
          ${n<r.length-1?l`<button
                class="round-btn nav next"
                aria-label="Następne zdjęcie"
                @click=${()=>this._galleryIndex=n+1}
              >
                ${v(ri,18,2.6)}
              </button>`:p}
          ${r.length>1?l`<div class="dots">
                ${r.map((o,d)=>l`<span
                    class=${b({dot:!0,on:d===n})}
                    @click=${()=>this._galleryIndex=d}
                  ></span>`)}
              </div>`:p}
        </div>

        <div class="sheet-body">
          <div class="field-head">
            <div class="field-label">Zdjęcia</div>
            <span class="sub">${r.length} ${A(r.length,"zdj\u0119cie","zdj\u0119cia","zdj\u0119\u0107")}</span>
          </div>
          <div class="thumbs">
            ${r.map((o,d)=>l`
                <div class="thumb-wrap">
                  <button
                    class=${b({thumb:!0,on:d===n})}
                    aria-label=${`Poka\u017C zdj\u0119cie ${d+1}`}
                    @click=${()=>this._galleryIndex=d}
                  >
                    ${this._photo(o,t.id,"")}
                  </button>
                  <button
                    class="thumb-remove"
                    aria-label=${`Usu\u0144 zdj\u0119cie ${d+1}`}
                    ?disabled=${this._busy}
                    @click=${()=>this._removePhoto(t,o)}
                  >
                    ${v(x,11,3)}
                  </button>
                </div>
              `)}
            <button class="thumb-add" ?disabled=${this._busy} @click=${()=>this._addPhotos(t)}>
              ${v(H,20,2.4)}
              <span>Dodaj</span>
            </button>
          </div>

          <div class="detail-head">
            <div class="detail-title">${t.title}</div>
            <button
              class="icon-btn"
              title="Usuń przepis"
              aria-label="Usuń przepis"
              @click=${()=>this._deleteRecipe(t)}
            >
              ${v(we,20,2)}
            </button>
          </div>
          <div class="tags">${t.tags.map(o=>this._tagPill(o))}</div>
          <div class="country-row">
            <span class="field-label">Kraj</span>
            ${this._countrySelect(t.country??"",o=>void this._call("update_recipe",{recipe_id:t.id,country:o}),"Kraj pochodzenia przepisu")}
          </div>
          ${t.origin?.url?l`<div class="sub">
                Skopiowano z katalogu
                <a href=${t.origin.url} target="_blank" rel="noopener noreferrer">TheMealDB</a>.
              </div>`:p}
          ${t.description?l`<p class="sub">${t.description}</p>`:p}
          <div class="sub time-line">
            przygotowanie ${t.prep_minutes} min · gotowanie ${t.cook_minutes} min
          </div>

          <div class="field-label">Porcje</div>
          <div class="stepper">
            <button
              class="step-btn"
              aria-label="Mniej porcji"
              @click=${()=>this._detailServings=Math.max(1,e-1)}
            >
              ${v(Kt,18,2.4)}
            </button>
            <div class="step-value">${e} ${A(e,"porcja","porcje","porcji")}</div>
            <button
              class="step-btn"
              aria-label="Więcej porcji"
              @click=${()=>this._detailServings=e+1}
            >
              ${v(H,18,2.4)}
            </button>
          </div>

          ${t.ingredients.length?l`
                <div class="field-label">Składniki</div>
                ${t.ingredients.map(o=>l`
                    <div class="ing-row">
                      <span class="dot" style=${z({background:j(o.category)})}></span>
                      <span class="ing-name">
                        ${o.name}${o.optional?l`<span class="sub"> · opcjonalnie</span>`:p}
                      </span>
                      <span class="ing-qty">${me(o,s)}</span>
                    </div>
                  `)}
              `:p}

          ${t.steps.length?l`
                <div class="field-label">Kroki</div>
                ${t.steps.map((o,d)=>l`
                    <div class="step-row">
                      <span class="step-num">${d+1}</span>
                      <span class="step-text">${o}</span>
                    </div>
                  `)}
              `:p}

          ${c.length?l`
                <div class="field-label">
                  Wartości odżywcze <span class="label-note">— na porcję</span>
                </div>
                <div class="nutrition">
                  ${c.map(o=>l`<div class="tile">
                      <div class="tile-value">${o.value}</div>
                      <div class="tile-label">${o.label}</div>
                    </div>`)}
                </div>
              `:p}

          <div class="sheet-actions">
            <button
              class="btn secondary"
              @click=${()=>this._sheet={kind:"place",recipeId:t.id}}
            >
              Dodaj do planu
            </button>
            <button
              class="btn primary"
              ?disabled=${!t.steps.length}
              title=${t.steps.length?"":"Ten przepis nie ma krok\xF3w"}
              @click=${()=>this._startCooking(t)}
            >
              Zacznij gotować
            </button>
          </div>
        </div>
      </div>
    `}async _addPhotos(t){if(!this.hass)return;let e=await this._pickFiles(!0);if(e.length){this._busy=!0;try{let s=[];for(let r of e)s.push(await It(this.hass,r));await this._call("update_recipe",{recipe_id:t.id,photos:[...t.photos,...s]}),this._galleryIndex=t.photos.length+s.length-1,this._showToast(`Dodano zdj\u0119cia: ${s.length}`)}catch(s){this._showToast(`Wysy\u0142anie nie powiod\u0142o si\u0119: ${$(s)}`)}finally{this._busy=!1}}}async _removePhoto(t,e){this._busy=!0;try{await this._call("update_recipe",{recipe_id:t.id,photos:t.photos.filter(s=>s!==e)}),this._galleryIndex=Math.max(0,Math.min(this._galleryIndex,t.photos.length-2))}finally{this._busy=!1}}async _deleteRecipe(t){let e=this._state.plan.filter(r=>r.recipe_id===t.id).length,s=e?`\u201E${t.title}\u201D jest w planie na ten tydzie\u0144 (posi\u0142ki: ${e}). Usun\u0105\u0107 mimo to?`:`Usun\u0105\u0107 \u201E${t.title}\u201D?`;confirm(s)&&(await this._call("delete_recipe",{recipe_id:t.id}),this._closeSheet(),this._showToast(`Usuni\u0119to \u201E${t.title}\u201D`))}_renderPickerSheet(t,e){let s=this._filtered(this._pickerQuery,this._pickerTag),r=this._week.indexOf(t),n=`${ut(t,r)} \xB7 ${mt[e]??e}`;return l`
      <div class="sheet" role="dialog" aria-label=${`Dodaj: ${n}`}>
        ${this._grabber()}
        <div class="sheet-title">Dodaj: ${n}</div>
        <div class="sub">Wybierz przepis do tego posiłku.</div>

        <div class="search inset">
          ${Ht}
          <input
            placeholder="Szukaj przepisów…"
            aria-label="Szukaj przepisów"
            .value=${this._pickerQuery}
            @input=${c=>{this._pickerQuery=c.target.value,this._queuePickerSearch()}}
          />
          ${this._pickerQuery?l`<button
                class="icon-btn"
                aria-label="Wyczyść wyszukiwanie"
                @click=${()=>{this._pickerQuery="",this._queuePickerSearch()}}
              >
                ${v(x,14,2.4)}
              </button>`:p}
        </div>

        ${this._renderChips(jt(this._state),this._pickerTag,c=>{this._pickerTag=c,this._queuePickerSearch()})}

        <div class="field-label pick-section">Twoje przepisy</div>
        ${s.length===0?l`<div class="empty">Nic nie pasuje.</div>`:s.map(c=>l`
                <div
                  class="pick-row"
                  role="button"
                  tabindex="0"
                  @click=${()=>this._planRecipe(t,e,c,c.servings)}
                  @keydown=${o=>o.key==="Enter"&&this._planRecipe(t,e,c,c.servings)}
                >
                  <span class="pick-thumb">${this._photo(c.photos[0],c.id,"")}</span>
                  <div class="pick-main">
                    <div class="pick-title">${c.title}</div>
                    <div class="sub">${this._meta(c)}</div>
                    <div class="tags">${c.tags.slice(0,3).map(o=>this._tagPill(o))}</div>
                  </div>
                </div>
              `)}

        ${this._renderPickerCatalog(t,e)}
      </div>
    `}_renderPickerCatalog(t,e){let s=this._pickerCatalog,r=this._pickerQuery.trim(),n;return this._catalogDownloading&&!s.length?n=l`<div class="empty">
        Pobieram katalog przepisów — za pierwszym razem trwa to około minuty…
      </div>`:this._pickerCatalogLoading&&!s.length?n=l`<div class="empty">Szukam w katalogu…</div>`:s.length?n=s.map(c=>this._renderCatalogPickRow(t,e,c)):n=l`<div class="empty">Nic w katalogu.</div>`,l`
      <div class="field-head pick-section">
        <div class="field-label">Z katalogu</div>
        <span class="sub">
          ${r?`${this._pickerCatalogTotal} ${A(this._pickerCatalogTotal,"przepis","przepisy","przepis\xF3w")}`:"losowe propozycje na dzi\u015B"}
        </span>
      </div>
      <div class="sub pick-hint">
        Wybrany przepis skopiuje się do Twoich przepisów, a potem trafi do planu.
      </div>
      ${n}
    `}_renderCatalogPickRow(t,e,s){let r=this._adoptingRef===s.ref,n=[L(s.countries[0]),"TheMealDB"].filter(Boolean).join(" \xB7 ");return l`
      <div
        class=${b({"pick-row":!0,busy:r,locked:!!this._adoptingRef&&!r})}
        role="button"
        tabindex="0"
        aria-busy=${r}
        @click=${()=>this._planCatalog(t,e,s)}
        @keydown=${c=>c.key==="Enter"&&this._planCatalog(t,e,s)}
      >
        <span class="pick-thumb">${this._catalogThumb(s)}</span>
        <div class="pick-main">
          <div class="pick-title">${s.title}</div>
          <div class="sub">${n}</div>
          <div class="tags">${s.tags.slice(0,3).map(c=>this._tagPill(c))}</div>
        </div>
        ${r?l`<span class="sub">Kopiuję…</span>`:p}
      </div>
    `}_queuePickerSearch(){clearTimeout(this._pickerTimer),this._pickerTimer=window.setTimeout(()=>void this._searchPickerCatalog(),250)}async _searchPickerCatalog(){if(this._sheet?.kind!=="pick")return;let t=++this._pickerSeq,e=this._pickerQuery.trim();this._pickerCatalogLoading=!0;try{let s=await this._call("catalog_search",{query:e,sources:["mealdb"],tags:this._pickerTag?[this._pickerTag]:[],sort:e?"default":"random",seed:Math.floor(Date.now()/864e5),limit:12});if(!s||t!==this._pickerSeq)return;let r=new Set(this._state.recipes.map(c=>c.origin?.ref).filter(Boolean));this._pickerCatalog=s.items.filter(c=>!r.has(c.ref)),this._pickerCatalogTotal=s.total;let n=s.status.sources.mealdb;this._catalogDownloading=n.refreshing&&n.count===0,this._catalogDownloading&&(clearTimeout(this._pickerTimer),this._pickerTimer=window.setTimeout(()=>void this._searchPickerCatalog(),5e3))}catch{t===this._pickerSeq&&(this._pickerCatalog=[])}finally{t===this._pickerSeq&&(this._pickerCatalogLoading=!1)}}async _planCatalog(t,e,s){if(!this._adoptingRef){this._adoptingRef=s.ref;try{let r=await this._call("catalog_adopt",{ref:s.ref}),n=y(this._state,r.recipe_id);await this._call("set_plan",{date:t,slot:e,recipe_id:r.recipe_id,servings:n?.servings??4}),this._sheet=null;let c=r.created?`Skopiowano \u201E${s.title}\u201D do przepis\xF3w i dodano do planu`:`Dodano \u201E${s.title}\u201D do planu`;this._showToast(r.warnings.length?`${c}. ${r.warnings[0]}`:c)}catch(r){this._showToast(`Nie uda\u0142o si\u0119 doda\u0107: ${$(r)}`)}finally{this._adoptingRef=""}}}_renderPlaceSheet(){let t=this._detailRecipe;if(!t)return p;let e=this._detailServings??t.servings;return l`
      <div class="sheet" role="dialog" aria-label="Dodaj do planu">
        ${this._grabber()}
        <div class="sheet-title">Dodaj „${t.title}” do planu</div>
        <div class="sub">Wybierz dzień i posiłek. Liczba porcji: ${e}.</div>

        ${this._renderWeekSlots((s,r)=>this._planRecipe(s,r,t,e))}
      </div>
    `}_renderPlaceCatalogSheet(t){let e=this._adoptingRef===t.ref;return l`
      <div class="sheet" role="dialog" aria-label="Dodaj do planu" aria-busy=${e}>
        ${this._grabber()}
        <div class="sheet-title">Dodaj „${t.title}” do planu</div>
        <div class="sub">
          ${e?"Kopiuj\u0119 przepis do Twoich i dodaj\u0119 do planu\u2026":"Wybierz dzie\u0144 i posi\u0142ek. Przepis skopiuje si\u0119 do Twoich przepis\xF3w (4 porcje)."}
        </div>
        ${this._renderWeekSlots((s,r)=>this._planCatalog(s,r,t),e)}
      </div>
    `}_renderWeekSlots(t,e=!1){return l`<div class="place-grid">
      ${this._week.map((s,r)=>l`
          <div class="place-row">
            <div class="place-day">
              <span class="day-label">${ut(s,r)}</span>
              <span class="day-date">${Nt(s)}</span>
            </div>
            <div class="place-slots">
              ${Rt.map(n=>{let c=Lt(this._state,s,n);return l`<button
                  class=${b({"place-slot":!0,taken:!!c})}
                  title=${c?"Zast\u0105pi to, co jest tu zaplanowane":""}
                  ?disabled=${e}
                  @click=${()=>t(s,n)}
                >
                  ${mt[n]??n}
                </button>`})}
            </div>
          </div>
        `)}
    </div>`}async _planRecipe(t,e,s,r){await this._call("set_plan",{date:t,slot:e,recipe_id:s.id,servings:r}),this._sheet=null,this._showToast(`Dodano \u201E${s.title}\u201D do planu`)}_renderImportBar(){let t=!!this._importUrl.trim()&&!this._importing&&!this._busy;return l`
      <div class="import">
        <div class="import-row">
          <input
            class="input"
            type="url"
            inputmode="url"
            placeholder="Wklej adres przepisu…"
            aria-label="Adres przepisu do importu"
            .value=${this._importUrl}
            ?disabled=${this._importing}
            @input=${e=>this._importUrl=e.target.value}
            @keydown=${e=>e.key==="Enter"&&t&&void this._runImport()}
          />
          <button class="btn" ?disabled=${!t} @click=${this._runImport}>
            ${this._importing?"Importowanie\u2026":"Importuj"}
          </button>
        </div>

        ${this._importSource?l`<div class="sub">
              Odczytano ze strony: ${Xe[this._importSource]??this._importSource}${this._importUsedAi&&this._importSource!=="ai"?", poprawione przez AI":""}. Sprawdź przed zapisaniem.
            </div>`:p}
        ${this._importWarnings.length?l`<ul class="warnings">
              ${this._importWarnings.map(e=>l`<li>${e}</li>`)}
            </ul>`:p}
      </div>
    `}_renderAddSheet(){let t=this._draft,e=!!t.title.trim()&&!this._busy,s=t.photos.length+t.importedPhotos.length,r=this._state.tags.map(o=>o.name),n=new Set(r.map(o=>o.toLowerCase())),c=[...r,...t.tags.filter(o=>!n.has(o.toLowerCase()))];return l`
      <div class="sheet tall" role="dialog" aria-label="Dodaj przepis">
        ${this._grabber()}
        <div class="sheet-body">
          <div class="sheet-title">Dodaj przepis</div>

          ${this._renderImportBar()}

          <input
            class="input"
            placeholder="Tytuł…"
            aria-label="Tytuł przepisu"
            .value=${t.title}
            @input=${o=>this._patchDraft({title:o.target.value})}
          />

          <div class="field-label">Kraj pochodzenia</div>
          ${this._countrySelect(t.country,o=>this._patchDraft({country:o}),"Kraj pochodzenia przepisu")}

          <div class="field-head">
            <div class="field-label">Zdjęcia</div>
            <span class="sub">${s} ${A(s,"zdj\u0119cie","zdj\u0119cia","zdj\u0119\u0107")}</span>
          </div>
          <div class="thumbs">
            ${t.importedPhotos.map((o,d)=>l`
                <div class="thumb-wrap">
                  <div class="thumb">${this._photo(o,o,"")}</div>
                  <button
                    class="thumb-remove"
                    aria-label=${`Usu\u0144 zaimportowane zdj\u0119cie ${d+1}`}
                    @click=${()=>this._removeImportedPhoto(d)}
                  >
                    ${v(x,11,3)}
                  </button>
                </div>
              `)}
            ${t.photos.map((o,d)=>l`
                <div class="thumb-wrap">
                  <div class="thumb"><img class="photo" src=${o.url} alt="" /></div>
                  <button
                    class="thumb-remove"
                    aria-label=${`Usu\u0144 zdj\u0119cie ${d+1}`}
                    @click=${()=>this._removeDraftPhoto(d)}
                  >
                    ${v(x,11,3)}
                  </button>
                </div>
              `)}
            <button class="thumb-add" @click=${this._addDraftPhotos}>
              ${v(H,20,2.4)}
              <span>Dodaj</span>
            </button>
          </div>

          <div class="field-label">Tagi</div>
          <div class="chips wrap">
            ${c.length===0?l`<span class="sub">Nie ma jeszcze tagów — dodaj je w ustawieniach.</span>`:c.map(o=>l`<button
                    class=${b({chip:!0,active:t.tags.includes(o)})}
                    @click=${()=>this._patchDraft({tags:t.tags.includes(o)?t.tags.filter(d=>d!==o):[...t.tags,o]})}
                  >
                    ${o}
                  </button>`)}
          </div>

          <div class="field-label">Porcje</div>
          <div class="stepper">
            <button
              class="step-btn"
              aria-label="Mniej porcji"
              @click=${()=>this._patchDraft({servings:Math.max(1,t.servings-1)})}
            >
              ${v(Kt,18,2.4)}
            </button>
            <div class="step-value">${t.servings}</div>
            <button
              class="step-btn"
              aria-label="Więcej porcji"
              @click=${()=>this._patchDraft({servings:t.servings+1})}
            >
              ${v(H,18,2.4)}
            </button>
          </div>

          <div class="field-label">Składniki</div>
          ${t.ingredients.map((o,d)=>l`
              <div class="ing-inputs">
                <input
                  class="input"
                  placeholder="Składnik…"
                  aria-label="Nazwa składnika"
                  .value=${o.name}
                  @input=${m=>this._patchIngredient(d,{name:m.target.value})}
                />
                <input
                  class="input small"
                  placeholder="Ilość"
                  aria-label="Ilość"
                  .value=${o.quantity}
                  @input=${m=>this._patchIngredient(d,{quantity:m.target.value})}
                />
                <input
                  class="input small"
                  placeholder="Jedn."
                  aria-label="Jednostka"
                  .value=${o.unit}
                  @input=${m=>this._patchIngredient(d,{unit:m.target.value})}
                />
                <input
                  class="input small"
                  placeholder="Kategoria"
                  aria-label="Kategoria"
                  .value=${o.category}
                  @input=${m=>this._patchIngredient(d,{category:m.target.value})}
                />
                <button
                  class="icon-btn"
                  aria-label="Usuń składnik"
                  @click=${()=>this._removeIngredient(d)}
                >
                  ${v(x,16,2.4)}
                </button>
              </div>
            `)}
          <button
            class="link-btn"
            @click=${()=>this._patchDraft({ingredients:[...t.ingredients,ft()]})}
          >
            + Dodaj składnik
          </button>

          <div class="field-label">Kroki</div>
          <textarea
            class="input"
            placeholder="Jeden krok w każdej linii…"
            aria-label="Kroki"
            .value=${t.stepsText}
            @input=${o=>this._patchDraft({stepsText:o.target.value})}
          ></textarea>

          <button class="btn primary block" ?disabled=${!e} @click=${this._saveRecipe}>
            ${this._busy?"Zapisywanie\u2026":"Dodaj przepis"}
          </button>
        </div>
      </div>
    `}_patchDraft(t){this._draft={...this._draft,...t}}_patchIngredient(t,e){this._patchDraft({ingredients:this._draft.ingredients.map((s,r)=>r===t?{...s,...e}:s)})}_removeIngredient(t){let e=this._draft.ingredients.filter((s,r)=>r!==t);this._patchDraft({ingredients:e.length?e:[ft()]})}_removeDraftPhoto(t){URL.revokeObjectURL(this._draft.photos[t].url),this._patchDraft({photos:this._draft.photos.filter((e,s)=>s!==t)})}_removeImportedPhoto(t){this._patchDraft({importedPhotos:this._draft.importedPhotos.filter((e,s)=>s!==t)})}_resetImport(){this._importUrl="",this._importing=!1,this._importSource="",this._importUsedAi=!1,this._importWarnings=[]}async _signImported(t){if(!(!this.hass||!t.length))try{this._signed={...this._signed,...await Mt(this.hass,t)}}catch{}}async _startCooking(t){this._cookStep=0,this._sheet={kind:"cook",recipeId:t.id},await this._requestWakeLock()}async _requestWakeLock(){let t=navigator.wakeLock;if(t)try{this._wakeLock=await t.request("screen"),this._screenAwake=!0}catch{this._screenAwake=!1}}async _releaseWakeLock(){this._screenAwake=!1;let t=this._wakeLock;this._wakeLock=null,t&&await t.release().catch(()=>{})}_renderCookMode(){if(this._sheet?.kind!=="cook")return p;let t=y(this._state,this._sheet.recipeId);if(!t||!t.steps.length)return p;let e=Math.min(this._cookStep,t.steps.length-1),s=e===t.steps.length-1;return l`
      <div class="cook" role="dialog" aria-label=${`Gotowanie: ${t.title}`}>
        <div class="cook-head">
          <button class="icon-btn" aria-label="Zakończ gotowanie" @click=${this._closeSheet}>
            ${v(x,20,2.4)}
          </button>
          <div class="cook-title">${t.title}</div>
          ${this._screenAwake?l`<span class="awake">Ekran nie zgaśnie</span>`:p}
        </div>

        <div class="cook-progress">
          ${t.steps.map((r,n)=>l`<span class=${b({"cook-dot":!0,on:n<=e})}></span>`)}
        </div>

        <div class="cook-body">
          <div class="cook-step-label">Krok ${e+1} z ${t.steps.length}</div>
          <div class="cook-step-text">${t.steps[e]}</div>
        </div>

        <div class="cook-actions">
          <button
            class="btn secondary"
            ?disabled=${e===0}
            @click=${()=>this._cookStep=Math.max(0,e-1)}
          >
            Wstecz
          </button>
          <button
            class="btn primary"
            @click=${()=>{if(!s){this._cookStep=e+1;return}this._closeSheet(),this._showToast("Smacznego!")}}
          >
            ${s?"Gotowe":"Dalej"}
          </button>
        </div>
      </div>
    `}};u.styles=[lt,E`
      :host {
        display: flex;
        flex-direction: column;
        position: relative;
        height: 100%;
        overflow: hidden;
        background: var(--primary-background-color);
      }

      /* --- chrome --- */
      .app-header {
        display: flex;
        align-items: center;
        height: 56px;
        padding: 0 12px;
        gap: 12px;
        flex: 0 0 auto;
        background: var(--app-header-background-color, var(--primary-color));
        color: var(--app-header-text-color, var(--text-primary-color, #fff));
        --mdc-icon-button-size: 40px;
      }
      .app-header .title {
        font-size: 20px;
      }
      .tabs {
        display: flex;
        flex: 0 0 auto;
        border-bottom: 1px solid var(--divider-color);
        background: var(--primary-background-color);
      }
      .tab {
        flex: 1 1 0;
        font: inherit;
        font-size: 0.9rem;
        font-weight: 600;
        border: none;
        background: none;
        color: var(--secondary-text-color);
        padding: 14px 4px 12px;
        cursor: pointer;
        box-shadow: inset 0 -2px 0 0 transparent;
      }
      .tab.active {
        color: var(--primary-color);
        box-shadow: inset 0 -2px 0 0 var(--primary-color);
      }
      .content {
        flex: 1 1 auto;
        overflow-y: auto;
        padding: 16px 16px 96px;
      }
      .inner {
        max-width: 780px;
        margin: 0 auto;
      }
      .inner.wide {
        max-width: 1120px;
      }
      .visually-hidden {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip: rect(0 0 0 0);
        white-space: nowrap;
      }

      /* --- shared bits --- */
      .sub {
        color: var(--secondary-text-color);
        font-size: 0.82rem;
      }
      .section-title {
        font-size: 1.15rem;
        font-weight: 600;
        margin-bottom: 2px;
      }
      .section-sub {
        color: var(--secondary-text-color);
        font-size: 0.85rem;
        margin-bottom: 16px;
      }
      .empty {
        color: var(--secondary-text-color);
        text-align: center;
        padding: 56px 12px;
        line-height: 1.6;
      }
      .dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        flex: 0 0 auto;
      }
      .tags {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
        margin-top: 8px;
      }
      .tag {
        font-size: 0.7rem;
        font-weight: 700;
        padding: 2px 9px;
        border-radius: 10px;
        text-transform: capitalize;
      }
      .icon-btn {
        min-width: 40px;
        min-height: 40px;
        border: none;
        background: none;
        color: var(--secondary-text-color);
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        flex: 0 0 auto;
        border-radius: 50%;
      }
      .icon-btn:hover {
        background: var(--secondary-background-color);
      }
      .btn {
        border: none;
        border-radius: 14px;
        padding: 13px 20px;
        font: inherit;
        font-size: 0.9rem;
        font-weight: 700;
        cursor: pointer;
      }
      .btn.primary {
        background: var(--primary-color);
        color: var(--text-primary-color, #fff);
      }
      .btn.secondary {
        background: none;
        color: var(--primary-text-color);
        border: 1px solid var(--divider-color);
      }
      .btn.block {
        width: 100%;
        margin-top: 22px;
        padding: 15px;
      }
      .btn[disabled] {
        opacity: 0.45;
        cursor: default;
      }
      .link-btn {
        background: none;
        border: none;
        font: inherit;
        font-size: 0.82rem;
        font-weight: 600;
        color: var(--primary-color);
        cursor: pointer;
        padding: 6px 0 8px;
      }
      .search {
        display: flex;
        align-items: center;
        gap: 8px;
        background: var(--card-background-color);
        border: 1px solid var(--divider-color);
        border-radius: 12px;
        padding: 4px 12px;
        margin-bottom: 12px;
        color: var(--secondary-text-color);
      }
      .search.inset {
        background: var(--secondary-background-color);
      }
      .search input {
        border: none;
        outline: none;
        background: none;
        flex: 1 1 auto;
        font: inherit;
        font-size: 0.95rem;
        min-height: 40px;
        min-width: 0;
        color: var(--primary-text-color);
      }
      .chips {
        display: flex;
        gap: 8px;
        overflow-x: auto;
        padding-bottom: 12px;
      }
      .chips.wrap {
        flex-wrap: wrap;
        overflow: visible;
      }
      .chip {
        flex: 0 0 auto;
        font: inherit;
        font-size: 0.78rem;
        font-weight: 600;
        border-radius: 16px;
        padding: 8px 14px;
        cursor: pointer;
        white-space: nowrap;
        text-transform: capitalize;
        border: 1px solid var(--divider-color);
        background: none;
        color: var(--primary-text-color);
      }
      .chip.active {
        border-color: var(--primary-color);
        color: var(--primary-color);
        background: color-mix(in srgb, var(--primary-color) 15%, transparent);
      }
      .photo {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      .placeholder {
        width: 100%;
        height: 100%;
      }

      /* --- recipes --- */
      .recipe-grid {
        display: grid;
        gap: 12px;
        grid-template-columns: 1fr;
      }
      @media (min-width: 640px) {
        .recipe-grid {
          grid-template-columns: 1fr 1fr;
        }
      }
      .recipe-card {
        background: var(--card-background-color);
        border: 1px solid var(--divider-color);
        border-radius: 16px;
        overflow: hidden;
        cursor: pointer;
      }
      .recipe-card > .photo,
      .recipe-card > .placeholder {
        height: 128px;
      }
      .recipe-body {
        padding: 12px 14px 14px;
      }
      .recipe-title {
        font-size: 0.98rem;
        font-weight: 600;
      }

      /* --- planner --- */
      .planner {
        display: grid;
        gap: 12px;
      }
      @media (min-width: 640px) {
        .planner {
          grid-template-columns: 1fr 1fr;
        }
      }
      .day-card {
        background: var(--card-background-color);
        border: 1px solid var(--divider-color);
        border-radius: 14px;
      }
      .day-head {
        display: flex;
        align-items: baseline;
        gap: 8px;
        padding: 12px 14px 4px;
      }
      .day-label {
        font-size: 0.95rem;
        font-weight: 600;
      }
      .day-date {
        font-size: 0.78rem;
        color: var(--secondary-text-color);
      }
      .day-slots {
        padding: 2px 10px 10px;
      }
      .slot {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 5px 4px;
      }
      .slot-name {
        width: 76px;
        flex: 0 0 auto;
        font-size: 0.72rem;
        font-weight: 600;
        color: var(--secondary-text-color);
        text-transform: uppercase;
        letter-spacing: 0.03em;
      }
      .slot-chip {
        flex: 1 1 auto;
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
        background: var(--secondary-background-color);
        border-radius: 10px;
        padding: 4px 6px 4px 8px;
        cursor: pointer;
      }
      .slot-thumb {
        width: 26px;
        height: 26px;
        border-radius: 6px;
        flex: 0 0 auto;
      }
      .slot-title {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 0.86rem;
      }
      .slot-servings {
        font-size: 0.75rem;
        font-weight: 600;
        color: var(--secondary-text-color);
        flex: 0 0 auto;
      }
      .slot-chip .icon-btn {
        min-width: 30px;
        min-height: 30px;
      }
      .slot-add {
        flex: 1 1 auto;
        text-align: left;
        border: 1px dashed var(--divider-color);
        background: none;
        border-radius: 10px;
        padding: 11px 10px;
        font: inherit;
        font-size: 0.84rem;
        color: var(--secondary-text-color);
        cursor: pointer;
      }

      /* --- shopping --- */
      .group-head {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 18px 0 8px;
      }
      .group-name {
        font-size: 0.82rem;
        font-weight: 600;
      }
      .group-count {
        font-size: 0.72rem;
        color: var(--secondary-text-color);
      }
      .item-row {
        display: flex;
        align-items: center;
        gap: 12px;
        background: var(--card-background-color);
        border: 1px solid var(--divider-color);
        border-radius: 12px;
        padding: 12px;
        margin-bottom: 7px;
        cursor: pointer;
      }
      .checkbox {
        width: 20px;
        height: 20px;
        border-radius: 6px;
        flex: 0 0 auto;
        display: flex;
        align-items: center;
        justify-content: center;
        border: 1.6px solid var(--divider-color);
        color: var(--text-primary-color, #fff);
      }
      .checkbox.checked {
        border-color: transparent;
        background: var(--success-color, #43a047);
      }
      .item-main {
        flex: 1 1 auto;
        min-width: 0;
      }
      .item-name {
        font-size: 0.9rem;
      }
      .item-name.struck {
        text-decoration: line-through;
        color: var(--secondary-text-color);
      }
      .item-for {
        font-size: 0.78rem;
        color: var(--secondary-text-color);
        margin-top: 1px;
      }
      .item-qty {
        font-size: 0.86rem;
        font-weight: 600;
        color: var(--secondary-text-color);
        flex: 0 0 auto;
        white-space: nowrap;
      }
      .export-spacer {
        height: 12px;
      }
      .export-bar {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 30;
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 12px 16px;
        background: var(--card-background-color);
        border-top: 1px solid var(--divider-color);
      }
      .export-text {
        flex: 1 1 auto;
        min-width: 0;
      }
      .export-count {
        font-size: 0.92rem;
        font-weight: 600;
      }

      /* --- fab --- */
      .fab {
        position: absolute;
        right: 18px;
        bottom: 22px;
        width: 56px;
        height: 56px;
        border-radius: 50%;
        border: none;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 20;
        background: var(--primary-color);
        color: var(--text-primary-color, #fff);
        box-shadow: 0 6px 16px color-mix(in srgb, var(--primary-color) 40%, transparent);
      }

      /* --- sheets --- */
      .backdrop {
        position: absolute;
        inset: 0;
        z-index: 40;
        background: rgba(0, 0, 0, 0.55);
        animation: backdropIn 0.18s ease;
      }
      @keyframes backdropIn {
        from {
          opacity: 0;
        }
      }
      @keyframes sheetUp {
        from {
          transform: translateY(100%);
        }
      }
      .sheet {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 41;
        max-width: 640px;
        margin: 0 auto;
        max-height: 92%;
        overflow-y: auto;
        border-radius: 20px 20px 0 0;
        background: var(--card-background-color);
        box-shadow: 0 -10px 30px rgba(0, 0, 0, 0.4);
        animation: sheetUp 0.22s cubic-bezier(0.32, 0.72, 0.35, 1);
        padding: 0 20px 24px;
      }
      .sheet.tall {
        padding: 0;
      }
      .sheet-body {
        padding: 6px 20px 28px;
      }
      .sheet-title {
        font-size: 1.08rem;
        font-weight: 600;
        margin-bottom: 2px;
      }
      .grabber {
        width: 36px;
        height: 4px;
        border-radius: 2px;
        background: var(--divider-color);
        margin: 10px auto 8px;
      }
      .field-label {
        font-size: 0.74rem;
        font-weight: 700;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        color: var(--secondary-text-color);
        margin: 18px 0 8px;
      }
      .label-note {
        font-weight: 400;
        text-transform: none;
        letter-spacing: normal;
      }
      .field-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .sheet-actions {
        display: flex;
        gap: 10px;
        margin-top: 24px;
      }
      .sheet-actions .btn {
        flex: 1 1 0;
      }

      /* --- import from a URL --- */
      .import {
        margin: 12px 0 18px;
        padding: 12px;
        border: 1px solid var(--divider-color);
        border-radius: var(--ha-card-border-radius, 12px);
      }
      .import-row {
        display: flex;
        gap: 8px;
        align-items: center;
      }
      .import-row .input {
        flex: 1 1 auto;
        min-width: 0;
      }
      .import-row .btn {
        flex: 0 0 auto;
        min-height: 48px;
      }
      .import .sub {
        display: block;
        margin-top: 8px;
      }
      .warnings {
        margin: 8px 0 0;
        padding-left: 18px;
        font-size: 0.85rem;
        line-height: 1.45;
        color: var(--warning-color, var(--secondary-text-color));
      }
      .input {
        width: 100%;
        box-sizing: border-box;
        font: inherit;
        font-size: 0.95rem;
        color: var(--primary-text-color);
        background: var(--secondary-background-color);
        border: 1px solid var(--divider-color);
        border-radius: 10px;
        padding: 12px;
        min-height: 44px;
        min-width: 0;
      }
      .input:focus {
        outline: none;
        border-color: var(--primary-color);
      }
      textarea.input {
        min-height: 80px;
        resize: vertical;
      }
      .stepper {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .step-btn {
        width: 44px;
        height: 44px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        border: 1px solid var(--divider-color);
        background: var(--secondary-background-color);
        color: var(--primary-text-color);
      }
      .step-value {
        font-size: 0.95rem;
        font-weight: 600;
        min-width: 96px;
        text-align: center;
      }

      /* --- detail sheet --- */
      .gallery {
        position: relative;
        height: 220px;
        overflow: hidden;
        border-radius: 20px 20px 0 0;
        background: var(--secondary-background-color);
      }
      .round-btn {
        position: absolute;
        width: 34px;
        height: 34px;
        border-radius: 50%;
        border: none;
        background: rgba(0, 0, 0, 0.45);
        color: #fff;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 2;
      }
      .round-btn.close {
        top: 12px;
        right: 12px;
      }
      .round-btn.nav {
        top: 50%;
        transform: translateY(-50%);
      }
      .round-btn.prev {
        left: 10px;
      }
      .round-btn.next {
        right: 10px;
      }
      .dots {
        position: absolute;
        bottom: 10px;
        left: 0;
        right: 0;
        display: flex;
        justify-content: center;
        gap: 5px;
        z-index: 2;
      }
      .dots .dot {
        width: 6px;
        height: 6px;
        border-radius: 3px;
        cursor: pointer;
        transition: width 0.2s;
        background: rgba(255, 255, 255, 0.55);
      }
      .dots .dot.on {
        width: 16px;
        background: #fff;
      }
      .thumbs {
        display: flex;
        gap: 10px;
        overflow-x: auto;
        padding: 4px 2px 6px;
      }
      .thumb-wrap {
        position: relative;
        flex: 0 0 auto;
      }
      .thumb {
        width: 56px;
        height: 56px;
        padding: 0;
        border: none;
        border-radius: 9px;
        overflow: hidden;
        cursor: pointer;
        background: var(--secondary-background-color);
      }
      .thumb.on {
        outline: 2px solid var(--primary-color);
        outline-offset: 1px;
      }
      .thumb-remove {
        position: absolute;
        top: -6px;
        right: -6px;
        width: 20px;
        height: 20px;
        border: none;
        border-radius: 50%;
        cursor: pointer;
        background: var(--error-color, #db4437);
        color: #fff;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
      }
      .thumb-add {
        width: 56px;
        height: 56px;
        flex: 0 0 auto;
        border-radius: 9px;
        border: 1.5px dashed var(--divider-color);
        background: none;
        color: var(--secondary-text-color);
        cursor: pointer;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 2px;
        font: inherit;
        font-size: 0.66rem;
        font-weight: 600;
      }
      .detail-head {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-top: 10px;
      }
      .detail-title {
        flex: 1 1 auto;
        font-size: 1.2rem;
        font-weight: 700;
      }
      .time-line {
        margin-top: 10px;
      }
      .ing-row {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 9px 0;
        border-bottom: 1px solid var(--divider-color);
      }
      .ing-name {
        flex: 1 1 auto;
        font-size: 0.88rem;
      }
      .ing-qty {
        font-size: 0.86rem;
        font-weight: 600;
        color: var(--secondary-text-color);
        white-space: nowrap;
      }
      .ing-inputs {
        display: grid;
        grid-template-columns: 2fr 1fr 1fr 1fr auto;
        gap: 6px;
        margin-bottom: 6px;
      }
      @media (max-width: 560px) {
        .ing-inputs {
          grid-template-columns: 1fr 1fr auto;
        }
      }
      .step-row {
        display: flex;
        align-items: flex-start;
        gap: 12px;
        padding: 8px 0;
      }
      .step-num {
        width: 24px;
        height: 24px;
        border-radius: 50%;
        background: var(--secondary-background-color);
        font-size: 0.76rem;
        font-weight: 700;
        display: flex;
        align-items: center;
        justify-content: center;
        flex: 0 0 auto;
        margin-top: 1px;
      }
      .step-text {
        font-size: 0.88rem;
        line-height: 1.5;
      }
      .nutrition {
        display: flex;
        gap: 8px;
      }
      .tile {
        flex: 1 1 0;
        background: var(--secondary-background-color);
        border-radius: 10px;
        padding: 10px 6px;
        text-align: center;
      }
      .tile-value {
        font-size: 1.05rem;
        font-weight: 700;
      }
      .tile-label {
        font-size: 0.7rem;
        color: var(--secondary-text-color);
      }

      /* --- picker / placer --- */
      .pick-row {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 10px 8px;
        border-radius: 12px;
        cursor: pointer;
      }
      .pick-row:hover {
        background: var(--secondary-background-color);
      }
      .pick-thumb {
        width: 44px;
        height: 44px;
        border-radius: 9px;
        overflow: hidden;
        flex: 0 0 auto;
      }
      .pick-main {
        flex: 1 1 auto;
        min-width: 0;
      }
      .pick-title {
        font-size: 0.9rem;
        font-weight: 500;
      }
      .pick-row .tags {
        margin-top: 4px;
      }
      .pick-row.busy {
        background: var(--secondary-background-color);
        cursor: progress;
      }
      .pick-row.locked {
        opacity: 0.5;
        pointer-events: none;
      }
      .pick-section {
        margin-top: 16px;
      }
      .pick-hint {
        margin: 2px 0 6px;
      }
      .country-row {
        display: flex;
        align-items: center;
        gap: 10px;
        margin: 10px 0 4px;
      }
      .country-row .field-label {
        margin: 0;
      }
      .country-select {
        min-height: 40px;
        padding: 8px 10px;
      }
      .country-row .country-select {
        width: auto;
        flex: 1 1 auto;
        max-width: 280px;
      }
      .place-grid {
        margin-top: 14px;
      }
      .place-row {
        padding: 8px 0;
        border-bottom: 1px solid var(--divider-color);
      }
      .place-row:last-child {
        border-bottom: none;
      }
      .place-day {
        display: flex;
        align-items: baseline;
        gap: 8px;
        margin-bottom: 6px;
      }
      .place-slots {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 6px;
      }
      .place-slot {
        font: inherit;
        font-size: 0.76rem;
        font-weight: 600;
        padding: 10px 4px;
        border-radius: 10px;
        cursor: pointer;
        border: 1px solid var(--divider-color);
        background: none;
        color: var(--primary-text-color);
      }
      .place-slot.taken {
        border-style: dashed;
        color: var(--secondary-text-color);
      }
      .place-slot:hover {
        border-color: var(--primary-color);
        color: var(--primary-color);
      }
      .place-slot[disabled] {
        opacity: 0.5;
        cursor: progress;
      }

      /* --- odkrywaj --- */
      .discover-bar {
        display: flex;
        gap: 8px;
        align-items: flex-start;
      }
      .discover-bar .search {
        flex: 1 1 auto;
      }
      .filter-toggle {
        display: flex;
        align-items: center;
        gap: 6px;
        min-height: 50px;
        padding: 0 14px;
        border-radius: 12px;
        border: 1px solid var(--divider-color);
        background: var(--card-background-color);
        color: var(--primary-text-color);
        font: inherit;
        font-size: 0.88rem;
        font-weight: 600;
        cursor: pointer;
      }
      .filter-toggle.active {
        border-color: var(--primary-color);
        color: var(--primary-color);
      }
      .count-badge {
        min-width: 20px;
        height: 20px;
        padding: 0 6px;
        box-sizing: border-box;
        border-radius: 10px;
        background: var(--primary-color);
        color: var(--text-primary-color, #fff);
        font-size: 0.72rem;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .filters {
        background: var(--card-background-color);
        border: 1px solid var(--divider-color);
        border-radius: 16px;
        padding: 12px 14px 6px;
        margin-bottom: 14px;
      }
      .filter-row {
        display: flex;
        align-items: center;
        gap: 8px 10px;
        flex-wrap: wrap;
        padding: 6px 0;
      }
      .filter-row .chips {
        padding-bottom: 0;
        flex: 1 1 0;
        min-width: 0;
      }
      .filter-label {
        flex: 0 0 76px;
        font-size: 0.72rem;
        font-weight: 700;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        color: var(--secondary-text-color);
      }
      .filter-row select + .filter-label {
        flex-basis: auto;
        margin-left: 10px;
      }
      .filter-hint {
        margin: -2px 0 6px 86px;
        font-size: 0.76rem;
      }
      .chip.facet-chip {
        text-transform: none;
      }
      .chip.facet-chip[disabled] {
        opacity: 0.4;
        cursor: default;
      }
      .chip-count {
        margin-left: 6px;
        font-weight: 500;
        color: var(--secondary-text-color);
      }
      .chip.active .chip-count {
        color: inherit;
      }
      .chip.removable {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        text-transform: none;
      }
      .filter-select {
        width: auto;
        min-width: 0;
        padding: 7px 10px;
        font-size: 0.82rem;
        border-radius: 16px;
      }
      .country-filter {
        max-width: 230px;
      }
      .ing-filters {
        flex: 1 1 0;
        min-width: 0;
        display: grid;
        gap: 8px;
        grid-template-columns: 1fr 1fr;
      }
      .term-filter {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        align-content: flex-start;
      }
      .term-filter .input {
        flex: 1 1 100%;
        padding: 8px 12px;
        font-size: 0.85rem;
      }
      .active-filters {
        flex-wrap: wrap;
        overflow: visible;
      }
      .notice {
        background: var(--secondary-background-color);
        border-radius: 12px;
        padding: 10px 14px;
        margin: 10px 0 12px;
        font-size: 0.85rem;
        line-height: 1.5;
      }
      .notice.error {
        background: color-mix(in srgb, var(--error-color, #db4437) 14%, transparent);
      }
      .notice .link-btn {
        padding: 0 0 0 6px;
      }
      .results-head {
        display: flex;
        justify-content: space-between;
        margin: 4px 2px 10px;
      }
      .dish-grid {
        display: grid;
        gap: 12px;
        grid-template-columns: repeat(auto-fill, minmax(min(100%, 200px), 1fr));
      }
      @media (max-width: 480px) {
        .dish-grid {
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }
        .filter-label {
          flex-basis: 100%;
        }
        .filter-hint {
          margin-left: 0;
        }
        .ing-filters {
          grid-template-columns: 1fr;
        }
      }
      .dish-card {
        position: relative;
        display: flex;
        flex-direction: column;
        background: var(--card-background-color);
        border: 1px solid var(--divider-color);
        border-radius: 16px;
        overflow: hidden;
        cursor: pointer;
      }
      .dish-card:hover,
      .dish-card:focus-visible {
        border-color: var(--primary-color);
      }
      .dish-photo {
        position: relative;
        height: 132px;
        background: var(--secondary-background-color);
      }
      .badge {
        position: absolute;
        top: 8px;
        left: 8px;
        font-size: 0.68rem;
        font-weight: 700;
        padding: 3px 8px;
        border-radius: 8px;
        background: rgba(0, 0, 0, 0.6);
        color: #fff;
      }
      .badge.mine,
      .badge.copied {
        background: var(--primary-color);
        color: var(--text-primary-color, #fff);
      }
      .badge.wikidata {
        background: rgba(0, 0, 0, 0.6);
        color: #ffe9a8;
      }
      .badge.inline {
        position: static;
      }
      .dish-body {
        padding: 10px 12px 12px;
        flex: 1 1 auto;
      }
      .dish-title {
        font-size: 0.92rem;
        font-weight: 600;
        line-height: 1.3;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .dish-en {
        font-style: italic;
        margin-top: 2px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .dish-meta {
        margin-top: 4px;
      }
      .dish-card .tags {
        margin-top: 6px;
      }
      .dish-plan {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
        margin: 0 12px 12px;
        padding: 8px;
        border-radius: 10px;
        border: 1px solid var(--divider-color);
        background: none;
        color: var(--primary-color);
        font: inherit;
        font-size: 0.8rem;
        font-weight: 700;
        cursor: pointer;
      }
      .dish-plan:hover {
        background: color-mix(in srgb, var(--primary-color) 12%, transparent);
      }
      .dish-origin {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
        margin-top: 8px;
      }
      .origin-chip {
        font-size: 0.8rem;
        padding: 3px 10px;
        border-radius: 10px;
        background: var(--secondary-background-color);
      }
      .dish-desc {
        font-size: 0.9rem;
        line-height: 1.5;
        margin: 14px 0 0;
      }
      .dish-links {
        display: flex;
        flex-wrap: wrap;
        gap: 4px 18px;
        margin-top: 14px;
      }
      .dish-links a {
        text-decoration: none;
      }

      /* --- cook mode --- */
      .cook {
        position: absolute;
        inset: 0;
        z-index: 50;
        background: var(--primary-background-color);
        display: flex;
        flex-direction: column;
      }
      .cook-head {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 14px 16px;
      }
      .cook-title {
        flex: 1 1 auto;
        text-align: center;
        font-size: 0.92rem;
        font-weight: 600;
      }
      .awake {
        font-size: 0.68rem;
        font-weight: 700;
        padding: 4px 9px;
        border-radius: 10px;
        color: var(--success-color, #43a047);
        background: color-mix(in srgb, var(--success-color, #43a047) 20%, transparent);
      }
      .cook-progress {
        display: flex;
        gap: 5px;
        padding: 0 16px 8px;
      }
      .cook-dot {
        flex: 1 1 0;
        height: 4px;
        border-radius: 2px;
        background: var(--divider-color);
      }
      .cook-dot.on {
        background: var(--primary-color);
      }
      .cook-body {
        flex: 1 1 auto;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
        gap: 14px;
        padding: 24px 30px;
      }
      .cook-step-label {
        font-size: 0.78rem;
        font-weight: 700;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: var(--secondary-text-color);
      }
      .cook-step-text {
        font-size: 1.5rem;
        font-weight: 600;
        line-height: 1.4;
        max-width: 22ch;
      }
      .cook-actions {
        display: flex;
        gap: 10px;
        padding: 16px 20px 26px;
      }
      .cook-actions .btn {
        flex: 1 1 0;
      }

      /* --- tag settings --- */
      .header-btn {
        color: inherit;
        margin-left: auto;
      }
      .header-btn:hover {
        background: rgba(255, 255, 255, 0.12);
      }
      .sheet-head {
        display: flex;
        align-items: flex-start;
        gap: 8px;
      }
      .sheet-head-text {
        flex: 1 1 auto;
        min-width: 0;
      }
      .new-tag {
        display: flex;
        gap: 8px;
        margin: 16px 0 4px;
      }
      .new-tag .input {
        flex: 1 1 auto;
      }
      .tag-list {
        padding-bottom: 8px;
      }
      .tag-row {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 8px 0;
        border-bottom: 1px solid var(--divider-color);
      }
      .tag-row:last-child {
        border-bottom: none;
      }
      .tag-row.editing {
        flex-wrap: wrap;
      }
      .tag-row.editing .input {
        flex: 1 1 180px;
      }
      .tag-usage {
        flex: 1 1 auto;
        text-align: right;
      }
      .icon-btn[disabled] {
        opacity: 0.35;
        cursor: default;
      }
      .icon-btn[disabled]:hover {
        background: none;
      }
      .swatches {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
        flex: 1 1 100%;
      }
      .swatch {
        width: 26px;
        height: 26px;
        border-radius: 50%;
        border: 2px solid transparent;
        cursor: pointer;
        padding: 0;
        font: inherit;
        font-size: 0.7rem;
        font-weight: 700;
      }
      .swatch.on {
        border-color: var(--primary-text-color);
      }
      .swatch.auto {
        background: var(--secondary-background-color);
        color: var(--secondary-text-color);
        border-color: var(--divider-color);
      }
      .swatch.auto.on {
        border-color: var(--primary-text-color);
      }
      .tag-row-actions {
        margin-left: auto;
      }

      /* --- toast --- */
      @keyframes toastIn {
        from {
          opacity: 0;
          transform: translate(-50%, 12px);
        }
      }
      .toast {
        position: absolute;
        left: 50%;
        bottom: 24px;
        transform: translateX(-50%);
        z-index: 60;
        width: max-content;
        max-width: min(80%, 560px);
        /* Wraps: a catalog copy appends a warning that must be read whole. */
        white-space: normal;
        text-align: center;
        line-height: 1.35;
        font-size: 0.82rem;
        padding: 11px 18px;
        border-radius: 18px;
        background: var(--secondary-background-color);
        color: var(--primary-text-color);
        box-shadow: 0 6px 18px rgba(0, 0, 0, 0.35);
        animation: toastIn 0.2s ease;
      }
    `],h([O({attribute:!1})],u.prototype,"narrow",2),h([g()],u.prototype,"_state",2),h([g()],u.prototype,"_tab",2),h([g()],u.prototype,"_sheet",2),h([g()],u.prototype,"_toast",2),h([g()],u.prototype,"_query",2),h([g()],u.prototype,"_tagFilter",2),h([g()],u.prototype,"_pickerQuery",2),h([g()],u.prototype,"_pickerTag",2),h([g()],u.prototype,"_pickerCatalog",2),h([g()],u.prototype,"_pickerCatalogTotal",2),h([g()],u.prototype,"_pickerCatalogLoading",2),h([g()],u.prototype,"_catalogDownloading",2),h([g()],u.prototype,"_adoptingRef",2),h([g()],u.prototype,"_dQuery",2),h([g()],u.prototype,"_dFilters",2),h([g()],u.prototype,"_dItems",2),h([g()],u.prototype,"_dTotal",2),h([g()],u.prototype,"_dFacets",2),h([g()],u.prototype,"_dStatus",2),h([g()],u.prototype,"_dLoading",2),h([g()],u.prototype,"_dError",2),h([g()],u.prototype,"_dFiltersOpen",2),h([g()],u.prototype,"_dAllTags",2),h([g()],u.prototype,"_dIncludeDraft",2),h([g()],u.prototype,"_dExcludeDraft",2),h([g()],u.prototype,"_dish",2),h([g()],u.prototype,"_dishError",2),h([g()],u.prototype,"_detailServings",2),h([g()],u.prototype,"_galleryIndex",2),h([g()],u.prototype,"_busy",2),h([g()],u.prototype,"_draft",2),h([g()],u.prototype,"_importUrl",2),h([g()],u.prototype,"_importing",2),h([g()],u.prototype,"_importSource",2),h([g()],u.prototype,"_importUsedAi",2),h([g()],u.prototype,"_importWarnings",2),h([g()],u.prototype,"_cookStep",2),h([g()],u.prototype,"_screenAwake",2),h([g()],u.prototype,"_newTag",2),h([g()],u.prototype,"_editingTag",2),h([g()],u.prototype,"_items",2),h([g()],u.prototype,"_checked",2),h([g()],u.prototype,"_exporting",2),h([g()],u.prototype,"_signed",2);var N=class extends I{constructor(){super(...arguments);this._state=pt}setConfig(t){this._config=t}getCardSize(){return 4}static getStubConfig(){return{type:"custom:meal-planner-card"}}connectedCallback(){super.connectedCallback(),this._maybeSubscribe()}disconnectedCallback(){super.disconnectedCallback(),this._unsub?.then(t=>t()),this._unsub=void 0}willUpdate(t){t.has("hass")&&this._maybeSubscribe()}_maybeSubscribe(){!this.hass||this._unsub||(this._unsub=dt(this.hass,t=>this._state=t))}render(){if(!this._config||!this.hass)return p;let t=ht();return l`
      <ha-card>
        <div class="header">${this._config.title??"Posi\u0142ki w tym tygodniu"}</div>
        <div class="card-content">
          ${t.map(e=>{let s=this._state.plan.filter(r=>r.date===e).sort((r,n)=>r.slot.localeCompare(n.slot));return l`
              <div class="day">
                <span class="d">${ue(e)}</span>
                <span class="meals">
                  ${s.length===0?l`<span class="muted">—</span>`:s.map(r=>{let n=y(this._state,r.recipe_id);return l`<span class="meal">${n?n.title:"?"}</span>`})}
                </span>
              </div>
            `})}
        </div>
      </ha-card>
    `}};N.styles=[lt,E`
      .header {
        padding: 16px 16px 8px;
        font-size: 1.1rem;
        font-weight: 500;
      }
      .card-content {
        padding: 0 16px 12px;
      }
      .day {
        display: flex;
        gap: 10px;
        padding: 6px 0;
        border-bottom: 1px solid var(--divider-color);
      }
      .day:last-child {
        border-bottom: none;
      }
      .d {
        width: 96px;
        flex: 0 0 auto;
        color: var(--secondary-text-color);
      }
      .meals {
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
      }
      .meal {
        font-size: 0.9em;
      }
      .meal:not(:last-child)::after {
        content: ",";
      }
    `],h([g()],N.prototype,"_config",2),h([g()],N.prototype,"_state",2);customElements.get(Et)||customElements.define(Et,u);customElements.get(J)||customElements.define(J,N);window.customCards=window.customCards||[];window.customCards.some(a=>a.type===J)||window.customCards.push({type:J,name:ce,description:de,preview:!0});
