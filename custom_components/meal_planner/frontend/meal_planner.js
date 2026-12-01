var ge=Object.defineProperty;var me=Object.getOwnPropertyDescriptor;var h=(r,i,t,e)=>{for(var s=e>1?void 0:e?me(i,t):i,o=r.length-1,a;o>=0;o--)(a=r[o])&&(s=(e?a(i,t,s):a(s))||s);return e&&s&&ge(i,t,s),s};var X=globalThis,tt=X.ShadowRoot&&(X.ShadyCSS===void 0||X.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,mt=Symbol(),Nt=new WeakMap,H=class{constructor(i,t,e){if(this._$cssResult$=!0,e!==mt)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=i,this.t=t}get styleSheet(){let i=this.o,t=this.t;if(tt&&i===void 0){let e=t!==void 0&&t.length===1;e&&(i=Nt.get(t)),i===void 0&&((this.o=i=new CSSStyleSheet).replaceSync(this.cssText),e&&Nt.set(t,i))}return i}toString(){return this.cssText}},Ot=r=>new H(typeof r=="string"?r:r+"",void 0,mt),T=(r,...i)=>{let t=r.length===1?r[0]:i.reduce((e,s,o)=>e+(a=>{if(a._$cssResult$===!0)return a.cssText;if(typeof a=="number")return a;throw Error("Value passed to 'css' function must be a 'css' function result: "+a+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+r[o+1],r[0]);return new H(t,r,mt)},Ht=(r,i)=>{if(tt)r.adoptedStyleSheets=i.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(let t of i){let e=document.createElement("style"),s=X.litNonce;s!==void 0&&e.setAttribute("nonce",s),e.textContent=t.cssText,r.appendChild(e)}},vt=tt?r=>r:r=>r instanceof CSSStyleSheet?(i=>{let t="";for(let e of i.cssRules)t+=e.cssText;return Ot(t)})(r):r;var{is:ve,defineProperty:fe,getOwnPropertyDescriptor:be,getOwnPropertyNames:_e,getOwnPropertySymbols:xe,getPrototypeOf:ye}=Object,et=globalThis,qt=et.trustedTypes,$e=qt?qt.emptyScript:"",ke=et.reactiveElementPolyfillSupport,q=(r,i)=>r,B={toAttribute(r,i){switch(i){case Boolean:r=r?$e:null;break;case Object:case Array:r=r==null?r:JSON.stringify(r)}return r},fromAttribute(r,i){let t=r;switch(i){case Boolean:t=r!==null;break;case Number:t=r===null?null:Number(r);break;case Object:case Array:try{t=JSON.parse(r)}catch{t=null}}return t}},it=(r,i)=>!ve(r,i),Bt={attribute:!0,type:String,converter:B,reflect:!1,useDefault:!1,hasChanged:it};Symbol.metadata??=Symbol("metadata"),et.litPropertyMetadata??=new WeakMap;var y=class extends HTMLElement{static addInitializer(i){this._$Ei(),(this.l??=[]).push(i)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(i,t=Bt){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(i)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(i,t),!t.noAccessor){let e=Symbol(),s=this.getPropertyDescriptor(i,e,t);s!==void 0&&fe(this.prototype,i,s)}}static getPropertyDescriptor(i,t,e){let{get:s,set:o}=be(this.prototype,i)??{get(){return this[t]},set(a){this[t]=a}};return{get:s,set(a){let c=s?.call(this);o?.call(this,a),this.requestUpdate(i,c,e)},configurable:!0,enumerable:!0}}static getPropertyOptions(i){return this.elementProperties.get(i)??Bt}static _$Ei(){if(this.hasOwnProperty(q("elementProperties")))return;let i=ye(this);i.finalize(),i.l!==void 0&&(this.l=[...i.l]),this.elementProperties=new Map(i.elementProperties)}static finalize(){if(this.hasOwnProperty(q("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(q("properties"))){let t=this.properties,e=[..._e(t),...xe(t)];for(let s of e)this.createProperty(s,t[s])}let i=this[Symbol.metadata];if(i!==null){let t=litPropertyMetadata.get(i);if(t!==void 0)for(let[e,s]of t)this.elementProperties.set(e,s)}this._$Eh=new Map;for(let[t,e]of this.elementProperties){let s=this._$Eu(t,e);s!==void 0&&this._$Eh.set(s,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(i){let t=[];if(Array.isArray(i)){let e=new Set(i.flat(1/0).reverse());for(let s of e)t.unshift(vt(s))}else i!==void 0&&t.push(vt(i));return t}static _$Eu(i,t){let e=t.attribute;return e===!1?void 0:typeof e=="string"?e:typeof i=="string"?i.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(i=>this.enableUpdating=i),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(i=>i(this))}addController(i){(this._$EO??=new Set).add(i),this.renderRoot!==void 0&&this.isConnected&&i.hostConnected?.()}removeController(i){this._$EO?.delete(i)}_$E_(){let i=new Map,t=this.constructor.elementProperties;for(let e of t.keys())this.hasOwnProperty(e)&&(i.set(e,this[e]),delete this[e]);i.size>0&&(this._$Ep=i)}createRenderRoot(){let i=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Ht(i,this.constructor.elementStyles),i}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(i=>i.hostConnected?.())}enableUpdating(i){}disconnectedCallback(){this._$EO?.forEach(i=>i.hostDisconnected?.())}attributeChangedCallback(i,t,e){this._$AK(i,e)}_$ET(i,t){let e=this.constructor.elementProperties.get(i),s=this.constructor._$Eu(i,e);if(s!==void 0&&e.reflect===!0){let o=(e.converter?.toAttribute!==void 0?e.converter:B).toAttribute(t,e.type);this._$Em=i,o==null?this.removeAttribute(s):this.setAttribute(s,o),this._$Em=null}}_$AK(i,t){let e=this.constructor,s=e._$Eh.get(i);if(s!==void 0&&this._$Em!==s){let o=e.getPropertyOptions(s),a=typeof o.converter=="function"?{fromAttribute:o.converter}:o.converter?.fromAttribute!==void 0?o.converter:B;this._$Em=s;let c=a.fromAttribute(t,o.type);this[s]=c??this._$Ej?.get(s)??c,this._$Em=null}}requestUpdate(i,t,e,s=!1,o){if(i!==void 0){let a=this.constructor;if(s===!1&&(o=this[i]),e??=a.getPropertyOptions(i),!((e.hasChanged??it)(o,t)||e.useDefault&&e.reflect&&o===this._$Ej?.get(i)&&!this.hasAttribute(a._$Eu(i,e))))return;this.C(i,t,e)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(i,t,{useDefault:e,reflect:s,wrapped:o},a){e&&!(this._$Ej??=new Map).has(i)&&(this._$Ej.set(i,a??t??this[i]),o!==!0||a!==void 0)||(this._$AL.has(i)||(this.hasUpdated||e||(t=void 0),this._$AL.set(i,t)),s===!0&&this._$Em!==i&&(this._$Eq??=new Set).add(i))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}let i=this.scheduleUpdate();return i!=null&&await i,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,o]of this._$Ep)this[s]=o;this._$Ep=void 0}let e=this.constructor.elementProperties;if(e.size>0)for(let[s,o]of e){let{wrapped:a}=o,c=this[s];a!==!0||this._$AL.has(s)||c===void 0||this.C(s,void 0,o,c)}}let i=!1,t=this._$AL;try{i=this.shouldUpdate(t),i?(this.willUpdate(t),this._$EO?.forEach(e=>e.hostUpdate?.()),this.update(t)):this._$EM()}catch(e){throw i=!1,this._$EM(),e}i&&this._$AE(t)}willUpdate(i){}_$AE(i){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(i)),this.updated(i)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(i){return!0}update(i){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(i){}firstUpdated(i){}};y.elementStyles=[],y.shadowRootOptions={mode:"open"},y[q("elementProperties")]=new Map,y[q("finalized")]=new Map,ke?.({ReactiveElement:y}),(et.reactiveElementVersions??=[]).push("2.1.2");var kt=globalThis,Wt=r=>r,st=kt.trustedTypes,Ft=st?st.createPolicy("lit-html",{createHTML:r=>r}):void 0,Jt="$lit$",k=`lit$${Math.random().toFixed(9).slice(2)}$`,Gt="?"+k,we=`<${Gt}>`,C=document,F=()=>C.createComment(""),K=r=>r===null||typeof r!="object"&&typeof r!="function",wt=Array.isArray,Se=r=>wt(r)||typeof r?.[Symbol.iterator]=="function",ft=`[ 	
\f\r]`,W=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Kt=/-->/g,Zt=/>/g,E=RegExp(`>|${ft}(?:([^\\s"'>=/]+)(${ft}*=${ft}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Vt=/'/g,Qt=/"/g,Xt=/^(?:script|style|textarea|title)$/i,St=r=>(i,...t)=>({_$litType$:r,strings:i,values:t}),l=St(1),Ve=St(2),Qe=St(3),_=Symbol.for("lit-noChange"),p=Symbol.for("lit-nothing"),Yt=new WeakMap,z=C.createTreeWalker(C,129);function te(r,i){if(!wt(r)||!r.hasOwnProperty("raw"))throw Error("invalid template strings array");return Ft!==void 0?Ft.createHTML(i):i}var Ae=(r,i)=>{let t=r.length-1,e=[],s,o=i===2?"<svg>":i===3?"<math>":"",a=W;for(let c=0;c<t;c++){let n=r[c],d,m,v=-1,x=0;for(;x<n.length&&(a.lastIndex=x,m=a.exec(n),m!==null);)x=a.lastIndex,a===W?m[1]==="!--"?a=Kt:m[1]!==void 0?a=Zt:m[2]!==void 0?(Xt.test(m[2])&&(s=RegExp("</"+m[2],"g")),a=E):m[3]!==void 0&&(a=E):a===E?m[0]===">"?(a=s??W,v=-1):m[1]===void 0?v=-2:(v=a.lastIndex-m[2].length,d=m[1],a=m[3]===void 0?E:m[3]==='"'?Qt:Vt):a===Qt||a===Vt?a=E:a===Kt||a===Zt?a=W:(a=E,s=void 0);let $=a===E&&r[c+1].startsWith("/>")?" ":"";o+=a===W?n+we:v>=0?(e.push(d),n.slice(0,v)+Jt+n.slice(v)+k+$):n+k+(v===-2?c:$)}return[te(r,o+(r[t]||"<?>")+(i===2?"</svg>":i===3?"</math>":"")),e]},Z=class r{constructor({strings:i,_$litType$:t},e){let s;this.parts=[];let o=0,a=0,c=i.length-1,n=this.parts,[d,m]=Ae(i,t);if(this.el=r.createElement(d,e),z.currentNode=this.el.content,t===2||t===3){let v=this.el.content.firstChild;v.replaceWith(...v.childNodes)}for(;(s=z.nextNode())!==null&&n.length<c;){if(s.nodeType===1){if(s.hasAttributes())for(let v of s.getAttributeNames())if(v.endsWith(Jt)){let x=m[a++],$=s.getAttribute(v).split(k),G=/([.?@])?(.*)/.exec(x);n.push({type:1,index:o,name:G[2],strings:$,ctor:G[1]==="."?_t:G[1]==="?"?xt:G[1]==="@"?yt:M}),s.removeAttribute(v)}else v.startsWith(k)&&(n.push({type:6,index:o}),s.removeAttribute(v));if(Xt.test(s.tagName)){let v=s.textContent.split(k),x=v.length-1;if(x>0){s.textContent=st?st.emptyScript:"";for(let $=0;$<x;$++)s.append(v[$],F()),z.nextNode(),n.push({type:2,index:++o});s.append(v[x],F())}}}else if(s.nodeType===8)if(s.data===Gt)n.push({type:2,index:o});else{let v=-1;for(;(v=s.data.indexOf(k,v+1))!==-1;)n.push({type:7,index:o}),v+=k.length-1}o++}}static createElement(i,t){let e=C.createElement("template");return e.innerHTML=i,e}};function D(r,i,t=r,e){if(i===_)return i;let s=e!==void 0?t._$Co?.[e]:t._$Cl,o=K(i)?void 0:i._$litDirective$;return s?.constructor!==o&&(s?._$AO?.(!1),o===void 0?s=void 0:(s=new o(r),s._$AT(r,t,e)),e!==void 0?(t._$Co??=[])[e]=s:t._$Cl=s),s!==void 0&&(i=D(r,s._$AS(r,i.values),s,e)),i}var bt=class{constructor(i,t){this._$AV=[],this._$AN=void 0,this._$AD=i,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(i){let{el:{content:t},parts:e}=this._$AD,s=(i?.creationScope??C).importNode(t,!0);z.currentNode=s;let o=z.nextNode(),a=0,c=0,n=e[0];for(;n!==void 0;){if(a===n.index){let d;n.type===2?d=new V(o,o.nextSibling,this,i):n.type===1?d=new n.ctor(o,n.name,n.strings,this,i):n.type===6&&(d=new $t(o,this,i)),this._$AV.push(d),n=e[++c]}a!==n?.index&&(o=z.nextNode(),a++)}return z.currentNode=C,s}p(i){let t=0;for(let e of this._$AV)e!==void 0&&(e.strings!==void 0?(e._$AI(i,e,t),t+=e.strings.length-2):e._$AI(i[t])),t++}},V=class r{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(i,t,e,s){this.type=2,this._$AH=p,this._$AN=void 0,this._$AA=i,this._$AB=t,this._$AM=e,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let i=this._$AA.parentNode,t=this._$AM;return t!==void 0&&i?.nodeType===11&&(i=t.parentNode),i}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(i,t=this){i=D(this,i,t),K(i)?i===p||i==null||i===""?(this._$AH!==p&&this._$AR(),this._$AH=p):i!==this._$AH&&i!==_&&this._(i):i._$litType$!==void 0?this.$(i):i.nodeType!==void 0?this.T(i):Se(i)?this.k(i):this._(i)}O(i){return this._$AA.parentNode.insertBefore(i,this._$AB)}T(i){this._$AH!==i&&(this._$AR(),this._$AH=this.O(i))}_(i){this._$AH!==p&&K(this._$AH)?this._$AA.nextSibling.data=i:this.T(C.createTextNode(i)),this._$AH=i}$(i){let{values:t,_$litType$:e}=i,s=typeof e=="number"?this._$AC(i):(e.el===void 0&&(e.el=Z.createElement(te(e.h,e.h[0]),this.options)),e);if(this._$AH?._$AD===s)this._$AH.p(t);else{let o=new bt(s,this),a=o.u(this.options);o.p(t),this.T(a),this._$AH=o}}_$AC(i){let t=Yt.get(i.strings);return t===void 0&&Yt.set(i.strings,t=new Z(i)),t}k(i){wt(this._$AH)||(this._$AH=[],this._$AR());let t=this._$AH,e,s=0;for(let o of i)s===t.length?t.push(e=new r(this.O(F()),this.O(F()),this,this.options)):e=t[s],e._$AI(o),s++;s<t.length&&(this._$AR(e&&e._$AB.nextSibling,s),t.length=s)}_$AR(i=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);i!==this._$AB;){let e=Wt(i).nextSibling;Wt(i).remove(),i=e}}setConnected(i){this._$AM===void 0&&(this._$Cv=i,this._$AP?.(i))}},M=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(i,t,e,s,o){this.type=1,this._$AH=p,this._$AN=void 0,this.element=i,this.name=t,this._$AM=s,this.options=o,e.length>2||e[0]!==""||e[1]!==""?(this._$AH=Array(e.length-1).fill(new String),this.strings=e):this._$AH=p}_$AI(i,t=this,e,s){let o=this.strings,a=!1;if(o===void 0)i=D(this,i,t,0),a=!K(i)||i!==this._$AH&&i!==_,a&&(this._$AH=i);else{let c=i,n,d;for(i=o[0],n=0;n<o.length-1;n++)d=D(this,c[e+n],t,n),d===_&&(d=this._$AH[n]),a||=!K(d)||d!==this._$AH[n],d===p?i=p:i!==p&&(i+=(d??"")+o[n+1]),this._$AH[n]=d}a&&!s&&this.j(i)}j(i){i===p?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,i??"")}},_t=class extends M{constructor(){super(...arguments),this.type=3}j(i){this.element[this.name]=i===p?void 0:i}},xt=class extends M{constructor(){super(...arguments),this.type=4}j(i){this.element.toggleAttribute(this.name,!!i&&i!==p)}},yt=class extends M{constructor(i,t,e,s,o){super(i,t,e,s,o),this.type=5}_$AI(i,t=this){if((i=D(this,i,t,0)??p)===_)return;let e=this._$AH,s=i===p&&e!==p||i.capture!==e.capture||i.once!==e.once||i.passive!==e.passive,o=i!==p&&(e===p||s);s&&this.element.removeEventListener(this.name,this,e),o&&this.element.addEventListener(this.name,this,i),this._$AH=i}handleEvent(i){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,i):this._$AH.handleEvent(i)}},$t=class{constructor(i,t,e){this.element=i,this.type=6,this._$AN=void 0,this._$AM=t,this.options=e}get _$AU(){return this._$AM._$AU}_$AI(i){D(this,i)}};var Te=kt.litHtmlPolyfillSupport;Te?.(Z,V),(kt.litHtmlVersions??=[]).push("3.3.3");var ee=(r,i,t)=>{let e=t?.renderBefore??i,s=e._$litPart$;if(s===void 0){let o=t?.renderBefore??null;e._$litPart$=s=new V(i.insertBefore(F(),o),o,void 0,t??{})}return s._$AI(r),s};var At=globalThis,w=class extends y{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let i=super.createRenderRoot();return this.renderOptions.renderBefore??=i.firstChild,i}update(i){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(i),this._$Do=ee(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return _}};w._$litElement$=!0,w.finalized=!0,At.litElementHydrateSupport?.({LitElement:w});var Ee=At.litElementPolyfillSupport;Ee?.({LitElement:w});(At.litElementVersions??=[]).push("4.2.2");var ze={attribute:!0,type:String,converter:B,reflect:!1,hasChanged:it},Ce=(r=ze,i,t)=>{let{kind:e,metadata:s}=t,o=globalThis.litPropertyMetadata.get(s);if(o===void 0&&globalThis.litPropertyMetadata.set(s,o=new Map),e==="setter"&&((r=Object.create(r)).wrapped=!0),o.set(t.name,r),e==="accessor"){let{name:a}=t;return{set(c){let n=i.get.call(this);i.set.call(this,c),this.requestUpdate(a,n,r,!0,c)},init(c){return c!==void 0&&this.C(a,void 0,r,c),c}}}if(e==="setter"){let{name:a}=t;return function(c){let n=this[a];i.call(this,c),this.requestUpdate(a,n,r,!0,c)}}throw Error("Unsupported decorator location: "+e)};function P(r){return(i,t)=>typeof t=="object"?Ce(r,i,t):((e,s,o)=>{let a=s.hasOwnProperty(o);return s.constructor.createProperty(o,e),a?Object.getOwnPropertyDescriptor(s,o):void 0})(r,i,t)}function g(r){return P({...r,state:!0,attribute:!1})}var ot={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},at=r=>(...i)=>({_$litDirective$:r,values:i}),L=class{constructor(i){}get _$AU(){return this._$AM._$AU}_$AT(i,t,e){this._$Ct=i,this._$AM=t,this._$Ci=e}_$AS(i,t){return this.update(i,t)}update(i,t){return this.render(...t)}};var b=at(class extends L{constructor(r){if(super(r),r.type!==ot.ATTRIBUTE||r.name!=="class"||r.strings?.length>2)throw Error("`classMap()` can only be used in the `class` attribute and must be the only part in the attribute.")}render(r){return" "+Object.keys(r).filter(i=>r[i]).join(" ")+" "}update(r,[i]){if(this.st===void 0){this.st=new Set,r.strings!==void 0&&(this.nt=new Set(r.strings.join(" ").split(/\s/).filter(e=>e!=="")));for(let e in i)i[e]&&!this.nt?.has(e)&&this.st.add(e);return this.render(i)}let t=r.element.classList;for(let e of this.st)e in i||(t.remove(e),this.st.delete(e));for(let e in i){let s=!!i[e];s===this.st.has(e)||this.nt?.has(e)||(s?(t.add(e),this.st.add(e)):(t.remove(e),this.st.delete(e)))}return _}});var ie="important",Re=" !"+ie,S=at(class extends L{constructor(r){if(super(r),r.type!==ot.ATTRIBUTE||r.name!=="style"||r.strings?.length>2)throw Error("The `styleMap` directive must be used in the `style` attribute and must be the only part in the attribute.")}render(r){return Object.keys(r).reduce((i,t)=>{let e=r[t];return e==null?i:i+`${t=t.includes("-")?t:t.replace(/(?:^(webkit|moz|ms|o)|)(?=[A-Z])/g,"-$&").toLowerCase()}:${e};`},"")}update(r,[i]){let{style:t}=r.element;if(this.ft===void 0)return this.ft=new Set(Object.keys(i)),this.render(i);for(let e of this.ft)i[e]==null&&(this.ft.delete(e),e.includes("-")?t.removeProperty(e):t[e]=null);for(let e in i){let s=i[e];if(s!=null){this.ft.add(e);let o=typeof s=="string"&&s.endsWith(Re);e.includes("-")||o?t.setProperty(e,o?s.slice(0,-11):s,o?ie:""):t[e]=s}}return _}});var R=class extends w{};h([P({attribute:!1})],R.prototype,"hass",2);var nt=T`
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
`;var lt="meal_planner",Tt="meal-planner-panel",Q="meal-planner-card",se="Karta: Posi\u0142ki na tydzie\u0144",re="Zaplanowane posi\u0142ki na najbli\u017Csze 7 dni.",Et=["breakfast","lunch","dinner","snack"];function zt(r,i,t={}){return r.callWS({type:`${lt}/${i}`,...t})}function ct(r,i){return r.connection.subscribeMessage(t=>i(t.state),{type:`${lt}/subscribe`})}async function Ct(r,i){return i.length?(await zt(r,"sign_media",{paths:i})).urls:{}}async function Rt(r,i){let t=r.auth?.accessToken??r.auth?.data?.access_token,e=new FormData;e.append("file",i);let s=await fetch(`/api/${lt}/upload`,{method:"POST",body:e,headers:t?{authorization:`Bearer ${t}`}:void 0});if(!s.ok)throw new Error(await s.text()||`upload failed (${s.status})`);let{path:o}=await s.json();return o}var pt={recipes:[],plan:[],tags:[]};function oe(r){return[...r.recipes].sort((i,t)=>i.title.localeCompare(t.title))}function N(r,i){return r.recipes.find(t=>t.id===i)}function je(r){return[...new Set(r.recipes.flatMap(i=>i.tags))].sort()}function jt(r){let i=r.tags.map(s=>s.name),t=new Set(i.map(s=>s.toLowerCase())),e=je(r).filter(s=>!t.has(s.toLowerCase()));return[...i,...e]}function ae(r,i){return r.tags.find(e=>e.name.toLowerCase()===i.toLowerCase())?.color||j(i)}function Ie(r){return`${r.getFullYear()}-${String(r.getMonth()+1).padStart(2,"0")}-${String(r.getDate()).padStart(2,"0")}`}function dt(){let r=[],i=new Date;for(let t=0;t<7;t++)r.push(Ie(new Date(i.getFullYear(),i.getMonth(),i.getDate()+t)));return r}function It(r,i,t){return r.plan.find(e=>e.date===i&&e.slot===t)}function ne(r){let i=new Date(r+"T00:00:00");return Number.isNaN(i.getTime())?r:i.toLocaleDateString("pl",{weekday:"short",month:"short",day:"numeric"})}function ht(r,i){if(i===0)return"Dzi\u015B";if(i===1)return"Jutro";let t=new Date(r+"T00:00:00");return Number.isNaN(t.getTime())?r:t.toLocaleDateString("pl",{weekday:"long"})}function Dt(r){let i=new Date(r+"T00:00:00");return Number.isNaN(i.getTime())?r:i.toLocaleDateString("pl",{month:"short",day:"numeric"})}function De(r){let i=Math.round(r*10)/10;return String(i)}function le(r,i){if(!i)return r;if(!r)return i;let t=r.toLowerCase(),e=i.toLowerCase();return t===e||t.endsWith(` ${e}`)?r:`${r} ${i}`}function ce(r,i){let t=String(r.quantity).trim(),e=typeof r.quantity=="number"?r.quantity:Number(t),s=t===""||Number.isNaN(e)?t:De(e*i);return le(s,r.unit)}function pe(r){return le(String(r.quantity).trim(),r.unit)}var Me=[["calories","kcal"],["protein","bia\u0142ko g"],["carbs","w\u0119glowodany g"],["fat","t\u0142uszcz g"]];function de(r){return Me.filter(([i])=>typeof r.nutrition?.[i]=="number").map(([i,t])=>({label:t,value:r.nutrition[i]}))}var U=["#4fd1c5","#7c93ff","#ff8a65","#ba68c8","#ffca42","#81c784","#4fc3f7","#f06292","#90a4ae"],Mt="#0d1013";function j(r){if(!r)return U[U.length-1];let i=0;for(let t=0;t<r.length;t++)i=i*31+r.charCodeAt(t)|0;return U[Math.abs(i)%U.length]}function O(r,i,t,e){let s=r%10,o=r%100;return r===1?i:s>=2&&s<=4&&(o<12||o>14)?t:e}var Pe={recipes:"Przepisy",planner:"Plan",shopping:"Zakupy"},ut={breakfast:"\u015Aniadanie",lunch:"Obiad",dinner:"Kolacja",snack:"Przek\u0105ska"},Pt="Ten tydzie\u0144",Le={"json-ld":"dane przepisu",microdata:"znaczniki przepisu",ai:"tekst, przez AI"};function Y(r){return r instanceof Error?r.message:r&&typeof r=="object"&&"message"in r?String(r.message):String(r)}var gt=()=>({name:"",quantity:"",unit:"",category:""}),Lt=()=>({title:"",tags:[],servings:2,photos:[],ingredients:[gt()],stepsText:"",description:"",prepMinutes:0,cookMinutes:0,nutrition:{},sourceUrl:"",importedPhotos:[]}),f=(r,i=20,t=2.2)=>l`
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
    <path d=${r}></path>
  </svg>
`,he=l`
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
`,A="M6 6l12 12M18 6L6 18",J="M12 5v14M5 12h14",Ut="M19 13H5v-2h14v2Z",Ue="M4 12.5l5 5L20 6.5",Ne="M15 6l-6 6 6 6",Oe="M9 6l6 6-6 6",ue="M5 7h14M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3",He="M4 20h4l10-10-4-4L4 16v4zM14.5 5.5l4 4",qe="M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.6 1.6 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.6 1.6 0 00-2.7 1.1V21a2 2 0 11-4 0v-.1A1.6 1.6 0 006.9 19.4l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.6 1.6 0 00-1.1-2.7H3a2 2 0 110-4h.1A1.6 1.6 0 004.6 6.9l-.1-.1a2 2 0 112.8-2.8l.1.1a1.6 1.6 0 002.7-1.1V3a2 2 0 114 0v.1a1.6 1.6 0 002.7 1.1l.1-.1a2 2 0 112.8 2.8l-.1.1a1.6 1.6 0 001.1 2.7H21a2 2 0 110 4h-.1a1.6 1.6 0 00-1.5 1z",u=class extends R{constructor(){super(...arguments);this.narrow=!1;this._state=pt;this._tab="recipes";this._sheet=null;this._toast="";this._query="";this._tagFilter="";this._pickerQuery="";this._pickerTag="";this._detailServings=null;this._galleryIndex=0;this._busy=!1;this._draft=Lt();this._importUrl="";this._importing=!1;this._importSource="";this._importUsedAi=!1;this._importWarnings=[];this._cookStep=0;this._screenAwake=!1;this._newTag="";this._editingTag=null;this._items=[];this._checked=[];this._exporting=!1;this._signed={};this._week=dt();this._closeSheet=()=>{this._sheet?.kind==="add"&&this._discardDraftPhotos(),this._sheet?.kind==="cook"&&this._releaseWakeLock(),this._sheet=null,this._busy=!1};this._export=async()=>{if(!this.hass||this._exporting)return;let t=this._activeChecked;this._exporting=!0;try{let s=(await this.hass.callWS({type:"call_service",domain:"meal_planner",service:"export_to_shopping",service_data:{start_date:this._week[0],end_date:this._week[6],list:Pt,exclude:t},return_response:!0}))?.response?.item_count??0;this._showToast(`Wyeksportowano pozycje: ${s} \u2192 \u201E${Pt}\u201D`),this._checked=this._items.map(o=>o.key)}catch(e){this._showToast(`Eksport nie powi\xF3d\u0142 si\u0119: ${Y(e)}`)}finally{this._exporting=!1}};this._addTag=async()=>{let t=this._newTag.trim();t&&await this._tagOp(this._call("add_tag",{name:t}),`Added \u201C${t}\u201D`)&&(this._newTag="")};this._addDraftPhotos=async()=>{let t=await this._pickFiles(!0);t.length&&this._patchDraft({photos:[...this._draft.photos,...t.map(e=>({file:e,url:URL.createObjectURL(e)}))]})};this._runImport=async()=>{let t=this._importUrl.trim();if(!(!t||this._importing)){this._importing=!0,this._importWarnings=[],this._importSource="",this._importUsedAi=!1;try{let{draft:e,source:s,used_ai:o,warnings:a}=await this._call("import_url",{url:t}),c=e.ingredients.map(n=>({name:n.name,quantity:n.quantity===""?"":String(n.quantity),unit:n.unit,category:n.category}));this._discardDraftPhotos(),this._draft={title:e.title,tags:e.tags,servings:e.servings||2,photos:[],ingredients:c.length?c:[gt()],stepsText:e.steps.join(`
`),description:e.description,prepMinutes:e.prep_minutes,cookMinutes:e.cook_minutes,nutrition:e.nutrition,sourceUrl:e.source_url,importedPhotos:e.photos},this._importSource=s,this._importUsedAi=o,this._importWarnings=a,await this._signImported(e.photos),this._showToast(`Zaimportowano \u201E${e.title}\u201D`)}catch(e){this._showToast(`Import nie powi\xF3d\u0142 si\u0119: ${Y(e)}`)}finally{this._importing=!1}}};this._saveRecipe=async()=>{if(!this.hass)return;let t=this._draft,e=t.title.trim();if(!(!e||this._busy)){this._busy=!0;try{let s=[...t.importedPhotos];for(let o of t.photos)s.push(await Rt(this.hass,o.file));await this._call("add_recipe",{title:e,tags:t.tags,servings:t.servings,photos:s,ingredients:t.ingredients.filter(o=>o.name.trim()).map(o=>({name:o.name.trim(),quantity:o.quantity.trim(),unit:o.unit.trim(),category:o.category.trim()})),steps:t.stepsText.split(`
`).map(o=>o.trim()).filter(Boolean),...t.description?{description:t.description}:{},...t.prepMinutes?{prep_minutes:t.prepMinutes}:{},...t.cookMinutes?{cook_minutes:t.cookMinutes}:{},...Object.keys(t.nutrition).length?{nutrition:t.nutrition}:{},...t.sourceUrl?{source_url:t.sourceUrl}:{}}),this._discardDraftPhotos(),this._draft=Lt(),this._resetImport(),this._sheet=null,this._showToast(`Dodano \u201E${e}\u201D do przepis\xF3w`)}catch(s){this._showToast(`Nie uda\u0142o si\u0119 zapisa\u0107: ${Y(s)}`)}finally{this._busy=!1}}}}connectedCallback(){super.connectedCallback(),this._maybeSubscribe()}disconnectedCallback(){super.disconnectedCallback(),this._unsub?.then(t=>t()),this._unsub=void 0,clearTimeout(this._toastTimer),this._releaseWakeLock(),this._discardDraftPhotos()}willUpdate(t){t.has("hass")&&this._maybeSubscribe()}_maybeSubscribe(){!this.hass||this._unsub||(this._unsub=ct(this.hass,t=>this._onState(t)))}_onState(t){this._state=t,this._signPhotos(t),this._tab==="shopping"&&this._loadAggregate()}async _signPhotos(t){if(!this.hass)return;let e=t.recipes.flatMap(s=>s.photos).filter(s=>!(s in this._signed));if(e.length)try{let s=await Ct(this.hass,[...new Set(e)]);this._signed={...this._signed,...s}}catch{}}_call(t,e){return this.hass?zt(this.hass,t,e):Promise.resolve(void 0)}_showToast(t){clearTimeout(this._toastTimer),this._toast=t,this._toastTimer=window.setTimeout(()=>this._toast="",2600)}_pickFiles(t){return new Promise(e=>{let s=document.createElement("input");s.type="file",s.accept="image/*",s.multiple=t,s.addEventListener("change",()=>e([...s.files??[]]),{once:!0}),s.addEventListener("cancel",()=>e([]),{once:!0}),s.click()})}_discardDraftPhotos(){this._draft.photos.forEach(t=>URL.revokeObjectURL(t.url))}_photo(t,e,s){let o=t?this._signed[t]:void 0;if(o)return l`<img class="photo" src=${o} alt=${s} loading="lazy" />`;let a=j(e),c=`repeating-linear-gradient(135deg, ${a}, ${a} 12px,
      color-mix(in srgb, ${a} 78%, #000) 12px, color-mix(in srgb, ${a} 78%, #000) 24px)`;return l`<div class="photo placeholder" style=${S({background:c})}></div>`}_tagPill(t){return l`<span
      class="tag"
      style=${S({background:ae(this._state,t),color:Mt})}
      >${t}</span
    >`}get _detailRecipe(){return this._sheet?.kind==="detail"||this._sheet?.kind==="place"?N(this._state,this._sheet.recipeId):void 0}_filtered(t,e){let s=t.trim().toLowerCase();return oe(this._state).filter(o=>(!e||o.tags.includes(e))&&(!s||o.title.toLowerCase().includes(s)||o.tags.some(a=>a.includes(s))))}_meta(t){let e=t.prep_minutes+t.cook_minutes,s=`${t.servings} ${O(t.servings,"porcja","porcje","porcji")}`;return e?`${s} \xB7 ${e} min`:s}get _activeChecked(){let t=new Set(this._items.map(e=>e.key));return this._checked.filter(e=>t.has(e))}render(){let t=["recipes","planner","shopping"];return l`
      <div class="app-header">
        <ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>
        <div class="title">Posiłki</div>
        <button
          class="icon-btn header-btn"
          title="Zarządzaj tagami"
          aria-label="Zarządzaj tagami"
          @click=${()=>this._openSettings()}
        >
          ${f(qe,22,2)}
        </button>
      </div>

      <div class="tabs" role="tablist">
        ${t.map(e=>l`<button
            class=${b({tab:!0,active:this._tab===e})}
            role="tab"
            aria-selected=${this._tab===e}
            @click=${()=>this._selectTab(e)}
          >
            ${Pe[e]}
          </button>`)}
      </div>

      <div class="content">
        <div class="inner">
          ${this._tab==="recipes"?this._renderRecipes():this._tab==="planner"?this._renderPlanner():this._renderShopping()}
        </div>
      </div>

      ${this._tab==="shopping"&&this._items.length?this._renderExportBar():p}
      ${this._tab==="recipes"&&!this._sheet?this._renderFab():p}
      ${this._sheet&&this._sheet.kind!=="cook"?l`<div class="backdrop" @click=${this._closeSheet}></div>`:p}
      ${this._renderSheet()}
      ${this._toast?l`<div class="toast" role="status">${this._toast}</div>`:p}
    `}_selectTab(t){this._tab=t,this._sheet=null,t==="shopping"&&this._loadAggregate()}_renderFab(){return l`<button
      class="fab"
      title="Dodaj przepis"
      aria-label="Dodaj przepis"
      @click=${()=>{this._draft=Lt(),this._resetImport(),this._sheet={kind:"add"}}}
    >
      ${f(J,24,2.6)}
    </button>`}_renderRecipes(){let t=this._filtered(this._query,this._tagFilter);return l`
      <div class="search">
        ${he}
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
      ${[{key:"",label:"Wszystkie"},...t.map(o=>({key:o,label:o}))].map(o=>l`<button
          class=${b({chip:!0,active:e===o.key})}
          @click=${()=>s(e===o.key?"":o.key)}
        >
          ${o.label}
        </button>`)}
    </div>`:p}_openDetail(t){this._sheet={kind:"detail",recipeId:t.id},this._detailServings=t.servings,this._galleryIndex=0}_renderPlanner(){return l`
      <div class="section-title">Ten tydzień</div>
      <div class="section-sub">
        Kliknij pole, aby zaplanować posiłek. Gdy plan jest gotowy, przejdź do zakładki Zakupy.
      </div>
      <div class="planner">
        ${this._week.map((t,e)=>l`
            <div class="day-card">
              <div class="day-head">
                <span class="day-label">${ht(t,e)}</span>
                <span class="day-date">${Dt(t)}</span>
              </div>
              <div class="day-slots">
                ${Et.map(s=>this._renderSlot(t,s))}
              </div>
            </div>
          `)}
      </div>
    `}_renderSlot(t,e){let s=It(this._state,t,e),o=s?N(this._state,s.recipe_id):void 0;return l`
      <div class="slot">
        <span class="slot-name">${ut[e]??e}</span>
        ${s?l`<div
              class="slot-chip"
              role="button"
              tabindex="0"
              @click=${()=>o&&this._openDetail(o)}
            >
              <span
                class="slot-thumb"
                style=${S({background:j(s.recipe_id)})}
              ></span>
              <span class="slot-title">${o?o.title:"(usuni\u0119ty przepis)"}</span>
              <span class="slot-servings">${s.servings}×</span>
              <button
                class="icon-btn"
                title="Usuń z planu"
                aria-label="Usuń z planu"
                @click=${a=>{a.stopPropagation(),this._call("remove_plan",{entry_id:s.id}),this._showToast(`Usuni\u0119to ${o?`\u201E${o.title}\u201D`:"posi\u0142ek"} (${(ut[e]??e).toLowerCase()})`)}}
              >
                ${f(Ut,15,2.4)}
              </button>
            </div>`:l`<button
              class="slot-add"
              @click=${()=>{this._pickerQuery="",this._pickerTag="",this._sheet={kind:"pick",date:t,slot:e}}}
            >
              + Dodaj posiłek
            </button>`}
      </div>
    `}async _loadAggregate(){if(this.hass)try{let t=await this._call("aggregate",{start_date:this._week[0],end_date:this._week[6]});this._items=t.items}catch{this._items=[]}}_renderShopping(){if(!this._items.length)return l`<div class="section-title">Zakupy z planu</div>
        <div class="empty">
          Na ten tydzień nic jeszcze nie zaplanowano.<br />Dodaj posiłki w zakładce Plan, a powstanie lista.
        </div>`;let t=new Set(this._activeChecked),e=[...new Set(this._items.map(o=>o.category))],s=this._state.plan.filter(o=>o.date>=this._week[0]&&o.date<=this._week[6]).length;return l`
      <div class="section-title">Zakupy z planu</div>
      <div class="section-sub">
        Składniki: ${this._items.length}, zaplanowane posiłki: ${s}.
        Odhacz to, co już masz.
      </div>

      ${e.map(o=>{let a=this._items.filter(c=>c.category===o);return l`
          <div class="group-head">
            <span class="dot" style=${S({background:j(o)})}></span>
            <span class="group-name">${o||"Bez kategorii"}</span>
            <span class="group-count">${a.length}</span>
          </div>
          ${a.map(c=>this._renderShoppingRow(c,t.has(c.key)))}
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
          ${e?f(Ue,13,2.6):p}
        </span>
        <div class="item-main">
          <div class=${b({"item-name":!0,struck:e})}>${t.name}</div>
          <div class="item-for">do: ${t.sources.join(", ")}</div>
        </div>
        <div class="item-qty">${pe(t)}</div>
      </div>
    `}_toggleChecked(t){this._checked=this._checked.includes(t)?this._checked.filter(e=>e!==t):[...this._checked,t]}_renderExportBar(){let t=this._activeChecked,e=this._items.length-t.length;return l`
      <div class="export-bar">
        <div class="export-text">
          <div class="export-count">
            Eksportuj pozycje: ${e}
          </div>
          <div class="sub">do Zakupów · „${Pt}”</div>
        </div>
        <button
          class="btn primary"
          ?disabled=${!e||this._exporting}
          @click=${this._export}
        >
          ${this._exporting?"Eksportowanie\u2026":"Eksportuj"}
        </button>
      </div>
    `}_renderSheet(){switch(this._sheet?.kind){case"detail":return this._renderDetailSheet();case"pick":return this._renderPickerSheet(this._sheet.date,this._sheet.slot);case"place":return this._renderPlaceSheet();case"add":return this._renderAddSheet();case"cook":return this._renderCookMode();case"settings":return this._renderSettingsSheet();default:return p}}_grabber(){return l`<div class="grabber"></div>`}_openSettings(){this._newTag="",this._editingTag=null,this._sheet={kind:"settings"}}async _tagOp(t,e){try{return await t,e&&this._showToast(e),!0}catch(s){return this._showToast(Y(s)||"Nie uda\u0142o si\u0119"),!1}}_renderSettingsSheet(){let t=this._state.tags;return l`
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
            ${f(A,20,2.4)}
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
            ${U.map(s=>l`<button
                class=${b({swatch:!0,on:e.toLowerCase()===s.toLowerCase()})}
                style=${S({background:s})}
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
        <span class="tag" style=${S({background:e,color:Mt})}>
          ${t.name}
        </span>
        <span class="sub tag-usage">
          ${t.usage?`${t.usage} ${O(t.usage,"przepis","przepisy","przepis\xF3w")}`:"nieu\u017Cywany"}
        </span>
        <button
          class="icon-btn"
          title="Zmień nazwę lub kolor"
          aria-label=${`Edytuj ${t.name}`}
          @click=${()=>this._editingTag={name:t.name,draft:t.name}}
        >
          ${f(He,17,2)}
        </button>
        <button
          class="icon-btn"
          title=${t.usage?"W u\u017Cyciu \u2014 najpierw usu\u0144 go z przepis\xF3w":"Usu\u0144 tag"}
          aria-label=${`Usu\u0144 ${t.name}`}
          ?disabled=${!!t.usage}
          @click=${()=>this._deleteTag(t.name)}
        >
          ${f(ue,17,2)}
        </button>
      </div>
    `}async _commitRename(t){let e=this._editingTag?.draft.trim()??"";if(!e||e===t){this._editingTag=null;return}await this._tagOp(this._call("update_tag",{name:t,new_name:e}))&&(this._editingTag=null)}async _setTagColor(t,e){await this._tagOp(this._call("update_tag",{name:t,color:e}))}async _deleteTag(t){await this._tagOp(this._call("delete_tag",{name:t}),`Deleted \u201C${t}\u201D`)}_renderDetailSheet(){let t=this._detailRecipe;if(!t)return p;let e=this._detailServings??t.servings,s=t.servings>0?e/t.servings:1,o=t.photos,a=Math.min(this._galleryIndex,Math.max(0,o.length-1)),c=de(t);return l`
      <div class="sheet tall" role="dialog" aria-label=${t.title}>
        <div class="gallery">
          ${this._photo(o[a],t.id,t.title)}
          <button class="round-btn close" aria-label="Zamknij" @click=${this._closeSheet}>
            ${f(A,18,2.6)}
          </button>
          ${a>0?l`<button
                class="round-btn nav prev"
                aria-label="Poprzednie zdjęcie"
                @click=${()=>this._galleryIndex=a-1}
              >
                ${f(Ne,18,2.6)}
              </button>`:p}
          ${a<o.length-1?l`<button
                class="round-btn nav next"
                aria-label="Następne zdjęcie"
                @click=${()=>this._galleryIndex=a+1}
              >
                ${f(Oe,18,2.6)}
              </button>`:p}
          ${o.length>1?l`<div class="dots">
                ${o.map((n,d)=>l`<span
                    class=${b({dot:!0,on:d===a})}
                    @click=${()=>this._galleryIndex=d}
                  ></span>`)}
              </div>`:p}
        </div>

        <div class="sheet-body">
          <div class="field-head">
            <div class="field-label">Zdjęcia</div>
            <span class="sub">${o.length} ${O(o.length,"zdj\u0119cie","zdj\u0119cia","zdj\u0119\u0107")}</span>
          </div>
          <div class="thumbs">
            ${o.map((n,d)=>l`
                <div class="thumb-wrap">
                  <button
                    class=${b({thumb:!0,on:d===a})}
                    aria-label=${`Poka\u017C zdj\u0119cie ${d+1}`}
                    @click=${()=>this._galleryIndex=d}
                  >
                    ${this._photo(n,t.id,"")}
                  </button>
                  <button
                    class="thumb-remove"
                    aria-label=${`Usu\u0144 zdj\u0119cie ${d+1}`}
                    ?disabled=${this._busy}
                    @click=${()=>this._removePhoto(t,n)}
                  >
                    ${f(A,11,3)}
                  </button>
                </div>
              `)}
            <button class="thumb-add" ?disabled=${this._busy} @click=${()=>this._addPhotos(t)}>
              ${f(J,20,2.4)}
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
              ${f(ue,20,2)}
            </button>
          </div>
          <div class="tags">${t.tags.map(n=>this._tagPill(n))}</div>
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
              ${f(Ut,18,2.4)}
            </button>
            <div class="step-value">${e} ${O(e,"porcja","porcje","porcji")}</div>
            <button
              class="step-btn"
              aria-label="Więcej porcji"
              @click=${()=>this._detailServings=e+1}
            >
              ${f(J,18,2.4)}
            </button>
          </div>

          ${t.ingredients.length?l`
                <div class="field-label">Składniki</div>
                ${t.ingredients.map(n=>l`
                    <div class="ing-row">
                      <span class="dot" style=${S({background:j(n.category)})}></span>
                      <span class="ing-name">
                        ${n.name}${n.optional?l`<span class="sub"> · opcjonalnie</span>`:p}
                      </span>
                      <span class="ing-qty">${ce(n,s)}</span>
                    </div>
                  `)}
              `:p}

          ${t.steps.length?l`
                <div class="field-label">Kroki</div>
                ${t.steps.map((n,d)=>l`
                    <div class="step-row">
                      <span class="step-num">${d+1}</span>
                      <span class="step-text">${n}</span>
                    </div>
                  `)}
              `:p}

          ${c.length?l`
                <div class="field-label">
                  Wartości odżywcze <span class="label-note">— na porcję</span>
                </div>
                <div class="nutrition">
                  ${c.map(n=>l`<div class="tile">
                      <div class="tile-value">${n.value}</div>
                      <div class="tile-label">${n.label}</div>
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
    `}async _addPhotos(t){if(!this.hass)return;let e=await this._pickFiles(!0);if(e.length){this._busy=!0;try{let s=[];for(let o of e)s.push(await Rt(this.hass,o));await this._call("update_recipe",{recipe_id:t.id,photos:[...t.photos,...s]}),this._galleryIndex=t.photos.length+s.length-1,this._showToast(`Dodano zdj\u0119cia: ${s.length}`)}catch(s){this._showToast(`Wysy\u0142anie nie powiod\u0142o si\u0119: ${Y(s)}`)}finally{this._busy=!1}}}async _removePhoto(t,e){this._busy=!0;try{await this._call("update_recipe",{recipe_id:t.id,photos:t.photos.filter(s=>s!==e)}),this._galleryIndex=Math.max(0,Math.min(this._galleryIndex,t.photos.length-2))}finally{this._busy=!1}}async _deleteRecipe(t){let e=this._state.plan.filter(o=>o.recipe_id===t.id).length,s=e?`\u201E${t.title}\u201D jest w planie na ten tydzie\u0144 (posi\u0142ki: ${e}). Usun\u0105\u0107 mimo to?`:`Usun\u0105\u0107 \u201E${t.title}\u201D?`;confirm(s)&&(await this._call("delete_recipe",{recipe_id:t.id}),this._closeSheet(),this._showToast(`Usuni\u0119to \u201E${t.title}\u201D`))}_renderPickerSheet(t,e){let s=this._filtered(this._pickerQuery,this._pickerTag),o=this._week.indexOf(t),a=`${ht(t,o)} \xB7 ${ut[e]??e}`;return l`
      <div class="sheet" role="dialog" aria-label=${`Dodaj: ${a}`}>
        ${this._grabber()}
        <div class="sheet-title">Dodaj: ${a}</div>
        <div class="sub">Wybierz przepis do tego posiłku.</div>

        <div class="search inset">
          ${he}
          <input
            placeholder="Szukaj przepisów…"
            aria-label="Szukaj przepisów"
            .value=${this._pickerQuery}
            @input=${c=>this._pickerQuery=c.target.value}
          />
          ${this._pickerQuery?l`<button
                class="icon-btn"
                aria-label="Wyczyść wyszukiwanie"
                @click=${()=>this._pickerQuery=""}
              >
                ${f(A,14,2.4)}
              </button>`:p}
        </div>

        ${this._renderChips(jt(this._state),this._pickerTag,c=>this._pickerTag=c)}

        ${s.length===0?l`<div class="empty">Nic nie pasuje.</div>`:s.map(c=>l`
                <div
                  class="pick-row"
                  role="button"
                  tabindex="0"
                  @click=${()=>this._planRecipe(t,e,c,c.servings)}
                  @keydown=${n=>n.key==="Enter"&&this._planRecipe(t,e,c,c.servings)}
                >
                  <span class="pick-thumb">${this._photo(c.photos[0],c.id,"")}</span>
                  <div class="pick-main">
                    <div class="pick-title">${c.title}</div>
                    <div class="sub">${this._meta(c)}</div>
                    <div class="tags">${c.tags.slice(0,3).map(n=>this._tagPill(n))}</div>
                  </div>
                </div>
              `)}
      </div>
    `}_renderPlaceSheet(){let t=this._detailRecipe;if(!t)return p;let e=this._detailServings??t.servings;return l`
      <div class="sheet" role="dialog" aria-label="Dodaj do planu">
        ${this._grabber()}
        <div class="sheet-title">Dodaj „${t.title}” do planu</div>
        <div class="sub">Wybierz dzień i posiłek. Liczba porcji: ${e}.</div>

        <div class="place-grid">
          ${this._week.map((s,o)=>l`
              <div class="place-row">
                <div class="place-day">
                  <span class="day-label">${ht(s,o)}</span>
                  <span class="day-date">${Dt(s)}</span>
                </div>
                <div class="place-slots">
                  ${Et.map(a=>{let c=It(this._state,s,a);return l`<button
                      class=${b({"place-slot":!0,taken:!!c})}
                      title=${c?"Zast\u0105pi to, co jest tu zaplanowane":""}
                      @click=${()=>this._planRecipe(s,a,t,e)}
                    >
                      ${ut[a]??a}
                    </button>`})}
                </div>
              </div>
            `)}
        </div>
      </div>
    `}async _planRecipe(t,e,s,o){await this._call("set_plan",{date:t,slot:e,recipe_id:s.id,servings:o}),this._sheet=null,this._showToast(`Dodano \u201E${s.title}\u201D do planu`)}_renderImportBar(){let t=!!this._importUrl.trim()&&!this._importing&&!this._busy;return l`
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
              Odczytano ze strony: ${Le[this._importSource]??this._importSource}${this._importUsedAi&&this._importSource!=="ai"?", poprawione przez AI":""}. Sprawdź przed zapisaniem.
            </div>`:p}
        ${this._importWarnings.length?l`<ul class="warnings">
              ${this._importWarnings.map(e=>l`<li>${e}</li>`)}
            </ul>`:p}
      </div>
    `}_renderAddSheet(){let t=this._draft,e=!!t.title.trim()&&!this._busy,s=t.photos.length+t.importedPhotos.length,o=this._state.tags.map(n=>n.name),a=new Set(o.map(n=>n.toLowerCase())),c=[...o,...t.tags.filter(n=>!a.has(n.toLowerCase()))];return l`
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
            @input=${n=>this._patchDraft({title:n.target.value})}
          />

          <div class="field-head">
            <div class="field-label">Zdjęcia</div>
            <span class="sub">${s} ${O(s,"zdj\u0119cie","zdj\u0119cia","zdj\u0119\u0107")}</span>
          </div>
          <div class="thumbs">
            ${t.importedPhotos.map((n,d)=>l`
                <div class="thumb-wrap">
                  <div class="thumb">${this._photo(n,n,"")}</div>
                  <button
                    class="thumb-remove"
                    aria-label=${`Usu\u0144 zaimportowane zdj\u0119cie ${d+1}`}
                    @click=${()=>this._removeImportedPhoto(d)}
                  >
                    ${f(A,11,3)}
                  </button>
                </div>
              `)}
            ${t.photos.map((n,d)=>l`
                <div class="thumb-wrap">
                  <div class="thumb"><img class="photo" src=${n.url} alt="" /></div>
                  <button
                    class="thumb-remove"
                    aria-label=${`Usu\u0144 zdj\u0119cie ${d+1}`}
                    @click=${()=>this._removeDraftPhoto(d)}
                  >
                    ${f(A,11,3)}
                  </button>
                </div>
              `)}
            <button class="thumb-add" @click=${this._addDraftPhotos}>
              ${f(J,20,2.4)}
              <span>Dodaj</span>
            </button>
          </div>

          <div class="field-label">Tagi</div>
          <div class="chips wrap">
            ${c.length===0?l`<span class="sub">Nie ma jeszcze tagów — dodaj je w ustawieniach.</span>`:c.map(n=>l`<button
                    class=${b({chip:!0,active:t.tags.includes(n)})}
                    @click=${()=>this._patchDraft({tags:t.tags.includes(n)?t.tags.filter(d=>d!==n):[...t.tags,n]})}
                  >
                    ${n}
                  </button>`)}
          </div>

          <div class="field-label">Porcje</div>
          <div class="stepper">
            <button
              class="step-btn"
              aria-label="Mniej porcji"
              @click=${()=>this._patchDraft({servings:Math.max(1,t.servings-1)})}
            >
              ${f(Ut,18,2.4)}
            </button>
            <div class="step-value">${t.servings}</div>
            <button
              class="step-btn"
              aria-label="Więcej porcji"
              @click=${()=>this._patchDraft({servings:t.servings+1})}
            >
              ${f(J,18,2.4)}
            </button>
          </div>

          <div class="field-label">Składniki</div>
          ${t.ingredients.map((n,d)=>l`
              <div class="ing-inputs">
                <input
                  class="input"
                  placeholder="Składnik…"
                  aria-label="Nazwa składnika"
                  .value=${n.name}
                  @input=${m=>this._patchIngredient(d,{name:m.target.value})}
                />
                <input
                  class="input small"
                  placeholder="Ilość"
                  aria-label="Ilość"
                  .value=${n.quantity}
                  @input=${m=>this._patchIngredient(d,{quantity:m.target.value})}
                />
                <input
                  class="input small"
                  placeholder="Jedn."
                  aria-label="Jednostka"
                  .value=${n.unit}
                  @input=${m=>this._patchIngredient(d,{unit:m.target.value})}
                />
                <input
                  class="input small"
                  placeholder="Kategoria"
                  aria-label="Kategoria"
                  .value=${n.category}
                  @input=${m=>this._patchIngredient(d,{category:m.target.value})}
                />
                <button
                  class="icon-btn"
                  aria-label="Usuń składnik"
                  @click=${()=>this._removeIngredient(d)}
                >
                  ${f(A,16,2.4)}
                </button>
              </div>
            `)}
          <button
            class="link-btn"
            @click=${()=>this._patchDraft({ingredients:[...t.ingredients,gt()]})}
          >
            + Dodaj składnik
          </button>

          <div class="field-label">Kroki</div>
          <textarea
            class="input"
            placeholder="Jeden krok w każdej linii…"
            aria-label="Kroki"
            .value=${t.stepsText}
            @input=${n=>this._patchDraft({stepsText:n.target.value})}
          ></textarea>

          <button class="btn primary block" ?disabled=${!e} @click=${this._saveRecipe}>
            ${this._busy?"Zapisywanie\u2026":"Dodaj przepis"}
          </button>
        </div>
      </div>
    `}_patchDraft(t){this._draft={...this._draft,...t}}_patchIngredient(t,e){this._patchDraft({ingredients:this._draft.ingredients.map((s,o)=>o===t?{...s,...e}:s)})}_removeIngredient(t){let e=this._draft.ingredients.filter((s,o)=>o!==t);this._patchDraft({ingredients:e.length?e:[gt()]})}_removeDraftPhoto(t){URL.revokeObjectURL(this._draft.photos[t].url),this._patchDraft({photos:this._draft.photos.filter((e,s)=>s!==t)})}_removeImportedPhoto(t){this._patchDraft({importedPhotos:this._draft.importedPhotos.filter((e,s)=>s!==t)})}_resetImport(){this._importUrl="",this._importing=!1,this._importSource="",this._importUsedAi=!1,this._importWarnings=[]}async _signImported(t){if(!(!this.hass||!t.length))try{this._signed={...this._signed,...await Ct(this.hass,t)}}catch{}}async _startCooking(t){this._cookStep=0,this._sheet={kind:"cook",recipeId:t.id},await this._requestWakeLock()}async _requestWakeLock(){let t=navigator.wakeLock;if(t)try{this._wakeLock=await t.request("screen"),this._screenAwake=!0}catch{this._screenAwake=!1}}async _releaseWakeLock(){this._screenAwake=!1;let t=this._wakeLock;this._wakeLock=null,t&&await t.release().catch(()=>{})}_renderCookMode(){if(this._sheet?.kind!=="cook")return p;let t=N(this._state,this._sheet.recipeId);if(!t||!t.steps.length)return p;let e=Math.min(this._cookStep,t.steps.length-1),s=e===t.steps.length-1;return l`
      <div class="cook" role="dialog" aria-label=${`Gotowanie: ${t.title}`}>
        <div class="cook-head">
          <button class="icon-btn" aria-label="Zakończ gotowanie" @click=${this._closeSheet}>
            ${f(A,20,2.4)}
          </button>
          <div class="cook-title">${t.title}</div>
          ${this._screenAwake?l`<span class="awake">Ekran nie zgaśnie</span>`:p}
        </div>

        <div class="cook-progress">
          ${t.steps.map((o,a)=>l`<span class=${b({"cook-dot":!0,on:a<=e})}></span>`)}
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
    `}};u.styles=[nt,T`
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
        max-width: 80%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 0.82rem;
        padding: 11px 18px;
        border-radius: 24px;
        background: var(--secondary-background-color);
        color: var(--primary-text-color);
        box-shadow: 0 6px 18px rgba(0, 0, 0, 0.35);
        animation: toastIn 0.2s ease;
      }
    `],h([P({attribute:!1})],u.prototype,"narrow",2),h([g()],u.prototype,"_state",2),h([g()],u.prototype,"_tab",2),h([g()],u.prototype,"_sheet",2),h([g()],u.prototype,"_toast",2),h([g()],u.prototype,"_query",2),h([g()],u.prototype,"_tagFilter",2),h([g()],u.prototype,"_pickerQuery",2),h([g()],u.prototype,"_pickerTag",2),h([g()],u.prototype,"_detailServings",2),h([g()],u.prototype,"_galleryIndex",2),h([g()],u.prototype,"_busy",2),h([g()],u.prototype,"_draft",2),h([g()],u.prototype,"_importUrl",2),h([g()],u.prototype,"_importing",2),h([g()],u.prototype,"_importSource",2),h([g()],u.prototype,"_importUsedAi",2),h([g()],u.prototype,"_importWarnings",2),h([g()],u.prototype,"_cookStep",2),h([g()],u.prototype,"_screenAwake",2),h([g()],u.prototype,"_newTag",2),h([g()],u.prototype,"_editingTag",2),h([g()],u.prototype,"_items",2),h([g()],u.prototype,"_checked",2),h([g()],u.prototype,"_exporting",2),h([g()],u.prototype,"_signed",2);var I=class extends R{constructor(){super(...arguments);this._state=pt}setConfig(t){this._config=t}getCardSize(){return 4}static getStubConfig(){return{type:"custom:meal-planner-card"}}connectedCallback(){super.connectedCallback(),this._maybeSubscribe()}disconnectedCallback(){super.disconnectedCallback(),this._unsub?.then(t=>t()),this._unsub=void 0}willUpdate(t){t.has("hass")&&this._maybeSubscribe()}_maybeSubscribe(){!this.hass||this._unsub||(this._unsub=ct(this.hass,t=>this._state=t))}render(){if(!this._config||!this.hass)return p;let t=dt();return l`
      <ha-card>
        <div class="header">${this._config.title??"Posi\u0142ki w tym tygodniu"}</div>
        <div class="card-content">
          ${t.map(e=>{let s=this._state.plan.filter(o=>o.date===e).sort((o,a)=>o.slot.localeCompare(a.slot));return l`
              <div class="day">
                <span class="d">${ne(e)}</span>
                <span class="meals">
                  ${s.length===0?l`<span class="muted">—</span>`:s.map(o=>{let a=N(this._state,o.recipe_id);return l`<span class="meal">${a?a.title:"?"}</span>`})}
                </span>
              </div>
            `})}
        </div>
      </ha-card>
    `}};I.styles=[nt,T`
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
    `],h([g()],I.prototype,"_config",2),h([g()],I.prototype,"_state",2);customElements.get(Tt)||customElements.define(Tt,u);customElements.get(Q)||customElements.define(Q,I);window.customCards=window.customCards||[];window.customCards.some(r=>r.type===Q)||window.customCards.push({type:Q,name:se,description:re,preview:!0});
